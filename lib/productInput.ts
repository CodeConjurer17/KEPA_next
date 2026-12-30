import {
  CANDLE_TYPES,
  COLORS,
  OCCASIONS,
  PRODUCT_TYPES,
  WOODS,
} from "./taxonomy";
import { MAX_VARIANTS, OPTION_LABELS } from "./variants";
import type { Product } from "./products";

// Vrednosti obrazca so besedila, ker tako pridejo iz brskalnika.
export interface VariantFormValue {
  id: string; // prazno pri novi možnosti
  name: string;
  stock: string;
  imageId: string; // prazno = brez povezane slike
}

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
  optionLabel: string;
  variants: VariantFormValue[];
}

export interface VariantInput {
  id: string | null;
  name: string;
  stock: number;
  imageId: string | null;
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
  optionLabel: string | null;
  variants: VariantInput[];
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
  optionLabel: OPTION_LABELS[0],
  variants: [],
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
    optionLabel: p.optionLabel ?? OPTION_LABELS[0],
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      stock: String(v.stock),
      imageId: v.imageId ?? "",
    })),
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
  const all = (key: string) => formData.getAll(key).map(String);

  // Polja možnosti so vzporedni seznami (isti indeks = ista vrstica).
  const ids = all("variantId");
  const names = all("variantName");
  const stocks = all("variantStock");
  const images = all("variantImage");

  const variants: VariantFormValue[] = names
    .map((name, i) => ({
      id: (ids[i] ?? "").trim(),
      name: name.trim(),
      stock: (stocks[i] ?? "").trim(),
      imageId: (images[i] ?? "").trim(),
    }))
    // povsem prazne nove vrstice preskočimo
    .filter((v) => v.id !== "" || v.name !== "" || v.stock !== "");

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
    optionLabel: text("optionLabel"),
    variants,
  };
}

// "12,5" in "12.5" sta oba v redu. Prazno = null, neveljavno = NaN.
function parseNumber(text: string): number | null {
  if (text === "") return null;
  return Number(text.replace(",", "."));
}

function parseStock(text: string): number | null {
  const n = parseNumber(text);
  return n !== null && Number.isInteger(n) && n >= 0 ? n : null;
}

type Result =
  | { ok: true; data: ProductInput }
  | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });

export function validateValues(v: ProductFormValues): Result {
  if (!v.title) return fail("Vnesite naziv izdelka.");
  if (v.title.length > 120) return fail("Naziv je predolg (največ 120 znakov).");

  const price = parseNumber(v.price);
  if (price === null || !Number.isFinite(price) || price < 0) {
    return fail("Vnesite veljavno ceno.");
  }

  const oldPrice = parseNumber(v.oldPrice);
  if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
    return fail("Stara cena ni veljavna.");
  }

  if (!(PRODUCT_TYPES as readonly string[]).includes(v.type)) {
    return fail("Izberite vrsto izdelka.");
  }

  /* možnosti (barve, lesovi, oblike ...) */
  const variants: VariantInput[] = [];
  let optionLabel: string | null = null;

  if (v.variants.length > 0) {
    if (!(OPTION_LABELS as readonly string[]).includes(v.optionLabel)) {
      return fail("Izberite, po čem se možnosti razlikujejo (barva, les ...).");
    }
    optionLabel = v.optionLabel;

    if (v.variants.length > MAX_VARIANTS) {
      return fail(`Možnosti je lahko največ ${MAX_VARIANTS}.`);
    }

    const seen = new Set<string>();
    for (const row of v.variants) {
      if (!row.name) return fail("Vsaka možnost mora imeti ime.");
      if (row.name.length > 40) {
        return fail(`Ime možnosti »${row.name}« je predolgo (največ 40 znakov).`);
      }
      const key = row.name.toLowerCase();
      if (seen.has(key)) return fail(`Možnost »${row.name}« je podvojena.`);
      seen.add(key);

      let stock = 0;
      if (!v.madeToOrder) {
        const parsed = parseStock(row.stock);
        if (parsed === null) {
          return fail(`Zaloga za »${row.name}« mora biti celo število (0 ali več).`);
        }
        stock = parsed;
      }

      variants.push({
        id: row.id || null,
        name: row.name,
        stock,
        imageId: row.imageId || null,
      });
    }
  }

  /* zaloga */
  let stock = 0;
  if (v.madeToOrder) {
    stock = 0; // pri izdelkih po naročilu se zaloga ne šteje
  } else if (variants.length > 0) {
    stock = variants.reduce((sum, x) => sum + x.stock, 0);
  } else {
    const parsed = parseStock(v.stock);
    if (parsed === null) {
      return fail("Zaloga mora biti celo število (0 ali več).");
    }
    stock = parsed;
  }

  let candleType: string | null = null;
  if (v.type === "Svečniki" && v.candleType) {
    if (!(CANDLE_TYPES as readonly string[]).includes(v.candleType)) {
      return fail("Vrsta sveče ni veljavna.");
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
      return fail(`${dimLabels[key]} mora biti število v cm.`);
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
      optionLabel,
      variants,
    },
  };
}