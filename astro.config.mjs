// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Milonga',
      cssVariable: '--fonte-camila',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Alegreya',
      cssVariable: '--fonte-camila-texto',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--fonte-matheus',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      // O corte de título: sem isto vem o de texto corrido, mais grosso e mais aberto.
      options: { experimental: { variableAxis: { opsz: ['72'] } } },
      fallbacks: ['Georgia', 'serif'],
    },
    {
      // Separada da outra porque só se usa num peso: pedidas juntas, ela vem com quase o triplo do tamanho.
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--fonte-matheus-inclinada',
      weights: [400],
      styles: ['italic'],
      subsets: ['latin'],
      options: { experimental: { variableAxis: { opsz: ['72'] } } },
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Hanken Grotesk',
      cssVariable: '--fonte-matheus-texto',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
    },
  ],
});
