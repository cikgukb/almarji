import React, { useState, useEffect, useCallback } from 'react';
import ChatInterface from './components/ChatInterface';
import PDFPreview from './components/PDFPreview';
import VerifierView from './components/VerifierView';
import SettingsView from './components/SettingsView';
import BottomNav from './components/BottomNav';
import { PDFDocument, ChatMessage, Citation, RemoteSource, ThemeMode } from './types';
import { searchPDFsStream } from './services/geminiService';
import { KNOWLEDGE_BASE } from './knowledgeBase';
import { getAllDocuments, saveDocument, deleteDocument } from './services/db';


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
  url: kb.pdfUrl || '#'
}));

const WELCOME_MESSAGE: ChatMessage = {
  id: '1',
  role: 'assistant',
  content: 'Selamat datang. Saya telah sedia merujuk pangkalan data rasmi (BNM, SC, IIFA, IIFM). Bagaimana saya boleh bantu anda hari ini?',
  timestamp: Date.now()
};

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [documents, setDocuments] = useState<PDFDocument[]>([]);
  const [remoteSources, setRemoteSources] = useState<RemoteSource[]>(OFFICIAL_REMOTE_SOURCES);
  const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem('al-marji-theme') as ThemeMode) || 'light');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [showVerifierFor, setShowVerifierFor] = useState<ChatMessage | null>(null);
  const [lastQuery, setLastQuery] = useState("");

  // Function to reset chat and go to home
  const handleHomeClick = () => {
    setMessages([{ ...WELCOME_MESSAGE, id: Date.now().toString(), timestamp: Date.now() }]);
    setActiveCitation(null);
    setCurrentTab('home');
  };

  const autoLoadCorePDFs = useCallback(async () => {
    console.log("Memulakan penyelarasan PDF rasmi...");
    const loadedDocs: PDFDocument[] = [];
    for (const kb of KNOWLEDGE_BASE) {
      try {
        const response = await fetch(`/pdfs/${kb.id}.pdf`);
        if (!response.ok) {
          console.warn(`Gagal memuat turun ${kb.id}.pdf: Status ${response.status}`);
          continue;
        }

        // Flexi validation: check content-type or filename
        const contentType = response.headers.get('content-type');
        const isPdf = contentType?.includes('application/pdf') || contentType?.includes('application/octet-stream');

        if (!isPdf) {
          console.warn(`Langkau ${kb.id}: Jenis kandungan tidak sah (${contentType})`);
          continue;
        }

        const blob = await response.blob();
        if (blob.size < 1000) {
          console.warn(`Langkau ${kb.id}: Fail terlalu kecil (${blob.size} bytes)`);
          continue;
        }

        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.readAsDataURL(blob);
        });

        loadedDocs.push({
          id: kb.id,
          name: kb.name,
          category: 'Policy',
          base64,
          url: `/pdfs/${kb.id}.pdf`
        });
        console.log(`Berjaya memuat naik: ${kb.id}`);
      } catch (e: any) {
        console.error(`Ralat semasa memproses ${kb.id}:`, e.message);
      }
    }

    if (loadedDocs.length > 0) {
      setDocuments(prev => {
        const existingIds = new Set(prev.map(d => d.id));
        const newDocs = loadedDocs.filter(d => !existingIds.has(d.id));
        if (newDocs.length === 0) {
          // If all already exist, maybe update their base64 if it was empty
          return prev.map(d => {
            const fresh = loadedDocs.find(ld => ld.id === d.id);
            if (fresh && (!d.base64 || d.base64.length < 10)) return fresh;
            return d;
          });
        }
        return [...prev, ...newDocs];
      });
    }
  }, []);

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

    // Load documents from IndexedDB - FIXED: Use functional update to avoid overwriting auto-loaded docs
    getAllDocuments().then(dbDocs => {
      setDocuments(prev => {
        const existingIds = new Set(prev.map(d => d.id));
        const uniqueDbDocs = dbDocs.filter(d => !existingIds.has(d.id));
        return [...prev, ...uniqueDbDocs];
      });
    }).catch(console.error);

    // Auto-load Core PDFs from public folder
    autoLoadCorePDFs();
  }, [autoLoadCorePDFs]);

  useEffect(() => {
    localStorage.setItem('al-marji-sources', JSON.stringify(remoteSources));
    localStorage.setItem('al-marji-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [remoteSources, theme]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    setLastQuery(text);
    const userMsgId = Date.now().toString();
    const assistantMsgId = (Date.now() + 1).toString();

    // Get current history BEFORE adding the new user message
    const history = messages.filter(m => m.id !== '1'); // Skip welcome message if you want a cleaner history

    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: text, timestamp: Date.now() }]);
    setIsLoading(true);

    let accumulatedResponse = "";
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: "Sedang menganalisis pangkalan data...", timestamp: Date.now() }]);

    try {
      const stream = searchPDFsStream(text, documents, remoteSources, history);
      for await (const chunk of stream) {
        accumulatedResponse += chunk;
        try {
          // Robust JSON partial parsing for streaming
          let safeJson = accumulatedResponse.trim();

          // Basic attempt to close JSON if it's incomplete
          if (!safeJson.endsWith('}')) {
            if (!safeJson.includes('"answer"')) {
              // Not even started the answer field yet
            } else if (safeJson.includes('"answer":"') && !safeJson.split('"answer":"')[1].includes('"')) {
              // Inside the answer string
              safeJson += '"}';
            } else {
              safeJson += '"}';
            }
          }

          const partial = JSON.parse(safeJson);
          if (partial.answer) {
            setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, content: partial.answer } : m));
          }
        } catch (e) {
          // If JSON parsing fails, we just wait for more chunks
          // Optionally show raw text if it doesn't look like JSON at all
          if (!accumulatedResponse.trim().startsWith('{')) {
            setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, content: accumulatedResponse } : m));
          }
        }
      }

      // Final processing
      try {
        const finalResult = JSON.parse(accumulatedResponse);
        setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
          ...m,
          content: finalResult.answer,
          citations: finalResult.citations,
          searchSources: finalResult.searchSources
        } : m));
      } catch (e) {
        // Fallback if final response isn't valid JSON (shouldn't happen with Gemini schema)
        setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, content: accumulatedResponse } : m));
      }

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

  // Smart matching: Try to find an uploaded PDF that matches the system reference
  const findMatchingUploadedPDF = (coreDocId: string): PDFDocument | undefined => {
    const coreDoc = CORE_DOCS.find(d => d.id === coreDocId);
    if (!coreDoc) return undefined;

    // Common words to ignore
    const noise = new Set(['and', 'with', 'the', 'for', 'from', 'requirements', 'practices', 'optional', 'bank', 'negara', 'malaysia', 'bnm', 'standard', 'standards']);

    // Extract meaningful keywords
    const keywords = coreDoc.name.toLowerCase()
      .split(/[\s\-\(\),]+/)
      .filter(k => k.length > 3 && !noise.has(k));

    if (keywords.length === 0) return undefined;

    // Find an uploaded PDF that contains THE MOST keywords
    return documents
      .map(doc => {
        const uploadedName = doc.name.toLowerCase();
        const score = keywords.reduce((acc, k) => acc + (uploadedName.includes(k) ? 1 : 0), 0);
        return { doc, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)[0]?.doc;
  };

  const activeDoc = activeCitation ? (() => {
    // First, check if it's a core document reference
    const coreDoc = CORE_DOCS.find(d => d.id === activeCitation.docId);
    if (coreDoc) {
      // Try to find a matching uploaded PDF
      const matchingPDF = findMatchingUploadedPDF(activeCitation.docId);
      if (matchingPDF) {
        return matchingPDF; // Use the uploaded PDF for full viewer experience
      }
    }
    // Default: find in all docs
    return allDisplayDocs.find(d => d.id === activeCitation.docId);
  })() : null;

  return (
    <div className={`flex flex-col h-[100dvh] w-screen overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {currentTab === 'home' && (
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            onCitationClick={setActiveCitation}
            onVerifyClick={setShowVerifierFor}
            theme={theme}
          />
        )}
        {currentTab === 'settings' && (
          <SettingsView
            documents={documents}
            coreDocuments={CORE_DOCS}
            remoteSources={remoteSources}
            theme={theme}
            onThemeToggle={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
            onRefreshSync={autoLoadCorePDFs}
            onUpload={(files, cat) => {
              files.forEach(file => {
                const reader = new FileReader();
                reader.onload = async (e) => {
                  const base64 = (e.target?.result as string).split(',')[1];
                  const newDoc: PDFDocument = {
                    id: `doc-${Math.random().toString(36).substr(2, 9)}`,
                    name: file.name,
                    category: cat,
                    base64,
                    url: URL.createObjectURL(file)
                  };
                  await saveDocument(newDoc);
                  setDocuments(prev => [...prev, newDoc]);
                };
                reader.readAsDataURL(file);
              });
            }} onAddRemote={(url) => setRemoteSources(prev => [...prev, { id: Date.now().toString(), url, addedAt: Date.now() }])} onRemoveDoc={async (id) => {
              await deleteDocument(id);
              setDocuments(docs => docs.filter(d => d.id !== id));
            }} onRemoveRemote={(id) => setRemoteSources(links => links.filter(l => l.id !== id))} />
        )}
      </main>
      <BottomNav activeTab={currentTab} onTabChange={(tab) => {
        if (tab === 'home') {
          handleHomeClick();
        } else {
          setCurrentTab(tab);
        }
      }} theme={theme} />
      {activeDoc && activeCitation && (activeDoc.base64 || (activeDoc.url && activeDoc.url !== '#')) && (
        <div className="fixed inset-0 z-[100] bg-black">
          <PDFPreview
            doc={activeDoc}
            page={activeCitation.page}
            snippet={activeCitation.snippet}
            onClose={() => setActiveCitation(null)}
          />
        </div>
      )}

      {showVerifierFor && (
        <VerifierView
          answer={showVerifierFor.content}
          citations={showVerifierFor.citations || []}
          onClose={() => setShowVerifierFor(null)}
          theme={theme}
        />
      )}
    </div>
  );
};

export default App;
