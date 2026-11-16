'use client';
import React from 'react';

export const Ghosts: React.FC = () => {
  return (
    <div aria-hidden className="ghosts-wrapper pointer-events-none">
      <div className="ghost g1" />
      <div className="ghost g2" />
      <div className="ghost g3" />
      <div className="ghost g4" />
    </div>
  );
};

export default Ghosts;
