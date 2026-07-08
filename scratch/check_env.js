import fs from 'fs';

console.log("Environment variables keys:");
Object.keys(process.env).forEach(key => {
  if (key.toLowerCase().includes('key') || key.toLowerCase().includes('token') || key.toLowerCase().includes('gemini') || key.toLowerCase().includes('google') || key.toLowerCase().includes('secret')) {
    console.log(`- ${key}: [exists, length: ${process.env[key]?.length}]`);
  } else {
    console.log(`- ${key}`);
  }
});
