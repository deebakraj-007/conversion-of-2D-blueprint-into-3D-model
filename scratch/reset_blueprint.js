import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Read .env manually
const envContent = fs.readFileSync('.env', 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
});

const supabase = createClient(
  env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

async function resetBlueprint() {
  console.log("Resetting blueprint ID 33 in the database...");
  const { data, error } = await supabase
    .from('user_blueprints')
    .update({
      status: 'uploaded',
      analysis_results: null,
      model_generated: false
    })
    .eq('id', 33)
    .select();

  if (error) {
    console.error("Error resetting blueprint:", error);
    return;
  }

  console.log("Successfully reset blueprint:", data);
}

resetBlueprint();
