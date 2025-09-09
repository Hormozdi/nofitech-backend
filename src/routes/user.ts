import { Hono } from "hono";
import type { Context } from "hono";
import type { JWTTokenType } from "../types.js";
import { getPaginationData } from "../utils/functions.js";
import axios from "axios";

const UserRoutes = new Hono();

UserRoutes.get("/", async (c) => {
  const { userId }: JWTTokenType = c.get("jwtPayload");

  const { page, pageSize } = getPaginationData(c);

  const { data: users } = await axios.get(
    "https://jsonplaceholder.typicode.com/users",
    {
      proxy: false,
    }
  );

  const total = 10;

  return c.json({ users, pagination: { total, page, pageSize } });
});

UserRoutes.delete("/:userId", async (c: Context) => {
  const userId = c.req.param("userId");

  await axios.delete(`https://jsonplaceholder.typicode.com/users/${userId}`, {
    proxy: false,
  });

  return c.json({
    message: "کاربر حذف شد",
  });
});

export { UserRoutes };
