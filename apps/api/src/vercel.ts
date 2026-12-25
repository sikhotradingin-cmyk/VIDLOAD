import { createProductionApp } from './production-app.js';

// Official Vercel Fastify entrypoint: register routes before calling listen().
const app = createProductionApp(process.env);
const port = Number(process.env.PORT ?? 3000);

await app.listen({ host: '0.0.0.0', port });
