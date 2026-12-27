import React from 'react';
import { useNavigate } from 'react-router-dom';

const UnhandledError = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
        <h2 className="text-2xl font-bold mb-3 text-gray-800">Error</h2>
        <p className="text-gray-600 mb-6">
          Sorry! We just encountered an unexpected error.
        </p>
        <button
          className="py-2 px-4 rounded-md text-white bg-blue-600 hover:bg-blue-700"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default UnhandledError;
