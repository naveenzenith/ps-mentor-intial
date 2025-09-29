import React from 'react';
import { HistoryIcon } from './icons/HistoryIcon';

interface HeaderProps {
  onHistoryClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onHistoryClick }) => {
  return (
    <header className="w-full max-w-7xl text-center mb-8 sm:mb-12 relative">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
        PS Mentor
      </h1>
      <p className="mt-2 text-lg text-gray-400">
        Your personal AI coach for mastering gameplay.
      </p>
      <button 
        onClick={onHistoryClick}
        className="absolute top-0 right-0 p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full transition-colors duration-300"
        aria-label="View analysis history"
      >
        <HistoryIcon />
      </button>
    </header>
  );
};
