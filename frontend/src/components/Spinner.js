import React from 'react';

export default function Spinner() {
  return (
    <div className="flex justify-center py-8">
      <div className="w-7 h-7 rounded-full animate-spin" style={{ border: '3px solid var(--card-border)', borderTopColor: 'var(--primary)' }} />
    </div>
  );
}
