
import React from 'react';
import { PDFDocument, RemoteSource, ThemeMode } from '../types';

interface ReadingViewProps {
  documents: PDFDocument[];
  remoteSources: RemoteSource[];
  theme: ThemeMode;
  onOpenDoc: (doc: PDFDocument) => void;
}

const ReadingView: React.FC<ReadingViewProps> = ({ documents, remoteSources, theme, onOpenDoc }) => {
  return (
    <div className="h-full overflow-y-auto px-6 pt-4 pb-32 space-y-6 custom-scrollbar animate-fade-in">
      {/* Goal Card Style */}
      <section className="bg-gradient-to-br from-indigo-400 to-purple-500 rounded-[2rem] p-6 text-white shadow-xl shadow-indigo-200 dark:shadow-none">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-2xl font-black tracking-tighter">Goal</h3>
            <p className="text-sm opacity-80 font-medium">Reading Progress</p>
          </div>
          <div className="text-3xl font-black opacity-40">0%</div>
        </div>
        <div className="w-full bg-white/20 h-2.5 rounded-full mb-3">
          <div className="bg-white h-full rounded-full" style={{ width: '5%' }}></div>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">0 / {documents.length} dokumen dibaca</p>
        <button className="w-full mt-6 bg-zinc-900 text-white font-black py-4 rounded-2xl shadow-lg active:scale-95 transition-all">
          Mula Membaca
        </button>
      </section>

      {/* Ramadan Warm Up Style Cards (PDFs) */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Pustaka Dokumen</h3>
        {documents.length === 0 && (
          <div className={`p-10 rounded-[2rem] border-2 border-dashed text-center flex flex-col items-center justify-center space-y-4 ${theme === 'dark' ? 'border-zinc-800 text-zinc-700' : 'border-slate-200 text-slate-300'}`}>
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253" /></svg>
            <p className="text-sm font-bold">Tiada dokumen dimuat naik</p>
          </div>
        )}
        {documents.map((doc) => (
          <div 
            key={doc.id}
            onClick={() => onOpenDoc(doc)}
            className="group relative overflow-hidden bg-zinc-900 rounded-[1.5rem] p-6 text-white shadow-xl transition-all active:scale-[0.98] cursor-pointer"
          >
            <div className="absolute top-0 right-0 p-4">
               <svg className="w-8 h-8 text-blue-400 opacity-80" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.657 15.657a1 1 0 001.414-1.414l-.707-.707a1 1 0 10-1.414 1.414l.707.707zM16 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1z" /></svg>
            </div>
            <h4 className="text-lg font-black tracking-tighter truncate pr-10">{doc.name}</h4>
            <p className="text-xs opacity-60 mt-1">Deep Analysis Ready</p>
            <div className="mt-8 flex items-center space-x-2">
               <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full border-2 border-zinc-900 bg-indigo-500"></div>
                  <div className="w-6 h-6 rounded-full border-2 border-zinc-900 bg-purple-500"></div>
               </div>
               <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Active Source</span>
            </div>
            <div className="mt-4 w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
               <div className="bg-blue-400 h-full w-0 group-hover:w-full transition-all duration-1000"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Link Cards */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Pautan Terpaut</h3>
        {remoteSources.map((source) => (
          <div key={source.id} className="bg-white dark:bg-zinc-900 p-5 rounded-[1.5rem] shadow-lg border border-slate-100 dark:border-zinc-800 flex items-center justify-between">
            <div className="flex items-center space-x-4">
               <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl flex items-center justify-center text-indigo-500">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
               </div>
               <div className="max-w-[180px]">
                  <h5 className="text-sm font-black truncate dark:text-zinc-200">{source.url}</h5>
                  <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Crawling Active</p>
               </div>
            </div>
            <button className="text-[10px] font-black bg-slate-100 dark:bg-zinc-800 px-3 py-2 rounded-lg text-slate-500">
              VIEW
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReadingView;
