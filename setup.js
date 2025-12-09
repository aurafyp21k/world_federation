const fs = require('fs');
const path = require('path');

// Create necessary directories
const directories = [
  'server/uploads',
  'server/uploads/profiles',
  'server/uploads/notes',
];

directories.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

console.log('Setup complete! Directories created.');

