import { verify } from "hono/jwt";
import { env } from "hono/adapter";
import type { Context, Next } from "hono";

export const authMiddleware = async (c: Context, next: Next) => {
  const { JWT_SECRET } = env(c);
  const authHeader = c.req.header("Authorization");

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];

    try {
      const payload = await verify(token, JWT_SECRET);
      c.set("jwtPayload", payload);
    } catch (error) {
      console.log("auth error", error);
    }
  }

  return next();
};
