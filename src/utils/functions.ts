import type { Context } from "hono";
import type { JWTTokenType } from "../types.js";

export function checkAuth(c: Context) {
  const JWTTokenType: JWTTokenType = c.get("jwtPayload");

  if (!JWTTokenType || !JWTTokenType.userId) {
    throw new Error("وارد حساب کاربری خود شوید");
  }
}

export function getPaginationData(c: Context) {
  const page = parseInt(c.req.query("page") || "1", 10);
  const pageSize = parseInt(c.req.query("pageSize") || "10", 10);
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}
