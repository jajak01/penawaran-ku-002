// app/api/documents/[id]/route.js
import { supabase } from '@/lib/supabase';

export async function GET(_, { params }) {
  const { id } = params;

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    return Response.json({ error }, { status: 500 });
  }

  return Response.json(data);
}