// Test file to verify @/ alias resolution
try {
  const VideoEditor = require('./src/components/editor/VideoEditor.tsx');
  console.log('✓ Relative import works');
} catch (e) {
  console.log('✗ Relative import failed:', e.message);
}

try {
  const VideoEditor = require('@/components/editor/VideoEditor.tsx');
  console.log('✓ @/ alias import works');
} catch (e) {
  console.log('✗ @/ alias import failed:', e.message);
}

try {
  const ThemeProvider = require('@/components/theme-provider.tsx');
  console.log('✓ @/ theme-provider alias import works');
} catch (e) {
  console.log('✗ @/ theme-provider alias import failed:', e.message);
}