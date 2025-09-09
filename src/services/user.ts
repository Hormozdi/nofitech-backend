import prisma from "../config/database.js";

export const userService = {
  async findOrCreateUser({ email, phone }: { email?: string; phone?: string }) {
    let user = await this.findUserByEmailOrPhone({ email, phone });

    if (!user) {
      user = await this.createUser({
        email: email || "",
        phone: phone || "",
      });
    }

    return user;
  },
  async findUserByEmailOrPhone({
    email,
    phone,
  }: {
    email?: string;
    phone?: string;
  }) {
    let user;
    if (email) {
      user = await this.getUserByEmail({ email });
    } else if (phone) {
      user = await this.getUserByPhone({ phone });
    }

    return user;
  },
  async createUser({ email, phone }: { email: string; phone: string }) {
    const user = await prisma.user.create({
      data: {
        email,
        phone,
      },
    });

    return user;
  },
  async getUserByPhone({ phone }: { phone: string }) {
    const user = await prisma.user.findFirst({
      where: {
        phone,
      },
    });

    return user;
  },
  async getUserByEmail({ email }: { email: string }) {
    const user = await prisma.user.findFirst({
      where: {
        email,
      },
    });

    return user;
  },
  async getUserById({ userId }: { userId: number }) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    return user;
  },
};
