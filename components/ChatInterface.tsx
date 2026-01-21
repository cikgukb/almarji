
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Citation, ThemeMode } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onCitationClick: (citation: Citation) => void;
  isLoading: boolean;
  theme: ThemeMode;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  onSendMessage, 
  onCitationClick, 
  isLoading,
  theme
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
               <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl">
                 <svg className="w-8 h-8 md:w-10 md:h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
               </div>
               <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white dark:border-zinc-950 animate-pulse"></div>
             </div>
             <div>
               <h2 className={`text-2xl md:text-3xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Deep Search AI</h2>
               <p className={`mt-2 max-w-[240px] md:max-w-xs mx-auto text-xs md:text-sm font-medium ${theme === 'dark' ? 'text-zinc-500' : 'text-slate-400'}`}>Tanya soalan rujukan untuk dokumen PDF atau rangkak maklumat dari pautan luaran.</p>
             </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[92%] rounded-[1.5rem] md:rounded-[2rem] shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white p-4 px-6' 
                : theme === 'dark' 
                  ? 'bg-zinc-900 border border-zinc-800 text-zinc-200 p-5 md:p-6' 
                  : 'bg-white border border-slate-200 text-slate-700 p-5 md:p-6'
            }`}>
              <div className="text-[14px] md:text-[15px] leading-[1.8] break-words">
                {msg.role === 'assistant' ? formatContent(msg.content) : msg.content}
              </div>
              
              {msg.citations && msg.citations.length > 0 && (
                <div className={`mt-5 pt-4 border-t space-y-3 ${theme === 'dark' ? 'border-zinc-800' : 'border-slate-100'}`}>
                  <p className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em]">Rujukan Dokumen</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.citations.map((cite, idx) => (
                      <button key={idx} onClick={() => onCitationClick(cite)} className={`text-[10px] px-3 py-2 rounded-xl border font-bold ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-slate-50 border-slate-200 text-indigo-600 shadow-sm'}`}>
                        m/s {cite.page} | {cite.docName}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-fade-in">
            <div className={`rounded-2xl px-5 py-3 flex items-center space-x-3 shadow-lg ${theme === 'dark' ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border-slate-100'}`}>
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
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
               <button onClick={() => setVoiceLang('en-US')} className={`px-4 md:px-6 py-1 text-[9px] md:text-[10px] font-black rounded-full transition-all ${voiceLang === 'en-US' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400'}`}>ENGLISH</button>
               <button onClick={() => setVoiceLang('ms-MY')} className={`px-4 md:px-6 py-1 text-[9px] md:text-[10px] font-black rounded-full transition-all ${voiceLang === 'ms-MY' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400'}`}>MALAY</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="relative flex items-center group">
             <div className="absolute left-3 z-10">
              <button type="button" onClick={toggleVoiceInput} className={`p-2 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : theme === 'dark' ? 'text-zinc-500 hover:text-indigo-400' : 'text-slate-400 hover:text-indigo-600'}`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              </button>
            </div>
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tanya soalan rujukan Syariah..."
              className={`w-full pl-12 md:pl-14 pr-14 md:pr-16 py-3 md:py-4 rounded-2xl border outline-none transition-all text-sm ${
                theme === 'dark' 
                  ? 'bg-zinc-900 border-zinc-800 text-white placeholder-zinc-600 focus:border-indigo-500' 
                  : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-600 shadow-sm'
              }`}
            />
            <button 
              type="submit"
              disabled={!inputText.trim()}
              className="absolute right-2 p-2 md:p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-50"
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
