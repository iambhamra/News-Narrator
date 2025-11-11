
import React, { useState, useCallback } from 'react';
import { AppState, VoiceOption } from './types';
import { AVAILABLE_VOICES } from './constants';
import { generateSummary, generateSpeech } from './services/geminiService';
import AudioPlayer from './components/AudioPlayer';
import { SparklesIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.Idle);
  const [articleText, setArticleText] = useState<string>('');
  const [personalizationPrompt, setPersonalizationPrompt] = useState<string>('Summarize this for a busy professional on their commute.');
  const [selectedVoice, setSelectedVoice] = useState<string>(AVAILABLE_VOICES[0].value);
  const [summaryText, setSummaryText] = useState<string>('');
  const [audioData, setAudioData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!articleText.trim()) {
      setError('Please paste an article to summarize.');
      return;
    }
    setError(null);
    setAudioData(null);
    setSummaryText('');
    
    try {
      setAppState(AppState.Summarizing);
      const summary = await generateSummary(articleText, personalizationPrompt);
      setSummaryText(summary);

      setAppState(AppState.GeneratingAudio);
      const audio = await generateSpeech(summary, selectedVoice);
      setAudioData(audio);

      setAppState(AppState.Ready);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState(AppState.Error);
    }
  }, [articleText, personalizationPrompt, selectedVoice]);

  const isLoading = appState === AppState.Summarizing || appState === AppState.GeneratingAudio;
  const isFormDisabled = isLoading;

  const loadingMessage = appState === AppState.Summarizing 
    ? "Crafting your personalized summary..." 
    : "Generating audio narration...";

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col items-center p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
            News Narrator
          </h1>
          <p className="mt-2 text-slate-400 text-lg">Your news, your way, your voice.</p>
        </header>

        <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700 space-y-6">
          <div>
            <label htmlFor="article" className="block text-sm font-medium text-slate-300 mb-2">
              Paste your news article here
            </label>
            <textarea
              id="article"
              value={articleText}
              onChange={(e) => setArticleText(e.target.value)}
              disabled={isFormDisabled}
              className="w-full h-48 p-4 bg-slate-900 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 resize-y disabled:opacity-50"
              placeholder="Start by pasting the full text of a news article..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-slate-300 mb-2">
                Personalization Style
              </label>
              <input
                id="prompt"
                type="text"
                value={personalizationPrompt}
                onChange={(e) => setPersonalizationPrompt(e.target.value)}
                disabled={isFormDisabled}
                className="w-full p-3 bg-slate-900 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 disabled:opacity-50"
                placeholder="e.g., Explain it like I'm five..."
              />
            </div>
            <div>
              <label htmlFor="voice" className="block text-sm font-medium text-slate-300 mb-2">
                Narration Voice
              </label>
              <select
                id="voice"
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                disabled={isFormDisabled}
                className="w-full p-3 bg-slate-900 border border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 appearance-none disabled:opacity-50"
                style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
              >
                {AVAILABLE_VOICES.map((voice: VoiceOption) => (
                  <option key={voice.value} value={voice.value}>
                    {voice.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isFormDisabled || !articleText}
            className="w-full flex items-center justify-center gap-2 text-lg font-semibold py-3 px-6 bg-teal-600 text-white rounded-lg hover:bg-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-500/50 transition-all duration-300 ease-in-out disabled:bg-slate-600 disabled:cursor-not-allowed transform hover:scale-[1.02] disabled:hover:scale-100"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {loadingMessage}
              </>
            ) : (
              <>
                <SparklesIcon className="w-6 h-6" />
                Generate Audio Summary
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">
            <strong>Error:</strong> {error}
          </div>
        )}

        {appState === AppState.Ready && (
          <div className="bg-slate-800/50 p-6 rounded-2xl shadow-lg border border-slate-700 space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-teal-400">Your Summary</h2>
            <AudioPlayer audioData={audioData} />
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{summaryText}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
