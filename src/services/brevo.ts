import axios from "axios";
import { env as envConfig } from "../config/env.js";

export const brevoService = {
  sendOtpEmail: async (email: string, otp: string) => {
    try {
      await axios.post(
        "https://api.brevo.com/v3/smtp/email",
        {
          sender: {
            name: "تایید مالکیت",
            email: "hormozdi.hooman@gmail.com",
          },
          to: [{ email }],
          // <h2 style="text-align: tight; direction: rtl; font-family: Tahoma, Arial, sans-serif;">تایید مالکیت آدرس ایمیل</h2>
          htmlContent: `<!DOCTYPE html>
            <html lang="fa" dir="rtl">
              <body>
                <p style="text-align: tight; direction: rtl; font-family: Tahoma, Arial, sans-serif;">کد تایید : ${otp}</p>
              </body>
            </html>`,
          subject: "تایید مالکیت آدرس ایمیل",
        },
        {
          headers: {
            Accept: "application/json",
            "api-key": envConfig.BREVO_API_KEY,
            "Content-Type": "application/json",
          },
          proxy: false,
        }
      );
    } catch (error) {
      console.error("Error:", error);
    }
  },
};
