// app/api/documents/update/route.js

import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
    const body = await req.json();
    const { id, payload } = body;

    // 🔒 VALIDASI INPUT
    if (!id) {
      return Response.json(
        { error: 'ID dokumen wajib diisi' },
        { status: 400 }
      );
    }

    if (!payload) {
      return Response.json(
        { error: 'Payload wajib diisi' },
        { status: 400 }
      );
    }

    // 🔍 CEK DOKUMEN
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

    // 🔒 LOCK: tidak boleh update jika finalized
    if (doc.status === 'finalized') {
      return Response.json(
        { error: 'Dokumen sudah dikunci (finalized)' },
        { status: 400 }
      );
    }

    // 📝 UPDATE DATA
    const { data, error } = await supabase
      .from('documents')
      .update({
        payload: payload,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return Response.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      data
    });

  } catch (err) {
    return Response.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}