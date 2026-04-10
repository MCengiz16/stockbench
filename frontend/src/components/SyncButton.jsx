import React, { useState } from 'react';
import { api } from '../api';
import Toast from './Toast';

export default function SyncButton() {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  async function handleSync() {
    setLoading(true);
    try {
      await api.syncAll();
      setToast({ message: 'Sync complete', type: 'success' });
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={handleSync}
        disabled={loading}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-60"
      >
        {loading ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 9a9 9 0 0115 0M20 15a9 9 0 01-15 0"/>
          </svg>
        )}
        {loading ? 'Syncing...' : 'Sync Now'}
      </button>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </>
  );
}
