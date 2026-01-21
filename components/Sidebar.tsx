import React from 'react';
import { TabType } from '../App';
import { ThemeMode } from '../types';

interface SidebarProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
    theme: ThemeMode;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, theme }) => {
    return (
        <div className={`w-[80px] md:w-[280px] h-screen flex flex-col border-r transition-all duration-300 z-50 ${theme === 'dark' ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-slate-200'}`}>

            {/* Branding Area */}
            <div className="p-6 md:p-8 flex items-center justify-center md:justify-start">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                </div>
                <div className="hidden md:block ml-4 animate-fade-in">
                    <h1 className={`font-black text-xl tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>AL-MARJI</h1>
                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Rujukan Syariah</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 md:px-6 space-y-2 py-4">
                <button
                    onClick={() => onTabChange('home')}
                    className={`w-full p-3 md:p-4 rounded-2xl flex items-center justify-center md:justify-start transition-all duration-200 group ${activeTab === 'home'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                            : theme === 'dark' ? 'text-zinc-400 hover:bg-zinc-900' : 'text-slate-400 hover:bg-slate-50'
                        }`}
                >
                    <svg className={`w-6 h-6 ${activeTab === 'home' ? 'text-white' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                    <span className="hidden md:block ml-4 font-bold text-sm">Utama</span>
                </button>

                <button
                    onClick={() => onTabChange('settings')}
                    className={`w-full p-3 md:p-4 rounded-2xl flex items-center justify-center md:justify-start transition-all duration-200 group ${activeTab === 'settings'
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                            : theme === 'dark' ? 'text-zinc-400 hover:bg-zinc-900' : 'text-slate-400 hover:bg-slate-50'
                        }`}
                >
                    <svg className={`w-6 h-6 ${activeTab === 'settings' ? 'text-white' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                    <span className="hidden md:block ml-4 font-bold text-sm">Tetapan</span>
                </button>
            </nav>

            {/* Footer Info */}
            <div className="p-6 md:p-8 hidden md:block">
                <div className={`p-4 rounded-2xl border ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-slate-50 border-slate-100'}`}>
                    <p className={`text-xs font-medium ${theme === 'dark' ? 'text-zinc-500' : 'text-slate-400'}`}>Versi 3.5 (Stable)</p>
                    <p className={`text-[10px] mt-1 ${theme === 'dark' ? 'text-zinc-600' : 'text-slate-300'}`}>Dikuasakan oleh Gemini 1.5 Pro</p>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
