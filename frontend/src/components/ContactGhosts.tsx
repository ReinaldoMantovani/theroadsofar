'use client';
import React from 'react';

export const ContactGhosts: React.FC = () => {
  return (
    <div aria-hidden className="contact-ghosts pointer-events-none">
      <svg className="ghost-person gp1" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="g1" cx="40%" cy="30%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="60%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="60" rx="36" ry="44" fill="url(#g1)" />
        <path d="M20 130 Q60 160 100 130 Q140 100 180 130 L180 170 Q120 190 60 170 Q20 150 20 130Z" fill="rgba(255,255,255,0.08)" />
      </svg>

      <svg className="ghost-person gp2" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="60" cy="60" rx="30" ry="36" fill="rgba(255,255,255,0.12)" />
        <path d="M10 140 Q60 170 110 140 Q150 110 190 140 L190 180 Q130 200 70 180 Q25 160 10 140Z" fill="rgba(255,255,255,0.06)" />
      </svg>

      <div className="vulto v1" />
      <div className="vulto v2" />
      <div className="vulto v3" />

    </div>
  );
};

export default ContactGhosts;
