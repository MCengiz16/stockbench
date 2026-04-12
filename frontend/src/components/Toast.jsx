import React, { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600',
  };

  return (
    <div
      className={`fixed left-4 right-4 md:left-auto md:right-6 md:w-auto z-[60] flex items-center gap-3 px-4 py-3 rounded-lg text-white shadow-lg ${colors[type]}`}
      style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
    >
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="text-white/80 hover:text-white text-xl leading-none flex-shrink-0 w-8 h-8 flex items-center justify-center">&times;</button>
    </div>
  );
}
