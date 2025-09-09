import { OtpStatus, type OtpType } from "@prisma/client";
import { env as envConfig } from "../config/env.js";
import prisma from "../config/database.js";
export const otpService = {
  updateOtp: async ({ id, used }: { id: string; used: boolean }) => {
    const otp = await prisma.otpVerification.update({
      where: { id: parseInt(id) },
      data: { status: OtpStatus.used },
    });

    return otp;
  },
  getOtpById: async (id: string) => {
    const otp = await prisma.otpVerification.findUnique({
      where: { id: parseInt(id) },
    });

    return otp;
  },
  checkActiveRequestExists: async (
    ip: string,
    phone?: string,
    email?: string
  ) => {
    const isExists = await prisma.otpVerification.findFirst({
      where: {
        OR: [email ? { email } : {}, phone ? { phone } : {}, ip ? { ip } : {}],
        createdAt: {
          gte: new Date(Date.now() - 2 * 60 * 1000), // Created in the last 2 minutes
        },
      },
    });

    return isExists;
  },
  saveOtp: async (
    type: OtpType,
    email: string,
    phone: string,
    otp: string,
    ip: string,
    status: OtpStatus = OtpStatus.pending
  ) => {
    const otpVerification = await prisma.otpVerification.create({
      data: {
        type,
        email,
        phone,
        otp,
        expiresAt: new Date(Date.now() + 1000 * 60 * 5),
        ip,
        status,
      },
    });

    return otpVerification;
  },
};
