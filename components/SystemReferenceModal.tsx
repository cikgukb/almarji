
import React from 'react';
import { Citation, PDFDocument, ThemeMode } from '../types';
import { KNOWLEDGE_BASE } from '../knowledgeBase';

interface SystemReferenceModalProps {
    activeCitation: Citation;
    activeDoc: PDFDocument;
    theme: ThemeMode;
    query?: string;
    onClose: () => void;
}

const SystemReferenceModal: React.FC<SystemReferenceModalProps> = ({ activeCitation, activeDoc, theme, query, onClose }) => {
    const kbEntry = KNOWLEDGE_BASE.find(kb => kb.id === activeDoc.id);
    const fullContent = kbEntry ? kbEntry.content : activeCitation.snippet;

    // Simple highlight function
    const highlightText = (text: string, highlight: string, query?: string) => {
        if (!text) return text;

        // Keywords from query to highlight
        const keywords = query
            ? query.split(/\s+/).filter(word => word.length > 3) // Only highlight words longer than 3 chars
            : [];

        let segments: { text: string; isSnippet: boolean; isKeyword: boolean }[] = [
            { text, isSnippet: false, isKeyword: false }
        ];

        // First, identify the snippet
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

        // Then, identify keywords within non-snippet segments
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
                            <mark key={i} className="bg-indigo-500/30 text-indigo-200 rounded px-1 transition-all duration-300 font-bold">
                                {seg.text}
                            </mark>
                        );
                    }
                    if (seg.isKeyword) {
                        return (
                            <span key={i} className="text-indigo-400 border-b-2 border-indigo-500/50">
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
            <div
                className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className={`
        relative max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden
        rounded-[2rem] shadow-2xl border transition-all duration-300 transform scale-100
        ${theme === 'dark'
                    ? 'bg-zinc-900/90 border-zinc-800 text-white'
                    : 'bg-white/95 border-slate-200 text-slate-800'}
      `}>
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-zinc-500/10">
                    <div>
                        <h3 className="font-black tracking-tight uppercase text-indigo-500 text-xs sm:text-sm">Rujukan Sistem</h3>
                        <p className={`text-sm sm:text-base font-bold mt-1 truncate max-w-[200px] sm:max-w-md ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                            {activeDoc.name}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className={`p-2 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`}
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
                    <div className={`
            prose prose-sm sm:prose-base max-w-none leading-relaxed
            ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}
          `}>
                        {/* We show the full content and highlight the original snippet */}
                        <div className={`
              p-6 rounded-2xl mb-8 border-l-4 border-indigo-500 italic
              ${theme === 'dark' ? 'bg-zinc-950/50' : 'bg-slate-50'}
            `}>
                            "{activeCitation.snippet}"
                        </div>

                        <div className="space-y-4 whitespace-pre-wrap font-medium">
                            {highlightText(fullContent, activeCitation.snippet, query)}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-zinc-500/10 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SystemReferenceModal;
