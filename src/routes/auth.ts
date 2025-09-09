import { Hono } from "hono";
import { userService } from "../services/user.js";
import { sign } from "hono/jwt";
import { env } from "hono/adapter";
import type { Context } from "hono";
import type { JWTTokenType } from "../types.js";
import { checkAuth } from "../utils/functions.js";
import { brevoService } from "../services/brevo.js";
import { otpService } from "../services/otp.js";
import { getConnInfo } from "hono/cloudflare-workers";
import { baleService } from "../services/bale.js";
import { OtpStatus } from "@prisma/client";
import axios from "axios";
import { env as envConfig } from "../config/env.js";

const authRoutes = new Hono();

authRoutes.get("", async (c: Context) => {
  checkAuth(c);

  const { userId }: JWTTokenType = c.get("jwtPayload");

  const user = await userService.getUserById({ userId });

  if (!user) {
    throw new Error("کاربری با این اطلاعات یافت نشد");
  }

  return c.json({ user });
});

authRoutes.post("/", async (c: Context) => {
  const info = getConnInfo(c);
  const { type, email, phone, recaptchaToken } = await c.req.json();
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const isExists = await otpService.checkActiveRequestExists(
    info.remote.address || "",
    phone,
    email
  );

  if (isExists) {
    throw new Error("لطفا 2 دقیقه دیگر درخواست بفرستید");
  }

  const { data } = await axios.post(
    "https://www.google.com/recaptcha/api/siteverify",
    new URLSearchParams({
      secret: envConfig.RECAPTCHA_SECRET_KEY,
      response: recaptchaToken,
    }),
    {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      proxy: false,
    }
  );

  if (!data.success) {
    throw new Error("کد امنیتی اشتباه است");
  }

  if (["bale", "sms"].includes(type)) {
    if (type === "bale") {
      await baleService.sendOtp(phone, otp);
    } else if (type === "sms") {
      // await smsService.sendOtp(phone, otp);
    }
  } else if (type === "email") {
    await brevoService.sendOtpEmail(email, otp);
  }

  const { id } = await otpService.saveOtp(
    type,
    email,
    phone,
    otp,
    info.remote.address || "",
    OtpStatus.sent
  );

  return c.json({ id });
});

authRoutes.post("/verify", async (c: Context) => {
  const { JWT_SECRET } = env(c);

  const { id, code } = await c.req.json();

  const otp = await otpService.getOtpById(id);

  if (!otp) {
    throw new Error("کد تایید اشتباه است");
  }

  if (otp.status === OtpStatus.used) {
    throw new Error("کد تایید استفاده شده است");
  }

  if (otp.otp !== code) {
    throw new Error("کد تایید اشتباه است");
  }

  if (otp.expiresAt < new Date()) {
    throw new Error("کد تایید منقضی شده است");
  }

  const user = await userService.findOrCreateUser({
    email: otp.email || undefined,
    phone: otp.phone || undefined,
  });

  const token = await sign({ userId: user.id }, JWT_SECRET);

  await otpService.updateOtp({ id, used: true });

  return c.json({ token });
});

authRoutes.post("/google/verify", async (c: Context) => {
  const { JWT_SECRET } = env(c);
  const { access_token } = await c.req.json();

  const { data } = await axios.get(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: { Authorization: `Bearer ${access_token}` },
      proxy: false,
    }
  );

  const user = await userService.findOrCreateUser({
    email: data.email || undefined,
  });

  const token = await sign({ userId: user.id }, JWT_SECRET);

  return c.json({ token });
});

export { authRoutes };
