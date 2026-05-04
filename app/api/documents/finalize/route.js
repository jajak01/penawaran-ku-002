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
      .select('id, status')
      .eq('id', id)
      .single();

    if (fetchError || !doc) {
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

    // 🚀 CALL FUNCTION DATABASE
    const { error: rpcError } = await supabase.rpc('finalize_document', {
      p_doc_id: id
    });

    if (rpcError) {
      return Response.json(
        { error: rpcError.message },
        { status: 500 }
      );
    }

    return Response.json({ success: true });

  } catch (err) {
    return Response.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}