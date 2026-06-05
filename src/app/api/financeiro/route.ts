import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import sql from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pagamentos = await sql`
    SELECT
      p.id, p.tipo, p.numero, p.valor, p.vencimento, p.pago, p.contrato_id,
      n.cliente_nome, n.vendedor_nome, n.comissao_percentual,
      c.valor_total as contrato_valor
    FROM pagamentos p
    JOIN contratos c ON c.id = p.contrato_id
    JOIN v_negocios n ON n.id = c.negocio_id
    ORDER BY p.vencimento
  `;

  return NextResponse.json(pagamentos);
}
