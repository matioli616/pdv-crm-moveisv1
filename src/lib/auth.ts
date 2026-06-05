import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import sql from "./db";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const rows = await sql`
          SELECT id, email, nome, senha_hash FROM users WHERE email = ${credentials.email} LIMIT 1
        `;
        const user = rows[0];
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.password, user.senha_hash as string);
        if (!ok) return null;
        return { id: user.id as string, email: user.email as string, name: user.nome as string };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
};
