/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './store';
import { LanguageSelect } from './views/LanguageSelect';
import { Home } from './views/Home';
import { Result } from './views/Result';
import { Notebook } from './views/Notebook';
import { Study } from './views/Study';
import { Story } from './views/Story';
import { Layout } from './components/Layout';

const RequireLang = ({ children }: { children: React.ReactNode }) => {
  const { nativeLang, targetLang } = useApp();
  if (!nativeLang || !targetLang) {
    return <Navigate to="/lang" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/lang" element={<LanguageSelect />} />
          <Route path="/" element={<RequireLang><Layout /></RequireLang>}>
            <Route index element={<Home />} />
            <Route path="result" element={<Result />} />
            <Route path="notebook" element={<Notebook />} />
            <Route path="study" element={<Study />} />
            <Route path="story" element={<Story />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
