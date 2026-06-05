"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", ic: "◈" },
  { href: "/funil", label: "Funil de Vendas", ic: "▦" },
  { href: "/clientes", label: "Clientes", ic: "☰" },
  { href: "/pdv", label: "PDV / Orçamento", ic: "＄" },
  { href: "/financeiro", label: "Financeiro", ic: "▥" },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();

  async function sair() {
    await signOut({ redirect: false });
    router.push("/login");
  }

  return (
    <aside className="w-[236px] shrink-0 bg-espresso text-[#d9cdbd] flex flex-col sticky top-0 h-screen">
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-bronze flex items-center justify-center font-display font-bold text-white text-lg">
            M
          </div>
          <div>
            <h1 className="font-display text-[17px] text-white font-semibold leading-none">
              Marcenaria PRO
            </h1>
            <span className="text-[11px] tracking-widest uppercase text-bronze font-bold">
              CRM · PDV
            </span>
          </div>
        </div>
      </div>

      <nav className="p-3 flex-1">
        {LINKS.map((l) => {
          const active = path === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] font-semibold text-sm mb-1 transition ${
                active
                  ? "bg-bronze text-white"
                  : "text-[#bcae9c] hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="w-5 text-center">{l.ic}</span>
              {l.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={sair}
          className="text-sm text-[#8a7d6b] hover:text-white font-semibold"
        >
          ⏏ Sair
        </button>
      </div>
    </aside>
  );
}
