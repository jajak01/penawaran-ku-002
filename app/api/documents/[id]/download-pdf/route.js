// app/api/documents/[id]/download-pdf/route.js

import { supabase } from '@/lib/supabase';
import { generateFromTemplate } from '@/lib/template-engine';
import { convertToWordXML } from '@/lib/parser';
import fs from 'fs';
import path from 'path';
import libre from 'libreoffice-convert';
import { promisify } from 'util';

const convertAsync = promisify(libre.convert);

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

function processRichText(html) {
  if (!html || html === '<p><br></p>') return '-';
  let text = html
    .replace(/<strong>(.*?)<\/strong>/g, '*$1*')
    .replace(/<b>(.*?)<\/b>/g, '*$1*')
    .replace(/<em>(.*?)<\/em>/g, '_$1_')
    .replace(/<i>(.*?)<\/i>/g, '_$1_')
    .replace(/<\/p><p>/g, '\n')
    .replace(/<p>/g, '')
    .replace(/<\/p>/g, '\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]*>/g, '');
  return convertToWordXML(text.trim());
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const { data: doc, error } = await supabase.from('documents').select('*').eq('id', id).single();
    
    if (error || !doc) return new Response('Not found', { status: 404 });
    const payload = doc.snapshot || doc.payload;

    const templateData = {
      nomor: payload.meta?.nomor || id.slice(0, 8).toUpperCase(),
      tanggal: new Date(payload.meta?.tanggal || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      nama_instansi: payload.instansi?.name || '-',
      grand_total: formatRupiah(payload.summary?.grand_total || 0),
      items: (payload.items || []).map((item, i) => ({
        index: i + 1,
        permintaan: convertToWordXML(item.permintaan || '-'),
        name: processRichText(item.name),
        qty: item.qty,
        price: formatRupiah(item.price),
        total: formatRupiah(item.qty * item.price)
      }))
    };

    // 1. Generate DOCX Buffer dari Template
    const docxBuffer = await generateFromTemplate('penawaran-template.docx', templateData);

    // 2. Konversi DOCX Buffer ke PDF
    // Catatan: LibreOffice harus terinstall di sistem untuk library ini bekerja
    const pdfBuffer = await convertAsync(docxBuffer, '.pdf', undefined);

    return new Response(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=penawaran-${id}.pdf`
      }
    });

  } catch (err) {
    console.error('PDF Conversion Error:', err);
    return new Response('Gagal membuat PDF. Pastikan LibreOffice terinstall: ' + err.message, { status: 500 });
  }
}
