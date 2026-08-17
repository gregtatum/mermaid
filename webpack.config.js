const path = require('path');

module.exports = {
  mode: 'production',
  entry: './src/main.js',
  output: {
    filename: 'app.js',
    // mermaid lazy-loads each diagram type via dynamic import(), so webpack
    // emits extra chunks alongside app.js — they load on demand at runtime.
    chunkFilename: '[name].[contenthash:8].chunk.js',
    path: path.resolve(__dirname, 'dist'),
    // 'auto' resolves chunk URLs relative to app.js, so dist/ is portable
    // whether served from root or a subpath.
    publicPath: 'auto',
    clean: true,
  },
};
