import "dotenv/config";
import { env } from "./env.js";
import { buildApp } from "./app.js";

const app = buildApp();

app
  .listen({ port: env.AUTH_SERVICE_PORT, host: "0.0.0.0" })
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
