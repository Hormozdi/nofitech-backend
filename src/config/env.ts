import { config } from "dotenv";

config();

export const env = {
  DATABASE_URL: process.env.DATABASE_URL || "",
  PORT: process.env.PORT ? parseInt(process.env.PORT) : 3000,
  NODE_ENV: process.env.NODE_ENV || "development",
  JWT_SECRET: process.env.JWT_SECRET || "default_secret",
  BREVO_API_KEY: process.env.BREVO_API_KEY || "",
  BALE_API_USERNAME: process.env.BALE_API_USERNAME || "",
  BALE_API_PASSWORD: process.env.BALE_API_PASSWORD || "",
  RECAPTCHA_SECRET_KEY: process.env.RECAPTCHA_SECRET_KEY || "",
};
