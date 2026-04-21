import React from 'react';

export default function Modal({ open, onClose, title, children, onConfirm, confirmText = 'Confirm', danger = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="card-static w-full max-w-md mx-4 p-5 animate-fade-up" onClick={e => e.stopPropagation()}>
        <h3 className="text-base font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <div className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>{children}</div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost text-sm">Cancel</button>
          {onConfirm && (
            <button onClick={onConfirm} className="text-sm font-medium text-white px-4 py-1.5 rounded-lg transition-colors"
              style={{ background: danger ? 'var(--danger)' : 'var(--primary)' }}>
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
