import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowRight, Zap, Lock, Eye, Building2, ChevronRight, Activity, Cpu, Terminal, Workflow, Database, Layers } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LandingPage = () => {
  const navigate = useNavigate();
  
  // Refs
  const gridRef = useRef(null);
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const aiWorkflowRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    // Background Grid Motion
    gsap.to(gridRef.current, {
      y: '50px',
      duration: 20,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });

    // Hero Reveal (On Load)
    const heroElements = heroRef.current.querySelectorAll('.hero-anim');
    gsap.fromTo(heroElements,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out', delay: 0.2 }
    );

    // Scroll Animations for Features
    const featureCards = featuresRef.current.querySelectorAll('.feature-card');
    gsap.fromTo(featureCards,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: featuresRef.current, start: 'top 80%' }
      }
    );

    // Scroll Animations for AI Workflow Steps
    const aiSteps = aiWorkflowRef.current.querySelectorAll('.ai-step');
    gsap.fromTo(aiSteps,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: 'power3.out',
        scrollTrigger: { trigger: aiWorkflowRef.current, start: 'top 75%' }
      }
    );

    // Bottom CTA
    gsap.fromTo(ctaRef.current,
      { scale: 0.95, opacity: 0 },
      {
        scale: 1, opacity: 1, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: ctaRef.current, start: 'top 90%' }
      }
    );

    // Cleanup
    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: '"Inter", -apple-system, sans-serif', position: 'relative', overflowX: 'hidden' }}>
      
      {/* Subtle Background Grid */}
      <div 
        ref={gridRef}
        style={{
          position: 'fixed', inset: -100, zIndex: 0, opacity: 0.12, pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse at center, black 10%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 10%, transparent 80%)'
        }} 
      />

      {/* Navigation */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '20px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(16px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ background: '#fff', width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} color="#000" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>FyreWall</span>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <button onClick={() => navigate('/login')} style={{ background: 'transparent', color: '#fff', border: 0, cursor: 'pointer', padding: '10px 18px' }}>Sign in</button>
          <button onClick={() => navigate('/register')} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform='scale(1.02)'} onMouseOut={e => e.currentTarget.style.transform='scale(1)'}>
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      {/* 1. HERO SECTION */}
      <header ref={heroRef} style={{ position: 'relative', zIndex: 1, padding: '200px 24px 120px', textAlign: 'center' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          
          <div className="hero-anim" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#d4d4d8', padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600, marginBottom: 32 }}>
            <Activity size={16} color="#ef4444" /> Enterprise Autonomous SOC
          </div>
          
          <h1 className="hero-anim" style={{ fontSize: 'clamp(48px, 8vw, 96px)', fontWeight: 800, margin: '0 0 24px', letterSpacing: '-3px', lineHeight: 1.05, color: '#fff' }}>
            Defend your perimeter.<br />
            <span style={{ color: '#71717a' }}>Without compromise.</span>
          </h1>
          
          <p className="hero-anim" style={{ fontSize: 'clamp(18px, 2vw, 24px)', color: '#a1a1aa', margin: '0 auto 48px', maxWidth: 700, lineHeight: 1.6, fontWeight: 400 }}>
            FyreWall provides autonomous threat hunting, case management, and real-time intelligence for the world's most secure enterprises.
          </p>

          <div className="hero-anim" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <button onClick={() => navigate('/register')} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '18px 36px', borderRadius: 8, fontSize: 16, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s' }} onMouseOver={e => { e.currentTarget.style.transform='scale(1.02)'; e.currentTarget.style.background='#dc2626'; }} onMouseOut={e => { e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.background='#ef4444'; }}>
              Initialize Platform <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. VALUE PROP CARDS */}
      <section ref={featuresRef} style={{ position: 'relative', zIndex: 1, padding: '40px 48px 120px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          

          <div className="feature-card" style={{ background: '#0a0a0a', padding: 40, borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)', transition: 'border-color 0.3s' }} onMouseOver={e => e.currentTarget.style.borderColor='rgba(239, 68, 68, 0.4)'} onMouseOut={e => e.currentTarget.style.borderColor='rgba(255,255,255,0.05)'}>
            <Cpu size={28} color="#ef4444" style={{ marginBottom: 24 }} />
            <h3 style={{ fontSize: 22, margin: '0 0 12px', fontWeight: 700, letterSpacing: '-0.5px' }}>Autonomous Hunting</h3>
            <p style={{ color: '#71717a', margin: 0, lineHeight: 1.6, fontSize: 16 }}>AI-driven behavioral analysis to detect, classify, and mitigate advanced persistent threats in real-time before exfiltration.</p>
          </div>


        </div>
      </section>

      {/* 4. AI AGENTIC WORKFLOW */}
      <section ref={aiWorkflowRef} style={{ position: 'relative', zIndex: 1, padding: '120px 48px', background: '#050505', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 48, fontWeight: 800, margin: '0 0 24px', letterSpacing: '-2px', color: '#fff' }}>The FyreWall Engine</h2>
          <p style={{ fontSize: 20, color: '#a1a1aa', margin: '0 auto 80px', maxWidth: 600, lineHeight: 1.6 }}>
            Our autonomous AI pipeline operates 24/7, ingesting raw telemetry and responding to incidents faster than humanly possible.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
            
            {/* Step 1 */}
            <div className="ai-step" style={{ textAlign: 'left' }}>
              <div style={{ background: '#121214', width: 64, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', marginBottom: 24, position: 'relative' }}>
                <Database size={28} color="#fff" />
                <div style={{ position: 'absolute', top: -10, right: -10, background: '#ef4444', color: '#fff', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800 }}>1</div>
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 12px', letterSpacing: '-1px' }}>Ingest & Normalize</h3>
              <p style={{ color: '#a1a1aa', lineHeight: 1.6 }}>Raw logs, EDR telemetry, and network traffic are ingested continuously and mapped to the MITRE ATT&CK framework.</p>
            </div>

            {/* Step 2 */}
            <div className="ai-step" style={{ textAlign: 'left' }}>
              <div style={{ background: '#121214', width: 64, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(239,68,68,0.4)', marginBottom: 24, position: 'relative' }}>
                <Workflow size={28} color="#ef4444" />
                <div style={{ position: 'absolute', top: -10, right: -10, background: '#ef4444', color: '#fff', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800 }}>2</div>
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 12px', letterSpacing: '-1px' }}>Agentic Analysis</h3>
              <p style={{ color: '#a1a1aa', lineHeight: 1.6 }}>Large Language Models analyze incoming alerts and recommend a response based on the event evidence.</p>
            </div>

            {/* Step 3 */}
            <div className="ai-step" style={{ textAlign: 'left' }}>
              <div style={{ background: '#121214', width: 64, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', marginBottom: 24, position: 'relative' }}>
                <Terminal size={28} color="#fff" />
                <div style={{ position: 'absolute', top: -10, right: -10, background: '#ef4444', color: '#fff', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800 }}>3</div>
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 12px', letterSpacing: '-1px' }}>Auto-Mitigation</h3>
              <p style={{ color: '#a1a1aa', lineHeight: 1.6 }}>The engine issues precise containment scripts (e.g., firewall blocking, host isolation) strictly adhering to predefined Policy Guardrails.</p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section ref={ctaRef} style={{ position: 'relative', zIndex: 1, padding: '160px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 64, fontWeight: 800, margin: '0 0 32px', letterSpacing: '-2px', color: '#fff' }}>Ready to secure your perimeter?</h2>
        <button onClick={() => navigate('/register')} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '20px 48px', borderRadius: 12, fontSize: 18, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 12, transition: 'all 0.2s' }} onMouseOver={e => { e.currentTarget.style.transform='scale(1.05)'; e.currentTarget.style.boxShadow='0 20px 40px rgba(239, 68, 68, 0.2)'; }} onMouseOut={e => { e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='none'; }}>
          Deploy FyreWall Today <ArrowRight size={20} />
        </button>
      </section>

      {/* 6. COMPREHENSIVE FOOTER */}
      <footer style={{ background: '#050505', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '80px 48px 40px', color: '#71717a', fontSize: 14 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 64, marginBottom: 80 }}>
          
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ background: '#fff', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={16} color="#000" />
              </div>
              <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.5px', color: '#fff' }}>FyreWall</span>
            </div>
            <p style={{ lineHeight: 1.6, maxWidth: 300, marginBottom: 24 }}>
              The next-generation autonomous SOC platform for modern enterprises. Built for speed, scale, and security.
            </p>
            <div style={{ display: 'flex', gap: 16 }}>
              {/* Mock Social Icons */}
              <div style={{ width: 40, height: 40, borderRadius: 8, background: '#121214', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background='#27272a'} onMouseOut={e => e.currentTarget.style.background='#121214'}>𝕏</div>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: '#121214', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background='#27272a'} onMouseOut={e => e.currentTarget.style.background='#121214'}>in</div>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: '#121214', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background='#27272a'} onMouseOut={e => e.currentTarget.style.background='#121214'}>gh</div>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: 16, fontWeight: 700, margin: '0 0 24px' }}>Platform</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Autonomous Hunting</a></li>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Agentic Workflows</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: 16, fontWeight: 700, margin: '0 0 24px' }}>Company</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>About Us</a></li>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Careers</a></li>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Contact Sales</a></li>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Security Trust Center</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: 16, fontWeight: 700, margin: '0 0 24px' }}>Legal</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Privacy Policy</a></li>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Terms of Service</a></li>
              <li><a href="#" style={{ color: '#71717a', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color='#fff'} onMouseOut={e => e.currentTarget.style.color='#71717a'}>Data Processing Agreement</a></li>
            </ul>
          </div>

        </div>

        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 40 }}>
          <div>© 2026 FyreWall Security, Inc. All rights reserved.</div>
          <div style={{ display: 'flex', gap: 24 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></div> All Systems Operational</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
