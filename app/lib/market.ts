export type Batch = {
  id: string;
  cropId?: string;
  cropName: string;
  category: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate?: string;
  harvestDay: string;
  totalKg?: number;
  availableKg: number;
  soldKg?: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge?: number;
  status?: "open" | "dispatched" | "delivered" | "cancelled";
  isSoldOut?: boolean;
  operatorName: string;
  farmName: string;
  canOrder: boolean;
  orderBlockReason?: "NOT_OPEN" | "HARVEST_DATE_PASSED" | "SOLD_OUT";
};

const apiBase = (process.env.KRISHIHAAT_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");
const localProduceImages: Record<string, string> = {
  rice: "/images/rice-field-unsplash.jpg", fish: "/images/fish-market-unsplash.jpg",
  "miniket rice": "/images/miniket-rice.jpg", "chinigura rice": "/images/chinigura-rice.webp", "kalijira rice": "/images/kalijira-rice.jpg",
  hilsa: "/images/hilsa-fish.png", rui: "/images/rui-fish.jpg", pabda: "/images/pabda-fish.jpg",
  beef: "/images/bif.jpg", meat: "/images/bif.jpg", camel: "/images/camle-meat.jpg", "camel meat": "/images/camle-meat.jpg",
  chicken: "/images/chiken-meat.jpg", "chicken meat": "/images/chiken-meat.jpg",
  "sundarbans honey": "/images/honey.avif", "mustard flower honey": "/images/honey.avif", "fresh farm milk": "/images/milk-unsplash.jpg",
  turmeric: "/images/turmeric-unsplash.jpg", ginger: "/images/ginger-unsplash.jpg",
  "himsagar mango": "/images/mangoes.webp", litchi: "/images/litchi.jpg", brinjal: "/images/eggplant-unsplash.jpg", eggplant: "/images/eggplant-unsplash.jpg",
  tomato: "/images/kie-ker-tomato-1561565_1920.jpg", "green chilli": "/images/green-chilli-unsplash.jpg", peach: "/images/alicja-peaches-3529802_1920.jpg",
  plum: "/images/couleur-plums-3633456_1920.jpg", cherry: "/images/couleur-cherry-1465801_1920.jpg", blueberry: "/images/chiemseherin-berry-3513546_1920.jpg",
  orange: "/images/mac231-oranges-4566274_1920.jpg", lemon: "/images/fietzfotos-lemon-8594421_1920.jpg", apple: "/images/pixel2013-apple-2788616_1920.jpg",
  pineapple: "/images/pineapple.jpg", pumpkin: "/images/anncapictures-pumpkin-2738617_1920.jpg", cabbage: "/images/ulleo-cabbage-3722517_1920.jpg",
  kohlrabi: "/images/couleur-kohlrabi-2266665_1920.jpg", onion: "/images/couleur-onion-3540502_1920.jpg", potato: "/images/couleur-potato-1585060_1920.jpg",
  beetroot: "/images/desertrose7-beetroot-687251_1920.jpg", carrot: "/images/klimkin-carrot-1565597_1920.jpg", radish: "/images/mirko_fabian-garden-radish-7300875_1920.jpg",
  artichoke: "/images/suju-foto-artichokes-3594246_1920.jpg", parsley: "/images/artactiveart-parsley-261039_1920.jpg", cauliflower: "/images/cauliflower.jpg",
  cucumber: "/images/cucumber-unsplash.jpg",
};

function resolveBatchImage(batch: Batch): Batch {
  const local = localProduceImages[batch.cropName.toLowerCase()];
  return local && batch.image.includes("images.example.com") ? { ...batch, image: local } : batch;
}

export async function getBatches(query = ""): Promise<{ batches: Batch[]; total: number; page: number; limit: number; totalPages: number } | null> {
  try {
    const response = await fetch(`${apiBase}/api/batches${query ? `?${query}` : ""}`, { cache: "no-store" });
    if (!response.ok) return null;
    const result = await response.json() as { batches?: Batch[]; total?: number; page?: number; limit?: number; totalPages?: number };
    if (!Array.isArray(result.batches)) return null;
    return {
      batches: result.batches.map(resolveBatchImage),
      total: Number(result.total ?? result.batches.length),
      page: Number(result.page ?? 1),
      limit: Number(result.limit ?? result.batches.length),
      totalPages: Number(result.totalPages ?? (result.batches.length ? 1 : 0)),
    };
  } catch {
    return null;
  }
}

export async function getBatch(id: string): Promise<Batch | null> {
  try {
    const response = await fetch(`${apiBase}/api/batches/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!response.ok) return null;
    const result = await response.json() as { batch?: Batch };
    return result.batch ? resolveBatchImage(result.batch) : null;
  } catch {
    return null;
  }
}

export const produceIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("mango")) return "🥭";
  if (n.includes("rice")) return "🌾";
  if (n.includes("chicken")) return "🍗";
  if (n.includes("beef") || n.includes("camel") || n.includes("meat")) return "🥩";
  if (n.includes("hilsa") || n.includes("fish") || n.includes("rui") || n.includes("pabda")) return "🐟";
  if (n.includes("honey")) return "🍯";
  if (n.includes("milk")) return "🥛";
  if (n.includes("litchi")) return "🍒";
  if (n.includes("peach")) return "🍑";
  if (n.includes("plum")) return "🍑";
  if (n.includes("pineapple")) return "🍍";
  if (n.includes("blueberry")) return "🫐";
  if (n.includes("cherry")) return "🍒";
  if (n.includes("tomato")) return "🍅";
  if (n.includes("orange")) return "🍊";
  if (n.includes("lemon")) return "🍋";
  if (n.includes("apple")) return "🍎";
  if (n.includes("pumpkin")) return "🎃";
  if (n.includes("eggplant") || n.includes("brinjal")) return "🍆";
  if (n.includes("cucumber")) return "🥒";
  if (n.includes("ginger") || n.includes("turmeric")) return "🫚";
  if (n.includes("cauliflower") || n.includes("kohlrabi")) return "🥦";
  if (n.includes("chilli")) return "🌶️";
  if (n.includes("artichoke")) return "🌿";
  if (n.includes("parsley")) return "🌿";
  if (n.includes("beetroot")) return "🫜";
  if (n.includes("radish")) return "🫜";
  if (n.includes("onion")) return "🧅";
  if (n.includes("carrot")) return "🥕";
  if (n.includes("cabbage")) return "🥬";
  if (n.includes("berry")) return "🫐";
  if (n.includes("cherry")) return "🍒";
  return name.toLowerCase().includes("fruit") ? "🍇" : "🥦";
};

export const displayDate = (day: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(day));
