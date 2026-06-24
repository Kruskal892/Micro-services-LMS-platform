import type { FastifyInstance } from "fastify";
import type { ApiError } from "@repo/shared";

// Auth endpoints. Logic is implemented in the next step:
//   - bcrypt password hashing
//   - zod input validation
//   - JWT issuing via @repo/shared (signAccessToken)
// For now these are 501 stubs so the route surface and contract are visible.
export async function authRoutes(app: FastifyInstance) {
  const notImplemented = (name: string): ApiError => ({
    error: "NotImplemented",
    message: `${name} is not implemented yet`,
  });

  // POST /auth/register
  app.post("/register", async (_req, reply) =>
    reply.code(501).send(notImplemented("register")),
  );

  // POST /auth/login
  app.post("/login", async (_req, reply) =>
    reply.code(501).send(notImplemented("login")),
  );

  // GET /auth/me
  app.get("/me", async (_req, reply) =>
    reply.code(501).send(notImplemented("me")),
  );
}
