import React from 'react';
import { Link } from 'react-router-dom';

const BottomBar = () => (
  <footer className="bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 transition-colors">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-lg flex items-center justify-center font-extrabold text-white text-xs">M</div>
            <span className="font-extrabold text-lg tracking-tight dark:text-white">MediSync</span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
            Modern healthcare appointment management. Book with confidence, manage with ease.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">Platform</h4>
          <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/directory" className="block hover:text-teal-500 transition-colors">Physicians</Link>
            <Link to="/visits" className="block hover:text-teal-500 transition-colors">Appointments</Link>
            <Link to="/signup" className="block hover:text-teal-500 transition-colors">Get Started</Link>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">Legal</h4>
          <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="block">Privacy Policy</span>
            <span className="block">Terms of Service</span>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 dark:border-slate-800 mt-8 pt-6 text-center text-xs text-slate-400 dark:text-slate-500">
        © {new Date().getFullYear()} MediSync. Developed by Kunwar, Sahil & Darshan.
      </div>
    </div>
  </footer>
);

export default BottomBar;
