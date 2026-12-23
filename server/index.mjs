import { app, ensureMongo } from './app.mjs';

const PORT = Number(process.env.PORT || 3001);

ensureMongo().finally(() => {
  app.listen(PORT, () => {
    console.log(`[API] Server listening on http://127.0.0.1:${PORT}`);
  });
});
