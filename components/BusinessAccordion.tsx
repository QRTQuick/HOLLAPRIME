
import React, { useState } from 'react';

interface AccordionItemProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, icon, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-800/50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex items-center justify-between text-left focus:outline-none transition-all duration-200 active:bg-slate-800/30 px-2"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800/50 rounded-lg text-emerald-400">
            {icon}
          </div>
          <span className="font-semibold text-slate-100">{title}</span>
        </div>
        <svg
          className={`w-5 h-5 transition-transform duration-300 text-slate-500 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-[1000px] pb-6' : 'max-h-0'
        }`}
      >
        <div className="px-4 text-slate-400 text-sm leading-relaxed border-l-2 border-emerald-500/20 ml-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AccordionItem;
