-- UGAM dashboard schema (preview). Sin puntos criticos ni firmas.

create table if not exists ingeniero (
  id serial primary key,
  nombres text not null,
  apellidos text not null
);

create table if not exists contrato (
  id serial primary key,
  id_ingeniero integer not null references ingeniero(id),
  numero_contrato text not null unique,
  fecha_inicio date not null,
  fecha_fin date not null
);

create table if not exists cat_tipo (
  id serial primary key,
  nombre text not null unique
);

create table if not exists predio (
  id serial primary key,
  nombre text not null,
  id_tipo integer not null references cat_tipo(id),
  municipio text,
  latitud numeric(10,7),
  longitud numeric(10,7)
);

create table if not exists visita (
  id serial primary key,
  id_contrato integer not null references contrato(id),
  id_predio integer references predio(id),
  fecha_visita date not null,
  objeto text not null,
  beneficiario text,
  lugar text,
  descripcion text,
  recomendaciones text,
  latitud numeric(10,7),
  longitud numeric(10,7)
);

create table if not exists evidencia (
  id serial primary key,
  id_visita integer not null references visita(id) on delete cascade,
  nombre text not null,
  data_url text not null
);

create index if not exists visita_fecha_idx on visita (fecha_visita);
create index if not exists visita_contrato_idx on visita (id_contrato);

insert into cat_tipo (nombre) values
  ('Lavadero'), ('Montallantas'), ('Restaurante'), ('Otro')
on conflict (nombre) do nothing;

