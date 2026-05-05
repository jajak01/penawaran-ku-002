import { supabase } from '@/lib/supabase';
import { generateFromTemplate } from '@/lib/template-engine';
import { convertToWordXML } from '@/lib/parser';
import fs from 'fs';
import path from 'path';

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

// Fungsi untuk menangani teks polos dari Editor Quill
function processRichText(html) {
  if (!html || html === '<p><br></p>') return '-';
  
  // 1. Bersihkan entitas HTML
  let text = html
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // 2. Hapus semua tag HTML dan kembalikan teks polos
    .replace(/<[^>]*>/g, ' '); 

  return text.trim();
}

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const { data: doc, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !doc) {
      return new Response('Dokumen tidak ditemukan', { status: 404 });
    }

    const payload = doc.snapshot || doc.payload;

    if (!payload) {
      return new Response('Data kosong', { status: 400 });
    }

    // PREPARE DATA UNTUK TEMPLATE (TEKS POLOS SAJA)
    const docDate = payload.meta?.tanggal ? new Date(payload.meta.tanggal) : new Date();
    const docNumber = payload.meta?.nomor || `${id.slice(0, 8).toUpperCase()}/PENAWARAN/${docDate.getFullYear()}`;

    const templateData = {
      nomor: docNumber,
      tanggal: docDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      instansi_name: payload.instansi?.name || '-',
      nama_instansi: payload.instansi?.name || '-', 
      grand_total: formatRupiah(payload.summary?.grand_total || 0),
      items: (payload.items || []).map((item, i) => ({
        index: i + 1,
        // Semua teks dipaksa polos untuk memastikan kestabilan file
        permintaan: processRichText(item.permintaan),
        name: processRichText(item.name),
        qty: item.qty,
        price: formatRupiah(item.price),
        total: formatRupiah(item.qty * item.price)
      }))
    };

    const templateName = 'penawaran-template.docx';
    const templatePath = path.resolve(process.cwd(), 'templates', templateName);

    if (!fs.existsSync(templatePath)) {
      return new Response('Template file tidak ditemukan', { status: 404 });
    }

    const buffer = await generateFromTemplate(templateName, templateData);
    
    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename=penawaran-${id}.docx`
      }
    });

  } catch (err) {
    console.error('Download Error:', err);
    return new Response(err.message, { status: 500 });
  }
}
