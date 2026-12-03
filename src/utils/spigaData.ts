import * as XLSX from "xlsx";
import {
  BoutiqueInfo,
  MergedProduct,
  OrderItem,
  ReconciliationSummary,
  SellOutRow,
} from "../types";

export const DEFAULT_SELL_IN_URL = "/assets/aistudio/export_57e09aad.csv";
export const DEFAULT_SELL_OUT_URL =
  "/assets/aistudio/luisa_spagnoli_fw26_27_aggiornato_f8131562.csv";

export const DEFAULT_BOUTIQUE_INFO: BoutiqueInfo = {
  name: "Spiga Fashion Readymade Garments Trading Llc",
  location: "Dubai, UAE",
  address: "P.O. Box 56293 · Dubai, United Arab Emirates",
  representative: "Omar Fawaz / Dave",
  email: "omar.fawaz@alfajeer.com",
  customerId: "75822",
  reportDate: "FW 2026 / 2027",
  orderSeason: "FW 2026 (Sfilata · Pre · Main)",
  currency: "EUR",
};

export const FALLBACK_FASHION_IMAGE =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80";

const SIZE_ORDER = [
  "34",
  "35",
  "36",
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
  "44",
  "46",
  "48",
  "50",
  "52",
  "XXS",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "2XL",
  "XXL",
  "XXXL",
  "U",
];

export function cleanText(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/^\uFEFF/, "")
    .trim()
    .replace(/\s+/g, " ");
}

export function normalizeStyleKey(value: unknown): string {
  return cleanText(value).toUpperCase();
}

export function normalizeSize(raw: unknown): string {
  const s = cleanText(raw).toUpperCase().replace(/\.0$/, "");
  if (!s || s === "UNI" || s === "UNICA" || s === "ONE SIZE" || s === "OS") {
    return "U";
  }
  if (s === "XXL") return "2XL";
  return s;
}

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ua = normalizeSize(a);
    const ub = normalizeSize(b);
    const ia = SIZE_ORDER.indexOf(ua);
    const ib = SIZE_ORDER.indexOf(ub);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    const na = Number(ua);
    const nb = Number(ub);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return ua.localeCompare(ub);
  });
}

export function parseNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  const cleaned = cleanText(value).replace(/€/g, "").replace(/,/g, ".");
  if (!cleaned) return fallback;
  const match = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!match) return fallback;
  const num = Number.parseFloat(match[0]);
  return Number.isFinite(num) ? num : fallback;
}

export function normalizeSilhouette(raw: string): string {
  const s = cleanText(raw);
  if (!s) return "Apparel";
  const lower = s.toLowerCase();
  if (lower === "winter") return "Winter Jacket";
  if (lower === "padded") return "Padded Jacket";
  if (lower === "quilted") return "Quilted Jacket";
  if (lower === "ear ring") return "Earring";
  return s;
}

export function parseCsvMatrix(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (ch !== "\r") {
        cell += ch;
      }
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => cleanText(c) !== ""));
}

function matrixToObjects(matrix: string[][]): Record<string, string>[] {
  if (matrix.length < 2) return [];
  const headers = matrix[0].map((h) => cleanText(h));
  return matrix.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = row[idx] !== undefined ? String(row[idx]) : "";
    });
    return obj;
  });
}

export async function readSpreadsheetOrCsvRows(
  fileOrText: File | string,
): Promise<Record<string, string>[]> {
  if (typeof fileOrText === "string") {
    return matrixToObjects(parseCsvMatrix(fileOrText));
  }

  const lower = fileOrText.name.toLowerCase();
  if (lower.endsWith(".csv") || lower.endsWith(".tsv") || lower.endsWith(".txt")) {
    const text = await fileOrText.text();
    return matrixToObjects(parseCsvMatrix(text));
  }

  const buffer = await fileOrText.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, { header: 1, defval: "" });
  return matrixToObjects(
    matrix.map((row) => row.map((cell) => (cell === null || cell === undefined ? "" : String(cell)))),
  );
}

export function extractColorCodes(colorLabel: string, colorNumericCode = ""): string[] {
  const codes = new Set<string>();
  const addCode = (token: string) => {
    const raw = token.trim();
    if (!raw) return;
    const trimmed = raw.replace(/^0+/, "") || "0";
    codes.add(trimmed);
    codes.add(raw);
  };

  // Extract from parentheses e.g. "Verde Muschio(1770)" or "Nero_Nero(0101 0101)"
  const parenMatch = colorLabel.match(/\(([^)]+)\)/);
  if (parenMatch) {
    parenMatch[1]
      .trim()
      .split(/\s+/)
      .forEach((part) => addCode(part));
  }

  // Extract 12-digit JOOR numeric color prefix (note 11-digit codes like 10100000000 -> pad to 12 => 010100000000)
  const numericOnly = colorNumericCode.replace(/\D/g, "");
  if (numericOnly.length >= 4) {
    const padded = numericOnly.padStart(12, "0");
    addCode(padded.slice(0, 4));
    const mid = padded.slice(4, 8);
    if (mid !== "0000") addCode(mid);
  }

  // Fallback: any 3-4 digit numbers in label
  const digitMatches = colorLabel.match(/\b\d{1,4}\b/g);
  if (digitMatches) {
    digitMatches.forEach((d) => addCode(d));
  }

  return Array.from(codes);
}

export function parseSellInRows(rows: Record<string, string>[]): {
  orders: OrderItem[];
  boutiqueInfo: Partial<BoutiqueInfo>;
  rowCount: number;
} {
  // Group line items by PO# + Style Name + Color Code
  const orderMap = new Map<string, OrderItem>();
  let detectedInfo: Partial<BoutiqueInfo> = {};

  rows.forEach((row) => {
    const styleName = cleanText(row["Style Name"]);
    if (!styleName) return;

    const poNumber = cleanText(row["PO#"] || row["PO Number"] || "FW26");
    // Note: in JOOR export, "Color Code" holds human label e.g. "Verde Muschio(1770)" and "Color Name" holds "177000000000"
    const rawColorCodeCol = cleanText(row["Color Code"]);
    const rawColorNameCol = cleanText(row["Color Name"]);
    const colorLabel =
      rawColorCodeCol && !/^\d{9,}$/.test(rawColorCodeCol)
        ? rawColorCodeCol
        : rawColorNameCol || rawColorCodeCol || "Standard";
    const colorNumericCode = /^\d{9,}$/.test(rawColorNameCol)
      ? rawColorNameCol
      : /^\d{9,}$/.test(rawColorCodeCol)
        ? rawColorCodeCol
        : "";

    const styleClean = normalizeStyleKey(styleName);
    const styleNumber = cleanText(row["Style Number"]);
    const size = normalizeSize(row["Size"] || row["Size Code"] || "U");
    const units = parseNumber(row["Units"], 0);
    const wholesaleEur = parseNumber(row["Min Wholesale Price"] || row["Max Wholesale Price"], 0);
    const suggRetailEur = parseNumber(row["Min Retail Price"] || row["Max Retail Price"], 0);
    const originalExtWholesaleEur = parseNumber(row["Original Ext. Wholesale"], units * wholesaleEur);
    const extendedWholesaleEur = parseNumber(row["Extended Wholesale"], units * wholesaleEur);
    const extendedRetailEur = parseNumber(row["Extended Retail"], units * suggRetailEur);

    if (!detectedInfo.name && cleanText(row["Retailer"])) {
      const buyerNames = Array.from(
        new Set(
          rows
            .map((r) => cleanText(r["Buyer Name"]))
            .filter((n) => n && !n.toLowerCase().includes("buyer 1")),
        ),
      );
      const emails = Array.from(
        new Set(rows.map((r) => cleanText(r["Buyer Email"])).filter(Boolean)),
      );
      const rawCity = cleanText(row["City"]).replace(/,Uae$/i, ", UAE");
      const rawCountry = cleanText(row["Country"]);
      const rawAddress = cleanText(row["Address"]);
      detectedInfo = {
        name: cleanText(row["Retailer"]),
        location: rawCity || rawCountry || "Dubai, UAE",
        address: [rawAddress, rawCity, rawCountry].filter(Boolean).join(" · "),
        customerId: cleanText(row["Customer Code"]),
        representative: buyerNames.join(" / ") || "Omar Fawaz / Dave",
        email: emails[0] || "",
        currency: cleanText(row["Currency Code"]) || "EUR",
      };
    }

    const key = `${poNumber}__${styleClean}__${colorLabel.toUpperCase()}`;
    const existing = orderMap.get(key);

    if (!existing) {
      const rawStatus = cleanText(row["Status"]).toLowerCase();
      const status: OrderItem["status"] = rawStatus.includes("cancel")
        ? "Cancelled"
        : rawStatus.includes("pend")
          ? "Pending"
          : "Approved";

      orderMap.set(key, {
        id: `ord-${poNumber}-${styleClean}-${colorLabel}`,
        poNumber,
        linesheet: cleanText(row["Linesheet"] || "Fw 2026"),
        orderType: cleanText(row["Order Type"]),
        createdDate: cleanText(row["Created Date"]),
        startShip: cleanText(row["Start Ship"]),
        completeShip: cleanText(row["Complete Ship"]),
        styleName,
        styleClean,
        styleNumber,
        color: colorLabel,
        colorCode: colorLabel,
        colorNumericCode,
        silhouette: normalizeSilhouette(row["Silhouette Name"] || row["Category"] || "Apparel"),
        category: cleanText(row["Category"]),
        subcategory: cleanText(row["Subcategory"]),
        fabrication: cleanText(row["Fabrication Name"]),
        countryOfOrigin: cleanText(row["Country of Origin"]),
        styleTags: cleanText(row["Style Tags"]),
        image: cleanText(row["Image"]),
        sizes: units > 0 ? { [size]: units } : {},
        suggRetailEur,
        wholesaleEur,
        originalExtWholesaleEur,
        extendedWholesaleEur,
        extendedRetailEur,
        unitsOrdered: units,
        status,
      });
    } else {
      if (units > 0) {
        existing.sizes[size] = (existing.sizes[size] || 0) + units;
      }
      existing.unitsOrdered += units;
      existing.originalExtWholesaleEur += originalExtWholesaleEur;
      existing.extendedWholesaleEur += extendedWholesaleEur;
      existing.extendedRetailEur += extendedRetailEur;
      if (!existing.image && cleanText(row["Image"])) {
        existing.image = cleanText(row["Image"]);
      }
      if (suggRetailEur > 0 && existing.suggRetailEur === 0) {
        existing.suggRetailEur = suggRetailEur;
      }
      if (wholesaleEur > 0 && existing.wholesaleEur === 0) {
        existing.wholesaleEur = wholesaleEur;
      }
    }
  });

  return {
    orders: Array.from(orderMap.values()),
    boutiqueInfo: detectedInfo,
    rowCount: rows.length,
  };
}

export function parseSellOutRows(rows: Record<string, string>[]): SellOutRow[] {
  const result: SellOutRow[] = [];

  rows.forEach((row) => {
    const itemReference = cleanText(
      row["Item Reference"] || row["Style Name"] || row["Style"] || row["Modello"],
    );
    if (!itemReference) return;

    const category = normalizeSilhouette(
      row["Category"] || row["Silhouette"] || row["Silhouette Name"] || "",
    );
    const colour = cleanText(row["Colour"] || row["Color"] || row["Colore"]);
    const size = normalizeSize(row["Size"] || row["Taglia"] || "U");
    const received = parseNumber(row["Received"] || row["Ricevuto"], 0);
    const sold = parseNumber(row["Sold"] || row["Qty Sold"] || row["Venduto"] || row["Units"], 0);
    const url = cleanText(row["URL"] || row["Url"] || "");

    result.push({
      category,
      itemReference,
      styleClean: normalizeStyleKey(itemReference),
      colour,
      size,
      received,
      sold,
      url,
    });
  });

  return result;
}

function sellOutColorMatchesProduct(
  soColour: string,
  colorLabel: string,
  colorNumericCode: string,
): boolean {
  const so = cleanText(soColour);
  if (!so) return false;
  if (so.toLowerCase() === colorLabel.toLowerCase()) return true;

  const productCodes = extractColorCodes(colorLabel, colorNumericCode);
  const soStripped = so.replace(/^0+/, "") || "0";
  if (productCodes.includes(so) || productCodes.includes(soStripped)) {
    return true;
  }

  // Handle prefixed store codes like "TRE3-2328", "GIU-101"
  const trailingMatch = so.match(/(\d{3,4})$/);
  if (trailingMatch) {
    const t = trailingMatch[1].replace(/^0+/, "") || "0";
    if (productCodes.includes(t) || productCodes.includes(trailingMatch[1])) {
      return true;
    }
  }

  // Handle multi-token store codes like "0101 1186" matching primary token "0101"
  const tokens = so.split(/\s+/);
  if (tokens.some((tok) => productCodes.includes(tok) || productCodes.includes(tok.replace(/^0+/, "") || "0"))) {
    return true;
  }

  return false;
}

export function mergeSellInAndSellOut(
  orders: OrderItem[],
  sellOutRows: SellOutRow[],
): {
  products: MergedProduct[];
  excludedProducts: MergedProduct[];
  summary: ReconciliationSummary;
} {
  interface MutableGroup {
    styleName: string;
    styleClean: string;
    styleNumber: string;
    color: string;
    colorCode: string;
    colorNumericCode: string;
    colorShortCode: string;
    silhouette: string;
    fabrication: string;
    countryOfOrigin: string;
    styleTags: string;
    image: string;
    storeUrl: string;
    linesheets: Set<string>;
    poNumbers: Set<string>;
    startShip: string;
    completeShip: string;
    wholesaleEur: number;
    suggRetailEur: number;
    unitsOrdered: number;
    unitsReceived: number;
    unitsSold: number;
    totalWholesaleEur: number;
    originalWholesaleEur: number;
    totalRetailEur: number;
    sizesOrdered: Record<string, number>;
    sizesReceived: Record<string, number>;
    sizesSold: Record<string, number>;
    hasSellOutEntry: boolean;
    matchedSoColours: Set<string>;
  }

  const groupMap = new Map<string, MutableGroup>();

  orders.forEach((ord) => {
    const key = `${ord.styleClean}__${ord.colorCode.toUpperCase()}`;
    const codes = extractColorCodes(ord.colorCode, ord.colorNumericCode);
    const shortCode = codes[0] || ord.colorCode;

    const existing = groupMap.get(key);
    if (!existing) {
      groupMap.set(key, {
        styleName: ord.styleName,
        styleClean: ord.styleClean,
        styleNumber: ord.styleNumber,
        color: ord.color,
        colorCode: ord.colorCode,
        colorNumericCode: ord.colorNumericCode,
        colorShortCode: shortCode,
        silhouette: ord.silhouette,
        fabrication: ord.fabrication,
        countryOfOrigin: ord.countryOfOrigin,
        styleTags: ord.styleTags,
        image: ord.image || FALLBACK_FASHION_IMAGE,
        storeUrl: "",
        linesheets: new Set([ord.linesheet].filter(Boolean)),
        poNumbers: new Set([ord.poNumber].filter(Boolean)),
        startShip: ord.startShip,
        completeShip: ord.completeShip,
        wholesaleEur: ord.wholesaleEur,
        suggRetailEur: ord.suggRetailEur,
        unitsOrdered: ord.unitsOrdered,
        unitsReceived: 0,
        unitsSold: 0,
        totalWholesaleEur: ord.extendedWholesaleEur,
        originalWholesaleEur: ord.originalExtWholesaleEur,
        totalRetailEur: ord.extendedRetailEur,
        sizesOrdered: { ...ord.sizes },
        sizesReceived: {},
        sizesSold: {},
        hasSellOutEntry: false,
        matchedSoColours: new Set(),
      });
    } else {
      existing.unitsOrdered += ord.unitsOrdered;
      existing.totalWholesaleEur += ord.extendedWholesaleEur;
      existing.originalWholesaleEur += ord.originalExtWholesaleEur;
      existing.totalRetailEur += ord.extendedRetailEur;
      if (ord.linesheet) existing.linesheets.add(ord.linesheet);
      if (ord.poNumber) existing.poNumbers.add(ord.poNumber);
      if (ord.image && existing.image === FALLBACK_FASHION_IMAGE) existing.image = ord.image;
      Object.entries(ord.sizes).forEach(([sz, qty]) => {
        existing.sizesOrdered[sz] = (existing.sizesOrdered[sz] || 0) + qty;
      });
    }
  });

  // Pass 1: Match Sell-Out rows by exact Style + Color code/label
  const unmatchedRows: SellOutRow[] = [];
  let matchedSellOutRows = 0;

  sellOutRows.forEach((so) => {
    const candidates = Array.from(groupMap.values()).filter(
      (g) => g.styleClean === so.styleClean,
    );

    const exactColorMatch = candidates.find((g) =>
      sellOutColorMatchesProduct(so.colour, g.colorCode, g.colorNumericCode),
    );

    if (exactColorMatch) {
      applySellOutToGroup(exactColorMatch, so);
      matchedSellOutRows++;
    } else {
      unmatchedRows.push(so);
    }
  });

  // Pass 2: Handle unmatched color variants on the same Style (e.g. ROTTERDAM E 2345 -> remaining unmatched colorway 9999)
  const stillUnmatched: SellOutRow[] = [];
  unmatchedRows.forEach((so) => {
    const candidates = Array.from(groupMap.values()).filter(
      (g) => g.styleClean === so.styleClean,
    );

    if (candidates.length === 1) {
      applySellOutToGroup(candidates[0], so);
      matchedSellOutRows++;
      return;
    }

    // Prefer a colorway on the same style that hasn't received any sell-out match yet
    const untouched = candidates.filter((g) => !g.hasSellOutEntry);
    if (untouched.length === 1) {
      applySellOutToGroup(untouched[0], so);
      matchedSellOutRows++;
      return;
    }

    // Otherwise check if another pass-2 row already linked this style+colour
    const alreadyMapped = candidates.find((g) => g.matchedSoColours.has(so.colour.toUpperCase()));
    if (alreadyMapped) {
      applySellOutToGroup(alreadyMapped, so);
      matchedSellOutRows++;
      return;
    }

    stillUnmatched.push(so);
  });

  // Pass 3: Any extra sell-out items from newly uploaded store files that are absent from Sell-In
  stillUnmatched.forEach((so) => {
    const key = `STORE__${so.styleClean}__${so.colour.toUpperCase()}`;
    let grp = groupMap.get(key);
    if (!grp) {
      grp = {
        styleName: so.itemReference,
        styleClean: so.styleClean,
        styleNumber: "STORE",
        color: so.colour || "Standard",
        colorCode: so.colour || "Standard",
        colorNumericCode: "",
        colorShortCode: so.colour,
        silhouette: so.category || "Apparel",
        fabrication: "Store Inventory Only",
        countryOfOrigin: "",
        styleTags: "",
        image: FALLBACK_FASHION_IMAGE,
        storeUrl: so.url,
        linesheets: new Set(["Store Floor Stock"]),
        poNumbers: new Set(["Store Only"]),
        startShip: "",
        completeShip: "",
        wholesaleEur: 0,
        suggRetailEur: 0,
        unitsOrdered: so.received,
        unitsReceived: 0,
        unitsSold: 0,
        totalWholesaleEur: 0,
        originalWholesaleEur: 0,
        totalRetailEur: 0,
        sizesOrdered: {},
        sizesReceived: {},
        sizesSold: {},
        hasSellOutEntry: false,
        matchedSoColours: new Set(),
      };
      groupMap.set(key, grp);
    }
    applySellOutToGroup(grp, so);
    grp.sizesOrdered[so.size] = Math.max(grp.sizesOrdered[so.size] || 0, so.received);
    grp.unitsOrdered = Object.values(grp.sizesOrdered).reduce((a, b) => a + b, 0);
    matchedSellOutRows++;
  });

  function applySellOutToGroup(grp: MutableGroup, so: SellOutRow) {
    grp.hasSellOutEntry = true;
    grp.matchedSoColours.add(so.colour.toUpperCase());
    grp.unitsReceived += so.received;
    grp.unitsSold += so.sold;
    grp.sizesReceived[so.size] = (grp.sizesReceived[so.size] || 0) + so.received;
    grp.sizesSold[so.size] = (grp.sizesSold[so.size] || 0) + so.sold;
    if (so.url && !grp.storeUrl) {
      grp.storeUrl = so.url;
    }
  }

  const allMerged: MergedProduct[] = Array.from(groupMap.entries()).map(([key, g]) => {
    const stockInStore = g.hasSellOutEntry
      ? Math.max(0, g.unitsReceived - g.unitsSold)
      : 0;
    const pendingDelivery = Math.max(0, g.unitsOrdered - g.unitsReceived);
    const deliveryPct =
      g.unitsOrdered > 0
        ? Math.min(100, Number(((g.unitsReceived / g.unitsOrdered) * 100).toFixed(1)))
        : 100;
    const sellOutPct =
      g.unitsReceived > 0
        ? Number(((g.unitsSold / g.unitsReceived) * 100).toFixed(1))
        : 0;
    const sellOutOnOrderedPct =
      g.unitsOrdered > 0
        ? Number(((g.unitsSold / g.unitsOrdered) * 100).toFixed(1))
        : 0;
    const realizedRevenueEur = g.unitsSold * g.suggRetailEur;

    return {
      id: `spiga-${key.replace(/[^A-Z0-9_-]/gi, "_")}`,
      styleName: g.styleName,
      styleClean: g.styleClean,
      styleNumber: g.styleNumber,
      color: g.color,
      colorCode: g.colorCode,
      colorNumericCode: g.colorNumericCode,
      colorShortCode: g.colorShortCode,
      silhouette: g.silhouette,
      fabrication: g.fabrication,
      countryOfOrigin: g.countryOfOrigin,
      styleTags: g.styleTags,
      image: g.image || FALLBACK_FASHION_IMAGE,
      storeUrl: g.storeUrl,
      linesheets: Array.from(g.linesheets),
      poNumbers: Array.from(g.poNumbers),
      startShip: g.startShip,
      completeShip: g.completeShip,
      wholesaleEur: g.wholesaleEur,
      suggRetailEur: g.suggRetailEur,
      unitsOrdered: g.unitsOrdered,
      unitsReceived: g.unitsReceived,
      unitsSold: g.unitsSold,
      stockInStore,
      pendingDelivery,
      deliveryPct,
      sellOutPct,
      sellOutOnOrderedPct,
      totalWholesaleEur: Number(g.totalWholesaleEur.toFixed(2)),
      originalWholesaleEur: Number(g.originalWholesaleEur.toFixed(2)),
      totalRetailEur: Number(g.totalRetailEur.toFixed(2)),
      realizedRevenueEur: Number(realizedRevenueEur.toFixed(2)),
      sizesOrdered: g.sizesOrdered,
      sizesReceived: g.sizesReceived,
      sizesSold: g.sizesSold,
      hasSellOutEntry: g.hasSellOutEntry,
    };
  });

  const hasSellOutDataset = sellOutRows.length > 0;
  const products = hasSellOutDataset
    ? allMerged.filter((p) => p.hasSellOutEntry)
    : allMerged;
  const excludedProducts = hasSellOutDataset
    ? allMerged.filter((p) => !p.hasSellOutEntry)
    : [];

  const distinctStyles = new Set(products.map((p) => p.styleClean)).size;
  const rawJoorOrdered = allMerged.reduce((a, p) => a + p.unitsOrdered, 0);

  return {
    products,
    excludedProducts,
    summary: {
      sellInRows: orders.length,
      sellOutRows: sellOutRows.length,
      matchedSellOutRows,
      unmatchedSellOutRows: Math.max(0, sellOutRows.length - matchedSellOutRows),
      totalOrdered: products.reduce((a, p) => a + p.unitsOrdered, 0),
      rawJoorOrdered,
      totalReceived: products.reduce((a, p) => a + p.unitsReceived, 0),
      totalSold: products.reduce((a, p) => a + p.unitsSold, 0),
      totalInStoreStock: products.reduce((a, p) => a + p.stockInStore, 0),
      totalPendingDelivery: products.reduce((a, p) => a + p.pendingDelivery, 0),
      excludedSkus: excludedProducts.length,
      excludedUnits: excludedProducts.reduce((a, p) => a + p.unitsOrdered, 0),
      distinctStyles,
      distinctSkus: products.length,
    },
  };
}

export async function loadDefaultSpigaDatasets(): Promise<{
  orders: OrderItem[];
  sellOutRows: SellOutRow[];
  products: MergedProduct[];
  excludedProducts: MergedProduct[];
  boutiqueInfo: BoutiqueInfo;
  summary: ReconciliationSummary;
}> {
  const [sellInRes, sellOutRes] = await Promise.all([
    fetch(DEFAULT_SELL_IN_URL),
    fetch(DEFAULT_SELL_OUT_URL),
  ]);

  if (!sellInRes.ok) {
    throw new Error(`Impossibile caricare export sell-in (${sellInRes.status})`);
  }
  if (!sellOutRes.ok) {
    throw new Error(`Impossibile caricare report sell-out (${sellOutRes.status})`);
  }

  const [sellInText, sellOutText] = await Promise.all([sellInRes.text(), sellOutRes.text()]);

  const sellInObjects = await readSpreadsheetOrCsvRows(sellInText);
  const sellOutObjects = await readSpreadsheetOrCsvRows(sellOutText);

  const parsedSellIn = parseSellInRows(sellInObjects);
  const sellOutRows = parseSellOutRows(sellOutObjects);
  const { products, excludedProducts, summary } = mergeSellInAndSellOut(
    parsedSellIn.orders,
    sellOutRows,
  );

  return {
    orders: parsedSellIn.orders,
    sellOutRows,
    products,
    excludedProducts,
    boutiqueInfo: {
      ...DEFAULT_BOUTIQUE_INFO,
      ...parsedSellIn.boutiqueInfo,
    },
    summary,
  };
}
