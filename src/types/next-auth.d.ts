import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      username: string;
      nama: string;
      role: string;
      sessionToken: string;
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    nama: string;
    role: string;
    sessionToken: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username: string;
    nama: string;
    role: string;
    sessionToken: string;
  }
}
