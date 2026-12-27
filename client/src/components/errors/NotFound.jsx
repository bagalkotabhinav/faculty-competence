import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600">
          <Compass className="h-7 w-7" />
        </span>
        <h2 className="mt-5 text-xl font-semibold text-slate-900">Page not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          Sorry! We couldn't find the page you're looking for.
        </p>
        <button className="btn btn-primary mt-6" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default NotFound;
