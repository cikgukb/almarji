
import React from 'react';
import { Citation, PDFDocument, ThemeMode } from '../types';
import { KNOWLEDGE_BASE } from '../knowledgeBase';

interface SystemDocumentReaderProps {
    activeCitation: Citation;
    activeDoc: PDFDocument;
    theme: ThemeMode;
    query?: string;
    onClose: () => void;
}

const SystemDocumentReader: React.FC<SystemDocumentReaderProps> = ({ activeCitation, activeDoc, theme, query, onClose }) => {
    const kbEntry = KNOWLEDGE_BASE.find(kb => kb.id === activeDoc.id);
    const fullContent = kbEntry ? kbEntry.content : activeCitation.snippet;

    const highlightText = (text: string, highlight: string, query?: string) => {
        if (!text) return text;

        const keywords = query
            ? query.split(/\s+/).filter(word => word.length > 3)
            : [];

        let segments: { text: string; isSnippet: boolean; isKeyword: boolean }[] = [
            { text, isSnippet: false, isKeyword: false }
        ];

        if (highlight.trim()) {
            const escapedHighlight = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(${escapedHighlight})`, 'gi');

            const newSegments: typeof segments = [];
            segments.forEach(seg => {
                if (seg.isSnippet) {
                    newSegments.push(seg);
                } else {
                    const parts = seg.text.split(regex);
                    parts.forEach(part => {
                        if (part.toLowerCase() === highlight.toLowerCase()) {
                            newSegments.push({ text: part, isSnippet: true, isKeyword: false });
                        } else if (part) {
                            newSegments.push({ text: part, isSnippet: false, isKeyword: false });
                        }
                    });
                }
            });
            segments = newSegments;
        }

        if (keywords.length > 0) {
            keywords.forEach(keyword => {
                const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const regex = new RegExp(`(${escapedKeyword})`, 'gi');

                const newSegments: typeof segments = [];
                segments.forEach(seg => {
                    if (seg.isSnippet || seg.isKeyword) {
                        newSegments.push(seg);
                    } else {
                        const parts = seg.text.split(regex);
                        parts.forEach(part => {
                            if (part.toLowerCase() === keyword.toLowerCase()) {
                                newSegments.push({ text: part, isSnippet: false, isKeyword: true });
                            } else if (part) {
                                newSegments.push({ text: part, isSnippet: false, isKeyword: false });
                            }
                        });
                    }
                });
                segments = newSegments;
            });
        }

        return (
            <>
                {segments.map((seg, i) => {
                    if (seg.isSnippet) {
                        return (
                            <mark key={i} className="bg-indigo-500/30 text-indigo-700 dark:text-indigo-200 rounded px-1 font-bold">
                                {seg.text}
                            </mark>
                        );
                    }
                    if (seg.isKeyword) {
                        return (
                            <span key={i} className="text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500/50">
                                {seg.text}
                            </span>
                        );
                    }
                    return seg.text;
                })}
            </>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-slate-100 dark:bg-zinc-950 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Header - Identical to PDFPreview */}
            <div className="px-4 py-3 bg-indigo-900 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-3 truncate flex-1 mr-2">
                    <button onClick={onClose} className="p-1.5 bg-indigo-800 rounded-lg mr-1 shadow-sm hover:bg-indigo-700 transition-colors">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div className="overflow-hidden text-left">
                        <h3 className="text-xs font-bold truncate leading-tight uppercase tracking-wide">Pustaka Sistem: {activeDoc.name}</h3>
                        <p className="text-[10px] text-indigo-300 flex items-center">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mr-1.5 animate-pulse"></span>
                            Mod Membaca Dokumen Penuh
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content Area - Mimics a PDF reader background */}
            <div className="flex-1 bg-slate-200 dark:bg-zinc-900 relative overflow-y-auto p-4 sm:p-8 custom-scrollbar flex flex-col items-center">
                {/* The "Digital PDF" Page */}
                <div className={`
          max-w-4xl w-full flex-shrink-0 min-h-full p-8 sm:p-12 mb-12
          shadow-2xl rounded-sm transition-all duration-300
          ${theme === 'dark'
                        ? 'bg-zinc-800 text-slate-200'
                        : 'bg-white text-slate-800'}
        `}>
                    <div className="border-b-2 border-indigo-500/20 pb-6 mb-8 flex justify-between items-start">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-indigo-600 dark:text-indigo-400">
                                {activeDoc.name}
                            </h1>
                            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mt-2">
                                Digital Reference Copy • Al-Marji Deep Crawler
                            </p>
                        </div>
                        <div className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-full border border-indigo-200 dark:border-indigo-800">
                            CORE SYSTEM
                        </div>
                    </div>

                    <div className="prose prose-sm sm:prose-base max-w-none leading-relaxed">
                        <div className="space-y-6 whitespace-pre-wrap font-medium text-sm sm:text-base">
                            {highlightText(fullContent, activeCitation.snippet, query)}
                        </div>
                    </div>

                    <div className="mt-20 pt-8 border-t border-slate-100 dark:border-zinc-700 flex justify-between items-center text-[10px] font-bold text-slate-400">
                        <p>© 2026 Al-Marji - Islamic Finance Deep Research</p>
                        <p>Page 1 of 1 (System Knowledge Base)</p>
                    </div>
                </div>
            </div>

            {/* Footer - Identical to PDFPreview */}
            <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 shrink-0 z-20 flex items-start space-x-3 shadow-lg">
                <div className="min-w-0 flex-1 text-left">
                    <h4 className="text-[9px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-1">Cebisan Rujukan Diperlukan</h4>
                    <p className={`text-xs md:text-sm leading-relaxed italic ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>
                        "...{activeCitation.snippet}..."
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SystemDocumentReader;
