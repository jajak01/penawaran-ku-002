// lib/parser.js

/**
 * Versi stabil: mengembalikan teks polos dengan simbol markup
 * tanpa melakukan injeksi XML mentah yang sering menyebabkan korupsi file.
 * Word sering gagal membuka file jika ada tag XML yang tidak sempurna 
 * atau tidak sinkron dengan tag pembungkus (w:t, w:r).
 */
export function convertToWordXML(text) {
  if (!text) return '';
  
  // Mengembalikan teks polos agar aman dari error korupsi file
  // Kita akan biarkan Word menangani format text jika mungkin,
  // atau user bisa memformatnya secara manual.
  return text
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/<[^>]*>/g, '')
    .trim();
}

export function cleanHTML(html) {
  if (!html) return '';
  return html.trim();
}
