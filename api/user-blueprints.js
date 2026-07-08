import supabase from './db-client.js';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized - No token provided' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized - Invalid token' });

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('user_blueprints')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { original_name, file_url, file_type, file_size } = req.body;
      const { data, error } = await supabase
        .from('user_blueprints')
        .insert({
          user_id: user.id,
          user_email: user.email,
          original_name,
          file_url,
          file_type,
          file_size,
          status: 'uploaded'
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, status, analysis_results, model_generated, model_details } = req.body;

      const { data: bp, error: bpError } = await supabase
        .from('user_blueprints')
        .select('user_id')
        .eq('id', id)
        .single();
      if (bpError || bp.user_id !== user.id) {
        return res.status(403).json({ error: 'Forbidden - Not your blueprint' });
      }

      const updates = { updated_at: new Date().toISOString() };
      if (status !== undefined) updates.status = status;
      if (analysis_results !== undefined) updates.analysis_results = analysis_results;
      if (model_generated !== undefined) updates.model_generated = model_generated;
      if (model_details !== undefined) updates.model_details = model_details;

      const { data, error } = await supabase
        .from('user_blueprints')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;

      const { data: bp, error: bpError } = await supabase
        .from('user_blueprints')
        .select('user_id')
        .eq('id', id)
        .single();
      if (bpError || bp.user_id !== user.id) {
        return res.status(403).json({ error: 'Forbidden - Not your blueprint' });
      }

      const { error } = await supabase
        .from('user_blueprints')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('User blueprints API error:', err);
    res.status(500).json({ error: err.message });
  }
}
