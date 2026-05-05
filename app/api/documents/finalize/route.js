// app/api/documents/finalize/route.js

import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
    const body = await req.json();
    const { id } = body;

    // 🔒 VALIDASI INPUT
    if (!id) {
      return Response.json(
        { error: 'ID dokumen wajib diisi' },
        { status: 400 }
      );
    }

    // 🔍 CEK DOKUMEN EXIST + STATUS
    const { data: doc, error: fetchError } = await supabase
      .from('documents')
      .select('id, status, payload')
      .eq('id', id)
      .single();

    if (fetchError || !doc) {
      console.error('Fetch Error:', fetchError);
      return Response.json(
        { error: 'Dokumen tidak ditemukan' },
        { status: 404 }
      );
    }

    // 🔒 CEK SUDAH FINAL?
    if (doc.status === 'finalized') {
      return Response.json(
        { error: 'Dokumen sudah difinalisasi' },
        { status: 400 }
      );
    }

    // 🚀 UPDATE STATUS SECARA LANGSUNG
    // Kita gunakan update langsung sebagai cadangan jika RPC tidak ada
    const { error: updateError } = await supabase
      .from('documents')
      .update({ 
        status: 'finalized',
        snapshot: doc.payload // Simpan snapshot data saat difinalisasi
      })
      .eq('id', id);

    if (updateError) {
      console.error('Update Error:', updateError);
      return Response.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    return Response.json({ success: true });

  } catch (err) {
    console.error('Catch Error:', err);
    return Response.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}