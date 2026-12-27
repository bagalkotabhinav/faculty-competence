import React from 'react';

const Loading = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
    <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" />
    <p className="text-sm font-medium text-slate-500">Loading…</p>
  </div>
);

export default Loading;
