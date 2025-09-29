
import React from 'react';

interface LoaderProps {
  message: string;
}

export const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
      <p className="mt-6 text-xl font-semibold text-gray-300 tracking-wider">
        {message}
      </p>
      <p className="mt-2 text-gray-500">This may take a moment...</p>
    </div>
  );
};
