-- ============================================================
-- GAMI · datos de ejemplo para Supabase
-- Ejecutar DESPUÉS de la migración inicial.
--
-- Usa datos públicos del negocio (nombre, dirección, teléfono,
-- horario y reseñas) y contenido ficticio de demo. No contiene
-- consultas ni datos personales de clientes.
-- ============================================================

-- ------------------------------------------------------------
-- Configuración del negocio
-- ------------------------------------------------------------
insert into public.site_settings (
  id, business_name, tagline, description, phone, whatsapp, email,
  address_line, city, postal_code, province, maps_url, latitude, longitude,
  instagram_url, google_rating, google_review_count, opening_hours,
  hero_eyebrow, hero_title, hero_emphasis, hero_lead
) values (
  1,
  'Papelería Librería Gami',
  'Papelería · Librería',
  'Libros, papelería y plumas estilográficas en el centro de Vigo. Una librería de barrio, con atención de verdad.',
  '986 22 52 92',
  '',
  'hola@libreriagami.es',
  'Rúa do Canceleiro, 9',
  'Vigo',
  '36201',
  'Pontevedra',
  'https://maps.app.goo.gl/Bx5o1eCs8eZjUEjw6',
  42.2376967,
  -8.7141591,
  null,
  4.6,
  26,
  '{"weekdays":"10:00–13:30 · 17:00–20:00","saturday":"10:00–13:30","sunday":"Cerrado","note":"En festivos y temporadas especiales puede haber cambios."}'::jsonb,
  'Rúa do Canceleiro, 9 · Vigo',
  'Una librería de barrio, con todo lo que buscas',
  'y el consejo que no encuentras online.',
  'Libros, papelería y plumas estilográficas en el centro de Vigo. Si no lo tenemos, lo buscamos: dinos qué necesitas y te avisamos cuando llegue.'
)
on conflict (id) do update set
  business_name = excluded.business_name,
  tagline = excluded.tagline,
  description = excluded.description,
  phone = excluded.phone,
  whatsapp = excluded.whatsapp,
  email = excluded.email,
  address_line = excluded.address_line,
  city = excluded.city,
  postal_code = excluded.postal_code,
  province = excluded.province,
  maps_url = excluded.maps_url,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  instagram_url = excluded.instagram_url,
  google_rating = excluded.google_rating,
  google_review_count = excluded.google_review_count,
  opening_hours = excluded.opening_hours,
  hero_eyebrow = excluded.hero_eyebrow,
  hero_title = excluded.hero_title,
  hero_emphasis = excluded.hero_emphasis,
  hero_lead = excluded.hero_lead;

-- ------------------------------------------------------------
-- Servicios
-- ------------------------------------------------------------
insert into public.services (title, description, icon, sort_order, active)
values
  (
    'Encargos y búsquedas',
    'Dinos el título, el autor o la materia. Lo buscamos, te decimos precio y plazo, y te avisamos cuando esté listo.',
    'search', 1, true
  ),
  (
    'Libros de texto y material escolar',
    'Listas de los colegios de Vigo, reservas de lotes y recogida en tienda. En septiembre, mejor avisar con tiempo.',
    'school', 2, true
  ),
  (
    'Plumas estilográficas',
    'Asesoramiento, tintas, recambios y puesta a punto. Si es tu primera pluma, te enseñamos sin prisa.',
    'pen', 3, true
  ),
  (
    'Envoltorio para regalo',
    'Para que salga de la librería listo para regalar. Cuéntanos la ocasión y te ayudamos a elegir.',
    'gift', 4, true
  )
on conflict (title) do update set
  description = excluded.description,
  icon = excluded.icon,
  sort_order = excluded.sort_order,
  active = excluded.active;

-- ------------------------------------------------------------
-- Estanterías
-- ------------------------------------------------------------
insert into public.book_lists (name, slug, description, color, sort_order, active)
values
  ('Narrativa', 'narrativa', 'Novela, clásicos y nuevas voces.', '#b25a3b', 1, true),
  ('Infantil y juvenil', 'infantil', 'Álbum ilustrado, primera lectura y juvenil.', '#e9dcc3', 2, true),
  ('Galicia', 'galicia', 'Historia, paisaje, autores y libros en galego.', '#3f5866', 3, true),
  ('Escritura', 'escritura', 'Plumas, tintas, cuadernos y papel.', '#c39a4f', 4, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  color = excluded.color,
  sort_order = excluded.sort_order,
  active = excluded.active;

-- ------------------------------------------------------------
-- Libros recomendados (datos de demo; disponibilidad ficticia)
-- ------------------------------------------------------------
insert into public.books (
  list_id, title, author, isbn, publisher, note, availability, featured, sort_order, active, source
)
values
  (
    (select id from public.book_lists where slug = 'narrativa'),
    'La sombra del viento', 'Carlos Ruiz Zafón', null, 'Planeta',
    'Una novela para perderse en la Barcelona de posguerra. De las que se recomiendan con la seguridad de que van a gustar.',
    'consultar', true, 1, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'narrativa'),
    'Cien años de soledad', 'Gabriel García Márquez', null, 'Alfaguara',
    'Un clásico que sigue encontrando lectores nuevos. Si nunca lo has leído, es un buen momento.',
    'consultar', true, 2, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'narrativa'),
    'Fahrenheit 451', 'Ray Bradbury', null, 'Debolsillo',
    'Ciencia ficción con fondo político y una pregunta incómoda: ¿qué pasa cuando dejamos de leer?',
    'consultar', false, 3, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'infantil'),
    'El principito', 'Antoine de Saint-Exupéry', null, 'Salamandra',
    'Un libro que se lee distinto a cada edad. Ideal para regalar y para volver a él.',
    'consultar', true, 1, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'infantil'),
    'Matilda', 'Roald Dahl', null, 'Loqueleo',
    'Humor, rebeldía y una niña que se refugia en los libros. Para lectores a partir de 8 años.',
    'consultar', false, 2, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'infantil'),
    'Alicia en el país de las maravillas', 'Lewis Carroll', null, 'Alianza',
    'Un clásico para leer en voz alta y para perderse en las ilustraciones.',
    'consultar', false, 3, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'galicia'),
    'A esmorga', 'Eduardo Blanco-Amor', null, 'Galaxia',
    'Una de las grandes novelas de la literatura gallega. Lectura obligada para entender Vigo y su entorno.',
    'consultar', true, 1, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'galicia'),
    'O lapis do carpinteiro', 'Manuel Rivas', null, 'Xerais',
    'Memoria, amor y posguerra en una novela breve que deja poso. También disponible en castellano.',
    'consultar', false, 2, true, 'seed'
  ),
  (
    (select id from public.book_lists where slug = 'escritura'),
    'Cartas a un joven poeta', 'Rainer Maria Rilke', null, 'Alianza',
    'Para quien empieza a escribir o necesita recordar por qué lo hace. Un clásico de la escritura.',
    'consultar', true, 1, true, 'seed'
  )
on conflict (title, author) do update set
  list_id = excluded.list_id,
  isbn = excluded.isbn,
  publisher = excluded.publisher,
  note = excluded.note,
  availability = excluded.availability,
  featured = excluded.featured,
  sort_order = excluded.sort_order,
  active = excluded.active;

-- ------------------------------------------------------------
-- Novedades (contenido de demo)
-- ------------------------------------------------------------
insert into public.news (title, slug, excerpt, body, image_url, published_at, is_published)
values
  (
    'Club de lectura: primera reunión',
    'club-de-lectura-primera-reunion',
    'Estamos preparando un club de lectura para compartir lecturas y descubrir libros nuevos. Si te apetece, pásate.',
    'Estamos preparando un club de lectura para compartir lecturas y descubrir libros nuevos. La idea es encontrarnos una vez al mes, con un libro elegido entre todos y una conversación sin prisa.

Si te apetece participar, pásate por la librería o escríbenos. El texto es de ejemplo para la propuesta y se puede cambiar desde el panel.',
    null, '2026-11-20T19:00:00Z', true
  ),
  (
    'Recomendados de otoño',
    'recomendados-de-otono',
    'Una selección de lecturas para los días de sofá y manta. Novelas, clásicos y algún que otro descubrimiento.',
    'Una selección de lecturas para los días de sofá y manta. Novelas, clásicos y algún que otro descubrimiento.

Pásate por la librería y te contamos por qué nos gustan. El texto es de ejemplo para la propuesta y se puede cambiar desde el panel.',
    null, '2026-11-10T10:00:00Z', true
  )
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  body = excluded.body,
  image_url = excluded.image_url,
  published_at = excluded.published_at,
  is_published = excluded.is_published;

-- ------------------------------------------------------------
-- Reseñas (públicas de Google; se pueden editar desde el panel)
-- ------------------------------------------------------------
insert into public.reviews (id, author, rating, quote, source, published, sort_order)
values
  (
    'a0000000-0000-4000-8000-000000000001',
    'Beatriz', 5,
    'Librería y papelería con una amplia variedad de productos. Destaca la amabilidad de los propietarios. Recomendable.',
    'Google', true, 1
  ),
  (
    'a0000000-0000-4000-8000-000000000002',
    'Carlos Bautista', 5,
    'Una buena colección de libros de todos los autores, buena atención al público.',
    'Google', true, 2
  ),
  (
    'a0000000-0000-4000-8000-000000000003',
    'Lara Cea', 5,
    'He comprado una pluma estilográfica y el chico que me atendió súper profesional, muy atento y con muchos conocimientos. Sin duda el mejor sitio de Vigo para comprar plumas estilográficas.',
    'Google', true, 3
  )
on conflict (id) do update set
  author = excluded.author,
  rating = excluded.rating,
  quote = excluded.quote,
  source = excluded.source,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ------------------------------------------------------------
-- Páginas legales (plantillas; completar antes de publicar)
-- ------------------------------------------------------------
insert into public.legal_pages (slug, title, body)
values
  (
    'aviso-legal',
    'Aviso legal',
    'Titular: Papelería Librería Gami. NIF: [pendiente]. Domicilio: Rúa do Canceleiro, 9, 36201 Vigo (Pontevedra). Teléfono: 986 22 52 92. Correo: hola@libreriagami.es.

Este texto es una plantilla de ejemplo. Antes de publicar, completa los datos fiscales y revisa el contenido con asesoría legal.'
  ),
  (
    'privacidad',
    'Política de privacidad',
    'Responsable: Papelería Librería Gami. Finalidad: atender las consultas y encargos que nos envíes. Base jurídica: consentimiento. Conservación: el tiempo necesario para responder y, después, el legalmente exigible.

No cedemos tus datos a terceros salvo obligación legal. Puedes ejercer tus derechos de acceso, rectificación, supresión y oposición escribiendo a hola@libreriagami.es.

Este texto es una plantilla de ejemplo y debe adaptarse a la actividad real antes de publicar.'
  ),
  (
    'cookies',
    'Política de cookies',
    'Esta web no utiliza cookies publicitarias ni de seguimiento. Solo se usan las cookies técnicas necesarias para el funcionamiento del sitio y, si se activa, una analítica sin cookies.

Si en el futuro se añaden cookies de terceros, se actualizará esta página y se pedirá el consentimiento correspondiente.

Este texto es una plantilla de ejemplo y debe revisarse antes de publicar.'
  )
on conflict (slug) do update set
  title = excluded.title,
  body = excluded.body;
