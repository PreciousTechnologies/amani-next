import { DefaultSession, DefaultUser } from "next-auth"
import { JWT, DefaultJWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      phone?: string
      zoneId?: number
      zoneName?: string
    } & DefaultSession["user"]
  }

  interface User extends DefaultUser {
    role: string
    phone?: string
    zoneId?: number
    zoneName?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    role: string
    phone?: string
    zoneId?: number
    zoneName?: string
  }
}
