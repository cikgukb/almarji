import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Citation, ThemeMode } from '../types';
import { generateShariahReport } from '../services/reportService';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onCitationClick: (citation: Citation) => void;
  isLoading: boolean;
  theme: ThemeMode;
  onVerifyClick?: (msg: ChatMessage) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  onCitationClick,
  isLoading,
  theme,
  onVerifyClick
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'en-US' | 'ms-MY'>('ms-MY'); // Ditukar kepada ms-MY sebagai default
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = voiceLang;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e: any) => {
      const result = e.results[0][0].transcript;
      setInputText(result);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const formatContent = (text: string) => {
    return text.split('\n').map((line, i) => (
      <span key={i} className="block mb-2 last:mb-0">
        {line.split('**').map((part, j) =>
          j % 2 === 1 ? <strong key={j} className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{part}</strong> : part
        )}
      </span>
    ));
  };

  return (
    <div className={`flex-1 flex flex-col min-h-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950 text-zinc-300' : 'bg-slate-50 text-slate-700'}`}>
      {/* Area Mesej yang boleh ditatal */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-10 space-y-6 custom-scrollbar">
        {messages.length === 1 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-8 py-10 animate-fade-in">
            <div className="relative">
              <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-center shadow-2xl overflow-hidden border-2 border-slate-100">
                <img src="/logo.jpg" alt="Al-Marji Logo" className="w-full h-full object-cover" />
              </div>

            </div>
            <div>
              <h2 className={`text-2xl md:text-3xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Al-Marji Rujukan Kewangan Islam</h2>
              <p className={`mt-2 max-w-[240px] md:max-w-xs mx-auto text-xs md:text-sm font-medium ${theme === 'dark' ? 'text-zinc-500' : 'text-br-blue'}`}>Instalasi Pintar Syariah</p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex w-full justify-center`}>
            <div className={`w-full max-w-3xl rounded-[1.5rem] md:rounded-[2rem] shadow-sm ${msg.role === 'user'
              ? 'bg-br-blue text-white p-4 px-6'
              : theme === 'dark'
                ? 'bg-zinc-900 border border-zinc-800 text-zinc-200 p-5 md:p-6'
                : 'bg-white border border-slate-200 text-slate-700 p-5 md:p-6'
              }`}>
              <div className="text-[14px] md:text-[15px] leading-[1.8] break-words">
                {msg.role === 'assistant' ? formatContent(msg.content) : msg.content}
              </div>

              {msg.citations && msg.citations.length > 0 && (
                <div className={`mt-5 pt-4 border-t space-y-3 ${theme === 'dark' ? 'border-zinc-800' : 'border-slate-100'}`}>
                  <p className="text-[9px] font-black text-br-orange uppercase tracking-[0.2em]">Rujukan Dokumen</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.citations.map((cite, idx) => (
                      <button key={idx} onClick={() => onCitationClick(cite)} className={`text-[10px] px-3 py-2 rounded-xl border font-bold ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-br-blue/5 border-br-blue/20 text-br-blue shadow-sm'}`}>
                        m/s {cite.page} | {cite.docName}
                      </button>
                    ))}
                    {onVerifyClick && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => onVerifyClick(msg)}
                          className={`text-[9px] px-3 py-2 rounded-xl border-2 font-black uppercase tracking-widest flex items-center gap-1.5 transition-all active:scale-95 ${theme === 'dark' ? 'border-br-orange/30 text-br-orange hover:bg-br-orange/10' : 'border-br-orange/20 text-br-orange bg-br-orange/5 hover:bg-br-orange/10'}`}
                        >
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z" /></svg>
                          Verifikasi
                        </button>
                        <button
                          onClick={() => generateShariahReport(msg)}
                          className={`text-[9px] px-3 py-2 rounded-xl border-2 font-black uppercase tracking-widest flex items-center gap-1.5 transition-all active:scale-95 ${theme === 'dark' ? 'border-br-blue/30 text-br-blue hover:bg-br-blue/10' : 'border-br-blue/20 text-br-blue bg-br-blue/5 hover:bg-br-blue/10'}`}
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                          Laporan
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {msg.searchSources && msg.searchSources.length > 0 && (
                <div className={`mt-5 pt-4 border-t space-y-3 ${theme === 'dark' ? 'border-zinc-800' : 'border-slate-100'}`}>
                  <p className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em]">🌐 Sumber Web (Crawled)</p>
                  <div className="flex flex-col gap-2">
                    {msg.searchSources.map((source, idx) => {
                      // Sanitasi URL: Pastikan ia bermula dengan http/https untuk elak 404 di domain sendiri
                      const safeUrl = (source.url && (source.url.startsWith('http://') || source.url.startsWith('https://')))
                        ? source.url
                        : `https://www.google.com/search?q=${encodeURIComponent(source.url || source.title || 'Syariah')}`;

                      return (
                        <a
                          key={idx}
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-[11px] px-3 py-2.5 rounded-xl border font-medium block hover:scale-[1.01] transition-all ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-emerald-400 hover:bg-zinc-700' : 'bg-slate-50 border-slate-200 text-br-blue shadow-sm hover:bg-slate-100'}`}
                        >
                          <span className="font-bold block truncate">{source.title || 'Sumber Web'}</span>
                          <span className={`text-[9px] block truncate mt-0.5 ${theme === 'dark' ? 'text-zinc-500' : 'text-emerald-600/60'}`}>{safeUrl}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-center animate-fade-in">
            <div className={`rounded-2xl px-5 py-3 flex items-center space-x-3 shadow-lg ${theme === 'dark' ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border-slate-100'}`}>
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-br-orange rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-br-orange rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-br-orange rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[9px] text-zinc-500 font-black uppercase tracking-[0.2em]">Mengkaji...</span>
            </div>
          </div>
        )}
      </div>

      {/* Area Input yang Dinaikkan (pb-36) */}
      <div className={`px-4 pb-36 md:pb-40 pt-4 md:px-10 transition-colors ${theme === 'dark' ? 'bg-zinc-950' : 'bg-slate-50'}`}>
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex justify-center">
            <div className={`p-1 rounded-full flex items-center border shadow-sm ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'}`}>
              <button onClick={() => setVoiceLang('en-US')} className={`px-4 md:px-6 py-1 text-[9px] md:text-[10px] font-black rounded-full transition-all ${voiceLang === 'en-US' ? 'bg-br-blue text-white shadow-md' : 'text-slate-400'}`}>ENGLISH</button>
              <button onClick={() => setVoiceLang('ms-MY')} className={`px-4 md:px-6 py-1 text-[9px] md:text-[10px] font-black rounded-full transition-all ${voiceLang === 'ms-MY' ? 'bg-br-blue text-white shadow-md' : 'text-slate-400'}`}>MALAY</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="relative flex items-center group">
            <div className="absolute left-3 z-10">
              <button type="button" onClick={toggleVoiceInput} className={`p-2 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : theme === 'dark' ? 'text-zinc-500 hover:text-br-blue' : 'text-slate-400 hover:text-br-blue'}`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              </button>
            </div>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tanya soalan rujukan Syariah..."
              className={`w-full pl-12 md:pl-14 pr-14 md:pr-16 py-3 md:py-4 rounded-2xl border outline-none transition-all text-sm ${theme === 'dark'
                ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-600 focus:border-br-blue'
                : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-br-blue shadow-sm'
                }`}
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="absolute right-2 p-2 md:p-2.5 bg-br-blue text-white rounded-xl shadow-lg hover:bg-br-blue/80 active:scale-95 transition-all disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
