// lib/parser.js
export function parseText(text) {
  if (!text) return '';

  return text
    .replace(/\*(.*?)\*/g, '<strong>$1</strong>')
    .replace(/_(.*?)_/g, '<em>$1</em>');
}