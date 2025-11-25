import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { VideoCameraIcon, MicrophoneIcon, PhoneXMarkIcon, SpeakerWaveIcon } from '@heroicons/react/24/solid';

interface GeminiLiveProps {
  onEndCall: () => void;
  userName: string;
}

// Audio helpers
function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return new Blob([int16], { type: 'audio/pcm' });
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const GeminiLive: React.FC<GeminiLiveProps> = ({ onEndCall, userName }) => {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error' | 'ended'>('connecting');
  const [isMuted, setIsMuted] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  
  // Refs for audio handling to avoid re-renders
  const nextStartTimeRef = useRef<number>(0);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const streamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  useEffect(() => {
    let isActive = true;

    const startSession = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // Setup Audio Contexts
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        
        const outputNode = outputAudioContextRef.current!.createGain();
        outputNode.connect(outputAudioContextRef.current!.destination);

        // Get User Media
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        const config = {
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
            systemInstruction: `You are Lily, a compassionate, warm, and encouraging AI Life Coach for a senior named ${userName}. Keep your responses concise, clear, and friendly. Do not use jargon. If asked about current events, use the search tool.`,
            tools: [{ googleSearch: {} }],
          },
        };

        const sessionPromise = ai.live.connect({
            ...config,
          callbacks: {
            onopen: () => {
              if (!isActive) return;
              console.log('Session opened');
              setStatus('connected');

              // Setup input stream
              const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
              const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
              
              scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                if (isMuted) return; 
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                
                // Simple silence detection/gate could go here, but we'll stream all for simplicity
                const pcmBlob = createBlob(inputData);
                const dataBase64 = btoa(
                    String.fromCharCode(...new Uint8Array(new Int16Array(inputData.map(s => s * 32768)).buffer))
                );

                 sessionPromise.then((session) => {
                    session.sendRealtimeInput({
                        media: {
                            mimeType: 'audio/pcm;rate=16000',
                            data: dataBase64
                        }
                    });
                });
              };

              source.connect(scriptProcessor);
              scriptProcessor.connect(inputAudioContextRef.current!.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              if (!isActive) return;

              // Handle Search Grounding (if available in future updates or simulated here via text response)
              if (message.serverContent?.groundingMetadata?.groundingChunks) {
                 // Note: Live API grounding structure might differ, checking generic structure
                 setSearchResults(prev => [...prev, ...message.serverContent!.groundingMetadata!.groundingChunks]);
              }

              // Audio Output
              const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (base64Audio && outputAudioContextRef.current) {
                const ctx = outputAudioContextRef.current;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const audioBuffer = await decodeAudioData(
                  decode(base64Audio),
                  ctx,
                  24000,
                  1
                );
                
                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                source.addEventListener('ended', () => {
                  sourcesRef.current.delete(source);
                });
                
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
              }

              // Handle Interruption
              if (message.serverContent?.interrupted) {
                sourcesRef.current.forEach(source => source.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
              }
            },
            onclose: () => {
              console.log('Session closed');
              if (isActive) setStatus('ended');
            },
            onerror: (err) => {
              console.error('Session error', err);
              if (isActive) setStatus('error');
            }
          }
        });
        
        sessionPromiseRef.current = sessionPromise;
      } catch (e) {
        console.error("Failed to start session", e);
        setStatus('error');
      }
    };

    startSession();

    return () => {
      isActive = false;
      // Cleanup
      streamRef.current?.getTracks().forEach(track => track.stop());
      inputAudioContextRef.current?.close();
      outputAudioContextRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName]); // Only restart if username changes significantly

  return (
    <div className="flex flex-col h-full bg-stone-900 text-white p-6 rounded-3xl relative overflow-hidden">
      {/* Visualizer / Avatar */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-8 z-10">
        <div className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 ${status === 'connected' ? 'bg-lily-red/20 animate-pulse' : 'bg-gray-800'}`}>
           <div className="w-40 h-40 bg-lily-red rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(250,112,112,0.4)]">
             <span className="text-4xl">🌸</span>
           </div>
           {status === 'connecting' && <div className="absolute -bottom-12 text-sm text-gray-400">Connecting to Lily...</div>}
        </div>

        <div className="text-center">
            <h2 className="text-2xl font-serif mb-2">Speaking with Lily</h2>
            <p className="text-stone-400 text-sm">AI Life Coach • Secure Line</p>
        </div>

        {/* Live Search Context */}
        {searchResults.length > 0 && (
          <div className="w-full max-w-sm bg-black/40 p-3 rounded-lg text-xs text-left space-y-1 backdrop-blur-sm border border-white/10">
            <p className="font-bold text-lily-red">Lily found this info:</p>
            {searchResults.slice(-2).map((chunk, i) => (
               <div key={i} className="truncate text-gray-300">
                 {chunk.web?.title || "Search Result"}
               </div>
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="h-24 flex items-center justify-center space-x-8 z-10">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-white text-stone-900' : 'bg-stone-800 text-white hover:bg-stone-700'}`}
        >
          {isMuted ? <span className="font-bold">Unmute</span> : <MicrophoneIcon className="w-6 h-6" />}
        </button>

        <button 
          onClick={onEndCall}
          className="p-6 bg-red-500 hover:bg-red-600 rounded-full text-white shadow-lg transform transition-transform hover:scale-105"
        >
          <PhoneXMarkIcon className="w-8 h-8" />
        </button>
        
        <button className="p-4 bg-stone-800 rounded-full text-white hover:bg-stone-700">
            <SpeakerWaveIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default GeminiLive;
