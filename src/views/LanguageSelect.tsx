import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { LANGUAGES } from '../types';
import { motion } from 'motion/react';

export const LanguageSelect = () => {
  const { nativeLang, targetLang, setNativeLang, setTargetLang } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(nativeLang ? 2 : 1);

  const handleNext = () => {
    if (step === 1 && nativeLang) setStep(2);
    else if (step === 2 && targetLang) navigate('/');
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md"
      >
        <h1 className="text-2xl font-bold text-center mb-2">
          {step === 1 ? '你的母语是？' : '你想学习什么语言？'}
        </h1>
        <p className="text-slate-500 text-center mb-8 text-sm">
          {step === 1 ? '选择你最熟悉的语言' : '开启你的语言学习之旅'}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-8">
          {LANGUAGES.map(lang => {
            const isSelected = step === 1 ? nativeLang === lang : targetLang === lang;
            return (
              <button
                key={lang}
                onClick={() => step === 1 ? setNativeLang(lang) : setTargetLang(lang)}
                className={`p-4 rounded-2xl border-2 transition-all font-medium ${
                  isSelected 
                    ? 'border-blue-500 bg-blue-50 text-blue-700' 
                    : 'border-slate-100 hover:border-blue-200 text-slate-700'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleNext}
          disabled={step === 1 ? !nativeLang : !targetLang}
          className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-transform"
        >
          {step === 1 ? '下一步' : '开始探索'}
        </button>
      </motion.div>
    </div>
  );
};
