
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { PDFDocument } from '../types';
import * as pdfjsLib from 'pdfjs-dist';

// Set up the worker for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.10.38/build/pdf.worker.mjs';

interface PDFPreviewProps {
  doc: PDFDocument;
  page: number;
  snippet: string;
  onClose: () => void;
}

const HIGHLIGHT_COLORS = [
  { name: 'Yellow', value: '255, 255, 0' },
  { name: 'Cyan', value: '0, 255, 255' },
  { name: 'Green', value: '0, 255, 0' },
  { name: 'Pink', value: '255, 105, 180' },
];

const PDFPreview: React.FC<PDFPreviewProps> = ({ doc, page, snippet, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const highlightCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pdfItems, setPdfItems] = useState<any[]>([]);
  const [currentViewport, setCurrentViewport] = useState<any>(null);

  const [internalPage, setInternalPage] = useState(page);

  const [hColor, setHColor] = useState('255, 255, 0');
  const [hOpacity, setHOpacity] = useState(0.35);

  const [zoom, setZoom] = useState(0.29);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [isAutoFit, setIsAutoFit] = useState(false);

  useEffect(() => {
    setInternalPage(page);
  }, [page, doc.id]);

  const normalize = useCallback((text: string) =>
    text.toLowerCase().replace(/[^\w\s]/g, '').trim().replace(/\s+/g, ' '), []);

  const matchedItemIndices = useMemo(() => {
    if (pdfItems.length === 0 || !snippet || internalPage !== page) return new Set<number>();
    const cleanSnippet = normalize(snippet);
    if (!cleanSnippet) return new Set<number>();

    let virtualString = "";
    const charToItemMap: number[] = [];
    pdfItems.forEach((item, idx) => {
      const itemText = (item.str || "");
      const start = virtualString.length;
      virtualString += itemText + " ";
      const end = virtualString.length;
      for (let i = start; i < end; i++) charToItemMap[i] = idx;
    });

    const searchStr = virtualString.toLowerCase().replace(/\s+/g, ' ');
    const searchSnippet = snippet.toLowerCase().replace(/\s+/g, ' ').trim();
    const matchIdx = searchStr.indexOf(searchSnippet);
    const indices = new Set<number>();

    if (matchIdx !== -1) {
      const matchEnd = matchIdx + searchSnippet.length;
      for (let i = matchIdx; i < matchEnd; i++) {
        if (charToItemMap[i] !== undefined) indices.add(charToItemMap[i]);
      }
    } else {
      pdfItems.forEach((item, idx) => {
        const itemStr = normalize(item.str || '');
        if ((itemStr.length > 3 && cleanSnippet.includes(itemStr)) || (itemStr.length > 1 && cleanSnippet === itemStr)) {
          indices.add(idx);
        }
      });
    }
    return indices;
  }, [pdfItems, snippet, normalize, internalPage, page]);

  const calculateFitZoom = useCallback(() => {
    if (!containerRef.current || !canvasRef.current) return 1;
    const padding = 20;
    const availableWidth = Math.max(0, containerRef.current.clientWidth - padding);
    const availableHeight = Math.max(0, containerRef.current.clientHeight - padding);
    return Math.min(availableWidth / canvasRef.current.width, availableHeight / canvasRef.current.height, 1);
  }, []);

  const focusOnSnippet = useCallback((items: any[], viewport: any, targetIndices: Set<number>) => {
    if (!containerRef.current || !canvasRef.current || items.length === 0 || !viewport || targetIndices.size === 0) {
      const fitZoom = calculateFitZoom();
      setZoom(fitZoom);
      setOffset({ x: 0, y: 0 });
      setIsAutoFit(true);
      return;
    }

    const baseRenderScale = 3.0;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    targetIndices.forEach((idx) => {
      const item = items[idx];
      const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
      const fontHeight = Math.sqrt(item.transform[2] * item.transform[2] + item.transform[3] * item.transform[3]);
      const x = tx[4];
      const y = tx[5] - (fontHeight * baseRenderScale);
      const width = item.width * baseRenderScale;
      const height = fontHeight * baseRenderScale;
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + width); maxY = Math.max(maxY, y + height);
    });

    const snippetCenterX = (minX + maxX) / 2;
    const snippetCenterY = (minY + maxY) / 2;
    const targetZoom = 0.29;
    setZoom(targetZoom);
    setIsAutoFit(false);
    setOffset({
      x: (canvasRef.current.width / 2 - snippetCenterX) * targetZoom,
      y: (canvasRef.current.height / 2 - snippetCenterY) * targetZoom
    });
  }, [calculateFitZoom]);

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver(() => {
      if (isAutoFit && !loading) {
        setZoom(calculateFitZoom());
        setOffset({ x: 0, y: 0 });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, [isAutoFit, loading, calculateFitZoom]);

  const drawHighlights = useCallback(() => {
    const canvas = highlightCanvasRef.current;
    if (!canvas || !currentViewport || pdfItems.length === 0) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.fillStyle = `rgba(${hColor}, ${hOpacity})`;
    matchedItemIndices.forEach((idx) => {
      const item = pdfItems[idx];
      const tx = pdfjsLib.Util.transform(currentViewport.transform, item.transform);
      const fontHeight = Math.sqrt(item.transform[2] * item.transform[2] + item.transform[3] * item.transform[3]);
      context.fillRect(tx[4], tx[5] - (fontHeight * 3.0), item.width * 3.0, fontHeight * 3.0);
    });
    context.restore();
  }, [pdfItems, currentViewport, hColor, hOpacity, matchedItemIndices]);

  useEffect(() => {
    if (!doc.base64 && (!doc.url || doc.url === '#' || doc.url === '')) {
      setError("Dokumen rujukan core tidak mempunyai pratonton fail PDF.");
      setLoading(false);
      return;
    }
    let isMounted = true;
    const renderPDF = async () => {
      setLoading(true); setError(null);
      try {
        let loadingTask;
        if (doc.base64) {
          loadingTask = pdfjsLib.getDocument({ data: atob(doc.base64) });
        } else {
          loadingTask = pdfjsLib.getDocument(doc.url);
        }

        const pdf = await loadingTask.promise;
        if (!isMounted) return;
        setTotalPages(pdf.numPages);
        const pdfPage = await pdf.getPage(Math.max(1, Math.min(internalPage, pdf.numPages)));
        if (!isMounted) return;
        const viewport = pdfPage.getViewport({ scale: 3.0 });
        setCurrentViewport(viewport);
        canvasRef.current!.height = viewport.height; canvasRef.current!.width = viewport.width;
        highlightCanvasRef.current!.height = viewport.height; highlightCanvasRef.current!.width = viewport.width;
        await pdfPage.render({ canvasContext: canvasRef.current!.getContext('2d')!, viewport }).promise;
        const textContent = await pdfPage.getTextContent();
        if (isMounted) { setPdfItems(textContent.items); setLoading(false); }
      } catch (err) {
        if (isMounted) {
          console.error("PDF Render Error:", err);
          setError("Gagal memaparkan dokumen. Pastikan pautan fail PDF adalah sah.");
          setLoading(false);
        }
      }
    };
    renderPDF();
    return () => { isMounted = false; };
  }, [doc.id, doc.base64, doc.url, internalPage]);

  useEffect(() => {
    if (!loading && pdfItems.length > 0 && currentViewport && internalPage === page) {
      focusOnSnippet(pdfItems, currentViewport, matchedItemIndices);
    } else if (!loading && pdfItems.length > 0 && currentViewport) {
      setZoom(calculateFitZoom()); setOffset({ x: 0, y: 0 }); setIsAutoFit(true);
    }
  }, [loading, pdfItems, currentViewport, matchedItemIndices, focusOnSnippet, internalPage, page, calculateFitZoom]);

  useEffect(() => { drawHighlights(); }, [drawHighlights]);

  const handleMouseDown = (e: any) => {
    if (loading || error) return;
    setIsDragging(true);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setLastMousePos({ x: clientX, y: clientY });
  };

  const handleMouseMove = (e: any) => {
    if (!isDragging) return;
    if (isAutoFit) setIsAutoFit(false);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setOffset(prev => ({ x: prev.x + (clientX - lastMousePos.x), y: prev.y + (clientY - lastMousePos.y) }));
    setLastMousePos({ x: clientX, y: clientY });
  };

  return (
    <div className="h-full flex flex-col bg-slate-100 shadow-2xl overflow-hidden select-none relative animate-fade-in">
      <div className="px-4 py-3 bg-br-blue text-white flex items-center shrink-0 z-20 h-16 relative shadow-lg">
        <button onClick={onClose} className="absolute left-4 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all active:scale-90 flex items-center justify-center">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div className="flex-1 text-center px-16 overflow-hidden">
          <div className="flex items-center justify-center gap-2 mb-0.5">
            <svg className="w-3.5 h-3.5 text-br-orange fill-br-orange" viewBox="0 0 24 24"><path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z" /></svg>
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-br-orange">Verified Source</span>
          </div>
          <h3 className="text-[11px] font-black truncate leading-tight uppercase tracking-tight">{doc.name}</h3>
        </div>
      </div>

      <div ref={containerRef} className={`flex-1 bg-slate-200 relative overflow-hidden flex items-center justify-center cursor-${isDragging ? 'grabbing' : 'grab'}`} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={() => setIsDragging(false)} onTouchStart={handleMouseDown} onTouchMove={handleMouseMove} onTouchEnd={() => setIsDragging(false)}>
        {loading && <div className="absolute inset-0 z-20 bg-slate-200/80 flex flex-col items-center justify-center space-y-4"><div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div><p className="text-slate-600 font-bold text-sm">Memuatkan...</p></div>}
        {error ? (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-white rounded-2xl shadow-xl m-6 max-w-sm z-20 border border-slate-200">
            <h4 className="text-slate-800 font-bold mb-1">Ralat Paparan</h4>
            <p className="text-slate-500 text-xs mb-6">
              {error}
              <br /><br />
              <span className="italic">Tip: Jika ini adalah rujukan BNM/SC yang gagal dimuat, anda boleh memuat naik fail PDF tersebut secara manual di bahagian Tetapan untuk paparan yang lebih stabil.</span>
            </p>
            <button onClick={onClose} className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold">Tutup</button>
          </div>
        ) : (
          <>
            <div style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`, transition: isDragging ? 'none' : 'transform 0.5s', transformOrigin: 'center center' }} className="flex-shrink-0 relative">
              <canvas ref={canvasRef} className="shadow-2xl bg-white max-w-none" style={{ width: '100%', height: 'auto' }} />
              <canvas ref={highlightCanvasRef} className="absolute top-0 left-0 pointer-events-none" style={{ width: '100%', height: 'auto' }} />
            </div>

            {/* Zoom Controls - Floating */}
            <div className="absolute right-6 top-6 z-30 flex flex-col gap-2">
              <button
                onClick={() => setZoom(prev => Math.min(prev * 1.2, 3))}
                className="p-3 bg-white hover:bg-indigo-50 text-indigo-600 rounded-full shadow-xl transition-all active:scale-95 border border-indigo-100"
                title="Zoom In"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </button>
              <button
                onClick={() => setZoom(prev => Math.max(prev / 1.2, 0.1))}
                className="p-3 bg-white hover:bg-indigo-50 text-indigo-600 rounded-full shadow-xl transition-all active:scale-95 border border-indigo-100"
                title="Zoom Out"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                </svg>
              </button>
              <button
                onClick={() => {
                  const fitZoom = calculateFitZoom();
                  setZoom(fitZoom);
                  setOffset({ x: 0, y: 0 });
                  setIsAutoFit(true);
                }}
                className="p-3 bg-white hover:bg-indigo-50 text-indigo-600 rounded-full shadow-xl transition-all active:scale-95 border border-indigo-100"
                title="Muat Semula"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </button>
            </div>

            {/* Page Navigation Controls - Bottom Center */}
            {totalPages > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-xl border border-indigo-100">
                <button
                  onClick={() => setInternalPage(prev => Math.max(1, prev - 1))}
                  disabled={internalPage === 1}
                  className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-full transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Muka Surat Sebelum"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-sm font-bold text-slate-700 min-w-[60px] text-center">
                  {internalPage} / {totalPages}
                </span>
                <button
                  onClick={() => setInternalPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={internalPage === totalPages}
                  className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-full transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Muka Surat Seterusnya"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-5 md:p-6 bg-white border-t border-slate-200 shrink-0 z-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 max-w-5xl mx-auto">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-br-orange"></span>
              <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Petikan Terkait (m/s {internalPage})</h4>
            </div>
            <p className="text-xs md:text-sm text-slate-700 leading-relaxed italic font-medium line-clamp-2">"...{snippet || 'Tiada petikan khusus.'}..."</p>
          </div>
          <div className="flex gap-2">
            <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-center min-w-[80px]">
              <p className="text-[8px] font-bold text-slate-400 uppercase">Muka Surat</p>
              <p className="text-xs font-black text-br-blue">{internalPage} / {totalPages}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFPreview;
