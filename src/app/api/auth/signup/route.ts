import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import sql from "@/lib/db";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: "Email e senha obrigatórios" }, { status: 400 });
  }
  const hash = await bcrypt.hash(password, 10);
  const nome = email.split("@")[0];
  try {
    await sql`
      INSERT INTO users (email, nome, senha_hash)
      VALUES (${email}, ${nome}, ${hash})
    `;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Email já cadastrado" }, { status: 400 });
  }
}
