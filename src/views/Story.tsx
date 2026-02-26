import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, RefreshCw } from 'lucide-react';
import { useApp } from '../store';
import { generateStory } from '../services/ai';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';

export const Story = () => {
  const { notebook, nativeLang, targetLang } = useApp();
  const navigate = useNavigate();
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStory = async () => {
    if (notebook.length === 0) return;
    setLoading(true);
    try {
      // Pick up to 10 random words
      const words = [...notebook].sort(() => 0.5 - Math.random()).slice(0, 10).map(i => i.word);
      const result = await generateStory(words, nativeLang, targetLang);
      setStory(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStory();
  }, []);

  if (notebook.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-4">
        <p className="text-slate-500 mb-4">笔记本里还没有词汇哦</p>
        <button onClick={() => navigate(-1)} className="px-6 py-2 bg-blue-600 text-white rounded-full">返回</button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col pt-4">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-full">
          <ArrowLeft size={24} />
        </button>
        <h1 className="font-bold text-lg text-slate-800">故事记忆法</h1>
        <button 
          onClick={fetchStory} 
          disabled={loading}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-full disabled:opacity-50"
        >
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <Sparkles className="text-amber-400 w-12 h-12 animate-pulse" />
          <p className="text-slate-500 font-medium">AI 正在为你编织故事...</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 overflow-y-auto pb-8"
        >
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 prose prose-slate prose-p:leading-relaxed prose-headings:text-slate-800">
            <Markdown>{story}</Markdown>
          </div>
        </motion.div>
      )}
    </div>
  );
};
