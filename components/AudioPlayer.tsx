import React, { useState, useEffect, useRef, useCallback } from 'react';
import { decode, decodeAudioData } from '../utils/audioUtils';
import { PlayIcon, PauseIcon } from './IconComponents';

interface AudioPlayerProps {
  audioData: string | null;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioData }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
      // Fix: Cast window to `any` to access vendor-prefixed `webkitAudioContext` without TypeScript errors.
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      } else {
        console.error("Web Audio API is not supported in this browser.");
      }
    }
  }, []);
  
  useEffect(() => {
    const decodeAndSetBuffer = async () => {
      if (audioData && audioContextRef.current) {
        try {
          setIsPlaying(false);
          if (sourceRef.current) {
            sourceRef.current.stop();
            sourceRef.current.disconnect();
            sourceRef.current = null;
          }
          const decodedBytes = decode(audioData);
          const buffer = await decodeAudioData(decodedBytes, audioContextRef.current, 24000, 1);
          setAudioBuffer(buffer);
        } catch (error) {
          console.error("Failed to decode audio data:", error);
          setAudioBuffer(null);
        }
      }
    };
    decodeAndSetBuffer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioData]);

  const togglePlayPause = useCallback(() => {
    if (!audioContextRef.current) return;

    if (isPlaying) {
      if (sourceRef.current) {
        sourceRef.current.stop();
      }
      setIsPlaying(false);
    } else if (audioBuffer) {
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      const newSource = audioContextRef.current.createBufferSource();
      newSource.buffer = audioBuffer;
      newSource.connect(audioContextRef.current.destination);
      newSource.onended = () => {
        setIsPlaying(false);
        sourceRef.current = null;
      };
      newSource.start(0);
      sourceRef.current = newSource;
      setIsPlaying(true);
    }
  }, [isPlaying, audioBuffer]);

  if (!audioBuffer) {
    return null;
  }

  return (
    <div className="flex items-center justify-center p-4 bg-slate-800/50 rounded-lg">
      <button
        onClick={togglePlayPause}
        className="flex items-center justify-center w-16 h-16 bg-teal-500 text-white rounded-full hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-teal-500 transition-all duration-200 ease-in-out transform hover:scale-105"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
      </button>
    </div>
  );
};

export default AudioPlayer;