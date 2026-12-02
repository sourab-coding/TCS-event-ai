import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ShieldAlert, BrainCircuit, CheckSquare, Settings, Activity, Shield, TestTube, Network, HardDrive, Database, RotateCcw, Box, BarChart3, ChevronRight } from 'lucide-react';

import WarRoomFeed from './WarRoomFeed';
import ApprovalQueue from './ApprovalQueue';
import PlaybookEngine from './PlaybookEngine';
import AgentSettings from './AgentSettings';

import DecisionCenter from './DecisionCenter';
import PolicyGuardrails from './PolicyGuardrails';
import SimulationLab from './SimulationLab';
import ImpactAnalysis from './ImpactAnalysis';
import AgentMemory from './AgentMemory';
import AgentPerformance from './AgentPerformance';
import AgentEvaluation from './AgentEvaluation';
import RollbackCenter from './RollbackCenter';

const AgenticMitigation = ({ orgName = 'FyreWall Demo' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navGroups = [
    {
      title: 'Operations',
      items: [
        { name: 'War Room', path: '/dashboard/ai-mitigation', icon: <Activity size={16} /> },
        { name: 'Decision Center', path: '/dashboard/ai-mitigation/decision', icon: <BrainCircuit size={16} /> },
        { name: 'Approval Queue', path: '/dashboard/ai-mitigation/approval', icon: <CheckSquare size={16} /> }
      ]
    },
    {
      title: 'Automation',
      items: [
        { name: 'Playbook Engine', path: '/dashboard/ai-mitigation/playbooks', icon: <Settings size={16} /> },
        { name: 'Policy & Guardrails', path: '/dashboard/ai-mitigation/policy', icon: <Shield size={16} /> },
        { name: 'Simulation Lab', path: '/dashboard/ai-mitigation/simulation', icon: <TestTube size={16} /> }
      ]
    },
    {
      title: 'Intelligence',
      items: [
        { name: 'Impact Analysis', path: '/dashboard/ai-mitigation/impact', icon: <Network size={16} /> },
        { name: 'Agent Memory', path: '/dashboard/ai-mitigation/memory', icon: <Database size={16} /> },
        { name: 'Agent Performance', path: '/dashboard/ai-mitigation/performance', icon: <BarChart3 size={16} /> },
        { name: 'Agent Evaluation', path: '/dashboard/ai-mitigation/evaluation', icon: <ShieldAlert size={16} /> }
      ]
    },
    {
      title: 'Governance',
      items: [
        { name: 'Rollback Center', path: '/dashboard/ai-mitigation/rollback', icon: <RotateCcw size={16} /> },
        { name: 'Agent Settings', path: '/dashboard/ai-mitigation/settings', icon: <HardDrive size={16} /> }
      ]
    }
  ];

  const currentPath = location.pathname;

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%' }}>
      
      {/* Sidebar Navigation */}
      <div style={{ width: 240, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {navGroups.map((group, i) => (
          <div key={group.title} style={{ animation: `fadeIn 0.3s ease ${i * 0.1}s both` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, paddingLeft: 12 }}>
              {group.title}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {group.items.map(item => {
                const isActive = currentPath === item.path || (item.path === '/dashboard/ai-mitigation' && currentPath === '/dashboard/ai-mitigation/');
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.path)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                      background: isActive ? 'rgba(10, 132, 255, 0.1)' : 'transparent',
                      color: isActive ? '#0A84FF' : '#a1a1aa',
                      fontSize: 13, fontWeight: isActive ? 600 : 500,
                      transition: 'all 0.2s', textAlign: 'left'
                    }}
                    onMouseOver={e => { if(!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; } }}
                    onMouseOut={e => { if(!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#a1a1aa'; } }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {item.icon} {item.name}
                    </div>
                    {isActive && <ChevronRight size={14} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="no-scrollbar" style={{ flex: 1, minWidth: 0, background: '#121214', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflowY: 'auto', padding: 32 }}>
        <Routes>
          <Route path="/" element={<WarRoomFeed orgName={orgName} />} />
          <Route path="/approval" element={<ApprovalQueue orgName={orgName} />} />
          <Route path="/playbooks" element={<PlaybookEngine orgName={orgName} />} />
          <Route path="/settings" element={<AgentSettings orgName={orgName} />} />

          <Route path="/decision" element={<DecisionCenter orgName={orgName} />} />
          <Route path="/policy" element={<PolicyGuardrails orgName={orgName} />} />
          <Route path="/simulation" element={<SimulationLab orgName={orgName} />} />
          <Route path="/impact" element={<ImpactAnalysis orgName={orgName} />} />
          <Route path="/memory" element={<AgentMemory orgName={orgName} />} />
          <Route path="/performance" element={<AgentPerformance orgName={orgName} />} />
          <Route path="/evaluation" element={<AgentEvaluation orgName={orgName} />} />
          <Route path="/rollback" element={<RollbackCenter orgName={orgName} />} />
        </Routes>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default AgenticMitigation;
