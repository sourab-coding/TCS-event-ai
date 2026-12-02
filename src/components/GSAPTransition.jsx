import React, { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';

export const GSAPTransition = ({ children }) => {
  const location = useLocation();
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    if (containerRef.current) {
      // Find all main blocks/cards within the new route
      const elements = containerRef.current.children;
      
      // Kill any active tweens to prevent memory leaks or conflict
      gsap.killTweensOf(elements);
      
      // Reset opacity before animating
      gsap.set(elements, { opacity: 0, y: 20 });
      
      // Staggered fade in + slide up
      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'opacity,transform' // Clean up animation styles without deleting component inline styles
      });
    }
  }, [location.pathname]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {children}
    </div>
  );
};

export default GSAPTransition;
