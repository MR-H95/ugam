create unique index if not exists contrato_numero_upper_idx
  on contrato (upper(numero_contrato));

create unique index if not exists ingeniero_documento_upper_idx
  on ingeniero (upper(documento));
