
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { Loader } from './components/Loader';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { extractFramesFromVideo } from './utils/videoHelper';
import { identifyGame, analyzeGameplay } from './services/geminiService';
import type { AnalysisResult } from './types';

const App: React.FC = () => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [gameName, setGameName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = useCallback(async (videoFile: File) => {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setGameName('');

    try {
      setProgressMessage('Extracting frames from video...');
      const frames = await extractFramesFromVideo(videoFile, 8);
      if (frames.length === 0) {
        throw new Error('Could not extract frames from the video. The file might be corrupted or in an unsupported format.');
      }

      setProgressMessage('Identifying your game...');
      const identifiedGame = await identifyGame(frames[1]); // Use second frame for identification
      if (identifiedGame.toLowerCase() === 'unknown') {
        setGameName('Unknown Game');
      } else {
        setGameName(identifiedGame);
      }
      
      setProgressMessage(`Analyzing ${identifiedGame} gameplay...`);
      const analysisResult = await analyzeGameplay(frames, identifiedGame);
      setAnalysis(analysisResult);

    } catch (e: unknown) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  }, []);
  
  const handleReset = () => {
    setAnalysis(null);
    setGameName('');
    setIsLoading(false);
    setError(null);
    setProgressMessage('');
  };

  const renderContent = () => {
    if (isLoading) {
      return <Loader message={progressMessage} />;
    }
    if (error) {
      return (
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Analysis Failed</h2>
          <p className="text-gray-400 mb-6 max-w-lg mx-auto">{error}</p>
          <button
            onClick={handleReset}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
          >
            Try Again
          </button>
        </div>
      );
    }
    if (analysis) {
      return <AnalysisDisplay analysis={analysis} gameName={gameName} onReset={handleReset} />;
    }
    return <FileUpload onFileUpload={handleAnalysis} />;
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <Header />
      <main className="w-full max-w-5xl flex-grow flex items-center justify-center">
        {renderContent()}
      </main>
      <footer className="text-center py-4 mt-8">
         <p className="text-gray-500 text-sm">Powered by Gemini</p>
      </footer>
    </div>
  );
};

export default App;
