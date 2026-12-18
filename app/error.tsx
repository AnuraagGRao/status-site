'use client';

import React from 'react';
import { CircleAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorBoundaryProps) {
  React.useEffect(() => {
    // Log the error to an error tracking service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#090B0D] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-[#111416] rounded-xl border border-[#303632] p-8">
        <div className="text-center">
          <CircleAlert className="w-8 h-8 text-[#E39A91] mx-auto mb-4" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-white mb-4">Something went wrong</h1>
          <p className="text-gray-400 text-sm mb-6">
            We couldn&apos;t load this page. You can try again.
          </p>
          
          {process.env.NODE_ENV === 'development' && (
            <details className="mb-6 text-left">
              <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-400 mb-2">
                Error details (development only)
              </summary>
              <pre className="bg-gray-900/50 text-red-400 text-xs p-3 rounded overflow-auto max-h-32">
                {error.message}
              </pre>
            </details>
          )}
          
          <button
            onClick={() => reset()}
            className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
