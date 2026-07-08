import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { uploadId, table, analysisResults } = req.body;
      const tableName = table === 'user_blueprints' ? 'user_blueprints' : 'uploads';

      if (!uploadId) {
        return res.status(400).json({ error: 'Missing uploadId' });
      }

      // Fetch blueprint details to customize analysis based on the actual file uploaded
      const { data: blueprint, error: fetchError } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', uploadId)
        .single();

      if (fetchError || !blueprint) {
        return res.status(404).json({ error: 'Blueprint not found' });
      }

      let analysisResultsObj = analysisResults;

      if (!analysisResultsObj) {
        analysisResultsObj = {
          walls: {
            count: 0,
            totalLength: '0.0',
            thickness: '0.15m',
            material: 'Reinforced Concrete',
            segments: []
          },
          rooms: {
            count: 0,
            detected: []
          },
          doors: {
            count: 0,
            types: [],
            width: '0.9m standard',
            items: []
          },
          windows: {
            count: 0,
            types: [],
            avgSize: '1.2m x 1.5m',
            items: []
          },
          totalArea: '0.0 m²',
          floors: 1,
          confidence: '0.0%'
        };
      }

      // Update the record
      const { data, error } = await supabase
        .from(tableName)
        .update({
          status: 'analyzed',
          analysis_results: analysisResultsObj
        })
        .eq('id', uploadId)
        .select()
        .single();

      if (error) throw error;

      return res.status(200).json({
        success: true,
        analysis: analysisResultsObj,
        upload: data
      });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Analyze API error:', err);
    res.status(500).json({ error: err.message });
  }
}
