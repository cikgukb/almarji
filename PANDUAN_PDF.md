# Panduan: Menambah Fail PDF Sebenar ke Sistem Rujukan

## Status Semasa

Pada masa ini, dokumen rujukan sistem (BNM, SC, AAOIFI, dsb.) **hanya mempunyai kandungan teks** yang disimpan dalam `knowledgeBase.ts`. Mereka **TIDAK mempunyai fail PDF sebenar**.

Apabila pengguna mengklik rujukan sistem, mereka akan melihat:
- ✅ **Jika fail PDF dimuat naik oleh pengguna**: Pembaca PDF penuh dengan zoom dan navigasi muka surat
- ❌ **Jika rujukan sistem (BNM/SC/AAOIFI)**: Pembaca dokumen teks (SystemDocumentReader)

## Cara Menambah Fail PDF Sebenar

### Pilihan 1: Muat Naik Manual Semasa Runtime
1. Log masuk sebagai admin (kata laluan: `admin123`)
2. Pergi ke tab **Tetapan**
3. Di bawah **Koleksi PDF**, klik **+ MUAT NAIK**
4. Pilih fail PDF (contoh: dokumen BNM Wakalah yang dimuat turun)
5. Fail akan disimpan dalam `localStorage` dan boleh dirujuk

**Kelebihan**: Mudah, tiada perlu build semula  
**Kekurangan**: Fail hilang jika pengguna clear browser data

### Pilihan 2: Tambah PDF ke Knowledge Base (Recommended)
1. Muat turun fail PDF rasmi:
   - BNM Wakalah: https://www.bnm.gov.my/documents/...
   - BNM Tawarruq: https://www.bnm.gov.my/documents/...
   - SC Digital Assets: https://www.sc.com.my/...
   - AAOIFI Standards: https://aaoifi.com/...

2. Tukar PDF ke Base64:
   ```bash
   # Online: https://base64.guru/converter/encode/pdf
   # Atau gunakan Node.js:
   node -e "console.log(require('fs').readFileSync('file.pdf', 'base64'))"
   ```

3. Kemaskini `knowledgeBase.ts`:
   ```typescript
   export const KNOWLEDGE_BASE = [
     {
       id: "kb-bnm-wakalah",
       name: "Wakalah (Shariah Requirements) - BNM",
       content: `...`,
       pdfBase64: "JVBERi0xLjQKJeLjz9...", // Tambah base64 di sini
       pdfUrl: "https://www.bnm.gov.my/path/to/wakalah.pdf" // Atau URL
     }
   ];
   ```

4. Kemaskini `types.ts` untuk tambah field PDF:
   ```typescript
   export interface KnowledgeBaseEntry {
     id: string;
     name: string;
     content: string;
     pdfBase64?: string; // Opsional
     pdfUrl?: string;    // Opsional
   }
   ```

5. Kemaskini `App.tsx` untuk gunakan PDF jika ada:
   ```typescript
   const CORE_DOCS: PDFDocument[] = KNOWLEDGE_BASE.map(kb => ({
     id: kb.id,
     name: kb.name,
     category: 'Policy',
     base64: kb.pdfBase64 || '', // Gunakan base64 jika ada
     url: kb.pdfUrl || '#'
   }));
   ```

### Pilihan 3: Gunakan URL PDF Langsung
Jika fail PDF terlalu besar untuk base64, gunakan URL:

1. Host PDF di tempat selamat (Firebase Storage, AWS S3, dsb.)
2. Simpan URL dalam `knowledgeBase.ts`
3. Sistem akan fetch dan papar PDF apabila diperlukan

## Contoh Lengkap

```typescript
// knowledgeBase.ts
export const KNOWLEDGE_BASE = [
  {
    id: "kb-bnm-wakalah",
    name: "Wakalah (Shariah Requirements and Optional Practices) - BNM",
    content: `DOKUMEN: Wakalah (Shariah Requirements...) - BNM...`,
    pdfUrl: "https://www.bnm.gov.my/documents/20124/963937/ed_cp_wakalah.pdf"
  },
  // ... dokumen lain
];
```

## Nota Penting

- **Fail PDF boleh SANGAT besar** (5-50MB). Base64 akan membuatnya lebih besar lagi (~33% overhead)
- **localStorage limit**: Kebanyakan browser had ~5-10MB
- **Recommended**: Gunakan URL atau cloud storage untuk fail PDF besar
- **Alternatif**: Bina sistem upload PDF khas untuk admin

## Untuk Masa Ini

Sistem sudah siap untuk memaparkan PDF dengan:
- ✅ Zoom In/Out butang terapung (kanan atas)
- ✅ Navigasi muka surat (bawah tengah)
- ✅ Auto-focus ke bahagian yang dirujuk
- ✅ Highlighting teks rujukan

Anda hanya perlu **muat naik fail PDF** sama ada melalui:
1. Tab Tetapan > Log Masuk Admin > Koleksi PDF, ATAU
2. Tambah terus ke `knowledgeBase.ts` seperti panduan di atas
