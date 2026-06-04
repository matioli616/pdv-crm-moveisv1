"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BRL, ETAPA_LABEL, Etapa, Negocio } from "@/lib/helpers";
import PageHeader from "@/components/PageHeader";

export default function Clientes() {
  const [neg, setNeg] = useState<Negocio[]>([]);
  const [open, setOpen] = useState(false);

  async function carregar() {
    const { data } = await supabase
      .from("v_negocios")
      .select("*")
      .order("criado_em", { ascending: false });
    setNeg((data as Negocio[]) || []);
  }
  useEffect(() => {
    carregar();
  }, []);

  return (
    <>
      <PageHeader
        title="Clientes"
        sub="Carteira de leads e clientes"
        action={
          <button className="btn" onClick={() => setOpen(true)}>
            ＋ Novo Lead
          </button>
        }
      />
      <div className="p-8">
        <div className="card p-6 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-[11px] uppercase tracking-wide text-muted font-bold">
                <th className="text-left pb-3 px-3">Cliente</th>
                <th className="text-left pb-3 px-3">Contato</th>
                <th className="text-left pb-3 px-3">Origem</th>
                <th className="text-left pb-3 px-3">Ambiente</th>
                <th className="text-left pb-3 px-3">Valor</th>
                <th className="text-left pb-3 px-3">Etapa</th>
              </tr>
            </thead>
            <tbody>
              {neg.map((n) => (
                <tr key={n.id} className="border-t border-line hover:bg-cream">
                  <td className="py-3 px-3 font-bold text-sm">{n.cliente_nome}</td>
                  <td className="py-3 px-3 text-sm">{n.cliente_telefone || "—"}</td>
                  <td className="py-3 px-3 text-sm capitalize">
                    {(n.cliente_origem || "—").replace("_", " ")}
                  </td>
                  <td className="py-3 px-3 text-sm">{n.titulo}</td>
                  <td className="py-3 px-3 font-bold text-sm">
                    {BRL(Number(n.valor_estimado))}
                  </td>
                  <td className="py-3 px-3">
                    <EtapaTag e={n.etapa} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && <NovoLead onClose={() => setOpen(false)} onSaved={carregar} />}
    </>
  );
}

function EtapaTag({ e }: { e: Etapa }) {
  const map: Record<string, string> = {
    concluido: "bg-[#e7f0e8] text-ok",
    contrato: "bg-[#e3edf6] text-[#3a6ea5]",
    producao: "bg-[#e3edf6] text-[#3a6ea5]",
    entrega: "bg-[#e3edf6] text-[#3a6ea5]",
    perdido: "bg-[#f6e6e1] text-danger",
  };
  return (
    <span className={`tag ${map[e] || "bg-[#f7ecd9] text-bronzed"}`}>
      {ETAPA_LABEL[e]}
    </span>
  );
}

function NovoLead({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [f, setF] = useState({
    nome: "",
    telefone: "",
    titulo: "Cozinha planejada",
    valor: "",
    origem: "instagram",
  });
  const [saving, setSaving] = useState(false);

  async function salvar() {
    if (!f.nome.trim()) return;
    setSaving(true);
    const { data: cli } = await supabase
      .from("clientes")
      .insert({ nome: f.nome, telefone: f.telefone, origem: f.origem })
      .select()
      .single();
    if (cli) {
      await supabase.from("negocios").insert({
        cliente_id: cli.id,
        titulo: f.titulo,
        valor_estimado: Number(f.valor) || 0,
        etapa: "lead_novo",
      });
    }
    setSaving(false);
    onSaved();
    onClose();
  }

  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-5 z-50">
      <div className="card p-7 w-full max-w-md">
        <h3 className="font-display text-xl font-semibold mb-5">Novo lead</h3>
        <Field label="Nome do cliente">
          <input className="input" value={f.nome} onChange={(e) => set("nome", e.target.value)} />
        </Field>
        <Field label="Telefone">
          <input className="input" value={f.telefone} onChange={(e) => set("telefone", e.target.value)} />
        </Field>
        <Field label="Ambiente">
          <select className="input" value={f.titulo} onChange={(e) => set("titulo", e.target.value)}>
            {["Cozinha planejada","Dormitório","Closet","Home office","Área gourmet","Sala / painel TV"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
        <Field label="Valor estimado (R$)">
          <input className="input" type="number" value={f.valor} onChange={(e) => set("valor", e.target.value)} />
        </Field>
        <Field label="Origem">
          <select className="input" value={f.origem} onChange={(e) => set("origem", e.target.value)}>
            <option value="instagram">Instagram</option>
            <option value="indicacao">Indicação</option>
            <option value="loja_fisica">Loja física</option>
            <option value="anuncio">Anúncio</option>
            <option value="site">Site</option>
          </select>
        </Field>
        <div className="flex gap-3 mt-2">
          <button className="btn-ghost flex-1" onClick={onClose}>Cancelar</button>
          <button className="btn flex-1 disabled:opacity-60" onClick={salvar} disabled={saving}>
            {saving ? "..." : "Salvar lead"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3.5">
      <label className="block text-xs font-bold text-muted uppercase mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
