import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { useApp } from '../store';
import { motion } from 'motion/react';

export const Home = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { targetLang } = useApp();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/result?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center pt-10">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-8"
      >
        <Sparkles className="text-blue-500 w-12 h-12" />
      </motion.div>
      
      <h1 className="text-3xl font-bold text-slate-800 mb-2">AI 趣味字典</h1>
      <p className="text-slate-500 mb-10">探索 {targetLang} 的奇妙世界</p>

      <form onSubmit={handleSearch} className="w-full relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入单词、短语或句子..."
          className="w-full pl-5 pr-14 py-5 rounded-3xl bg-slate-100 border-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg shadow-inner"
        />
        <button 
          type="submit"
          disabled={!query.trim()}
          className="absolute right-2 top-2 bottom-2 aspect-square bg-blue-600 text-white rounded-2xl flex items-center justify-center disabled:opacity-50 active:scale-95 transition-transform"
        >
          <Search size={24} />
        </button>
      </form>
      
      <div className="mt-12 w-full">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">试试这些</h3>
        <div className="flex flex-wrap gap-2">
          {['Serendipity', 'How are you doing?', 'Apple', 'Out of the blue'].map(suggestion => (
            <button
              key={suggestion}
              onClick={() => setQuery(suggestion)}
              className="px-4 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
