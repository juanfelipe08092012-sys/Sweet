export type CookieCategory = 'todas' | 'clasicas' | 'rellenas' | 'limitada' | 'cajas';

export interface CookieStats {
  rank: number;
  orderShare: number; // % of total orders
  popularityNote: string;
  sweetness: number; // 1..5 dots
  sweetnessNote: string;
  fillingPct: number; // 0..100 meter
  fillingValue: string;
  fillingUnit: string;
  fillingNote: string;
  profile: [string, number][]; // 3-segment composition bar (up to 3 items summing <= 100)
  profileNote: string;
  weightGrams: number;
  weightNote: string;
  priceNote: string;
}

export interface CookieItem {
  id: string;
  name: string;
  category: Exclude<CookieCategory, 'todas'>;
  categoryLabel: string;
  weight: string;
  description: string;
  price: number;
  image: string;
  notes: string;
  tag?: string;
  accent: string;
  stats: CookieStats;
}

export interface CartItem {
  id: string;
  cookieId: string;
  quantity: number;
  customFlavors?: string[];
}

export interface OrderCustomer {
  name: string;
  phone: string;
  deliveryType: 'recoger' | 'domicilio';
  address: string;
  schedule: string;
  notes: string;
}

export const SWEET_DISTRICT_VIDEOS = {
  left: '/assets/aistudio/Sweet_District_Saludo__1__f6f107ab.mp4',
  right: '/assets/aistudio/Sweet_District_Saludo_Derecha_b282cbca.mp4',
} as const;

export const STORY_IMAGE = '/src/assets/images/story_sweet_district_box_mm_1798224691025.jpg';

export const WHATSAPP_NUMBER = '525512345678';

export const CATEGORIES: { id: CookieCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'clasicas', label: 'Clásicas' },
  { id: 'rellenas', label: 'Rellenas' },
  { id: 'limitada', label: 'Edición limitada' },
  { id: 'cajas', label: 'Cajas' },
];

export const COOKIE_MENU: CookieItem[] = [
  {
    id: 'choco-sal',
    name: 'Choco chips',
    category: 'clasicas',
    categoryLabel: 'Clásica',
    weight: '130 g',
    description:
      'Nuestra insignia de mantequilla avellanada con trozos generosos de chocolate semiamargo al 65% y escamas de sal de mar.',
    price: 8000,
    image: '/src/assets/images/cookie_chocolate_clasica_1798223158242.jpg',
    notes: 'Mantequilla avellanada · Chocolate 65%',
    tag: 'Más pedida',
    accent: '#B85A14',
    stats: {
      rank: 1,
      orderShare: 24,
      popularityNote: 'Top 1 · Favorita histórica',
      sweetness: 4,
      sweetnessNote: 'Equilibrado con sal marina',
      fillingPct: 45,
      fillingValue: '65',
      fillingUnit: '% cacao',
      fillingNote: 'Trozos semiamargos fundidos',
      profile: [
        ['Masa', 55],
        ['Chocolate', 38],
        ['Sal', 7],
      ],
      profileNote: '38 % chocolate · 7 % sal marina',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Horneada por lotes',
    },
  },
  {
    id: 'red-velvet',
    name: 'Red Velvet Cream',
    category: 'rellenas',
    categoryLabel: 'Rellena',
    weight: '130 g',
    description:
      'Masa terciopelo de cacao suave con chispas de chocolate blanco y un corazón cremoso de cheesecake horneado.',
    price: 8000,
    image: '/src/assets/images/cookie_red_velvet_cream_1798223159959.jpg',
    notes: 'Cacao suave · Cheesecake cremoso',
    accent: '#A4243B',
    stats: {
      rank: 4,
      orderShare: 14,
      popularityNote: 'Top 4 · Clásica suave',
      sweetness: 4,
      sweetnessNote: 'Toque ácido de cheesecake',
      fillingPct: 86,
      fillingValue: '86',
      fillingUnit: '% cremosidad',
      fillingNote: 'Centro de cheesecake horneado',
      profile: [
        ['Masa', 48],
        ['Crema', 34],
        ['Blanco', 18],
      ],
      profileNote: '34 % crema · 18 % choc. blanco',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Ideal con café',
    },
  },
  {
    id: 'avellana-fundida',
    name: 'Avellana Fundida',
    category: 'rellenas',
    categoryLabel: 'Rellena',
    weight: '130 g',
    description:
      'Galleta dorada y crujiente por fuera, rellena de crema tibia de avellana con chocolate y trocitos tostados encima.',
    price: 8000,
    image: '/src/assets/images/cookie_avellana_rellena_1798223159368.jpg',
    notes: 'Avellana tostada · Centro fundido',
    accent: '#8C4A1E',
    stats: {
      rank: 5,
      orderShare: 11,
      popularityNote: 'Top 5 · Muy cremosa',
      sweetness: 4,
      sweetnessNote: 'Dulzor avellanado tostado',
      fillingPct: 92,
      fillingValue: '92',
      fillingUnit: '% cremosidad',
      fillingNote: 'Crema tibia de avellana',
      profile: [
        ['Masa', 44],
        ['Avellana', 40],
        ['Tostado', 16],
      ],
      profileNote: '40 % avellana · 16 % trozos',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Mejor servida tibia',
    },
  },
  {
    id: 'doble-cacao',
    name: 'Doble Cacao Fudge',
    category: 'clasicas',
    categoryLabel: 'Clásica',
    weight: '130 g',
    description:
      'Textura tipo brownie con doble carga de cacao holandés, chocolate oscuro derretido y un leve toque de espresso.',
    price: 8000,
    image: '/src/assets/images/cookie_doble_cacao_1798223159894.jpg',
    notes: 'Cacao holandés · Toque de café',
    accent: '#543020',
    stats: {
      rank: 7,
      orderShare: 7,
      popularityNote: 'Top 7 · Para fans del cacao',
      sweetness: 3,
      sweetnessNote: 'Intenso y poco empalagoso',
      fillingPct: 68,
      fillingValue: '70',
      fillingUnit: '% cacao',
      fillingNote: 'Textura húmeda tipo brownie',
      profile: [
        ['Cacao', 52],
        ['Oscuro', 36],
        ['Espresso', 12],
      ],
      profileNote: '36 % chocolate · 12 % espresso',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Cacao holandés real',
    },
  },
  {
    id: 'mm-arequipe',
    name: 'M&M & Arequipe',
    category: 'limitada',
    categoryLabel: 'Rellena · Limitada',
    weight: '130 g',
    description:
      'Masa dorada repleta de M&M crujientes con un corazón generoso y tibio de arequipe cremoso recién horneado.',
    price: 8000,
    image: '/src/assets/images/cookie_mm_arequipe_1798223883538.jpg',
    notes: 'M&M crujientes · Centro de arequipe',
    tag: 'Especial',
    accent: '#C46E12',
    stats: {
      rank: 6,
      orderShare: 9,
      popularityNote: 'Top 6 · Edición especial',
      sweetness: 5,
      sweetnessNote: 'Dulce y crujiente',
      fillingPct: 90,
      fillingValue: '90',
      fillingUnit: '% cremosidad',
      fillingNote: 'Corazón tibio de arequipe',
      profile: [
        ['Masa', 42],
        ['Arequipe', 36],
        ['M&M', 22],
      ],
      profileNote: '36 % arequipe · 22 % M&M',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Edición de temporada',
    },
  },
  {
    id: 'oreo-cream',
    name: 'Oreo Cream',
    category: 'rellenas',
    categoryLabel: 'Rellena',
    weight: '130 g',
    description:
      'Masa intensa de cacao oscuro con trozos crujientes de galleta Oreo y un corazón cremoso de crema de Oreo.',
    price: 8000,
    image: '/src/assets/images/cookie_oreo_cream_1798226311977.jpg',
    notes: 'Cacao oscuro · Crema de Oreo',
    tag: 'Nueva',
    accent: '#153B96',
    stats: {
      rank: 2,
      orderShare: 18,
      popularityNote: 'Top 2 · Sube rápido',
      sweetness: 4,
      sweetnessNote: 'Crema dulce con cacao',
      fillingPct: 96,
      fillingValue: '96',
      fillingUnit: '% cremosidad',
      fillingNote: 'Doble crema de Oreo',
      profile: [
        ['Masa', 40],
        ['Crema', 38],
        ['Oreo', 22],
      ],
      profileNote: '38 % crema · 22 % trozos Oreo',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Favorita del momento',
    },
  },
  {
    id: 'kinder-bueno',
    name: 'Kinder Bueno',
    category: 'rellenas',
    categoryLabel: 'Rellena',
    weight: '130 g',
    description:
      'Galleta dorada coronada con trocitos de barquillo Kinder Bueno y rellena de su suave crema de avellana y leche.',
    price: 8000,
    image: '/src/assets/images/cookie_kinder_bueno_bar_1798226792362.jpg',
    notes: 'Barquillo crujiente · Crema de avellana',
    tag: 'Nueva',
    accent: '#9B5A28',
    stats: {
      rank: 3,
      orderShare: 17,
      popularityNote: 'Top 3 · Lanzamiento estrella',
      sweetness: 5,
      sweetnessNote: 'Leche y avellana cremosa',
      fillingPct: 98,
      fillingValue: '98',
      fillingUnit: '% cremosidad',
      fillingNote: 'Crema Kinder Bueno fundida',
      profile: [
        ['Masa', 38],
        ['Crema', 40],
        ['Barra', 22],
      ],
      profileNote: '40 % crema · 22 % barquillo',
      weightGrams: 130,
      weightNote: 'Peso estándar',
      priceNote: 'Coronada con barra real',
    },
  },
  {
    id: 'caja-distrito-6',
    name: 'Caja Sweet District x6',
    category: 'cajas',
    categoryLabel: 'Caja surtida',
    weight: '6 piezas · 130 g c/u',
    description:
      'Selección curada de seis galletas recién salidas del horno: incluye clásicas, rellenas y nuestra edición de temporada.',
    price: 45000,
    image: '/src/assets/images/story_sweet_district_box_mm_1798224691025.jpg',
    notes: 'Ideal para compartir · Ahorra $3.000',
    tag: 'Mejor valor',
    accent: '#153B96',
    stats: {
      rank: 1,
      orderShare: 32,
      popularityNote: 'La caja más elegida',
      sweetness: 4,
      sweetnessNote: 'Mix equilibrado de sabores',
      fillingPct: 88,
      fillingValue: '6',
      fillingUnit: 'sabores',
      fillingNote: 'Clásicas, rellenas y especial',
      profile: [
        ['Rellenas', 50],
        ['Clásicas', 33],
        ['Especial', 17],
      ],
      profileNote: '3 rellenas · 2 clásicas · 1 esp.',
      weightGrams: 780,
      weightNote: '6 × 130 g surtidas',
      priceNote: 'Ahorras $3.000',
    },
  },
];

export const BOX_SIZE = 6;
export const BOX_PRICE = 45000;
export const INDIVIDUAL_COOKIES: CookieItem[] = COOKIE_MENU.filter(
  (item) => item.category !== 'cajas'
);

export function formatFlavorBreakdown(flavorIds: string[]): string {
  const counts = new Map<string, number>();
  flavorIds.forEach((fid) => {
    counts.set(fid, (counts.get(fid) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([fid, count]) => {
      const name = COOKIE_MENU.find((c) => c.id === fid)?.name ?? fid;
      return `${count}× ${name}`;
    })
    .join(', ');
}

export const STORY_PILLARS = [
  {
    value: '24 horas',
    title: 'Reposo en frío',
    detail: 'Cada tanda madura un día entero antes de entrar al horno para lograr bordes dorados y centro suave.',
  },
  {
    value: '100% real',
    title: 'Mantequilla avellanada',
    detail: 'Usamos mantequilla tostada lentamente, cacao de origen y frutos secos enteros, sin esencias artificiales.',
  },
  {
    value: 'Todo el día',
    title: 'Horneado por lotes',
    detail: 'Preparamos tandas pequeñas durante la jornada para que cada caja salga tibia al mostrador.',
  },
];

export const STORE_INFO = {
  addressLine1: 'Diagonal 77 b #116b-42',
  addressLine2: '',
  phoneDisplay: '+52 55 1234 5678',
  email: 'sweetdistrict26@gmail.com',
  hours: [
    { days: 'Lunes a Jueves', time: '10:00 – 20:00' },
    { days: 'Viernes y Sábado', time: '10:00 – 22:00' },
    { days: 'Domingo', time: '11:00 – 19:00' },
  ],
  socials: [
    {
      label: 'Instagram',
      handle: '@sweet_district.co',
      href: 'https://instagram.com/sweet_district.co',
    },
  ],
};

export function formatPrice(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${formatted}`;
}

export function getCartDetails(cart: CartItem[]) {
  const rows = cart
    .map((item) => {
      const cookie = COOKIE_MENU.find((c) => c.id === item.cookieId);
      if (!cookie) return null;
      const customSummary =
        item.customFlavors && item.customFlavors.length > 0
          ? formatFlavorBreakdown(item.customFlavors)
          : undefined;
      return {
        id: item.id,
        cookie,
        quantity: item.quantity,
        lineTotal: cookie.price * item.quantity,
        customFlavors: item.customFlavors,
        customSummary,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  const totalCount = rows.reduce((sum, r) => sum + r.quantity, 0);
  const subtotal = rows.reduce((sum, r) => sum + r.lineTotal, 0);

  return { rows, totalCount, subtotal };
}

export function buildWhatsAppUrl(cart: CartItem[], customer?: Partial<OrderCustomer>): string {
  const { rows, subtotal } = getCartDetails(cart);
  const lines: string[] = ['Hola Sweet District! Quiero hacer un pedido:'];

  if (rows.length > 0) {
    lines.push('');
    rows.forEach((row) => {
      const label = row.customSummary
        ? `Caja personalizada x6 (${row.customSummary})`
        : row.cookie.name;
      lines.push(`- ${row.quantity}x ${label} (${formatPrice(row.lineTotal)})`);
    });
    lines.push('');
    lines.push(`Total estimado: ${formatPrice(subtotal)}`);
  }

  if (customer?.name) {
    lines.push('');
    lines.push(`Nombre: ${customer.name}`);
  }
  if (customer?.phone) {
    lines.push(`Teléfono: ${customer.phone}`);
  }
  if (customer?.deliveryType) {
    lines.push(
      `Entrega: ${customer.deliveryType === 'domicilio' ? 'A domicilio' : 'Recoger en tienda'}`
    );
  }
  if (customer?.deliveryType === 'domicilio' && customer.address) {
    lines.push(`Dirección: ${customer.address}`);
  }
  if (customer?.schedule) {
    lines.push(`Horario deseado: ${customer.schedule}`);
  }
  if (customer?.notes) {
    lines.push(`Notas: ${customer.notes}`);
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
