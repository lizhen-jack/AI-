import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../store';
import { motion } from 'motion/react';
import { AudioButton } from '../components/AudioButton';

export const Study = () => {
  const { notebook } = useApp();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (notebook.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-4">
        <p className="text-slate-500 mb-4">笔记本里还没有词汇哦</p>
        <button onClick={() => navigate(-1)} className="px-6 py-2 bg-blue-600 text-white rounded-full">返回</button>
      </div>
    );
  }

  const currentCard = notebook[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % notebook.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + notebook.length) % notebook.length);
    }, 150);
  };

  return (
    <div className="h-full flex flex-col pt-4">
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-full">
          <ArrowLeft size={24} />
        </button>
        <span className="font-bold text-slate-400">
          {currentIndex + 1} / {notebook.length}
        </span>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center perspective-1000">
        <div 
          className="w-full max-w-sm aspect-[3/4] relative cursor-pointer"
          onClick={() => setIsFlipped(!isFlipped)}
          style={{ perspective: 1000 }}
        >
          <motion.div
            className="w-full h-full absolute top-0 left-0 preserve-3d"
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front */}
            <div 
              className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center justify-center p-6"
              style={{ backfaceVisibility: 'hidden' }}
            >
              {currentCard.imageUrl && (
                <div className="w-40 h-40 rounded-2xl overflow-hidden mb-8 shadow-inner">
                  <img src={currentCard.imageUrl} alt={currentCard.word} className="w-full h-full object-cover" />
                </div>
              )}
              <h2 className="text-4xl font-black text-slate-800 text-center">{currentCard.word}</h2>
              <p className="text-slate-400 mt-4 text-sm">点击翻转</p>
            </div>

            {/* Back */}
            <div 
              className="absolute w-full h-full backface-hidden bg-blue-600 text-white rounded-3xl shadow-xl flex flex-col p-8 overflow-y-auto"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-3xl font-bold">{currentCard.word}</h2>
                <div onClick={e => e.stopPropagation()}>
                  <AudioButton text={currentCard.word} />
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="text-blue-200 text-sm font-bold uppercase tracking-wider mb-2">释义</h3>
                <p className="text-lg leading-relaxed">{currentCard.explanation}</p>
              </div>

              <div>
                <h3 className="text-blue-200 text-sm font-bold uppercase tracking-wider mb-2">例句</h3>
                <div className="space-y-4">
                  {currentCard.examples.map((ex, i) => (
                    <div key={i} className="bg-blue-700/50 p-3 rounded-xl">
                      <p className="font-medium mb-1">{ex.target}</p>
                      <p className="text-blue-200 text-sm">{ex.native}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex justify-center items-center gap-8 mt-8 mb-4">
        <button 
          onClick={handlePrev}
          className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-slate-600 hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ChevronLeft size={28} />
        </button>
        <button 
          onClick={handleNext}
          className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-slate-600 hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ChevronRight size={28} />
        </button>
      </div>
    </div>
  );
};
