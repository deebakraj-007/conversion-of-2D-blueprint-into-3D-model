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

async function associate() {
  console.log("Searching for tester123@example.com...");
  const { data: { users }, error: authError } = await supabase.auth.admin.listUsers();
  
  if (authError) {
    console.error("Error listing users:", authError);
    return;
  }
  
  const testUser = users.find(u => u.email === 'tester123@example.com');
  if (!testUser) {
    console.error("Test user tester123@example.com not found!");
    return;
  }
  
  console.log(`Found test user ID: ${testUser.id}`);
  
  // Create a copy of blueprint ID 33 for the test user
  const { data: original } = await supabase
    .from('user_blueprints')
    .select('*')
    .eq('id', 33)
    .single();
    
  if (!original) {
    console.error("Original blueprint ID 33 not found!");
    return;
  }
  
  // Insert copy
  const { data: newBp, error: insertError } = await supabase
    .from('user_blueprints')
    .insert({
      user_id: testUser.id,
      user_email: testUser.email,
      original_name: original.original_name,
      file_url: original.file_url,
      file_type: original.file_type,
      file_size: original.file_size,
      status: 'uploaded'
    })
    .select();
    
  if (insertError) {
    console.error("Insert error:", insertError);
    return;
  }
  
  console.log("Successfully created copy for test user:", newBp);
}

associate();
