import React from 'react';
import { HelpCircle, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
      <div className="font-medium text-slate-400">
        © 2026 TradeSphere Enterprise Edition. All rights reserved.
      </div>
      <div className="flex items-center gap-6 font-medium">
        <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors">
          Privacy Policy
        </a>
        <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors">
          Terms of Service
        </a>
        <a href="#help" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          Help Center
        </a>
        <a href="#security" onClick={(e) => e.preventDefault()} className="hover:text-slate-800 transition-colors flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-slate-400" />
          Security
        </a>
      </div>
    </footer>
  );
}
