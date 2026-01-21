
import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import PDFPreview from './components/PDFPreview';
import SettingsView from './components/SettingsView';
import Sidebar from './components/Sidebar';
import { PDFDocument, ChatMessage, Citation, RemoteSource, ThemeMode } from './types';
import { searchPDFsStream } from './services/geminiService';
import { KNOWLEDGE_BASE } from './knowledgeBase';

export type TabType = 'home' | 'settings';

const OFFICIAL_REMOTE_SOURCES: RemoteSource[] = [
  { id: 'src-bnm', url: 'https://www.bnm.gov.my/banking-islamic-banking', addedAt: Date.now() },
  { id: 'src-sc', url: 'https://www.sc.com.my/regulation/acts', addedAt: Date.now() },
  { id: 'src-iifa', url: 'https://iifa-aifi.org/en/resolutions', addedAt: Date.now() },
  { id: 'src-iifm', url: 'https://www.iifm.net/standards/published-standards', addedAt: Date.now() }
];

const CORE_DOCS: PDFDocument[] = KNOWLEDGE_BASE.map(kb => ({
  id: kb.id,
  name: kb.name,
  category: 'Policy',
  base64: '',
  url: '#'
}));

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [documents, setDocuments] = useState<PDFDocument[]>([]);
  const [remoteSources, setRemoteSources] = useState<RemoteSource[]>(OFFICIAL_REMOTE_SOURCES);
  const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem('al-marji-theme') as ThemeMode) || 'light');
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: '1',
    role: 'assistant',
    content: 'Selamat datang. Saya telah sedia merujuk pangkalan data rasmi (BNM, SC, IIFA, IIFM). Bagaimana saya boleh bantu anda hari ini?',
    timestamp: Date.now()
  }]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);

  useEffect(() => {
    const savedSources = localStorage.getItem('al-marji-sources');
    if (savedSources) {
      const parsed = JSON.parse(savedSources);
      const merged = [...OFFICIAL_REMOTE_SOURCES];
      parsed.forEach((ps: RemoteSource) => {
        if (!merged.find(m => m.url === ps.url)) merged.push(ps);
      });
      setRemoteSources(merged);
    }
    const savedDocs = localStorage.getItem('al-marji-docs');
    if (savedDocs) setDocuments(JSON.parse(savedDocs));
  }, []);

  useEffect(() => {
    localStorage.setItem('al-marji-sources', JSON.stringify(remoteSources));
    localStorage.setItem('al-marji-docs', JSON.stringify(documents));
    localStorage.setItem('al-marji-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [remoteSources, documents, theme]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsgId = Date.now().toString();
    const assistantMsgId = (Date.now() + 1).toString();

    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: text, timestamp: Date.now() }]);
    setIsLoading(true);

    let accumulatedResponse = "";
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: "Sedang menganalisis pangkalan data...", timestamp: Date.now() }]);

    try {
      const stream = searchPDFsStream(text, documents, remoteSources);
      for await (const chunk of stream) {
        accumulatedResponse += chunk;
        try {
          const safeJson = accumulatedResponse.trim().endsWith('}') ? accumulatedResponse : accumulatedResponse + '"}';
          const partial = JSON.parse(safeJson);
          if (partial.answer) {
            setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, content: partial.answer } : m));
          }
        } catch (e) { }
      }

      const finalResult = JSON.parse(accumulatedResponse);
      setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
        ...m,
        content: finalResult.answer,
        citations: finalResult.citations,
        searchSources: finalResult.searchSources
      } : m));

    } catch (error: any) {
      setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
        ...m,
        content: `**Ralat:** ${error.message}`
      } : m));
    } finally {
      setIsLoading(false);
    }
  };

  const allDisplayDocs = [...CORE_DOCS, ...documents];
  const activeDoc = activeCitation ? allDisplayDocs.find(d => d.id === activeCitation.docId) : null;

  return (
    <div className={`flex h-screen w-screen overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <Sidebar activeTab={currentTab} onTabChange={setCurrentTab} theme={theme} />

      <main className="flex-1 relative overflow-hidden flex flex-col h-full">
        {currentTab === 'home' && (
          <div className="flex-1 h-full overflow-hidden">
            <ChatInterface messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} onCitationClick={setActiveCitation} theme={theme} />
          </div>
        )}
        {currentTab === 'settings' && (
          <div className="flex-1 h-full overflow-auto">
            <SettingsView documents={documents} remoteSources={remoteSources} theme={theme} onThemeToggle={() => setTheme(t => t === 'light' ? 'dark' : 'light')} onUpload={(files, cat) => {
              files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                  const base64 = (e.target?.result as string).split(',')[1];
                  setDocuments(prev => [...prev, { id: `doc-${Math.random().toString(36).substr(2, 9)}`, name: file.name, category: cat, base64, url: URL.createObjectURL(file) }]);
                };
                reader.readAsDataURL(file);
              });
            }} onAddRemote={(url) => setRemoteSources(prev => [...prev, { id: Date.now().toString(), url, addedAt: Date.now() }])} onRemoveDoc={(id) => setDocuments(docs => docs.filter(d => d.id !== id))} onRemoveRemote={(id) => setRemoteSources(links => links.filter(l => l.id !== id))} />
          </div>
        )}
      </main>

      {activeDoc && activeCitation && activeDoc.base64 && (
        <div className="fixed inset-0 z-[100] bg-black">
          <PDFPreview doc={activeDoc} page={activeCitation.page} snippet={activeCitation.snippet} onClose={() => setActiveCitation(null)} />
        </div>
      )}
      {activeCitation && activeDoc && !activeDoc.base64 && (
        <div className="fixed inset-0 z-[100] bg-zinc-900/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className={`max-w-2xl w-full p-8 rounded-[2rem] shadow-2xl ${theme === 'dark' ? 'bg-zinc-800 text-white' : 'bg-white text-slate-800'}`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black tracking-tight uppercase text-indigo-500">Rujukan Sistem</h3>
              <button onClick={() => setActiveCitation(null)} className="p-2 hover:bg-zinc-500/10 rounded-full"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <p className="text-sm font-bold text-slate-400 mb-2">{activeDoc.name}</p>
            <div className={`p-6 rounded-2xl border-l-4 border-indigo-500 italic ${theme === 'dark' ? 'bg-zinc-900/50' : 'bg-slate-50'}`}>"{activeCitation.snippet}"</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
