import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { fileName, fileBase64, contentType } = req.body;

      if (!fileName || !fileBase64) {
        return res.status(400).json({ error: 'Missing file data' });
      }

      const buffer = Buffer.from(fileBase64, 'base64');
      const timestamp = Date.now();
      const storagePath = `${timestamp}-${fileName}`;

      const { data, error } = await supabase.storage
        .from('blueprints')
        .upload(storagePath, buffer, { contentType, upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('blueprints')
        .getPublicUrl(storagePath);

      return res.status(200).json({
        url: urlData.publicUrl,
        path: storagePath,
        fileName
      });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Upload file API error:', err);
    res.status(500).json({ error: err.message });
  }
}
