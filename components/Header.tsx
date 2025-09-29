
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full max-w-5xl text-center mb-8 sm:mb-12">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
        Gameplay Guru
      </h1>
      <p className="mt-2 text-lg text-gray-400">
        Upload your gameplay. Get AI coaching. Level up your skills.
      </p>
    </header>
  );
};
