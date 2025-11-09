const fs = require('fs');
const path = require('path');

const removeComments = (content) => {
  return content
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*/g, '')
    .replace(/^\s*[\r\n]/gm, '\n')
    .replace(/\n{3,}/g, '\n\n');
};

const processFile = (filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const cleaned = removeComments(content);
    
    if (content !== cleaned) {
      fs.writeFileSync(filePath, cleaned, 'utf8');
      console.log(`✅ Cleaned: ${filePath}`);
      return 1;
    }
    return 0;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return 0;
  }
};

const processDirectory = (dirPath, extensions = ['.tsx', '.ts', '.jsx', '.js']) => {
  let count = 0;
  
  const files = fs.readdirSync(dirPath);
  
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      if (!file.startsWith('.') && file !== 'node_modules' && file !== 'dist') {
        count += processDirectory(fullPath, extensions);
      }
    } else if (extensions.some(ext => file.endsWith(ext))) {
      count += processFile(fullPath);
    }
  }
  
  return count;
};

const srcPath = path.join(__dirname, '..', 'src');
console.log('🧹 Membersihkan komentar dari semua file...\n');

const filesProcessed = processDirectory(srcPath);

console.log(`\n✨ Selesai! ${filesProcessed} file dibersihkan.`);
