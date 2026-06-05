import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import sql from "@/lib/db";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { negocio_id, itens, desconto, total, entrada, num_parcelas } = await req.json();

  if (!negocio_id || !itens?.length || total <= 0) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const parcela = (total - entrada) / num_parcelas;

  // 1. orçamento
  const orcs = await sql`
    INSERT INTO orcamentos (negocio_id, valor_total, desconto_percentual, status)
    VALUES (${negocio_id}, ${total}, ${desconto}, 'aprovado')
    RETURNING id
  `;
  const orcamento_id = orcs[0].id;

  // 2. itens do orçamento
  for (const i of itens) {
    await sql`
      INSERT INTO itens_orcamento (orcamento_id, descricao, ambiente, quantidade, valor_unitario)
      VALUES (${orcamento_id}, ${i.desc}, ${i.amb}, ${i.qtd}, ${i.val})
    `;
  }

  // 3. contrato
  const contratos = await sql`
    INSERT INTO contratos (negocio_id, orcamento_id, valor_total, entrada, num_parcelas)
    VALUES (${negocio_id}, ${orcamento_id}, ${total}, ${entrada}, ${num_parcelas})
    RETURNING id
  `;
  const contrato_id = contratos[0].id;

  // 4. parcelas
  const hoje = new Date().toISOString().slice(0, 10);
  await sql`
    INSERT INTO pagamentos (contrato_id, tipo, numero, valor, vencimento, pago)
    VALUES (${contrato_id}, 'entrada', 0, ${entrada}, ${hoje}, true)
  `;
  for (let k = 0; k < num_parcelas; k++) {
    const d = new Date();
    d.setMonth(d.getMonth() + k + 1);
    const venc = d.toISOString().slice(0, 10);
    await sql`
      INSERT INTO pagamentos (contrato_id, tipo, numero, valor, vencimento, pago)
      VALUES (${contrato_id}, 'parcela', ${k + 1}, ${parcela}, ${venc}, false)
    `;
  }

  // 5. move negócio para contrato
  await sql`
    UPDATE negocios SET etapa = 'contrato', valor_fechado = ${total} WHERE id = ${negocio_id}
  `;

  return NextResponse.json({ ok: true, contrato_id });
}
