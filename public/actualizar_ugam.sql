-- Actualización UGAM. Ejecútala en la base que ya tienes.
-- No borra visitas, contratos ni fotos.

alter table evidencia alter column ruta_archivo type text;
alter table evidencia alter column nombre_archivo type text;

create unique index if not exists contrato_numero_upper_idx
  on contrato (upper(numero_contrato));
create unique index if not exists ingeniero_documento_upper_idx
  on ingeniero (upper(documento));

insert into cat_zona (nombre)
select 'Urbana' where not exists (select 1 from cat_zona where nombre = 'Urbana');
insert into cat_zona (nombre)
select 'Rural' where not exists (select 1 from cat_zona where nombre = 'Rural');

alter table predio add column if not exists id_zona smallint references cat_zona(id_zona);

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_name = 'predio' and column_name = 'zona'
  ) then
    update predio p
    set id_zona = z.id_zona
    from cat_zona z
    where p.id_zona is null and p.zona = z.nombre;
    alter table predio drop constraint if exists predio_zona_chk;
    alter table predio drop column zona;
  end if;
end $$;
