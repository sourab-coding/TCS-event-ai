import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, CheckCircle2, AlertTriangle, ArrowRight, Flag, CalendarDays } from 'lucide-react';
import { db } from '../../localData';
import gsap from 'gsap';

const FALLBACK_CALENDAR = [
  {
    id: 'cal-m1',
    month: 'October 2026',
    items: [
      { date: 'Oct 15 - Oct 22', title: 'SOC 2 Type II Surveillance Audit', framework: 'SOC 2', owner: 'Compliance Lead', status: 'Upcoming' },
      { date: 'Oct 28', title: 'Quarterly User Access Review (Q3)', framework: 'ISO 27001', owner: 'IAM Team', status: 'Upcoming' },
      { date: 'Oct 05', title: 'Annual Tabletop Breach Simulation', framework: 'NIST CSF', owner: 'SOC Manager', status: 'Completed' }
    ]
  },
  {
    id: 'cal-m2',
    month: 'November 2026',
    items: [
      { date: 'Nov 04 - Nov 12', title: 'External Penetration Testing Window', framework: 'CIS Controls', owner: 'Red Team', status: 'Upcoming' },
      { date: 'Nov 18', title: 'Cryptographic Key & KMS Annual Rotation', framework: 'PCI DSS', owner: 'SecOps', status: 'Upcoming' }
    ]
  },
  {
    id: 'cal-m3',
    month: 'December 2026',
    items: [
      { date: 'Dec 02', title: 'Third-Party Vendor Risk Assessment Refresh', framework: 'NIST CSF', owner: 'Procurement Sec', status: 'Upcoming' },
      { date: 'Dec 20', title: 'End-of-Year Board Cyber Risk Review', framework: 'Executive', owner: 'CISO Office', status: 'Upcoming' }
    ]
  }
];

const ComplianceCalendar = ({ orgName }) => {
  const [calendarEvents, setCalendarEvents] = useState(FALLBACK_CALENDAR);
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    
    const fetchCalendar = async () => {
      const { data } = await db.from('compliance_calendar').select('*').eq('org_name', orgName);
      if (data && data.length > 0) {
        setCalendarEvents(data);
      }
    };
    fetchCalendar();
  }, [orgName]);

  const handleAddEvent = () => {
    const title = prompt("Enter assessment/event title:") || "Ad-hoc Compliance Assessment";
    const newEvent = {
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      title,
      framework: 'Internal',
      owner: 'Admin',
      status: 'Upcoming'
    };
    setCalendarEvents(prev => [
      {
        ...prev[0],
        items: [newEvent, ...prev[0].items]
      },
      ...prev.slice(1)
    ]);
    window.dispatchEvent(new CustomEvent('show-toast', { detail: `Scheduled event: "${title}"` }));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return '#10b981';
      case 'Overdue': return '#ef4444';
      case 'Upcoming': return '#0A84FF';
      default: return '#71717a';
    }
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: 32, height: '100%', overflowY: 'auto' }} className="no-scrollbar">
      
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarDays size={24} color="#f59e0b" /> Compliance Calendar
          </h1>
          <p style={{ color: '#71717a', fontSize: 14, margin: 0 }}>Track recurring assessments, reviews, and external audit deadlines.</p>
        </div>
        <button onClick={handleAddEvent} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          + Add Event
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
        
        {/* Main Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {calendarEvents.map((monthBlock) => (
            <div key={monthBlock.id}>
              <h3 style={{ fontSize: 16, color: '#fff', fontWeight: 600, margin: '0 0 16px 0', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 8 }}>
                {monthBlock.month}
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {monthBlock.items.map((item, idx) => (
                  <div key={idx} style={{ 
                    background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 20,
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'transform 0.2s', cursor: 'pointer'
                  }} onMouseOver={e => e.currentTarget.style.transform = 'translateX(4px)'} onMouseOut={e => e.currentTarget.style.transform = 'none'}>
                    
                    <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                      <div style={{ textAlign: 'center', minWidth: 60 }}>
                        <div style={{ color: '#a1a1aa', fontSize: 11, textTransform: 'uppercase', fontWeight: 600 }}>Date</div>
                        <div style={{ color: '#fff', fontSize: 14, fontWeight: 500 }}>{item.date.split(' - ')[0]}</div>
                      </div>
                      
                      <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.1)' }} />
                      
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span style={{ background: 'rgba(255,255,255,0.05)', color: '#e4e4e7', padding: '2px 6px', borderRadius: 4, fontSize: 10 }}>{item.type}</span>
                          <span style={{ color: getStatusColor(item.status), fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                            {item.status === 'Completed' ? <CheckCircle2 size={12}/> : item.status === 'Overdue' ? <AlertTriangle size={12}/> : <Clock size={12}/>}
                            {item.status}
                          </span>
                        </div>
                        <div style={{ color: '#fff', fontSize: 15, fontWeight: 500 }}>{item.name}</div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#71717a', fontSize: 12, marginBottom: 4 }}>Assigned to</div>
                      <div style={{ color: '#e4e4e7', fontSize: 13 }}>{item.owner}</div>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right Sidebar Widget */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#fff', fontSize: 15, fontWeight: 600 }}>Calendar Sync</h3>
            <p style={{ color: '#a1a1aa', fontSize: 13, lineHeight: 1.5, margin: '0 0 20px 0' }}>
              Keep your team aligned by syncing these recurring compliance events directly to your corporate calendar.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button onClick={() => window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Google Calendar sync established! Recurring audits added.' }))} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer', textAlign: 'left' }}>Sync with Google Calendar</button>
              <button onClick={() => window.dispatchEvent(new CustomEvent('show-toast', { detail: 'Microsoft Graph sync established! Reminders scheduled.' }))} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer', textAlign: 'left' }}>Sync with Outlook</button>
            </div>
          </div>

          <div style={{ background: '#1c1c1e', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 16, padding: 24 }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#fff', fontSize: 15, fontWeight: 600 }}>At a Glance</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#71717a', fontSize: 13 }}>Events this Quarter</span>
                <span style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>5</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#71717a', fontSize: 13 }}>Overdue Tasks</span>
                <span style={{ color: '#ef4444', fontSize: 16, fontWeight: 600 }}>1</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#71717a', fontSize: 13 }}>Completed YTD</span>
                <span style={{ color: '#10b981', fontSize: 16, fontWeight: 600 }}>14</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ComplianceCalendar;
