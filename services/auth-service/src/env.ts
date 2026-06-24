import { z } from "zod";

// Validate process.env at startup so the service fails fast on misconfig.
// NOTE: @repo/shared's JWT helpers read JWT_SECRET / JWT_EXPIRES_IN directly
// from process.env, so dotenv must run before this module is imported.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  JWT_EXPIRES_IN: z.string().default("1d"),
  AUTH_SERVICE_PORT: z.coerce.number().int().positive().default(4001),
});

export const env = envSchema.parse(process.env);
export type Env = typeof env;
