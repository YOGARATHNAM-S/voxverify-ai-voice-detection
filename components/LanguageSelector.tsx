
import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  selected: Language;
  onSelect: (lang: Language) => void;
}

const languages: Language[] = ['English', 'Tamil', 'Hindi', 'Malayalam', 'Telugu'];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selected, onSelect }) => {
  return (
    <div className="flex flex-wrap gap-3 justify-center mb-8">
      {languages.map((lang) => (
        <button
          key={lang}
          onClick={() => onSelect(lang)}
          className={`px-6 py-3 rounded-2xl transition-all duration-500 font-bold text-xs uppercase tracking-widest border ${
            selected === lang
              ? 'bg-orange-500 text-white border-orange-400 shadow-[0_10px_20px_rgba(249,115,22,0.2)] scale-105'
              : 'bg-white/50 dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-700 dark:hover:text-slate-300 shadow-sm'
          }`}
        >
          {lang}
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;
