import { supabase } from '@/lib/supabase';

export async function POST(req) {
  try {
    const body = await req.json();

    const { data, error } = await supabase
      .from('documents')
      .insert({
        payload: body,
        status: 'draft'
      })
      .select()
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json(data);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}