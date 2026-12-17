-- Datos de ejemplo opcionales, sin personas ni credenciales.
-- Ejecútalo solo en una instalación nueva si quieres categorías iniciales.
insert into public.courses_category (name, slug, description)
values
  ('Cultura Digital', 'cultura-digital', 'Herramientas y habilidades digitales.'),
  ('Ofimática', 'ofimatica', 'Productividad y documentos de oficina.'),
  ('Programación', 'programacion', 'Fundamentos y práctica de programación.')
on conflict (slug) do nothing;
