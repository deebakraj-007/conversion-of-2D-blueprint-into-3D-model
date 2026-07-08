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

async function checkDb() {
  console.log("Querying user_blueprints...");
  const { data, error } = await supabase
    .from('user_blueprints')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error querying db:", error);
    return;
  }

  console.log(`Found ${data.length} blueprints:`);
  data.forEach((bp, index) => {
    console.log(`\n--- Blueprint ${index + 1} ---`);
    console.log(`ID: ${bp.id}`);
    console.log(`Name: ${bp.original_name}`);
    console.log(`Status: ${bp.status}`);
    console.log(`File URL: ${bp.file_url}`);
    console.log(`File Size: ${bp.file_size}`);
    console.log(`Created At: ${bp.created_at}`);
  });
}

checkDb();
