import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import sql from "@/lib/db";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { nome, telefone, origem, titulo, valor_estimado } = await req.json();

  const clientes = await sql`
    INSERT INTO clientes (nome, telefone, origem)
    VALUES (${nome}, ${telefone}, ${origem}::origem_lead)
    RETURNING id
  `;
  const cliente_id = clientes[0].id;

  await sql`
    INSERT INTO negocios (cliente_id, titulo, valor_estimado, etapa)
    VALUES (${cliente_id}, ${titulo}, ${valor_estimado || 0}, 'lead_novo')
  `;

  return NextResponse.json({ ok: true });
}
