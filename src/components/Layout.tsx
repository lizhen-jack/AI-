import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, BookOpen } from 'lucide-react';

export const Layout = () => {
  const location = useLocation();
  
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      <main className="max-w-md mx-auto w-full min-h-screen bg-white shadow-xl relative overflow-hidden">
        <div className="h-full overflow-y-auto p-4 pb-24">
          <Outlet />
        </div>
        
        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-white border-t border-slate-100 flex justify-around items-center p-4 pb-safe">
          <Link to="/" className={`flex flex-col items-center gap-1 ${location.pathname === '/' ? 'text-blue-600' : 'text-slate-400'}`}>
            <Home size={24} />
            <span className="text-xs font-medium">查词</span>
          </Link>
          <Link to="/notebook" className={`flex flex-col items-center gap-1 ${location.pathname.includes('/notebook') ? 'text-blue-600' : 'text-slate-400'}`}>
            <BookOpen size={24} />
            <span className="text-xs font-medium">笔记本</span>
          </Link>
        </nav>
      </main>
    </div>
  );
};
