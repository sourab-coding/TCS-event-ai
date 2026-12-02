import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, Mail, Lock, ArrowRight, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { auth, destination } from '../session';

const PlatformAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isWorkspace = location.pathname === '/workspace';
  const isRegister = location.pathname === '/register';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await auth(isWorkspace ? 'workspace' : isRegister ? 'register' : 'login',
        isWorkspace ? { name } : { name, email, password });
      if (result.token) sessionStorage.setItem('tcs_session', result.token);
      const user = isWorkspace ? result : await auth('me');
      navigate(user.workspace_id ? destination(location.search) : '/workspace' + location.search, { replace: true });
    } catch (err) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#09090b', color: '#f4f4f5', fontFamily: '"Inter", -apple-system, sans-serif', display: 'flex' }}>

      {/* Left side - Branding (Hidden on mobile) */}
      <div style={{ flex: 1, borderRight: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 40, background: 'radial-gradient(circle at top left, rgba(239, 68, 68, 0.15) 0%, #09090b 50%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ background: '#ef4444', width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} color="#fff" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>FyreWall</span>
        </div>

        <div>
          <h1 style={{ fontSize: 48, fontWeight: 800, margin: '0 0 16px', letterSpacing: '-2px', lineHeight: 1.1 }}>
            Enterprise<br />Security Operations
          </h1>
          <p style={{ color: '#a1a1aa', fontSize: 18, maxWidth: 400, margin: 0, lineHeight: 1.5 }}>
            Authenticate to access your autonomous AI-driven command center and manage your organizational workspaces.
          </p>
        </div>

        <div style={{ fontSize: 13, color: '#71717a' }}>
          © 2026 FyreWall Security. All rights reserved.
        </div>
      </div>

      {/* Right side - Auth Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-1px' }}>
              {isWorkspace ? 'Create your workspace' : isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p style={{ color: '#a1a1aa', margin: 0 }}>
              {isWorkspace ? 'Give your SOC workspace a name.' : isRegister
                ? 'Register to initialize your first SOC workspace.'
                : 'Enter your credentials to access your workspaces.'}
            </p>
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', padding: '12px 16px', borderRadius: 8, fontSize: 14, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={16} /> {error}
            </div>
          )}

          {success && (
            <div style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '12px 16px', borderRadius: 8, fontSize: 14, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} /> {success}
            </div>
          )}

          <form onSubmit={handleAuth}>
            {(isRegister || isWorkspace) && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, color: '#a1a1aa', marginBottom: 8 }}>{isWorkspace ? 'Workspace name' : 'Full Name'}</label>
                <div style={{ position: 'relative' }}>
                  <input required value={name} onChange={e => setName(e.target.value)} placeholder={isWorkspace ? 'Workspace name' : 'Alex Menon'} style={{ width: '100%', boxSizing: 'border-box', background: '#09090b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '12px 16px 12px 40px', borderRadius: 8, outline: 'none', fontSize: 15 }} />
                  <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#71717a' }}>
                    <Shield size={18} />
                  </div>
                </div>
              </div>
            )}

            {!isWorkspace && <>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#a1a1aa', marginBottom: 8 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@fyrewall.io" style={{ width: '100%', boxSizing: 'border-box', background: '#09090b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '12px 16px 12px 40px', borderRadius: 8, outline: 'none', fontSize: 15 }} />
                <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#71717a' }}>
                  <Mail size={18} />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#a1a1aa', marginBottom: 8 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input required minLength={isRegister ? 8 : 1} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ width: '100%', boxSizing: 'border-box', background: '#09090b', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '12px 16px 12px 40px', borderRadius: 8, outline: 'none', fontSize: 15 }} />
                <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#71717a' }}>
                  <Lock size={18} />
                </div>
              </div>
            </div>

            </>}
            <button type="submit" disabled={loading} style={{ width: '100%', background: '#ef4444', border: 'none', color: '#fff', padding: '14px', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s' }}>
              {loading ? 'Authenticating...' : (isWorkspace ? 'Create workspace' : isRegister ? 'Create Account' : 'Secure Login')}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: '#a1a1aa' }}>
            {isWorkspace ? null : isRegister ? (
              <>Already have a platform account? <span onClick={() => navigate('/login' + location.search)} style={{ color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}>Log In</span></>
            ) : (
              <>New to FyreWall? <span onClick={() => navigate('/register' + location.search)} style={{ color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}>Create an Account</span></>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default PlatformAuth;
