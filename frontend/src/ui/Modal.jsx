import React from 'react';

const Modal = ({ open, onClose, title, children, confirmLabel, onConfirm, danger }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md animate-scale-in border border-slate-100 dark:border-slate-700">
        <div className="p-6">
          {title && <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{title}</h3>}
          <div className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{children}</div>
        </div>
        <div className="flex justify-end gap-3 px-6 pb-5">
          <button onClick={onClose} className="btn-secondary text-sm !py-2 !px-4">Cancel</button>
          {onConfirm && (
            <button onClick={onConfirm}
              className={`text-sm font-semibold px-5 py-2 rounded-xl transition-all ${danger ? 'btn-danger' : 'btn-primary'}`}>
              {confirmLabel || 'Confirm'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
