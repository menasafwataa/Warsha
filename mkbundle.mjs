import { build } from 'esbuild';
await build({ entryPoints: ['/workspace/Warsha/app.js'], bundle: true, format: 'iife', write: true, outfile: '/tmp/test-bundle.js', logLevel: 'error', minify: false });
