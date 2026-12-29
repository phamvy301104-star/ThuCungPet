import { app } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap() {
  await connectDB();
  app.listen(env.port, () => console.log(`[api] DichVuPet API listening on http://localhost:${env.port}`));
}

bootstrap().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
