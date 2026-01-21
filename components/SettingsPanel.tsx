
import React, { useState, useRef } from 'react';
import { PDFDocument, DocCategory, RemoteSource, ThemeMode } from '../types';

interface SettingsPanelProps {
  documents: PDFDocument[];
  remoteSources: RemoteSource[];
  theme: ThemeMode;
  onThemeToggle: () => void;
  onUpload: (files: File[], category: DocCategory) => void;
  onAddRemote: (url: string) => void;
  onRemoveDoc: (id: string) => void;
  onRemoveRemote: (id: string) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  documents, 
  remoteSources, 
  theme,
  onThemeToggle,
  onUpload, 
  onAddRemote, 
  onRemoveDoc, 
  onRemoveRemote,
  onClose 
}) => {
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onAddRemote(urlInput.trim());
      setUrlInput('');
    }
  };

  return (
    <div className={`w-80 md:w-96 flex flex-col h-full shadow-2xl transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-900 text-zinc-300 border-r border-zinc-800' : 'bg-white text-slate-600 border-r border-slate-200'}`}>
      <div className="p-6 flex items-center justify-between border-b border-zinc-800/10 dark:border-zinc-100/10">
        <h2 className="text-lg font-black tracking-tighter uppercase flex items-center gap-2">
          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
          Tetapan Sistem
        </h2>
        <button onClick={onClose} className="p-2 hover:bg-zinc-500/10 rounded-full transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-10 pb-20">
        {/* General Settings: Theme Toggle */}
        <section>
          <h3 className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em] mb-4">Paparan</h3>
          <div className={`flex items-center justify-between p-4 rounded-2xl border ${theme === 'dark' ? 'bg-zinc-800/50 border-zinc-700' : 'bg-slate-50 border-slate-100'}`}>
            <div className="flex items-center gap-3">
              {theme === 'dark' ? (
                <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              ) : (
                <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              )}
              <span className="text-sm font-bold">Mod Gelap</span>
            </div>
            <button 
              onClick={onThemeToggle}
              className={`w-12 h-6 rounded-full relative transition-all ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${theme === 'dark' ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>
        </section>

        {/* Knowledge Hub: Hyperlinks */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em]">Knowledge Hub (Links)</h3>
          </div>
          <form onSubmit={handleSubmitUrl} className="space-y-3 mb-4">
            <input 
              type="url" 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://pautan-ebook.com" 
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 placeholder-zinc-600' : 'bg-white border-slate-200 placeholder-slate-400'}`}
            />
            <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black py-3.5 rounded-xl transition-all shadow-xl shadow-indigo-600/10">
              DAFTAR SUMBER CRAWL
            </button>
          </form>

          <div className="space-y-2">
            {remoteSources.map(s => (
              <div key={s.id} className={`flex items-center justify-between p-3 rounded-xl border group transition-all ${theme === 'dark' ? 'bg-zinc-800/40 border-zinc-700/50' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center gap-3 truncate">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[11px] truncate font-medium">{s.url}</span>
                </div>
                <button onClick={() => onRemoveRemote(s.id)} className="p-1 text-zinc-500 hover:text-red-500 transition-colors">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Knowledge Hub: PDF Documents */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em]">Dokumen PDF</h3>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="text-[10px] font-black text-indigo-500 hover:underline"
            >
              + MUAT NAIK
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" multiple onChange={(e) => e.target.files && onUpload(Array.from(e.target.files), 'PDS')} />
          </div>
          
          <div className="space-y-2">
            {documents.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-zinc-700/20 rounded-2xl text-[10px] uppercase font-bold text-zinc-500">
                Tiada PDF aktif
              </div>
            )}
            {documents.map(doc => (
              <div key={doc.id} className={`flex items-center justify-between p-3 rounded-xl border group ${theme === 'dark' ? 'bg-zinc-800/40 border-zinc-700/50' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center gap-3 truncate">
                   <svg className="w-4 h-4 text-indigo-400" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" /></svg>
                   <span className="text-[11px] truncate">{doc.name}</span>
                </div>
                <button onClick={() => onRemoveDoc(doc.id)} className="p-1 text-zinc-500 hover:text-red-500 transition-colors">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className={`p-6 border-t ${theme === 'dark' ? 'border-zinc-800' : 'border-slate-100'}`}>
        <div className="flex items-center justify-between">
           <div className="flex items-center space-x-2 text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">
             <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
             <span>Crawl Engine Active</span>
           </div>
           <span className="text-[10px] text-zinc-600 font-mono">v3.0.0</span>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
