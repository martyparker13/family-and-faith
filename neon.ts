import { defineConfig } from '@neon/config/v1';

export default defineConfig({
  // Postgres is always on; auth and other services stay off for this Vercel + Expo app.
  auth: false,
  branch: (branch) => {
    if (branch.isDefault) {
      return {};
    }
    if (!branch.exists) {
      return { ttl: '7d' };
    }
    return {};
  },
});