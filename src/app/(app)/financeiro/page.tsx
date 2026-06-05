"use client";
import { useEffect, useState } from "react";
import { BRL, fmtDate } from "@/lib/helpers";
import PageHeader from "@/components/PageHeader";

type Pag = {
  id: string;
  tipo: string;
  numero: number;
  valor: number;
  vencimento: string;
  pago: boolean;
  contrato_id: string;
  cliente_nome: string;
  vendedor_nome: string;
  comissao_percentual: number;
  contrato_valor: number;
};

export default function Financeiro() {
  const [pagamentos, setPagamentos] = useState<Pag[]>([]);
  const [comissoes, setComissoes] = useState<[string, number][]>([]);

  useEffect(() => {
    fetch("/api/financeiro")
      .then((r) => r.json())
      .then((pags: Pag[]) => {
        if (!Array.isArray(pags)) return;
        setPagamentos(pags);

        const com: Record<string, number> = {};
        const seen = new Set<string>();
        pags.forEach((p) => {
          const key = `${p.contrato_id}`;
          if (!seen.has(key)) {
            seen.add(key);
            const nome = p.vendedor_nome || "—";
            const pct = Number(p.comissao_percentual || 4) / 100;
            com[nome] = (com[nome] || 0) + Number(p.contrato_valor) * pct;
          }
        });
        setComissoes(Object.entries(com).sort((a, b) => b[1] - a[1]));
      });
  }, []);

  const recebido = pagamentos.filter((p) => p.pago).reduce((s, p) => s + Number(p.valor), 0);
  const aReceber = pagamentos.filter((p) => !p.pago).reduce((s, p) => s + Number(p.valor), 0);
  const total = recebido + aReceber;

  return (
    <>
      <PageHeader title="Financeiro" sub="Contas a receber e comissões" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Kpi l="Total contratado" v={BRL(total)} />
          <Kpi l="Recebido" v={BRL(recebido)} ok />
          <Kpi l="A receber" v={BRL(aReceber)} />
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4 items-start">
          <div className="card p-6 overflow-x-auto">
            <h3 className="font-display text-[17px] font-semibold mb-4">
              Contas a receber
            </h3>
            <table className="w-full">
              <thead>
                <tr className="text-[11px] uppercase tracking-wide text-muted font-bold">
                  <th className="text-left pb-3 px-3">Cliente</th>
                  <th className="text-left pb-3 px-3">Parcela</th>
                  <th className="text-left pb-3 px-3">Vencimento</th>
                  <th className="text-left pb-3 px-3">Valor</th>
                  <th className="text-left pb-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {pagamentos.map((p) => (
                  <tr key={p.id} className="border-t border-line">
                    <td className="py-3 px-3 text-sm font-semibold">
                      {p.cliente_nome || "—"}
                    </td>
                    <td className="py-3 px-3 text-sm">
                      {p.tipo === "entrada" ? "Entrada" : `${p.numero}/6`}
                    </td>
                    <td className="py-3 px-3 text-sm">{fmtDate(p.vencimento)}</td>
                    <td className="py-3 px-3 text-sm font-bold">{BRL(Number(p.valor))}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`tag ${
                          p.pago ? "bg-[#e7f0e8] text-ok" : "bg-[#f7ecd9] text-bronzed"
                        }`}
                      >
                        {p.pago ? "Pago" : "Em aberto"}
                      </span>
                    </td>
                  </tr>
                ))}
                {pagamentos.length === 0 && (
                  <tr>
                    <td className="py-4 px-3 text-muted text-sm" colSpan={5}>
                      Nenhuma venda fechada ainda. Feche uma no PDV.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="card p-6">
            <h3 className="font-display text-[17px] font-semibold mb-4">
              Comissões a pagar
            </h3>
            {comissoes.length === 0 && (
              <p className="text-muted text-sm">Sem comissões ainda.</p>
            )}
            {comissoes.map(([nome, val]) => (
              <div
                key={nome}
                className="flex items-center gap-3 py-3 border-b border-line last:border-0"
              >
                <div className="w-9 h-9 rounded-full bg-cream2 flex items-center justify-center font-bold text-bronzed">
                  {nome[0]}
                </div>
                <div className="font-bold text-sm">{nome}</div>
                <div className="ml-auto font-bold text-ok font-display">{BRL(val)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function Kpi({ l, v, ok }: { l: string; v: string; ok?: boolean }) {
  return (
    <div className="card p-5">
      <div className="text-xs text-muted font-semibold uppercase tracking-wide">{l}</div>
      <div className="font-display text-[28px] font-semibold mt-2">{v}</div>
      {ok && <div className="text-xs mt-1 font-semibold text-ok">recebido</div>}
    </div>
  );
}
