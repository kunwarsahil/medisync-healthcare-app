import React from 'react';

const Badge = ({ children, className = '' }) => (
  <span className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full ${className}`}>
    {children}
  </span>
);

export default Badge;
