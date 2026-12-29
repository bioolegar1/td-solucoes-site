import { defineConfig } from 'vitest/config';

// A função da Vercel roda em Node, fora do Angular: tem config própria para não entrar no `ng test`.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['api/**/*.spec.ts', 'scripts/**/*.spec.ts'],
  },
});
