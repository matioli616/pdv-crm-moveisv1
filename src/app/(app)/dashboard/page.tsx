"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BRL, ETAPAS, ETAPA_LABEL, Etapa, Negocio } from "@/lib/helpers";
import PageHeader from "@/components/PageHeader";

export default function Dashboard() {
  const [neg, setNeg] = useState<Negocio[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("v_negocios")
      .select("*")
      .then(({ data }) => {
        setNeg((data as Negocio[]) || []);
        setLoading(false);
      });
  }, []);

  const ativos = neg.filter((n) => !["concluido", "perdido"].includes(n.etapa));
  const pipeline = ativos.reduce((s, n) => s + Number(n.valor_estimado), 0);
  const fechados = neg.filter((n) =>
    ["contrato", "producao", "entrega", "concluido"].includes(n.etapa)
  );
  const vendasMes = fechados.reduce(
    (s, n) => s + Number(n.valor_fechado || n.valor_estimado),
    0
  );
  const totalFunil = neg.filter((n) => n.etapa !== "perdido").length;
  const conv = totalFunil ? Math.round((fechados.length / totalFunil) * 100) : 0;

  // funil counts
  const ativasEtapas = ETAPAS.slice(0, 8) as Etapa[];
  const counts = ativasEtapas.map(
    (e, i) =>
      neg.filter((n) => {
        const idx = ETAPAS.indexOf(n.etapa);
        return idx >= i && idx < 8;
      }).length
  );
  const max = Math.max(...counts, 1);

  // ranking
  const rank: Record<string, number> = {};
  fechados.forEach((n) => {
    const v = n.vendedor_nome || "—";
    rank[v] = (rank[v] || 0) + Number(n.valor_fechado || n.valor_estimado);
  });
  const ranked = Object.entries(rank).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHeader title="Dashboard" sub="Visão geral da loja" />
      <div className="p-8">
        {loading ? (
          <p className="text-muted">Carregando dados...</p>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Kpi l="Pipeline ativo" v={BRL(pipeline)} s="em negociação" />
              <Kpi
                l="Vendas do mês"
                v={BRL(vendasMes)}
                s={`${fechados.length} contratos`}
                ok
              />
              <Kpi l="Conversão" v={conv + "%"} s="lead → contrato" ok />
              <Kpi l="A receber" v={BRL(vendasMes * 0.7)} s="parcelas abertas" />
            </div>

            <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
              <div className="card p-6">
                <h3 className="font-display text-[17px] font-semibold mb-4">
                  Conversão por etapa
                </h3>
                {ativasEtapas.map((e, i) => (
                  <div key={e} className="mb-3">
                    <div className="flex justify-between text-[13px] font-semibold mb-1">
                      <span>{ETAPA_LABEL[e]}</span>
                      <span>{counts[i]} neg.</span>
                    </div>
                    <div className="h-2 bg-cream2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(counts[i] / max) * 100}%`,
                          background: "linear-gradient(90deg,#b67a3d,#d99b5b)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card p-6">
                <h3 className="font-display text-[17px] font-semibold mb-4">
                  Ranking de vendedores
                </h3>
                {ranked.length === 0 && (
                  <p className="text-muted text-sm">Sem vendas fechadas ainda.</p>
                )}
                {ranked.map(([nome, val], i) => (
                  <div
                    key={nome}
                    className="flex items-center gap-3 py-3 border-b border-line last:border-0"
                  >
                    <div className="w-9 h-9 rounded-full bg-cream2 flex items-center justify-center font-bold text-bronzed">
                      {nome[0]}
                    </div>
                    <div>
                      <div className="font-bold text-sm">
                        {i === 0 ? "🏆 " : ""}
                        {nome}
                      </div>
                    </div>
                    <div className="ml-auto font-bold text-ok font-display">
                      {BRL(val)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Kpi({ l, v, s, ok }: { l: string; v: string; s: string; ok?: boolean }) {
  return (
    <div className="card p-5">
      <div className="text-xs text-muted font-semibold uppercase tracking-wide">
        {l}
      </div>
      <div className="font-display text-[28px] font-semibold mt-2">{v}</div>
      <div className={`text-xs mt-1 font-semibold ${ok ? "text-ok" : "text-muted"}`}>
        {s}
      </div>
    </div>
  );
}
