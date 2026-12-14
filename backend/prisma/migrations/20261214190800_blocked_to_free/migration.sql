-- Até aqui, BLOCKED era o destino de todo teste ou período pago vencido. Com o plano Grátis,
-- esse destino passa a ser FREE e BLOCKED fica só para fraude ou estorno (bloqueio manual do
-- admin). Migração separada da anterior: o Postgres só deixa usar um valor novo de enum
-- depois que o ALTER TYPE ... ADD VALUE foi commitado.
-- ATENÇÃO: não há como distinguir aqui um bloqueio manual do admin. Antes do deploy, liste
-- os BLOCKED (ver relatório) e bloqueie de novo, pelo admin, quem foi bloqueado por fraude.
UPDATE "subscriptions" SET "status" = 'FREE' WHERE "status" = 'BLOCKED';
