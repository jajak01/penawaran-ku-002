// lib/template-engine.js

import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import fs from 'fs';
import path from 'path';

export async function generateFromTemplate(templateName, data) {
  try {
    const templatePath = path.resolve(process.cwd(), 'templates', templateName);
    
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found at: ${templatePath}`);
    }

    const content = fs.readFileSync(templatePath);
    const zip = new PizZip(content);
    
    // Konfigurasi standar yang lebih aman untuk mencegah korupsi file
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      nullGetter: function() { return ''; } // Mengganti nilai null menjadi string kosong
    });

    // Render data
    doc.render(data);

    // Gunakan konfigurasi generate yang lebih standar
    const buf = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    return buf;
  } catch (error) {
    console.error('Error in template engine:', error);
    throw error;
  }
}
