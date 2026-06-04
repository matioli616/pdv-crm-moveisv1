"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  BRL,
  ETAPAS,
  ETAPA_LABEL,
  Etapa,
  Negocio,
  proximaEtapa,
} from "@/lib/helpers";
import PageHeader from "@/components/PageHeader";

export default function Funil() {
  const [neg, setNeg] = useState<Negocio[]>([]);

  async function carregar() {
    const { data } = await supabase.from("v_negocios").select("*");
    setNeg((data as Negocio[]) || []);
  }
  useEffect(() => {
    carregar();
  }, []);

  async function avancar(n: Negocio) {
    const prox = proximaEtapa(n.etapa);
    if (!prox) return;
    await supabase.from("negocios").update({ etapa: prox }).eq("id", n.id);
    carregar();
  }

  return (
    <>
      <PageHeader title="Funil de Vendas" sub="Pipeline completo da loja" />
      <div className="p-8">
        <div className="bg-[#f7ecd9] border border-dashed border-bronze rounded-[10px] px-4 py-3 text-[12.5px] text-bronzed font-semibold mb-5">
          💡 Clique em um card para avançar etapa. Cards parados há +7 dias acendem
          alerta vermelho — é onde a venda morre.
        </div>

        <div className="flex gap-3.5 overflow-x-auto pb-4">
          {ETAPAS.map((e) => {
            const cards = neg.filter((n) => n.etapa === e);
            return (
              <div
                key={e}
                className="min-w-[248px] w-[248px] shrink-0 bg-cream2 rounded-[13px] p-3"
              >
                <div className="flex items-center justify-between font-bold text-[12.5px] px-1.5 pb-3">
                  <span>{ETAPA_LABEL[e as Etapa]}</span>
                  <span className="bg-white rounded-full px-2.5 py-0.5 text-[11px] text-muted">
                    {cards.length}
                  </span>
                </div>
                {cards.map((n) => (
                  <Card key={n.id} n={n} onClick={() => avancar(n)} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Card({ n, onClick }: { n: Negocio; onClick: () => void }) {
  const alerta = n.dias_parado > 7 && ETAPAS.indexOf(n.etapa) < 5;
  return (
    <div
      onClick={onClick}
      className="card p-3.5 mb-2.5 cursor-pointer hover:-translate-y-0.5 transition"
    >
      <div className="font-bold text-sm">{n.cliente_nome}</div>
      <div className="text-xs text-muted mt-0.5 mb-2">{n.titulo}</div>
      <div className="font-display font-semibold text-bronzed text-[16px]">
        {BRL(Number(n.valor_estimado))}
      </div>
      <div className="flex items-center justify-between mt-2.5">
        <span className="w-6 h-6 rounded-full bg-cream2 inline-flex items-center justify-center text-[11px] font-bold text-bronzed">
          {(n.vendedor_nome || "?")[0]}
        </span>
        {n.etapa === "perdido" ? (
          <span className="tag bg-[#f6e6e1] text-danger">
            Perdido{n.motivo_perda ? `: ${n.motivo_perda}` : ""}
          </span>
        ) : alerta ? (
          <span className="tag bg-[#f6e6e1] text-danger">⏱ {n.dias_parado}d parado</span>
        ) : (
          <span
            className={`tag ${
              n.dias_parado <= 3
                ? "bg-[#e7f0e8] text-ok"
                : "bg-[#f7ecd9] text-bronzed"
            }`}
          >
            {n.dias_parado}d
          </span>
        )}
      </div>
    </div>
  );
}
