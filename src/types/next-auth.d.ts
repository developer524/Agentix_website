import type { DefaultSession } from "next-auth";
import type { ResearchAccess, UserRole } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      researchAccess: ResearchAccess;
    } & DefaultSession["user"];
  }

  interface User {
    role: UserRole;
    researchAccess: ResearchAccess;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: UserRole;
    researchAccess?: ResearchAccess;
  }
}
