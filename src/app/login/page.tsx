"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modo, setModo] = useState<"login" | "signup">("login");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function entrar() {
    setErro("");
    setLoading(true);

    if (modo === "signup") {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: senha }),
      });
      if (!res.ok) {
        const data = await res.json();
        setErro(data.error || "Erro ao criar conta");
        setLoading(false);
        return;
      }
    }

    const result = await signIn("credentials", {
      email,
      password: senha,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setErro("Email ou senha incorretos");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-espresso">
      <div className="card w-full max-w-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-bronze flex items-center justify-center font-display font-bold text-white text-xl">
            M
          </div>
          <div>
            <h1 className="font-display text-xl font-semibold">Marcenaria PRO</h1>
            <span className="text-[11px] tracking-widest uppercase text-bronze font-bold">
              CRM · PDV
            </span>
          </div>
        </div>

        <label className="text-xs font-bold text-muted uppercase">Email</label>
        <input
          className="input mt-1 mb-3"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@loja.com"
        />
        <label className="text-xs font-bold text-muted uppercase">Senha</label>
        <input
          className="input mt-1 mb-4"
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="••••••••"
          onKeyDown={(e) => e.key === "Enter" && entrar()}
        />

        {erro && <p className="text-danger text-sm mb-3 font-semibold">{erro}</p>}

        <button
          onClick={entrar}
          disabled={loading}
          className="btn w-full text-center disabled:opacity-60"
        >
          {loading ? "..." : modo === "login" ? "Entrar" : "Criar conta"}
        </button>

        <p className="text-center text-sm text-muted mt-4">
          {modo === "login" ? "Primeiro acesso?" : "Já tem conta?"}{" "}
          <button
            className="text-bronzed font-bold underline"
            onClick={() => setModo(modo === "login" ? "signup" : "login")}
          >
            {modo === "login" ? "Criar conta" : "Entrar"}
          </button>
        </p>
      </div>
    </div>
  );
}
