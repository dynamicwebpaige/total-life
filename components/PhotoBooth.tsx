import React, { useRef, useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { CameraIcon, SparklesIcon, XMarkIcon } from '@heroicons/react/24/solid';
import { PhotoMode } from '../types';

interface PhotoBoothProps {
  onClose: () => void;
}

const PhotoBooth: React.FC<PhotoBoothProps> = ({ onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mode, setMode] = useState<PhotoMode>(PhotoMode.LOCATION);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (e) {
      console.error("Camera error", e);
    }
  };

  React.useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const data = canvas.toDataURL('image/jpeg');
      setPhoto(data);
    }
  };

  const generateMagic = async () => {
    if (!photo) return;
    setLoading(true);
    setGeneratedImage(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = photo.split(',')[1];

      let prompt = "Edit this image to make the person look happier.";
      if (mode === PhotoMode.LOCATION) {
        prompt = "Edit this image to place the person in a beautiful, calm japanese garden with cherry blossoms. Keep the person realistic.";
      } else if (mode === PhotoMode.FAMILY) {
        prompt = "Edit this image to add a friendly golden retriever dog sitting next to the person.";
      } else if (mode === PhotoMode.HOLIDAY) {
        prompt = "Edit this image to make the person wearing a cozy red holiday sweater and a santa hat. Add snow in the background.";
      }

      // Using gemini-2.5-flash-image for editing capabilities
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
            { text: prompt }
          ]
        }
      });

      // Extract image from response
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setGeneratedImage(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (e) {
      console.error(e);
      alert("Oops! Lily couldn't paint that picture right now.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPhoto(null);
    setGeneratedImage(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-4 border-b flex justify-between items-center bg-lily-bg">
          <h3 className="font-serif text-xl text-lily-text">Lily's Memory Lane</h3>
          <button onClick={onClose}><XMarkIcon className="w-6 h-6 text-gray-500 hover:text-red-500" /></button>
        </div>

        <div className="flex-1 bg-gray-100 relative overflow-y-auto p-4 flex flex-col items-center">
          
          {!photo ? (
            <div className="relative w-full aspect-[4/3] bg-black rounded-lg overflow-hidden shadow-inner">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <button 
                onClick={takePhoto}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <div className="w-6 h-6 bg-lily-red rounded-full ring-4 ring-offset-2 ring-lily-red" />
              </button>
            </div>
          ) : (
            <div className="space-y-6 w-full">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <p className="text-center mb-2 font-bold text-gray-500 text-sm">Original</p>
                    <img src={photo} alt="Original" className="w-full rounded-lg shadow-md" />
                </div>
                <div>
                     <p className="text-center mb-2 font-bold text-lily-red text-sm">✨ Lily's Magic</p>
                    {loading ? (
                        <div className="w-full h-full min-h-[200px] flex items-center justify-center bg-gray-200 rounded-lg animate-pulse">
                            <span className="text-gray-500 font-serif italic">Painting...</span>
                        </div>
                    ) : generatedImage ? (
                        <img src={generatedImage} alt="Magic" className="w-full rounded-lg shadow-md ring-2 ring-lily-red/50" />
                    ) : (
                        <div className="w-full h-full min-h-[200px] flex items-center justify-center bg-gray-200 rounded-lg text-center p-4">
                            <span className="text-gray-400 text-sm">Choose a style below to transform your photo!</span>
                        </div>
                    )}
                </div>
              </div>

              {!generatedImage && !loading && (
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-center mb-3 font-serif text-lily-text">How should we reimagine this?</p>
                    <div className="grid grid-cols-3 gap-2">
                        <button 
                            onClick={() => setMode(PhotoMode.LOCATION)}
                            className={`p-3 rounded-lg text-sm font-medium transition-colors ${mode === PhotoMode.LOCATION ? 'bg-lily-red text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                        >
                            Travel 🌸
                        </button>
                        <button 
                            onClick={() => setMode(PhotoMode.FAMILY)}
                            className={`p-3 rounded-lg text-sm font-medium transition-colors ${mode === PhotoMode.FAMILY ? 'bg-lily-red text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                        >
                            Puppy 🐶
                        </button>
                        <button 
                            onClick={() => setMode(PhotoMode.HOLIDAY)}
                            className={`p-3 rounded-lg text-sm font-medium transition-colors ${mode === PhotoMode.HOLIDAY ? 'bg-lily-red text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                        >
                            Holiday 🎄
                        </button>
                    </div>
                    <button 
                        onClick={generateMagic}
                        className="w-full mt-4 py-3 bg-gradient-to-r from-lily-red to-lily-red-dark text-white rounded-lg font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                        <SparklesIcon className="w-5 h-5" />
                        Create Magic
                    </button>
                  </div>
              )}
              
              {generatedImage && (
                 <button onClick={reset} className="w-full py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                    Take Another Photo
                 </button>
              )}
            </div>
          )}
          
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
};

export default PhotoBooth;
