import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('uploads')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { original_name, file_url, file_type, file_size } = req.body;
      const { data, error } = await supabase
        .from('uploads')
        .insert({ original_name, file_url, file_type, file_size, status: 'uploaded' })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, status, analysis_results, model_generated } = req.body;
      const updates = {};
      if (status !== undefined) updates.status = status;
      if (analysis_results !== undefined) updates.analysis_results = analysis_results;
      if (model_generated !== undefined) updates.model_generated = model_generated;
      const { data, error } = await supabase
        .from('uploads')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase
        .from('uploads')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Uploads API error:', err);
    res.status(500).json({ error: err.message });
  }
}
