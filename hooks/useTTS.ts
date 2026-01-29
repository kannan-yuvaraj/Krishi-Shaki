import { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { decode, decodeAudioData } from '../utils/audio';

type TTSStatus = 'idle' | 'loading' | 'playing';

// FIX: Added a return statement to the hook and completed the implementation.
// The original code was incomplete, causing the hook to return 'void' and leading to downstream errors.
export const useTTS = () => {
  const [status, setStatus] = useState<TTSStatus>('idle');
  const [activeId, setActiveId] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Lazy initialization of AudioContext
  const getAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000,
      });
    }
    return audioContextRef.current;
  };

  const stop = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    setStatus('idle');
    setActiveId(null);
  }, []);

  const speak = useCallback(async (text: string, id: string) => {
    // Stop any currently playing audio before starting a new one
    if (status === 'playing' || status === 'loading') {
      stop();
    }
    
    // If the same text is requested again, just play, don't re-fetch (future optimization)
    // For now, we always re-fetch.

    setStatus('loading');
    setActiveId(id);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const audioCtx = getAudioContext();
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (base64Audio && audioCtx) {
        const audioBuffer = await decodeAudioData(
          decode(base64Audio),
          audioCtx,
          24000,
          1
        );
        
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioCtx.destination);
        source.start();

        sourceRef.current = source;
        setStatus('playing');
        
        source.onended = () => {
          // Check if this is still the active sound before stopping
          // This prevents a race condition where a new sound is started before the old one ends
          if (activeId === id) {
            stop();
          }
        };
      } else {
        throw new Error("No audio data received from API.");
      }
    } catch (error) {
      console.error("TTS Error:", error);
      setStatus('idle');
      setActiveId(null);
    }
  }, [stop, status, activeId]);

  return { speak, stop, status, activeId };
};
