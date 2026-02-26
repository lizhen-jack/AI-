import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../store';
import { generateDictionaryEntry, generateImage, chatWithAI } from '../services/ai';
import { DictionaryEntry } from '../types';
import { AudioButton } from '../components/AudioButton';
import { motion } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';

export const Result = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const navigate = useNavigate();
  const { nativeLang, targetLang, notebook, addToNotebook, removeFromNotebook } = useApp();
  
  const [loading, setLoading] = useState(true);
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: string, text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const isSaved = notebook.some(item => item.word.toLowerCase() === query.toLowerCase());

  useEffect(() => {
    if (!query) {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await generateDictionaryEntry(query, nativeLang, targetLang);
        setEntry({ ...data, word: query });
        setLoading(false);
        
        // Fetch image in background
        setImageLoading(true);
        const imgUrl = await generateImage(query, data.explanation);
        if (imgUrl) {
          setEntry(prev => prev ? { ...prev, imageUrl: imgUrl } : null);
        }
        setImageLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    fetchData();
  }, [query, nativeLang, targetLang, navigate]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, chatOpen]);

  const handleSave = () => {
    if (!entry) return;
    if (isSaved) {
      const item = notebook.find(i => i.word.toLowerCase() === query.toLowerCase());
      if (item) removeFromNotebook(item.id);
    } else {
      addToNotebook({ ...entry, id: uuidv4(), timestamp: Date.now() });
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    const newHistory = [...chatHistory, { role: 'user', text: userMsg }];
    setChatHistory(newHistory);
    setChatLoading(true);

    try {
      const apiHistory = chatHistory.map(h => ({ role: h.role, parts: [{ text: h.text }] }));
      const response = await chatWithAI(query, apiHistory, userMsg, nativeLang);
      setChatHistory([...newHistory, { role: 'model', text: response }]);
    } catch (e) {
      console.error(e);
      setChatHistory([...newHistory, { role: 'model', text: '抱歉，我遇到了一点问题，请稍后再试。' }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">AI 正在为你解析...</p>
      </div>
    );
  }

  if (!entry) return <div className="p-4 text-center text-slate-500">解析失败，请重试。</div>;

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 sticky top-0 bg-white/80 backdrop-blur-md z-10 py-2">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-full">
          <ArrowLeft size={24} />
        </button>
        <button onClick={handleSave} className={`p-2 rounded-full ${isSaved ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:bg-slate-100'}`}>
          {isSaved ? <BookmarkCheck size={24} /> : <Bookmark size={24} />}
        </button>
      </div>

      {/* Word & Image */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-4xl font-black text-slate-900 leading-tight">{entry.word}</h1>
          <AudioButton text={entry.word} />
        </div>
        
        <div className="w-full aspect-square bg-slate-100 rounded-3xl overflow-hidden relative shadow-sm">
          {entry.imageUrl ? (
            <img src={entry.imageUrl} alt={entry.word} className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              {imageLoading ? (
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              ) : (
                <span className="text-slate-400">暂无图片</span>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Explanation */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
        <h2 className="text-lg font-bold text-slate-800 mb-2">释义</h2>
        <div className="bg-blue-50 text-blue-900 p-5 rounded-3xl text-lg leading-relaxed">
          {entry.explanation}
        </div>
      </motion.div>

      {/* Usage (Fun part) */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6">
        <h2 className="text-lg font-bold text-slate-800 mb-2">怎么用？</h2>
        <div className="bg-amber-50 text-amber-900 p-5 rounded-3xl leading-relaxed">
          {entry.usage}
        </div>
      </motion.div>

      {/* Examples */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-8">
        <h2 className="text-lg font-bold text-slate-800 mb-3">例句</h2>
        <div className="space-y-3">
          {entry.examples.map((ex, i) => (
            <div key={i} className="bg-white border border-slate-100 shadow-sm p-4 rounded-3xl">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="text-slate-800 font-medium mb-1">{ex.target}</p>
                  <p className="text-slate-500 text-sm">{ex.native}</p>
                </div>
                <AudioButton text={ex.target} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Chat FAB */}
      <div className="fixed bottom-24 right-4 z-20">
        <button 
          onClick={() => setChatOpen(!chatOpen)}
          className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 active:scale-95 transition-all"
        >
          <MessageCircle size={28} />
        </button>
      </div>

      {/* Chat Drawer */}
      {chatOpen && (
        <motion.div 
          initial={{ y: '100%' }} 
          animate={{ y: 0 }} 
          className="fixed inset-x-0 bottom-0 h-[70vh] bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-30 flex flex-col max-w-md mx-auto"
        >
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">和 AI 聊聊 "{entry.word}"</h3>
            <button onClick={() => setChatOpen(false)} className="text-slate-400 p-2">关闭</button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {chatHistory.length === 0 && (
              <div className="text-center text-slate-400 text-sm mt-4">
                有什么关于这个词的问题吗？比如：<br/>
                "它和 xxx 有什么区别？"<br/>
                "能再给我一个例句吗？"
              </div>
            )}
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white border border-slate-100 text-slate-800 rounded-bl-sm shadow-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-bl-sm shadow-sm flex gap-1">
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleChatSubmit} className="p-3 bg-white border-t border-slate-100 flex gap-2">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="输入你的问题..."
              className="flex-1 bg-slate-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button 
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
        </motion.div>
      )}
      
      {/* Backdrop for chat */}
      {chatOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 max-w-md mx-auto"
          onClick={() => setChatOpen(false)}
        />
      )}
    </div>
  );
};
