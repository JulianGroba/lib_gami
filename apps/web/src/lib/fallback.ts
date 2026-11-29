import type {
  Book,
  BookList,
  LegalPage,
  NewsPost,
  Review,
  Service,
  SiteSettings,
} from "@gami/core";

export const fallbackSiteSettings: SiteSettings = {
  id: 1,
  businessName: "Papelería Librería Gami",
  tagline: "Papelería · Librería",
  description:
    "Libros, papelería y plumas estilográficas en el centro de Vigo. Una librería de barrio, con atención de verdad.",
  phone: "986 22 52 92",
  whatsapp: "",
  email: "hola@libreriagami.es",
  addressLine: "Rúa do Canceleiro, 9",
  city: "Vigo",
  postalCode: "36201",
  province: "Pontevedra",
  mapsUrl: "https://maps.app.goo.gl/Bx5o1eCs8eZjUEjw6",
  latitude: 42.2376967,
  longitude: -8.7141591,
  instagramUrl: null,
  googleRating: 4.6,
  googleReviewCount: 26,
  openingHours: {
    weekdays: "10:00–13:30 · 17:00–20:00",
    saturday: "10:00–13:30",
    sunday: "Cerrado",
    note: "En festivos y temporadas especiales puede haber cambios.",
  },
  heroEyebrow: "Rúa do Canceleiro, 9 · Vigo",
  heroTitle: "Una librería de barrio, con todo lo que buscas",
  heroEmphasis: "y el consejo que no encuentras online.",
  heroLead:
    "Libros, papelería y plumas estilográficas en el centro de Vigo. Si no lo tenemos, lo buscamos: dinos qué necesitas y te avisamos cuando llegue.",
  updatedAt: "2026-11-29T00:00:00Z",
};

export const fallbackServices: Service[] = [
  {
    id: "c0000000-0000-4000-8000-000000000001",
    title: "Encargos y búsquedas",
    description:
      "Dinos el título, el autor o la materia. Lo buscamos, te decimos precio y plazo, y te avisamos cuando esté listo.",
    icon: "search",
    sortOrder: 1,
    active: true,
  },
  {
    id: "c0000000-0000-4000-8000-000000000002",
    title: "Libros de texto y material escolar",
    description:
      "Listas de los colegios de Vigo, reservas de lotes y recogida en tienda. En septiembre, mejor avisar con tiempo.",
    icon: "school",
    sortOrder: 2,
    active: true,
  },
  {
    id: "c0000000-0000-4000-8000-000000000003",
    title: "Plumas estilográficas",
    description:
      "Asesoramiento, tintas, recambios y puesta a punto. Si es tu primera pluma, te enseñamos sin prisa.",
    icon: "pen",
    sortOrder: 3,
    active: true,
  },
  {
    id: "c0000000-0000-4000-8000-000000000004",
    title: "Envoltorio para regalo",
    description:
      "Para que salga de la librería listo para regalar. Cuéntanos la ocasión y te ayudamos a elegir.",
    icon: "gift",
    sortOrder: 4,
    active: true,
  },
];

export const fallbackBookLists: BookList[] = [
  {
    id: "b0000000-0000-4000-8000-000000000001",
    name: "Narrativa",
    slug: "narrativa",
    description: "Novela, clásicos y nuevas voces.",
    color: "#b25a3b",
    sortOrder: 1,
    active: true,
  },
  {
    id: "b0000000-0000-4000-8000-000000000002",
    name: "Infantil y juvenil",
    slug: "infantil",
    description: "Álbum ilustrado, primera lectura y juvenil.",
    color: "#e9dcc3",
    sortOrder: 2,
    active: true,
  },
  {
    id: "b0000000-0000-4000-8000-000000000003",
    name: "Galicia",
    slug: "galicia",
    description: "Historia, paisaje, autores y libros en galego.",
    color: "#3f5866",
    sortOrder: 3,
    active: true,
  },
  {
    id: "b0000000-0000-4000-8000-000000000004",
    name: "Escritura",
    slug: "escritura",
    description: "Plumas, tintas, cuadernos y papel.",
    color: "#c39a4f",
    sortOrder: 4,
    active: true,
  },
];

const listName = (id: string) => fallbackBookLists.find((list) => list.id === id)?.name ?? null;

const book = (
  id: string,
  listId: string,
  title: string,
  author: string,
  note: string,
  featured: boolean,
  sortOrder: number
): Book => ({
  id,
  listId,
  listName: listName(listId),
  title,
  author,
  isbn: null,
  publisher: "",
  price: null,
  stock: null,
  coverUrl: null,
  note,
  availability: "consultar",
  featured,
  sortOrder,
  active: true,
  source: "seed",
  externalId: null,
  createdAt: "2026-11-29T00:00:00Z",
});

export const fallbackBooks: Book[] = [
  book(
    "d0000000-0000-4000-8000-000000000001",
    "b0000000-0000-4000-8000-000000000001",
    "La sombra del viento",
    "Carlos Ruiz Zafón",
    "Una novela para perderse en la Barcelona de posguerra. De las que se recomiendan con la seguridad de que van a gustar.",
    true,
    1
  ),
  book(
    "d0000000-0000-4000-8000-000000000002",
    "b0000000-0000-4000-8000-000000000001",
    "Cien años de soledad",
    "Gabriel García Márquez",
    "Un clásico que sigue encontrando lectores nuevos. Si nunca lo has leído, es un buen momento.",
    true,
    2
  ),
  book(
    "d0000000-0000-4000-8000-000000000003",
    "b0000000-0000-4000-8000-000000000001",
    "Fahrenheit 451",
    "Ray Bradbury",
    "Ciencia ficción con fondo político y una pregunta incómoda: ¿qué pasa cuando dejamos de leer?",
    false,
    3
  ),
  book(
    "d0000000-0000-4000-8000-000000000004",
    "b0000000-0000-4000-8000-000000000002",
    "El principito",
    "Antoine de Saint-Exupéry",
    "Un libro que se lee distinto a cada edad. Ideal para regalar y para volver a él.",
    true,
    1
  ),
  book(
    "d0000000-0000-4000-8000-000000000005",
    "b0000000-0000-4000-8000-000000000002",
    "Matilda",
    "Roald Dahl",
    "Humor, rebeldía y una niña que se refugia en los libros. Para lectores a partir de 8 años.",
    false,
    2
  ),
  book(
    "d0000000-0000-4000-8000-000000000006",
    "b0000000-0000-4000-8000-000000000002",
    "Alicia en el país de las maravillas",
    "Lewis Carroll",
    "Un clásico para leer en voz alta y para perderse en las ilustraciones.",
    false,
    3
  ),
  book(
    "d0000000-0000-4000-8000-000000000007",
    "b0000000-0000-4000-8000-000000000003",
    "A esmorga",
    "Eduardo Blanco-Amor",
    "Una de las grandes novelas de la literatura gallega. Lectura obligada para entender Vigo y su entorno.",
    true,
    1
  ),
  book(
    "d0000000-0000-4000-8000-000000000008",
    "b0000000-0000-4000-8000-000000000003",
    "O lapis do carpinteiro",
    "Manuel Rivas",
    "Memoria, amor y posguerra en una novela breve que deja poso. También disponible en castellano.",
    false,
    2
  ),
  book(
    "d0000000-0000-4000-8000-000000000009",
    "b0000000-0000-4000-8000-000000000004",
    "Cartas a un joven poeta",
    "Rainer Maria Rilke",
    "Para quien empieza a escribir o necesita recordar por qué lo hace. Un clásico de la escritura.",
    true,
    1
  ),
];

export const fallbackNews: NewsPost[] = [
  {
    id: "e0000000-0000-4000-8000-000000000001",
    title: "Club de lectura: primera reunión",
    slug: "club-de-lectura-primera-reunion",
    excerpt:
      "Estamos preparando un club de lectura para compartir lecturas y descubrir libros nuevos. Si te apetece, pásate.",
    body: "Estamos preparando un club de lectura para compartir lecturas y descubrir libros nuevos. La idea es encontrarnos una vez al mes, con un libro elegido entre todos y una conversación sin prisa.\n\nSi te apetece participar, pásate por la librería o escríbenos. El texto es de ejemplo para la propuesta y se puede cambiar desde el panel.",
    imageUrl: null,
    publishedAt: "2026-11-20T19:00:00Z",
    isPublished: true,
    createdAt: "2026-11-20T19:00:00Z",
  },
  {
    id: "e0000000-0000-4000-8000-000000000002",
    title: "Recomendados de otoño",
    slug: "recomendados-de-otono",
    excerpt:
      "Una selección de lecturas para los días de sofá y manta. Novelas, clásicos y algún que otro descubrimiento.",
    body: "Una selección de lecturas para los días de sofá y manta. Novelas, clásicos y algún que otro descubrimiento.\n\nPásate por la librería y te contamos por qué nos gustan. El texto es de ejemplo para la propuesta y se puede cambiar desde el panel.",
    imageUrl: null,
    publishedAt: "2026-11-10T10:00:00Z",
    isPublished: true,
    createdAt: "2026-11-10T10:00:00Z",
  },
];

export const fallbackReviews: Review[] = [
  {
    id: "a0000000-0000-4000-8000-000000000001",
    author: "Beatriz",
    rating: 5,
    quote:
      "Librería y papelería con una amplia variedad de productos. Destaca la amabilidad de los propietarios. Recomendable.",
    source: "Google",
    published: true,
    sortOrder: 1,
  },
  {
    id: "a0000000-0000-4000-8000-000000000002",
    author: "Carlos Bautista",
    rating: 5,
    quote: "Una buena colección de libros de todos los autores, buena atención al público.",
    source: "Google",
    published: true,
    sortOrder: 2,
  },
  {
    id: "a0000000-0000-4000-8000-000000000003",
    author: "Lara Cea",
    rating: 5,
    quote:
      "He comprado una pluma estilográfica y el chico que me atendió súper profesional, muy atento y con muchos conocimientos. Sin duda el mejor sitio de Vigo para comprar plumas estilográficas.",
    source: "Google",
    published: true,
    sortOrder: 3,
  },
];

export const fallbackLegalPages: Record<string, LegalPage> = {
  "aviso-legal": {
    slug: "aviso-legal",
    title: "Aviso legal",
    body: "Titular: Papelería Librería Gami. NIF: [pendiente]. Domicilio: Rúa do Canceleiro, 9, 36201 Vigo (Pontevedra). Teléfono: 986 22 52 92. Correo: hola@libreriagami.es.\n\nEste texto es una plantilla de ejemplo. Antes de publicar, completa los datos fiscales y revisa el contenido con asesoría legal.",
    updatedAt: "2026-11-29T00:00:00Z",
  },
  privacidad: {
    slug: "privacidad",
    title: "Política de privacidad",
    body: "Responsable: Papelería Librería Gami. Finalidad: atender las consultas y encargos que nos envíes. Base jurídica: consentimiento. Conservación: el tiempo necesario para responder y, después, el legalmente exigible.\n\nNo cedemos tus datos a terceros salvo obligación legal. Puedes ejercer tus derechos de acceso, rectificación, supresión y oposición escribiendo a hola@libreriagami.es.\n\nEste texto es una plantilla de ejemplo y debe adaptarse a la actividad real antes de publicar.",
    updatedAt: "2026-11-29T00:00:00Z",
  },
  cookies: {
    slug: "cookies",
    title: "Política de cookies",
    body: "Esta web no utiliza cookies publicitarias ni de seguimiento. Solo se usan las cookies técnicas necesarias para el funcionamiento del sitio y, si se activa, una analítica sin cookies.\n\nSi en el futuro se añaden cookies de terceros, se actualizará esta página y se pedirá el consentimiento correspondiente.\n\nEste texto es una plantilla de ejemplo y debe revisarse antes de publicar.",
    updatedAt: "2026-11-29T00:00:00Z",
  },
};
