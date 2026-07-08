import fs from 'fs';
import https from 'https';

const url = 'https://yspwanmcjmdcghdvyyae.supabase.co/storage/v1/object/public/blueprints/1782995321978-2d%20blueprint.jpeg';
const file = fs.createWriteStream("scratch/user_blueprint.jpeg");

https.get(url, function(response) {
  response.pipe(file);
  file.on('finish', function() {
    file.close();
    console.log("Download completed!");
  });
}).on('error', function(err) {
  fs.unlink("scratch/user_blueprint.jpeg", () => {});
  console.error("Error downloading file:", err.message);
});
