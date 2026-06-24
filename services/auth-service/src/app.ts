import Fastify from "fastify";
import { healthRoutes } from "./routes/health.js";
import { authRoutes } from "./routes/auth.js";

// Builds the Fastify instance. Kept separate from index.ts so it can be
// imported in tests without binding a port.
export function buildApp() {
  const app = Fastify({ logger: true });

  app.register(healthRoutes);
  app.register(authRoutes, { prefix: "/auth" });

  return app;
}
