import { useState } from 'react';
import { Volume2, Loader2 } from 'lucide-react';
import { generateTTS, playPCM } from '../services/ai';
import { useApp } from '../store';

export const AudioButton = ({ text, lang }: { text: string, lang?: string }) => {
  const [loading, setLoading] = useState(false);
  const { targetLang } = useApp();
  const language = lang || targetLang;

  const handlePlay = async () => {
    if (loading) return;
    setLoading(true);
    const audioData = await generateTTS(text, language);
    if (audioData) {
      playPCM(audioData);
    }
    setLoading(false);
  };

  return (
    <button 
      onClick={handlePlay}
      disabled={loading}
      className="p-2 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95 transition-all"
    >
      {loading ? <Loader2 size={20} className="animate-spin" /> : <Volume2 size={20} />}
    </button>
  );
};
