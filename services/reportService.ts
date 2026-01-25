import { ChatMessage } from '../types';

export const generateShariahReport = (message: ChatMessage) => {
    const date = new Date().toLocaleString('ms-MY');
    const content = `
# LAPORAN PEMATUHAN SYARIAH (AL-MARJI)
Tarikh Jana: ${date}

## RINGKASAN JAWAPAN
${message.content}

## SUMBER RUJUKAN TERVERIFIKASI
${message.citations?.map(c => `- **${c.docName}** (Muka Surat ${c.page}): "${c.snippet}"`).join('\n') || 'Tiada rujukan PDF formal.'}

## SUMBER WEB (CRAWLED)
${message.searchSources?.map(s => `- [${s.title}](${s.url})`).join('\n') || 'Tiada rujukan web.'}

---
*Laporan ini dijanakan secara automatik oleh Enjin Validasi Al-Marji. Sila rujuk dokumen asal untuk pengesahan muktamad.*
  `.trim();

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Syariah_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
};
