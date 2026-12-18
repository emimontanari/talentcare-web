import { defineConfig } from 'astro/config';

export default defineConfig({
  // Astro 7 applies JSX whitespace rules by default, which drops the line breaks
  // that separate inline elements in this markup. Keep HTML-aware compression.
  compressHTML: true,
});
