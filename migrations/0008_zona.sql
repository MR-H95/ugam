alter table predio add column if not exists zona varchar(10);

alter table predio drop constraint if exists predio_zona_chk;
alter table predio add constraint predio_zona_chk check (zona is null or zona in ('Rural', 'Urbana'));
