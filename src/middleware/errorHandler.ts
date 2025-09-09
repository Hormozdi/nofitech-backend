import type { Context } from "hono";

export const errorHandler = (error: Error, c: Context) => {
  const status = 400;
  const message = error.message || "Internal Server Error";

  return c.json({ error: message }, status);
};
