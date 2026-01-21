import React from 'react';
import { TabType } from '../App';
import { ThemeMode } from '../types';

interface BottomNavProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
    theme: ThemeMode;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, theme }) => {
    return (
        <div className={`h-[80px] md:h-24 pb-4 md:pb-6 pt-3 px-6 flex justify-around items-center border-t rounded-t-[2rem] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-50 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
            <button
                onClick={() => onTabChange('home')}
                className={`flex flex-col items-center space-y-1.5 p-2 rounded-2xl transition-all duration-300 ${activeTab === 'home' ? 'text-indigo-600 -translate-y-1' : theme === 'dark' ? 'text-zinc-500 hover:text-zinc-300' : 'text-slate-400 hover:text-indigo-500'}`}
            >
                <div className={`p-2 rounded-xl transition-all ${activeTab === 'home' ? 'bg-indigo-50 shadow-lg shadow-indigo-500/20' : 'bg-transparent'}`}>
                    <svg className={`w-6 h-6 md:w-7 md:h-7 ${activeTab === 'home' ? 'fill-current' : 'stroke-current fill-none'}`} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                </div>
                <span className={`text-[10px] md:text-xs font-bold tracking-wide ${activeTab === 'home' ? 'opacity-100' : 'opacity-0 scale-0'} transition-all duration-300`}>Utama</span>
            </button>



            <button
                onClick={() => onTabChange('settings')}
                className={`flex flex-col items-center space-y-1.5 p-2 rounded-2xl transition-all duration-300 ${activeTab === 'settings' ? 'text-indigo-600 -translate-y-1' : theme === 'dark' ? 'text-zinc-500 hover:text-zinc-300' : 'text-slate-400 hover:text-indigo-500'}`}
            >
                <div className={`p-2 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-indigo-50 shadow-lg shadow-indigo-500/20' : 'bg-transparent'}`}>
                    <svg className={`w-6 h-6 md:w-7 md:h-7 ${activeTab === 'settings' ? 'fill-current' : 'stroke-current fill-none'}`} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <span className={`text-[10px] md:text-xs font-bold tracking-wide ${activeTab === 'settings' ? 'opacity-100' : 'opacity-0 scale-0'} transition-all duration-300`}>Tetapan</span>
            </button>
        </div>
    );
};

export default BottomNav;
