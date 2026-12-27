import {
  CANDLE_TYPES,
  COLORS,
  OCCASIONS,
  PRODUCT_TYPES,
  WOODS,
} from "./taxonomy";
import type { Product } from "./products";

// Vrednosti obrazca so besedila, ker tako pridejo iz brskalnika.
export interface ProductFormValues {
  title: string;
  description: string;
  price: string;
  oldPrice: string;
  stock: string;
  madeToOrder: boolean;
  personalizable: boolean;
  type: string;
  occasions: string[];
  woods: string[];
  colors: string[];
  candleType: string;
  heightCm: string;
  widthCm: string;
  depthCm: string;
  diameterCm: string;
}

// Preverjeni podatki, pripravljeni za bazo.
export interface ProductInput {
  title: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  sale: boolean;
  stock: number;
  madeToOrder: boolean;
  personalizable: boolean;
  type: string;
  occasions: string[];
  woods: string[];
  colors: string[];
  candleType: string | null;
  heightCm: number | null;
  widthCm: number | null;
  depthCm: number | null;
  diameterCm: number | null;
}

export const EMPTY_VALUES: ProductFormValues = {
  title: "",
  description: "",
  price: "",
  oldPrice: "",
  stock: "1",
  madeToOrder: false,
  personalizable: false,
  type: PRODUCT_TYPES[0],
  occasions: ["Božič"],
  woods: [],
  colors: [],
  candleType: "",
  heightCm: "",
  widthCm: "",
  depthCm: "",
  diameterCm: "",
};

function numToText(value: number | null): string {
  return value === null ? "" : String(value);
}

// Obstoječi izdelek -> vrednosti za obrazec za urejanje.
export function productToFormValues(p: Product): ProductFormValues {
  return {
    title: p.title,
    description: p.description ?? "",
    price: String(p.price),
    oldPrice: numToText(p.oldPrice),
    stock: String(p.stock),
    madeToOrder: p.madeToOrder,
    personalizable: p.personalizable,
    type: p.type,
    occasions: p.occasions,
    woods: p.woods,
    colors: p.colors,
    candleType: p.candleType ?? "",
    heightCm: numToText(p.heightCm),
    widthCm: numToText(p.widthCm),
    depthCm: numToText(p.depthCm),
    diameterCm: numToText(p.diameterCm),
  };
}

// FormData -> vrednosti obrazca (še nepreverjene).
export function readValues(formData: FormData): ProductFormValues {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const list = (key: string, allowed: readonly string[]) =>
    formData
      .getAll(key)
      .map(String)
      .filter((v) => allowed.includes(v));

  return {
    title: text("title"),
    description: String(formData.get("description") ?? "").trim(),
    price: text("price"),
    oldPrice: text("oldPrice"),
    stock: text("stock"),
    madeToOrder: formData.get("madeToOrder") === "on",
    personalizable: formData.get("personalizable") === "on",
    type: text("type"),
    occasions: list("occasions", OCCASIONS),
    woods: list("woods", WOODS),
    colors: list("colors", COLORS),
    candleType: text("candleType"),
    heightCm: text("heightCm"),
    widthCm: text("widthCm"),
    depthCm: text("depthCm"),
    diameterCm: text("diameterCm"),
  };
}

// "12,5" in "12.5" sta oba v redu. Prazno = null, neveljavno = NaN.
function parseNumber(text: string): number | null {
  if (text === "") return null;
  return Number(text.replace(",", "."));
}

type Result =
  | { ok: true; data: ProductInput }
  | { ok: false; error: string };

export function validateValues(v: ProductFormValues): Result {
  if (!v.title) return { ok: false, error: "Vnesite naziv izdelka." };
  if (v.title.length > 120) {
    return { ok: false, error: "Naziv je predolg (največ 120 znakov)." };
  }

  const price = parseNumber(v.price);
  if (price === null || !Number.isFinite(price) || price < 0) {
    return { ok: false, error: "Vnesite veljavno ceno." };
  }

  const oldPrice = parseNumber(v.oldPrice);
  if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
    return { ok: false, error: "Stara cena ni veljavna." };
  }

  if (!(PRODUCT_TYPES as readonly string[]).includes(v.type)) {
    return { ok: false, error: "Izberite vrsto izdelka." };
  }

  // Pri izdelkih po naročilu se zaloga ne šteje.
  let stock = 0;
  if (!v.madeToOrder) {
    const parsed = parseNumber(v.stock);
    if (parsed === null || !Number.isInteger(parsed) || parsed < 0) {
      return { ok: false, error: "Zaloga mora biti celo število (0 ali več)." };
    }
    stock = parsed;
  }

  let candleType: string | null = null;
  if (v.type === "Svečniki" && v.candleType) {
    if (!(CANDLE_TYPES as readonly string[]).includes(v.candleType)) {
      return { ok: false, error: "Vrsta sveče ni veljavna." };
    }
    candleType = v.candleType;
  }

  const dims: Record<string, number | null> = {};
  const dimLabels = {
    heightCm: "Višina",
    widthCm: "Širina",
    depthCm: "Globina",
    diameterCm: "Premer",
  } as const;
  for (const key of Object.keys(dimLabels) as (keyof typeof dimLabels)[]) {
    const n = parseNumber(v[key]);
    if (n !== null && (!Number.isFinite(n) || n <= 0 || n > 1000)) {
      return { ok: false, error: `${dimLabels[key]} mora biti število v cm.` };
    }
    dims[key] = n;
  }

  return {
    ok: true,
    data: {
      title: v.title,
      description: v.description || null,
      price: Math.round(price * 100) / 100,
      oldPrice: oldPrice === null ? null : Math.round(oldPrice * 100) / 100,
      sale: oldPrice !== null && oldPrice > price,
      stock,
      madeToOrder: v.madeToOrder,
      personalizable: v.personalizable,
      type: v.type,
      occasions: v.occasions,
      woods: v.woods,
      colors: v.colors,
      candleType,
      heightCm: dims.heightCm,
      widthCm: dims.widthCm,
      depthCm: dims.depthCm,
      diameterCm: dims.diameterCm,
    },
  };
}