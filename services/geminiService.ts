
import { GoogleGenAI, Type } from "@google/genai";
import { PDFDocument, RemoteSource, SearchResponse } from "../types";
import { KNOWLEDGE_BASE } from "../knowledgeBase";

export const searchPDFsStream = async function* (
  query: string, 
  documents: PDFDocument[], 
  remoteSources: RemoteSource[]
) {
  const apiKey = process.env.API_KEY;
  if (!apiKey || apiKey === "undefined") throw new Error("Kunci API (API_KEY) tidak dijumpai dalam persekitaran Vercel.");

  const ai = new GoogleGenAI({ apiKey });

  // PENTING: Hanya hantar fail yang mempunyai data base64 (fail yang dimuat naik pengguna)
  const validPdfs = documents.filter(doc => doc.base64 && doc.base64.trim().length > 0);
  const documentParts = validPdfs.map(doc => ({
    inlineData: { mimeType: 'application/pdf', data: doc.base64 }
  }));

  const sourceUrls = remoteSources.map(s => s.url).join(', ');
  const coreKnowledge = KNOWLEDGE_BASE.map(kb => `[ID:${kb.id}] ${kb.name}: ${kb.content}`).join('\n\n');

  const systemInstruction = `
    Anda adalah Al-Marji, pakar rujukan Kewangan Islam.
    
    SUMBER RUJUKAN DALAMAN (Gunakan ini dahulu):
    ${coreKnowledge}
    
    SUMBER WEB UNTUK CRAWL (Gunakan jika tiada dalam rujukan dalaman):
    ${sourceUrls}

    ARAHAN:
    1. Berikan jawapan yang sangat pantas dan tepat.
    2. Jika merujuk sumber dalaman, sertakan ID dokumen dalam 'citations'.
    3. Jika rujukan dari web/ebook, nyatakan judul dan pautan dalam 'searchSources'.
    4. Jika jawapan tiada dalam mana-mana sumber, nyatakan dengan sopan.

    WAJIB: Pulangkan respons dalam format JSON yang sah mengikut skema.
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview', 
      contents: [{ 
        parts: [
          ...documentParts, 
          { text: `Sila jawab pertanyaan ini: ${query}` }
        ] 
      }],
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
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
    console.error("Fast Search Error:", error);
    throw new Error(error.message || "Ralat semasa menghubungi AI.");
  }
};

export const searchPDFs = async (query: string, documents: PDFDocument[], remoteSources: RemoteSource[]): Promise<SearchResponse> => {
    let fullText = "";
    for await (const chunk of searchPDFsStream(query, documents, remoteSources)) {
        fullText += chunk;
    }
    try {
      return JSON.parse(fullText) as SearchResponse;
    } catch (e) {
      return { answer: fullText, citations: [] };
    }
};
