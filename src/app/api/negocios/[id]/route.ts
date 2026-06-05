import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import sql from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { etapa, valor_fechado } = await req.json();
  const id = params.id;

  if (etapa !== undefined && valor_fechado !== undefined) {
    await sql`
      UPDATE negocios SET etapa = ${etapa}::etapa_funil, valor_fechado = ${valor_fechado}
      WHERE id = ${id}
    `;
  } else if (etapa !== undefined) {
    await sql`UPDATE negocios SET etapa = ${etapa}::etapa_funil WHERE id = ${id}`;
  }

  return NextResponse.json({ ok: true });
}
