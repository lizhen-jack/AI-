import React, { createContext, useContext, useState, useEffect } from 'react';
import { NotebookItem } from './types';

interface AppState {
  nativeLang: string;
  targetLang: string;
  notebook: NotebookItem[];
  setNativeLang: (lang: string) => void;
  setTargetLang: (lang: string) => void;
  addToNotebook: (item: NotebookItem) => void;
  removeFromNotebook: (id: string) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [nativeLang, setNativeLang] = useState(localStorage.getItem('nativeLang') || '');
  const [targetLang, setTargetLang] = useState(localStorage.getItem('targetLang') || '');
  const [notebook, setNotebook] = useState<NotebookItem[]>(() => {
    const saved = localStorage.getItem('notebook');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('nativeLang', nativeLang);
  }, [nativeLang]);

  useEffect(() => {
    localStorage.setItem('targetLang', targetLang);
  }, [targetLang]);

  useEffect(() => {
    localStorage.setItem('notebook', JSON.stringify(notebook));
  }, [notebook]);

  const addToNotebook = (item: NotebookItem) => {
    setNotebook(prev => {
      if (prev.find(i => i.word === item.word)) return prev;
      return [item, ...prev];
    });
  };

  const removeFromNotebook = (id: string) => {
    setNotebook(prev => prev.filter(i => i.id !== id));
  };

  return (
    <AppContext.Provider value={{ nativeLang, targetLang, notebook, setNativeLang, setTargetLang, addToNotebook, removeFromNotebook }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
