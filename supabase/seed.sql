-- ============================================================
-- SEED — dados de exemplo (móveis planejados)
-- Rode DEPOIS do schema.sql, com pelo menos 1 vendedor já criado.
-- Se ainda não tem vendedor, crie um usuário no Auth e rode o bloco abaixo.
-- ============================================================

-- Vendedores (sem user_id por enquanto — vincule depois ao auth.users)
insert into vendedores (nome, email, comissao_percentual) values
  ('Rafael', 'rafael@loja.com', 4.0),
  ('Juliana', 'juliana@loja.com', 4.0),
  ('Bruno', 'bruno@loja.com', 3.5)
on conflict do nothing;

-- Clientes + negócios de exemplo
do $$
declare
  v_rafael uuid; v_juliana uuid; v_bruno uuid;
  c uuid;
begin
  select id into v_rafael from vendedores where nome='Rafael' limit 1;
  select id into v_juliana from vendedores where nome='Juliana' limit 1;
  select id into v_bruno from vendedores where nome='Bruno' limit 1;

  insert into clientes (nome, telefone, origem) values ('Patrícia Souza','(73) 9 8812-3344','site') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado) values (c, v_bruno, 'Dormitório casal','lead_novo',22300);

  insert into clientes (nome, telefone, origem) values ('Fernanda Lima','(73) 9 9921-7766','anuncio') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado) values (c, v_juliana, 'Home office','medicao',14200);

  insert into clientes (nome, telefone, origem) values ('Construtora Litoral','(73) 3288-1100','loja_fisica') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado) values (c, v_rafael, '4x Cozinha (apts)','projeto_3d',156000);

  insert into clientes (nome, telefone, origem) values ('Ana Beltrão','(73) 9 8123-4567','instagram') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado) values (c, v_rafael, 'Cozinha planejada','orcamento',32500);

  insert into clientes (nome, telefone, origem) values ('Carlos Mendes','(73) 9 9456-2211','indicacao') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado) values (c, v_juliana, 'Closet + Dormitório','negociacao',48900);

  insert into clientes (nome, telefone, origem) values ('Marcos Tavares','(73) 9 9001-8855','indicacao') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado, valor_fechado) values (c, v_rafael, 'Cozinha + Área gourmet','contrato',41800,41800);

  insert into clientes (nome, telefone, origem) values ('Roberto Dias','(73) 9 8745-9090','loja_fisica') returning id into c;
  insert into negocios (cliente_id, vendedor_id, titulo, etapa, valor_estimado, valor_fechado) values (c, v_juliana, 'Cozinha planejada','producao',28000,28000);
end $$;
