"use client";
import { useEffect, useState } from "react";
import { BRL, Negocio } from "@/lib/helpers";
import PageHeader from "@/components/PageHeader";

type Item = { desc: string; amb: string; qtd: number; val: number };
const AMBS = ["Cozinha", "Dormitório", "Closet", "Home office", "Área gourmet", "Banheiro"];

export default function PDV() {
  const [neg, setNeg] = useState<Negocio[]>([]);
  const [cliId, setCliId] = useState("");
  const [itens, setItens] = useState<Item[]>([
    { desc: "Cozinha completa MDF c/ ferragens Blum", amb: "Cozinha", qtd: 1, val: 24000 },
    { desc: "Bancada quartzo branco", amb: "Cozinha", qtd: 1, val: 4500 },
  ]);
  const [desc, setDesc] = useState(0);
  const [msg, setMsg] = useState("");

  async function carregar() {
    const r = await fetch("/api/negocios?filter=abertos");
    const data = await r.json();
    const list = Array.isArray(data) ? data as Negocio[] : [];
    setNeg(list);
    if (list[0]) setCliId(list[0].id);
  }
  useEffect(() => { carregar(); }, []);

  const sub = itens.reduce((s, i) => s + i.qtd * i.val, 0);
  const descV = (sub * desc) / 100;
  const tot = sub - descV;
  const entrada = tot * 0.3;
  const parcela = (tot - entrada) / 6;

  function upd(i: number, k: keyof Item, v: string) {
    const copy = [...itens];
    (copy[i] as any)[k] = k === "qtd" || k === "val" ? Number(v) : v;
    setItens(copy);
  }

  async function fechar() {
    if (sub <= 0 || !cliId) {
      setMsg("Adicione itens e selecione um cliente.");
      return;
    }
    const r = await fetch("/api/pdv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        negocio_id: cliId,
        itens,
        desconto: desc,
        total: tot,
        entrada,
        num_parcelas: 6,
      }),
    });
    if (r.ok) {
      setMsg(`✓ Venda fechada — ${BRL(tot)}. Contrato e parcelas gerados.`);
      setItens([]);
      setDesc(0);
      carregar();
    } else {
      setMsg("Erro ao fechar venda. Tente novamente.");
    }
  }

  return (
    <>
      <PageHeader title="PDV / Orçamento" sub="Monte e feche vendas" />
      <div className="p-8">
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-4 items-start">
          <div className="card p-6">
            <h3 className="font-display text-[17px] font-semibold mb-4">
              Montar orçamento
            </h3>
            <label className="block text-xs font-bold text-muted uppercase mb-1.5">
              Cliente
            </label>
            <select
              className="input mb-5"
              value={cliId}
              onChange={(e) => setCliId(e.target.value)}
            >
              {neg.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.cliente_nome} — {n.titulo}
                </option>
              ))}
            </select>

            <label className="block text-xs font-bold text-muted uppercase mb-2">
              Itens
            </label>
            {itens.map((it, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_110px_70px_100px_34px] gap-2 mb-2 items-center"
              >
                <input
                  className="input !py-2 !text-[13px]"
                  value={it.desc}
                  placeholder="Ex: Módulo aéreo MDF"
                  onChange={(e) => upd(i, "desc", e.target.value)}
                />
                <select
                  className="input !py-2 !text-[13px]"
                  value={it.amb}
                  onChange={(e) => upd(i, "amb", e.target.value)}
                >
                  {AMBS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                <input
                  className="input !py-2 !text-[13px]"
                  type="number"
                  value={it.qtd}
                  onChange={(e) => upd(i, "qtd", e.target.value)}
                />
                <input
                  className="input !py-2 !text-[13px]"
                  type="number"
                  value={it.val}
                  onChange={(e) => upd(i, "val", e.target.value)}
                />
                <button
                  className="bg-[#f6e6e1] text-danger rounded-lg h-9 font-bold"
                  onClick={() => setItens(itens.filter((_, x) => x !== i))}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              className="btn-ghost mt-1 !py-1.5 !text-xs"
              onClick={() =>
                setItens([...itens, { desc: "", amb: "Cozinha", qtd: 1, val: 0 }])
              }
            >
              ＋ Adicionar item
            </button>

            <div className="mt-5 max-w-[200px]">
              <label className="block text-xs font-bold text-muted uppercase mb-1.5">
                Desconto (%)
              </label>
              <input
                className="input"
                type="number"
                value={desc}
                onChange={(e) => setDesc(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-display text-[17px] font-semibold mb-4">
              Resumo da venda
            </h3>
            <Line l="Subtotal" v={BRL(sub)} />
            <Line l="Desconto" v={"- " + BRL(descV)} red />
            <div className="flex justify-between border-t-2 border-ink mt-2 pt-3.5 font-display text-[20px] font-semibold">
              <span>Total</span>
              <span className="text-bronzed">{BRL(tot)}</span>
            </div>
            <div className="my-4 p-3.5 bg-cream2 rounded-[10px] text-[13px]">
              <b>Plano de pagamento</b>
              <div className="mt-2 text-muted">
                Entrada <b>{BRL(entrada)}</b> + 6x de <b>{BRL(parcela)}</b>
              </div>
            </div>
            <button className="btn w-full text-center" onClick={fechar}>
              ✓ Fechar venda & gerar contrato
            </button>
            {msg && (
              <p className="text-sm font-semibold text-ok mt-3 text-center">{msg}</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Line({ l, v, red }: { l: string; v: string; red?: boolean }) {
  return (
    <div className="flex justify-between py-2 text-sm font-semibold">
      <span>{l}</span>
      <span className={red ? "text-danger" : ""}>{v}</span>
    </div>
  );
}
