import { useNavigate } from 'react-router-dom';
import { BookOpen, Layers, PenTool, Trash2 } from 'lucide-react';
import { useApp } from '../store';
import { motion } from 'motion/react';

export const Notebook = () => {
  const { notebook, removeFromNotebook } = useApp();
  const navigate = useNavigate();

  return (
    <div className="pt-6">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">笔记本</h1>
      
      {notebook.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <button 
              onClick={() => navigate('/study')}
              className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-5 rounded-3xl shadow-md flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <Layers size={32} />
              <span className="font-bold">闪卡学习</span>
            </button>
            <button 
              onClick={() => navigate('/story')}
              className="bg-gradient-to-br from-amber-400 to-orange-500 text-white p-5 rounded-3xl shadow-md flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <PenTool size={32} />
              <span className="font-bold">编个故事</span>
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">已保存的词汇 ({notebook.length})</h2>
            {notebook.map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex items-center justify-between"
              >
                <div 
                  className="flex-1 cursor-pointer"
                  onClick={() => navigate(`/result?q=${encodeURIComponent(item.word)}`)}
                >
                  <h3 className="font-bold text-lg text-slate-800">{item.word}</h3>
                  <p className="text-slate-500 text-sm line-clamp-1">{item.explanation}</p>
                </div>
                <button 
                  onClick={() => removeFromNotebook(item.id)}
                  className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <BookOpen size={64} className="mb-4 opacity-20" />
          <p>笔记本空空如也</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-4 px-6 py-2 bg-blue-50 text-blue-600 rounded-full font-medium"
          >
            去查几个词吧
          </button>
        </div>
      )}
    </div>
  );
};
