// app/api/documents/[id]/preview/route.js
import { supabase } from '@/lib/supabase';

export async function GET(req, context) {
  const { id } = await context.params; // ✅

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data.payload);
}