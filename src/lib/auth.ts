import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma), // Temporarily disable adapter to avoid conflicts
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email as string
          },
          include: {
            zone: true
          }
        })

        if (!user || !user.password) {
          return null
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        if (!passwordMatch) {
          return null
        }

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone || undefined,
          zoneId: user.zoneId || undefined,
          zoneName: user.zone?.name || undefined,
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user, account, profile }) {
      // Persist the user's role and other custom fields to the token
      if (user) {
        token.role = user.role;
        token.zoneId = user.zoneId;
        token.zoneName = user.zoneName;
        token.phone = user.phone;
      } else if (account?.provider === "google" && profile) {
        // Handle Google OAuth user creation/lookup
        try {
          const googleProfile = profile as any;
          let dbUser = await prisma.user.findUnique({
            where: { email: googleProfile.email },
            include: { zone: true }
          });

          if (!dbUser) {
            // Create new user with Google profile data
            dbUser = await prisma.user.create({
              data: {
                email: googleProfile.email,
                name: googleProfile.name || "Google User",
                role: "MEMBER", // Default role for Google users
                firstName: googleProfile.given_name || "",
                sirName: googleProfile.family_name || "",
                profileImage: googleProfile.picture || null,
              },
              include: { zone: true }
            });
          }

          // Set token properties from database user
          token.sub = dbUser.id;
          token.role = dbUser.role;
          token.zoneId = dbUser.zoneId || undefined;
          token.zoneName = dbUser.zone?.name || undefined;
          token.phone = dbUser.phone || undefined;
        } catch (error) {
          console.error("Error handling Google OAuth in JWT callback:", error);
        }
      } else if (token.sub) {
        // For existing sessions, fetch user data from database
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.sub },
            include: { zone: true }
          });
          if (dbUser) {
            token.role = dbUser.role;
            token.zoneId = dbUser.zoneId || undefined;
            token.zoneName = dbUser.zone?.name || undefined;
            token.phone = dbUser.phone || undefined;
          }
        } catch (error) {
          console.error("Error fetching user in JWT callback:", error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      // Add custom fields to the session
      if (session.user && token) {
        session.user.id = token.sub || "";
        session.user.role = token.role as string || "MEMBER";
        session.user.zoneId = token.zoneId as number | undefined;
        session.user.zoneName = token.zoneName as string | undefined;
        session.user.phone = token.phone as string | undefined;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        try {
          // Check if user exists, if not create with default role
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! }
          });

          if (!existingUser) {
            // Create new user with Google profile data
            const googleProfile = profile as any; // Cast to access Google-specific properties
            await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || googleProfile?.name || "Google User",
                role: "MEMBER", // Default role for Google users
                firstName: googleProfile?.given_name || "",
                sirName: googleProfile?.family_name || "",
                profileImage: googleProfile?.picture || user.image || null,
              }
            });
          }
          return true;
        } catch (error) {
          console.error("Error handling Google sign-in:", error);
          return false;
        }
      }
      return true;
    },
  // removed duplicate session callback
  },
  pages: {
    signIn: "/auth/signin",
  },
  secret: process.env.NEXTAUTH_SECRET,
}

export default NextAuth(authOptions)