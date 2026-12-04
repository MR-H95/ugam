create table if not exists perfil (
  user_id text primary key,
  rol text not null default 'ingeniero'
);
