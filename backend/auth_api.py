import hashlib
import hmac
import re
import secrets
import sqlite3
import time
from contextlib import closing, contextmanager
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from local_store import DATABASE

router = APIRouter(prefix="/api/auth")

@contextmanager
def database():
    with closing(sqlite3.connect(DATABASE, timeout=10)) as con, con:
        con.row_factory = sqlite3.Row
        con.executescript("""
          CREATE TABLE IF NOT EXISTS accounts (
            id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
            salt BLOB NOT NULL, password_hash BLOB NOT NULL);
          CREATE TABLE IF NOT EXISTS sessions (
            digest TEXT PRIMARY KEY, account INTEGER NOT NULL, expires INTEGER NOT NULL);
          CREATE TABLE IF NOT EXISTS workspaces (
            id TEXT PRIMARY KEY, owner INTEGER UNIQUE NOT NULL, name TEXT NOT NULL, api_key TEXT UNIQUE NOT NULL);
        """)
        yield con

class Login(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=256)

class Registration(Login):
    name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=8, max_length=256)

class Workspace(BaseModel):
    name: str = Field(min_length=1, max_length=120)

def derive(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=32768, r=8, p=1, maxmem=67108864)

def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()

def issue(con, account):
    token = secrets.token_urlsafe(32)
    con.execute("DELETE FROM sessions WHERE expires<=?", (int(time.time()),))
    con.execute("INSERT INTO sessions VALUES (?,?,?)", (digest(token), account, int(time.time())+86400))
    return {"token": token}

def principal(request):
    scheme, _, token = request.headers.get("authorization","").partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(401, "Please sign in.")
    with database() as con:
        row = con.execute("""SELECT a.id, a.name, a.email, w.id AS workspace_id, w.name AS workspace, w.api_key
          FROM sessions s JOIN accounts a ON a.id=s.account LEFT JOIN workspaces w ON w.owner=a.id
          WHERE s.digest=? AND s.expires>?""", (digest(token),int(time.time()))).fetchone()
    if not row:
        raise HTTPException(401, "Your session expired. Please sign in.")
    return dict(row)

@router.post("/register",status_code=201)
def register(body: Registration):
    name, email = body.name.strip(), body.email.strip().lower()
    if not name or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(422,"Enter your name and a valid email address.")
    salt = secrets.token_bytes(16)
    with database() as con:
        try:
            account = con.execute("INSERT INTO accounts(name,email,salt,password_hash) VALUES (?,?,?,?)",
                                   (name,email,salt,derive(body.password,salt))).lastrowid
        except sqlite3.IntegrityError:
            raise HTTPException(409,"An account with this email already exists.")
        return issue(con,account)

@router.post("/login")
def login(body: Login):
    with database() as con:
        row = con.execute("SELECT * FROM accounts WHERE email=?", (body.email.strip().lower(),)).fetchone()
        candidate = derive(body.password,row["salt"] if row else bytes(16))
        if not row or not hmac.compare_digest(row["password_hash"],candidate):
            raise HTTPException(401,"Invalid email or password.")
        return issue(con,row["id"])

@router.get("/me")
def me(request: Request):
    return principal(request)

@router.post("/workspace",status_code=201)
def create_workspace(body: Workspace, request: Request):
    user = principal(request)
    if not body.name.strip():
        raise HTTPException(422,"Enter a workspace name.")
    with database() as con:
        con.execute("INSERT INTO workspaces VALUES (?,?,?,?) ON CONFLICT(owner) DO NOTHING",
                    (secrets.token_hex(16),user["id"],body.name.strip(),"fw_live_"+secrets.token_urlsafe(32)))
    return principal(request)

@router.post("/logout")
def logout(request: Request):
    principal(request)
    with database() as con:
        con.execute("DELETE FROM sessions WHERE digest=?", (digest(request.headers["authorization"].split()[1]),))
    return {"ok":True}
