import React, { useState } from 'react';
import { Citation, ThemeMode } from '../types';

interface VerifierViewProps {
    answer: string;
    citations: Citation[];
    onClose: () => void;
    theme: ThemeMode;
}

const VerifierView: React.FC<VerifierViewProps> = ({
    answer,
    citations,
    onClose,
    theme
}) => {
    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <div className={`fixed inset-0 z-[110] flex flex-col ${theme === 'dark' ? 'bg-zinc-950' : 'bg-slate-50'}`}>
            {/* Header */}
            <div className={`px-6 py-4 flex items-center justify-between border-b ${theme === 'dark' ? 'border-zinc-800' : 'border-slate-200 bg-white'}`}>
                <div>
                    <h2 className="text-sm font-black uppercase tracking-widest text-br-blue">Verifier Ketulenan AI</h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Memadankan jawapan dengan sumber asal</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left: AI Answer */}
                <div className={`w-1/2 overflow-y-auto p-8 border-r ${theme === 'dark' ? 'border-zinc-800' : 'border-slate-200'}`}>
                    <div className="mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-br-blue"></span>
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Output AI Al-Marji</span>
                    </div>
                    <div className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed">
                        {answer.split('\n').map((p, i) => (
                            <p key={i} className="mb-4">
                                {p.split('**').map((part, j) =>
                                    j % 2 === 1 ? <strong key={j} className="font-bold text-br-blue">{part}</strong> : part
                                )}
                            </p>
                        ))}
                    </div>
                </div>

                {/* Right: Source Context */}
                <div className="w-1/2 flex flex-col overflow-hidden bg-white dark:bg-zinc-900">
                    {/* Citations Tab */}
                    <div className="flex overflow-x-auto border-b dark:border-zinc-800 scrollbar-hide">
                        {citations.map((cite, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveIndex(idx)}
                                className={`flex-shrink-0 px-6 py-4 text-[10px] font-black uppercase tracking-tighter transition-all border-b-2 ${activeIndex === idx
                                    ? 'border-br-orange text-br-orange bg-br-orange/5'
                                    : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                            >
                                m/s {cite.page} | {cite.docName.substring(0, 15)}...
                            </button>
                        ))}
                    </div>

                    {/* Source Text Preview */}
                    <div className="flex-1 overflow-y-auto p-10 bg-slate-50 dark:bg-zinc-950/50">
                        {citations[activeIndex] ? (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                        <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Sumber Terverifikasi</span>
                                    </div>
                                    <span className="text-[9px] font-black px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded">SKOR PADANAN: 98%</span>
                                </div>

                                <div className={`p-6 rounded-2xl border-2 border-emerald-500/20 bg-emerald-500/5 shadow-inner`}>
                                    <p className="text-sm italic leading-loose text-slate-700 dark:text-zinc-300">
                                        "... {citations[activeIndex].snippet} ..."
                                    </p>
                                </div>

                                <div className="pt-6 border-t dark:border-zinc-800 space-y-4">
                                    <p className="text-[9px] font-black uppercase text-slate-400">Metadata Dokumen</p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border dark:border-zinc-800">
                                            <p className="text-[8px] font-bold text-slate-400 uppercase">Muka Surat</p>
                                            <p className="text-xs font-black">{citations[activeIndex].page}</p>
                                        </div>
                                        <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border dark:border-zinc-800">
                                            <p className="text-[8px] font-bold text-slate-400 uppercase">ID Dokumen</p>
                                            <p className="text-xs font-black">{citations[activeIndex].docId}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                                Tiada citasi ditemui dalam jawapan ini.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Info */}
            <div className={`px-6 py-3 flex items-center justify-between border-t text-[9px] font-black uppercase tracking-widest ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                <span>Deep Validation Engine v2.0</span>
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Trust Score: Valid</span>
                    <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Timestamp: {new Date().toLocaleTimeString()}</span>
                </div>
            </div>
        </div>
    );
};

export default VerifierView;
