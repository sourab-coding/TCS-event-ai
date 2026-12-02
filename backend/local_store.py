"""Local storage shared by the SOC API, its worker, and the dashboard."""
import json
import os
import re
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace

from store_catalog import DEFAULTS, TABLES

DATABASE = Path(os.environ.get("TCS_EVENT_DB", Path(__file__).with_name("events.sqlite3")))
from contextvars import ContextVar
workspace = ContextVar("workspace", default=None)

def workspace_file():
    current = workspace.get()
    return DATABASE.with_name(f"{DATABASE.stem}-{current['workspace_id']}.sqlite3") if current else DATABASE

def workspace_name():
    return workspace.get()["workspace"] if workspace.get() else "FyreWall Demo"


def field_path(field):
    if not re.fullmatch(r"[A-Za-z_]\w*", field):
        raise ValueError("Invalid field")
    return "$." + field


def matching_rows(conn, table, filters, sort=None, limit=None, offset=0):
    query = "SELECT body FROM records WHERE collection = ?"
    args = [table]
    for operator, field, value in filters:
        path = field_path(field)
        if field == "org_name" and operator == "eq":
            value = workspace_name()
        if operator in ("eq", "neq"):
            comparison = "IS" if operator == "eq" else "IS NOT"
            query += f" AND json_extract(body, ?) {comparison} ?"
            args.extend([path, value])
        elif operator == "in":
            query += " AND json_extract(body, ?) IN (SELECT value FROM json_each(?))"
            args.extend([path, json.dumps(value)])
        elif operator == "contains":
            for item in value:
                query += " AND EXISTS (SELECT 1 FROM json_each(body, ?) WHERE value = ?)"
                args.extend([path, item])
        else:
            raise ValueError("Unsupported filter")
    if sort:
        field, descending = sort
        query += " ORDER BY json_extract(body, ?) " + ("DESC" if descending else "ASC")
        args.append(field_path(field))
    if limit is not None:
        query += " LIMIT ? OFFSET ?"
        args.extend([limit, offset])
    return [json.loads(body) for body, in conn.execute(query, args)]


def project(conn, row, columns):
    if columns.strip() == "*":
        return row
    result = {}
    for term in re.split(r",\s*(?![^()]*\))", columns):
        term = term.strip()
        if term == "*":
            result.update(row)
        elif "(" in term:
            relation, fields = term[:-1].split("(", 1)
            if relation in {"extracted_iocs", "affected_assets"}:
                children = matching_rows(conn, relation, [("eq", "incident_id", row["id"])])
                result[relation] = [project(conn, child, fields) for child in children]
            else:
                raise ValueError("Unknown relationship")
        else:
            field_path(term)
            result[term] = row.get(term)
    return result


def run_query(table, operation="select", columns="*", filters=(), sort=None,
              limit=None, offset=0, values=None, conflict=None):
    if table not in TABLES:
        raise ValueError("Unknown collection")
    with closing(sqlite3.connect(workspace_file(), timeout=10)) as conn, conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS records (
            collection TEXT NOT NULL, id TEXT NOT NULL, body TEXT NOT NULL,
            PRIMARY KEY (collection, id))""")
        if operation == "select":
            rows = matching_rows(conn, table, filters, sort, limit, offset)
            return [project(conn, row, columns) for row in rows]

        conn.execute("BEGIN IMMEDIATE")
        if operation in {"insert", "upsert"}:
            rows = values if isinstance(values, list) else [values]
        elif operation in {"update", "delete"}:
            rows = matching_rows(conn, table, filters)
        else:
            raise ValueError("Unknown operation")

        result = []
        for item in rows:
            if not isinstance(item, dict):
                raise ValueError("Expected a record")
            item = dict(item)
            if "org_name" in item:
                item["org_name"] = workspace_name()
            if operation == "delete":
                conn.execute("DELETE FROM records WHERE collection=? AND id=?", (table, item["id"]))
                result.append(project(conn, item, columns))
                continue
            existing = None
            if operation == "update":
                if not isinstance(values, dict):
                    raise ValueError("Expected fields to update")
                existing, item = item, values
            elif operation == "upsert":
                key = conflict or ("org_name" if table in {"workspace_settings", "agent_config"} else "id")
                fields = [part.strip() for part in key.split(",")]
                if all(field in item for field in fields):
                    matches = matching_rows(conn, table, [("eq", field, item[field]) for field in fields])
                    existing = next(iter(matches), None)
            if existing:
                row = {**existing, **item, "id": existing["id"]}
                conn.execute("UPDATE records SET body=? WHERE collection=? AND id=?",
                             (json.dumps(row), table, row["id"]))
            else:
                now = datetime.now(timezone.utc).isoformat()
                row = {**DEFAULTS.get(table, {}), "created_at": now, "id": str(uuid.uuid4()), **item}
                if "org_name" in row:
                    row["org_name"] = workspace_name()
                conn.execute("INSERT INTO records VALUES (?, ?, ?)", (table, row["id"], json.dumps(row)))
            result.append(project(conn, row, columns))
        return result


class Query:
    def __init__(self, table):
        self.params = {"table": table, "filters": []}

    def select(self, columns="*"):
        self.params["columns"] = columns
        return self

    def write(self, operation, values=None):
        self.params.update(operation=operation, values=values)
        return self

    def insert(self, values):
        return self.write("insert", values)

    def update(self, values):
        return self.write("update", values)

    def delete(self):
        return self.write("delete")

    def upsert(self, values, on_conflict=None):
        self.params["conflict"] = on_conflict
        return self.write("upsert", values)

    def where(self, operator, field, value):
        self.params["filters"].append((operator, field, value))
        return self

    def eq(self, field, value):
        return self.where("eq", field, value)

    def is_(self, field, value):
        return self.eq(field, None if value == "null" else value)

    def in_(self, field, values):
        return self.where("in", field, values)

    def contains(self, field, values):
        return self.where("contains", field, values)

    def order(self, field, desc=False):
        self.params["sort"] = (field, desc)
        return self

    def limit(self, limit):
        self.params["limit"] = limit
        return self

    def range(self, start, end):
        self.params.update(offset=start, limit=end - start + 1)
        return self

    def execute(self):
        return SimpleNamespace(data=run_query(**self.params))


db = SimpleNamespace(table=Query)

