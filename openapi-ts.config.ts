import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: 'http://localhost:3000/api/docs-json',
  output: 'src/lib/api/generated',
  plugins: ['@hey-api/client-fetch'],
});
