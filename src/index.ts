import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { env as envConfig } from "./config/env.js";
import { authMiddleware } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { checkAuth } from "./utils/functions.js";
import { authRoutes } from "./routes/auth.js";
import { UserRoutes } from "./routes/user.js";

type Bindings = typeof envConfig;

const app = new Hono<{ Bindings: Bindings }>();
app.onError(errorHandler);

app.use(cors());

app.get("/", (c) => {
  return c.text("Server is running!");
});

app.use(authMiddleware);

app.route("/auth", authRoutes);

app.use(async (c, next) => {
  checkAuth(c);
  await next();
});

app.route("/users", UserRoutes);

const port = envConfig.PORT;
console.log(`Server is running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
