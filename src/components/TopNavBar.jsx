import { auth } from '../session';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ChevronDown, Moon, Sun, LogOut, User, AlertTriangle, Lightbulb } from 'lucide-react';

export const TopNavBar = ({ hideConnect, account }) => {
  const navigate = useNavigate();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('fw_theme') || 'dark');

  const toggleTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('fw_theme', newTheme);
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: newTheme }));
  };

  return (
    <div style={{ height: 44, flexShrink: 0, borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 24px', gap: 12, background: '#09090b', zIndex: 999 }}>
      <span style={{ marginRight: 'auto', fontSize: 12, color: '#a1a1aa' }} title="Data is stored on this computer">Local SQLite storage</span>
      {/* Connect Button */}
      {!hideConnect && (
        <button onClick={() => navigate('/dashboard/integrations')} style={{ background: 'rgba(10, 132, 255, 0.1)', border: '1px solid rgba(10, 132, 255, 0.2)', color: '#0A84FF', padding: '4px 10px', borderRadius: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(10, 132, 255, 0.15)'} onMouseOut={e=>e.currentTarget.style.background='rgba(10, 132, 255, 0.1)'}>
          Connect
        </button>
      )}

      {/* Feedback Dropdown */}
      <div style={{ position: 'relative' }}>
        <button onClick={() => { setFeedbackOpen(!feedbackOpen); setProfileOpen(false); }} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#e4e4e7', padding: '4px 10px', borderRadius: 4, fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
          Feedback
        </button>
        {feedbackOpen && (
          <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 6, width: 340, background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: 16, boxShadow: '0 10px 40px rgba(0,0,0,0.5)', zIndex: 999, animation: 'slideUpFade 0.2s ease backwards' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', marginBottom: 16 }}>What would you like to share?</div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => { setFeedbackOpen(false); window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Issue report drafted.' })); }} style={{ flex: 1, background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '16px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='#121214'}>
                <AlertTriangle size={24} color="#f87171" style={{ marginBottom: 12 }} />
                <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Issue</div>
                <div style={{ fontSize: 11, color: '#a1a1aa' }}>with my project</div>
              </button>
              
              <button onClick={() => { setFeedbackOpen(false); window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Idea drafted.' })); }} style={{ flex: 1, background: '#121214', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '16px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='#121214'}>
                <Lightbulb size={24} color="#fbbf24" style={{ marginBottom: 12 }} />
                <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 4 }}>Idea</div>
                <div style={{ fontSize: 11, color: '#a1a1aa' }}>to improve FyreWall</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile Dropdown */}
      <div style={{ position: 'relative' }}>
        <button onClick={() => { setProfileOpen(!profileOpen); setFeedbackOpen(false); }} style={{ background: 'transparent', border: 'none', color: '#e4e4e7', padding: '4px 6px', borderRadius: 4, fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', transition: 'all 0.2s' }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(10, 132, 255, 0.1)', color: '#0A84FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={12} />
          </div>
          {account.workspace} <ChevronDown size={12} />
        </button>
        {profileOpen && (
          <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 4, width: 200, background: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: 6, boxShadow: '0 10px 40px rgba(0,0,0,0.5)', zIndex: 999, animation: 'slideUpFade 0.2s ease backwards', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ padding: '4px 8px', marginBottom: 2 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>{account.name}</div>
            </div>
            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '2px 0' }} />
            <button onClick={async () => { await auth('logout', {}); sessionStorage.removeItem('tcs_session'); window.location.assign('/login'); }}>Sign out</button>
            <button onClick={() => { toggleTheme('dark'); setProfileOpen(false); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', background: 'transparent', border: 'none', color: theme === 'dark' ? '#0A84FF' : '#e4e4e7', fontSize: 11, cursor: 'pointer', borderRadius: 4 }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}><Moon size={11} /> Dark Mode</button>
            <button onClick={() => { toggleTheme('light'); setProfileOpen(false); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', background: 'transparent', border: 'none', color: theme === 'light' ? '#0A84FF' : '#e4e4e7', fontSize: 11, cursor: 'pointer', borderRadius: 4 }} onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'} onMouseOut={e=>e.currentTarget.style.background='transparent'}><Sun size={11} /> White Mode</button>
            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '2px 0' }} />
          </div>
        )}
      </div>
    </div>
  );
};
