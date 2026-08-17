const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  mode: 'production',
  entry: './src/main.js',
  output: {
    // Content hash busts caches on deploy; the injected <script> tag tracks it.
    filename: 'app.[contenthash:8].js',
    // mermaid lazy-loads each diagram type via dynamic import(), so webpack
    // emits extra chunks alongside app.js — they load on demand at runtime.
    chunkFilename: '[name].[contenthash:8].chunk.js',
    path: path.resolve(__dirname, 'dist'),
    // 'auto' resolves chunk URLs relative to app.js, so the build works whether
    // served from a domain root or a GitHub Pages project subpath (/<repo>/).
    publicPath: 'auto',
    clean: true,
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      // Injects <script defer src="app.<hash>.js"> so dist/ is a complete site.
      inject: 'body',
    }),
  ],
};
