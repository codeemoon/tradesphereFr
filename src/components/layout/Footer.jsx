import React from 'react';
import { HelpCircle, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 flex flex-col sm:flex-row items-center justify-between text-[11px] sm:text-xs text-slate-500 gap-2 sm:gap-3">
      <div className="font-medium text-slate-400 text-center sm:text-left">
        © 2026 TradeSphere Enterprise Edition.
      </div>
      <div className="flex items-center flex-wrap justify-center gap-3 sm:gap-6 font-medium">
        <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors">
          Privacy
        </a>
        <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors">
          Terms
        </a>
        <a href="#help" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          Help
        </a>
        <a href="#security" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-slate-400" />
          Security
        </a>
      </div>
    </footer>
  );
}
