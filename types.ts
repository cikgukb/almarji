
export type DocCategory = 'PDS' | 'Policy' | 'Ebook';
export type ThemeMode = 'light' | 'dark';

export interface PDFDocument {
  id: string;
  name: string;
  category: DocCategory;
  base64: string;
  url: string;
}

export interface RemoteSource {
  id: string;
  url: string;
  addedAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  searchSources?: { title: string; url: string; }[];
  timestamp: number;
}

export interface Citation {
  docId: string;
  docName: string;
  page: number;
  snippet: string;
}

export interface SearchResponse {
  answer: string;
  citations: Citation[];
  searchSources?: { title: string; url: string; }[];
}
