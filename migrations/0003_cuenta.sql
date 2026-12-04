alter table contrato add column if not exists user_id text;
create index if not exists contrato_user_idx on contrato (user_id);
