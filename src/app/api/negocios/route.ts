import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import sql from "@/lib/db";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const filtro = searchParams.get("filter");

  let data;
  if (filtro === "abertos") {
    data = await sql`
      SELECT * FROM v_negocios
      WHERE etapa NOT IN ('contrato','producao','entrega','concluido','perdido')
      ORDER BY criado_em DESC
    `;
  } else {
    data = await sql`SELECT * FROM v_negocios ORDER BY criado_em DESC`;
  }

  return NextResponse.json(data);
}
