
import { GoogleGenAI, Type } from "@google/genai";
import { PDFDocument, RemoteSource, SearchResponse, ChatMessage } from "../types";
import { KNOWLEDGE_BASE } from "../knowledgeBase";

export const searchPDFsStream = async function* (
  query: string,
  documents: PDFDocument[],
  remoteSources: RemoteSource[],
  history: ChatMessage[] = []
) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === "undefined") throw new Error("Kunci API (VITE_GEMINI_API_KEY) tidak dijumpai dalam persekitaran Vercel.");

  const ai = new GoogleGenAI({ apiKey });

  // PENTING: Hanya hantar fail yang mempunyai data base64 (fail yang dimuat naik pengguna)
  const validPdfs = documents.filter(doc => doc.base64 && doc.base64.trim().length > 0);
  const documentParts = validPdfs.map(doc => ({
    inlineData: { mimeType: 'application/pdf', data: doc.base64 }
  }));

  const sourceUrls = remoteSources.map(s => s.url).join(', ');
  const coreKnowledge = KNOWLEDGE_BASE.map(kb => `[ID:${kb.id}] ${kb.name}: ${kb.content}`).join('\n\n');

  const kbUrls = KNOWLEDGE_BASE.map(kb => kb.pdfUrl).filter(Boolean).join(', ');
  const sourceUrlsList = [kbUrls, ...remoteSources.map(s => s.url)].filter(Boolean).join(', ');
  const pdfNames = validPdfs.map(d => d.name).join(', ') || 'Tiada PDF';

  const systemInstruction = `
Anda Al-Marji, pakar Kewangan Islam. SUMBER SAHAJA:
1. PDF: ${pdfNames} (UTAMA - cari dalam fail ini dahulu)
2. Knowledge Base: ${coreKnowledge} (Guna jika maklumat tiada dalam fail PDF)
3. Deep Crawl Web: ${sourceUrlsList} (Guna jika maklumat tiada dalam PDF atau Knowledge Base)

ARAHAN: 
- Utamakan carian dalam fail PDF. Jika soalan tiada dlm PDF, rujuk Knowledge Base atau senarai Deep Crawl Web secara automatik tanpa perlu bertanya.
- Jangan guna pengetahuan am atau sumber web lain di luar senarai.
- Jika maklumat tiada dalam SEMUA sumber di atas, jawab: "Minta maaf, sumber yang anda cari itu tidak ada di dalam arkib kami."
- WAJIB pulangkan JSON: {"answer":"...", "citations":[{"docId":"...", "docName":"...", "page":1, "snippet":"..."}], "searchSources":[{"title":"...", "url":"..."}]}
- PENTING: Ruangan "url" dalam searchSources MESTI menggunakan URL penuh (absolute URL) bermula dengan https:// dari senarai Deep Crawl Web di atas SAHAJA. JANGAN REKA URL SENDIRI.
  `.trim();

  // Convert history to Gemini format
  const chatHistory = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: [
        ...chatHistory,
        {
          parts: [
            ...documentParts,
            { text: query }
          ]
        }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            citations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  docId: { type: Type.STRING },
                  docName: { type: Type.STRING },
                  page: { type: Type.INTEGER },
                  snippet: { type: Type.STRING }
                }
              }
            },
            searchSources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING }
                }
              }
            }
          },
          required: ["answer"]
        }
      }
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error: any) {
    const errorMsg = error.message || "";
    // If the error is specifically about PDF pages, retry immediately without PDFs
    if (errorMsg.includes("no pages") || errorMsg.includes("INVALID_ARGUMENT")) {
      console.warn("Retrying search without PDF documents due to loading error...");
      const retryStream = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: [
          ...chatHistory,
          { parts: [{ text: query }] }
        ],
        config: {
          systemInstruction: systemInstruction + "\n\nNOTA: Fail PDF asal tidak dapat dibaca, sila gunakan Knowledge Base sahaj.",
          responseMimeType: "application/json"
        }
      });
      for await (const chunk of retryStream) {
        if (chunk.text) yield chunk.text;
      }
      return;
    }
    console.error("Fast Search Error:", error);
    throw new Error(error.message || "Ralat semasa menghubungi AI.");
  }
};

export const searchPDFs = async (query: string, documents: PDFDocument[], remoteSources: RemoteSource[], history: ChatMessage[] = []): Promise<SearchResponse> => {
  let fullText = "";
  for await (const chunk of searchPDFsStream(query, documents, remoteSources, history)) {
    fullText += chunk;
  }
  try {
    return JSON.parse(fullText) as SearchResponse;
  } catch (e) {
    return { answer: fullText, citations: [] };
  }
};
