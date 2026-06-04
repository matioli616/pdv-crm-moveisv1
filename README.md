# Marcenaria PRO — CRM + PDV para Móveis Planejados

Sistema de gestão de vendas para lojas de móveis planejados: funil completo
(do lead à montagem), PDV/orçamento, contratos com parcelas e financeiro com comissões.

**Stack:** Next.js 14 (App Router) · TypeScript · Supabase · Tailwind CSS · PWA-ready

---

## 1. Banco de dados (Supabase) — 5 min

1. Crie um projeto em https://supabase.com (grátis).
2. Vá em **SQL Editor → New query**, cole TODO o conteúdo de `supabase/schema.sql` e clique **Run**.
3. (Opcional) Rode `supabase/seed.sql` para popular com dados de exemplo.
4. Vá em **Project Settings → API** e copie:
   - `Project URL`
   - `anon public key`

## 2. Rodar o app (GitHub Codespaces ou local)

```bash
npm install
cp .env.example .env.local
# edite .env.local com sua URL e anon key do Supabase
npm run dev
```

Abra a porta 3000. Crie sua conta em `/login` (botão "Criar conta").

> No Codespaces: o Supabase Auth por padrão pede confirmação de email.
> Para testar rápido: **Authentication → Providers → Email → desative "Confirm email"**.

## 3. Deploy (Vercel) — grátis

1. Suba o projeto pro GitHub.
2. https://vercel.com → Import Project → selecione o repo.
3. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. Pronto — sistema no ar.

---

## Estrutura

```
supabase/schema.sql      → banco completo (rode no Supabase)
supabase/seed.sql        → dados de exemplo
src/lib/supabase.ts      → conexão Supabase
src/lib/helpers.ts       → formatação R$, etapas do funil, tipos
src/app/login            → autenticação
src/app/(app)/dashboard  → KPIs, funil, ranking
src/app/(app)/funil      → Kanban (clique no card = avança etapa)
src/app/(app)/clientes   → carteira + novo lead
src/app/(app)/pdv        → orçamento → fecha venda → gera contrato + parcelas
src/app/(app)/financeiro → contas a receber + comissões
```

## Próximos módulos (roadmap de upsell)

- [ ] Upload de foto do ambiente e do projeto 3D (Supabase Storage)
- [ ] Geração de PDF do orçamento e do contrato
- [ ] Status de produção arrastável (fila → cortando → montando → pronto)
- [ ] Notificação WhatsApp automática de follow-up (lead parado +7 dias)
- [ ] Multi-loja / multi-usuário com RLS por loja
- [ ] App PWA instalável no celular do vendedor
