import { supabase } from '@/lib/supabase';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export async function GET(req, { params }) {
  try {
    const { id } = await params; // 🔥 FIX 1

    const { data: doc, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !doc) {
      return new Response('Dokumen tidak ditemukan', { status: 404 });
    }

    const data = doc.snapshot || doc.payload;

    if (!data) {
      return new Response('Data kosong', { status: 400 });
    }

    const children = [];

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: 'SURAT PENAWARAN', bold: true, size: 32 })
        ]
      })
    );

    children.push(new Paragraph(''));

    children.push(new Paragraph(`Instansi: ${data.instansi?.name || '-'}`));
    children.push(new Paragraph(`Tanggal: ${data.meta?.tanggal || '-'}`));

    children.push(new Paragraph(''));

    children.push(
      new Paragraph({
        children: [new TextRun({ text: 'Daftar Barang', bold: true })]
      })
    );

    let grandTotal = 0;

    (data.items || []).forEach((item, i) => {
      const qty = Number(item.qty || 0);
      const price = Number(item.price || 0);
      const total = qty * price;

      grandTotal += total;

      children.push(
        new Paragraph(
          `${i + 1}. ${item.name} - ${qty} x ${price} = ${total}`
        )
      );
    });

    children.push(new Paragraph(''));

    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Grand Total: ${grandTotal}`,
            bold: true
          })
        ]
      })
    );

    const docx = new Document({
      sections: [{ children }]
    });

    const buffer = await Packer.toBuffer(docx);

    return new Response(new Uint8Array(buffer), { // 🔥 FIX 2
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename=penawaran-${id}.docx`
      }
    });

  } catch (err) {
    return new Response(err.message, { status: 500 });
  }
}