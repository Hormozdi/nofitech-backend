import axios from "axios";
import { env as envConfig } from "../config/env.js";

const baleApiBaseUrl = "https://safir.bale.ai/api/v2";

export const baleService = {
  sendOtp: async (phone: string, otp: string) => {
    try {
      const data = new URLSearchParams();
      data.append("grant_type", "client_credentials");
      data.append("client_secret", envConfig.BALE_API_PASSWORD);
      data.append("scope", "read");
      data.append("client_id", envConfig.BALE_API_USERNAME);

      const tokenResponse = await axios.post(
        `${baleApiBaseUrl}/auth/token`,
        data,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          proxy: false,
        }
      );

      const token = tokenResponse.data.access_token;

      console.log(phone);

      await axios.post(
        `${baleApiBaseUrl}/send_otp`,
        {
          phone: phone.startsWith("0")
            ? phone.replace("0", "98")
            : phone.startsWith("+")
            ? phone.replace("+", "")
            : phone,
          otp: parseInt(otp),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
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
