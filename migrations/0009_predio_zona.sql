insert into cat_zona (nombre)
select 'Urbana' where not exists (select 1 from cat_zona where nombre = 'Urbana');
insert into cat_zona (nombre)
select 'Rural' where not exists (select 1 from cat_zona where nombre = 'Rural');

alter table predio add column if not exists id_zona smallint references cat_zona(id_zona);

update predio p
set id_zona = z.id_zona
from cat_zona z
where p.id_zona is null
  and exists (
    select 1 from information_schema.columns
    where table_name = 'predio' and column_name = 'zona'
  )
  and p.zona = z.nombre;

alter table predio drop constraint if exists predio_zona_chk;
alter table predio drop column if exists zona;
