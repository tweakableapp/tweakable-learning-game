import { defineConfig } from 'vitest/config';

// Vitest config for the ROOM checks (`npm run test:rooms`): every room as
// shipped, checked on its maps - tests/rooms/. A developers' check, kept OUT of
// `npm test` on purpose: once a player has changed a room (that is the game),
// its check is expected to fail, and the Assistant's "Run tests" must never
// hand that back as something to "fix".
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/rooms/**/*.test.ts'],
  },
});
