const path = require('path');
console.log('Current directory:', __dirname);

// Test if the path mapping works for jsconfig
try {
  const VideoEditor = require('./src/components/editor/VideoEditor.tsx');
  console.log('✓ Relative path import successful');
} catch (e) {
  console.log('✗ Relative path import failed:', e.message);
}

// Test the resolved path for @/
const resolvedPath = path.resolve(__dirname, './src/components/editor/VideoEditor.tsx');
console.log('Resolved path for @/components/editor/VideoEditor.tsx:', resolvedPath);

// Check if file exists
const fs = require('fs');
if (fs.existsSync(resolvedPath)) {
  console.log('✓ File exists at resolved path');
} else {
  console.log('✗ File does not exist at resolved path');
}

// Test @/ alias using the jsconfig path mapping
const aliasPath = '@/components/editor/VideoEditor.tsx'.replace('@/', './src/');
const resolvedAliasPath = path.resolve(__dirname, aliasPath);
console.log('Resolved path for @/components/editor/VideoEditor.tsx via alias:', resolvedAliasPath);

if (fs.existsSync(resolvedAliasPath)) {
  console.log('✓ File exists via @/ alias path');
} else {
  console.log('✗ File does not exist via @/ alias path');
}