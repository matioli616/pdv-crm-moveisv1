export const BRL = (v: number) =>
  (v || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("pt-BR");

// ordem do funil + rótulos bonitos
export const ETAPAS = [
  "lead_novo",
  "medicao",
  "projeto_3d",
  "orcamento",
  "negociacao",
  "contrato",
  "producao",
  "entrega",
  "concluido",
  "perdido",
] as const;

export type Etapa = (typeof ETAPAS)[number];

export const ETAPA_LABEL: Record<Etapa, string> = {
  lead_novo: "Lead novo",
  medicao: "Medição agendada",
  projeto_3d: "Projeto 3D",
  orcamento: "Orçamento enviado",
  negociacao: "Em negociação",
  contrato: "Contrato fechado",
  producao: "Em produção",
  entrega: "Entrega/Montagem",
  concluido: "Concluído",
  perdido: "Perdido",
};

export const proximaEtapa = (e: Etapa): Etapa | null => {
  const i = ETAPAS.indexOf(e);
  if (e === "perdido" || e === "concluido") return null;
  return ETAPAS[i + 1] as Etapa;
};

export type Negocio = {
  id: string;
  titulo: string;
  etapa: Etapa;
  valor_estimado: number;
  valor_fechado: number | null;
  motivo_perda: string | null;
  dias_parado: number;
  cliente_nome: string;
  cliente_telefone: string | null;
  cliente_origem: string | null;
  vendedor_nome: string | null;
  comissao_percentual: number | null;
};
