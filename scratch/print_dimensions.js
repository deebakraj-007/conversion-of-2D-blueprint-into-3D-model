import fs from 'fs';

function getJpgSize(filePath) {
  const buffer = fs.readFileSync(filePath);
  let i = 2;
  while (i < buffer.length - 8) {
    if (buffer[i] === 0xFF) {
      const marker = buffer[i + 1];
      // SOF markers: 0xC0 to 0xC3, 0xC5 to 0xC7, 0xC9 to 0xCB, 0xCD to 0xCF
      if ((marker >= 0xC0 && marker <= 0xC3) || (marker >= 0xC5 && marker <= 0xC7) || (marker >= 0xC9 && marker <= 0xCB) || (marker >= 0xCD && marker <= 0xCF)) {
        const height = buffer.readUInt16BE(i + 5);
        const width = buffer.readUInt16BE(i + 7);
        return { width, height };
      }
    }
    i++;
  }
  return null;
}

const size = getJpgSize('scratch/user_blueprint.jpeg');
if (size) {
  console.log(`Dimensions: ${size.width}x${size.height}`);
  console.log(`Aspect ratio: ${size.width / size.height}`);
  console.log(`File size in bytes: ${fs.statSync('scratch/user_blueprint.jpeg').size}`);
} else {
  console.log("Could not find JPEG SOF0 marker");
}
