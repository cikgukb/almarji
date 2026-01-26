import React, { useState, useRef } from 'react';
import { PDFDocument, DocCategory, RemoteSource, ThemeMode } from '../types';
import { syncKnowledgeBase, getLastSyncTime } from '../services/syncService';

interface SettingsViewProps {
  documents: PDFDocument[];
  coreDocuments: PDFDocument[];
  remoteSources: RemoteSource[];
  theme: ThemeMode;
  onThemeToggle: () => void;
  onRefreshSync: () => Promise<void>;
  onUpload: (files: File[], category: DocCategory) => void;
  onAddRemote: (url: string) => void;
  onRemoveDoc: (id: string) => void;
  onRemoveRemote: (id: string) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({
  documents,
  coreDocuments,
  remoteSources,
  theme,
  onThemeToggle,
  onRefreshSync,
  onUpload,
  onAddRemote,
  onRemoveDoc,
  onRemoveRemote
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [error, setError] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [lastSync, setLastSync] = useState(getLastSyncTime());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onAddRemote(urlInput.trim());
      setUrlInput('');
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "admin123") {
      setIsAdmin(true);
      setError('');
      setPasswordInput('');
    } else {
      setError('Kata laluan salah.');
    }
  };

  const handleDeepSync = async () => {
    setIsSyncing(true);
    setError('');
    try {
      await syncKnowledgeBase((msg) => setSyncMessage(msg));
      setLastSync(getLastSyncTime());
    } catch (e: any) {
      setError('Ralat semasa penyelarasan: ' + e.message);
    } finally {
      setIsSyncing(false);
      setSyncMessage('');
    }
  };

  return (
    <div className="h-full overflow-y-auto px-6 pt-4 pb-32 space-y-10 custom-scrollbar animate-fade-in">
      {/* Theme Control */}
      <section>
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-br-orange mb-4">Paparan & Sistem</h3>
        <div className={`flex items-center justify-between p-6 rounded-[2rem] border transition-all ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-100'}`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-br-blue/20 text-br-blue' : 'bg-br-blue/5 text-br-blue'}`}>
              {theme === 'dark' ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              )}
            </div>
            <div>
              <p className="text-sm font-black tracking-tight">Mod Gelap</p>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase">Ubah suasana aplikasi</p>
            </div>
          </div>
          <button
            onClick={onThemeToggle}
            className={`w-14 h-7 rounded-full relative transition-all ${theme === 'dark' ? 'bg-br-blue' : 'bg-slate-200'}`}
          >
            <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md ${theme === 'dark' ? 'left-8' : 'left-1'}`}></div>
          </button>
        </div>
      </section>

      {/* Admin Login Section */}
      <section>
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-br-orange mb-4">Pentadbir</h3>

        {!isAdmin ? (
          !showLoginForm ? (
            <button
              onClick={() => setShowLoginForm(true)}
              className={`w-full py-4 rounded-[2rem] font-bold shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 ${theme === 'dark' ? 'bg-zinc-800 text-white border border-zinc-700' : 'bg-white text-br-blue border border-slate-200 shadow-slate-100'}`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              Log Masuk Admin
            </button>
          ) : (
            <form onSubmit={handleAdminLogin} className={`p-6 rounded-[2rem] border space-y-4 transition-all animate-fade-in ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-100'}`}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-slate-500">Masukkan Kata Laluan</p>
                <button type="button" onClick={() => { setShowLoginForm(false); setError(''); setPasswordInput(''); }} className="text-slate-400 hover:text-br-orange text-xs font-bold">✕ Batal</button>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Kata laluan admin..."
                  autoFocus
                  className={`w-full rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-br-blue outline-none transition-all pl-12 ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                />
                <svg className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${theme === 'dark' ? 'text-zinc-500' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
              </div>

              {error && <p className="text-red-500 text-[10px] font-bold px-2 uppercase">{error}</p>}

              <button
                type="submit"
                className="w-full py-4 bg-br-blue text-white rounded-2xl font-bold shadow-xl shadow-br-blue/20 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                Sahkan
              </button>
            </form>
          )
        ) : (
          <button
            onClick={() => { setIsAdmin(false); setShowLoginForm(false); }}
            className="w-full py-4 bg-red-500 text-white rounded-[2rem] font-bold shadow-xl shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Log Keluar Admin
          </button>
        )}
      </section>

      {/* Sources Manager - Hidden if not Admin */}
      {isAdmin && (
        <section className="space-y-6 animate-fade-in-up">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-br-orange">Urus Sumber Pengetahuan</h3>

          {/* Official Documents Sync Status */}
          <div className={`p-6 rounded-[2rem] border space-y-4 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-100'}`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Penyelarasan Deep Crawler</p>
              <button
                onClick={handleDeepSync}
                disabled={isSyncing}
                className={`text-[9px] font-black flex items-center gap-1 hover:underline active:scale-95 transition-all ${isSyncing ? 'text-slate-400' : 'text-br-blue'}`}
              >
                <svg className={`w-2.5 h-2.5 ${isSyncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                {isSyncing ? 'SEDANG CRAWLING...' : 'SYNC SEKARANG'}
              </button>
            </div>

            {isSyncing && (
              <div className="bg-br-blue/5 border border-br-blue/10 rounded-xl p-3 animate-pulse">
                <p className="text-[10px] font-bold text-br-blue flex items-center gap-2">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-br-blue opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-br-blue"></span>
                  </span>
                  {syncMessage}
                </p>
              </div>
            )}
            <div className="space-y-3">
              {coreDocuments.map(core => {
                const noise = new Set(['and', 'with', 'the', 'for', 'from', 'requirements', 'practices', 'optional', 'bank', 'negara', 'malaysia', 'bnm', 'standard', 'standards']);
                const keywords = core.name.toLowerCase().split(/[\s\-\(\),]+/).filter(k => k.length > 3 && !noise.has(k));
                const isLinked = documents.some(doc => {
                  const uploadedName = doc.name.toLowerCase();
                  return keywords.some(keyword => uploadedName.includes(keyword));
                });

                return (
                  <div key={core.id} className={`flex items-center justify-between p-3 rounded-xl ${theme === 'dark' ? 'bg-zinc-800' : 'bg-slate-50'}`}>
                    <div className="flex-1 min-w-0 mr-3">
                      <p className="text-[11px] font-bold truncate">{core.name}</p>
                      <p className={`text-[9px] font-medium ${isLinked ? 'text-emerald-500' : 'text-amber-500'}`}>
                        {isLinked ? '✓ Link dengan PDF Sebenar' : '⚠ Mengguna fallback (URL/Text)'}
                      </p>
                    </div>
                    {!isLinked && (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-1.5 bg-br-blue/10 text-br-blue rounded-lg hover:bg-br-blue/20 transition-colors"
                        title="Muat naik fail PDF untuk dokumen ini"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upload Links */}
          <div className={`p-6 rounded-[2rem] border space-y-4 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-100'}`}>
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Deep Crawl Hyperlinks</p>
            <form onSubmit={handleSubmitUrl} className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://..."
                className={`flex-1 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-br-blue outline-none transition-all ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}
              />
              <button className="bg-br-blue text-white p-3 rounded-xl shadow-lg active:scale-95 transition-all">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              </button>
            </form>
            <div className="space-y-2">
              {remoteSources.map(s => (
                <div key={s.id} className={`flex items-center justify-between p-3 rounded-xl ${theme === 'dark' ? 'bg-zinc-800' : 'bg-slate-50'}`}>
                  <span className="text-[11px] font-bold truncate pr-4">{s.url}</span>
                  <button onClick={() => onRemoveRemote(s.id)} className="text-red-500 p-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Upload PDFs */}
          <div className={`p-6 rounded-[2rem] border space-y-4 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100 shadow-xl shadow-slate-100'}`}>
            <div className="flex justify-between items-center">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">Koleksi PDF</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] font-black text-br-blue"
              >
                + MUAT NAIK
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" multiple onChange={(e) => e.target.files && onUpload(Array.from(e.target.files), 'PDS')} />
            </div>
            <div className="space-y-2">
              {documents.map(doc => (
                <div key={doc.id} className={`flex items-center justify-between p-3 rounded-xl ${theme === 'dark' ? 'bg-zinc-800' : 'bg-slate-50'}`}>
                  <span className="text-[11px] font-bold truncate pr-4">{doc.name}</span>
                  <button onClick={() => onRemoveDoc(doc.id)} className="text-red-500 p-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="text-center py-10 opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-br-blue">Al-Marji Rujukan Kewangan Islam</p>
        <p className="text-[8px] font-bold mt-1 uppercase tracking-[0.2em]">
          {lastSync > 0
            ? `Kemaskini Terakhir: ${new Date(lastSync).toLocaleString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`
            : 'Belum pernah diselaraskan'
          }
        </p>
      </div>
    </div>
  );
};

export default SettingsView;
