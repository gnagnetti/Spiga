export interface OrderItem {
  id: string;
  poNumber: string;
  linesheet: string;
  orderType: string;
  createdDate: string;
  startShip: string;
  completeShip: string;
  styleName: string;
  styleClean: string;
  styleNumber: string;
  color: string;
  colorCode: string;
  colorNumericCode: string;
  silhouette: string;
  category: string;
  subcategory: string;
  fabrication: string;
  countryOfOrigin: string;
  styleTags: string;
  image: string;
  sizes: Record<string, number>;
  suggRetailEur: number;
  wholesaleEur: number;
  originalExtWholesaleEur: number;
  extendedWholesaleEur: number;
  extendedRetailEur: number;
  unitsOrdered: number;
  status: "Approved" | "Cancelled" | "Pending";
}

export interface SellOutRow {
  category: string;
  itemReference: string;
  styleClean: string;
  colour: string;
  size: string;
  received: number;
  sold: number;
  url: string;
}

export interface MergedProduct {
  id: string;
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
  linesheets: string[];
  poNumbers: string[];
  startShip: string;
  completeShip: string;
  wholesaleEur: number;
  suggRetailEur: number;
  unitsOrdered: number;
  unitsReceived: number;
  unitsSold: number;
  stockInStore: number;
  pendingDelivery: number;
  deliveryPct: number;
  sellOutPct: number; // Sold / Received * 100 (or 0 if not received)
  sellOutOnOrderedPct: number; // Sold / Ordered * 100
  totalWholesaleEur: number; // Extended Wholesale net EUR from JOOR
  originalWholesaleEur: number; // Gross wholesale EUR
  totalRetailEur: number; // Extended Retail potential EUR
  realizedRevenueEur: number; // unitsSold * suggRetailEur
  sizesOrdered: Record<string, number>;
  sizesReceived: Record<string, number>;
  sizesSold: Record<string, number>;
  hasSellOutEntry: boolean;
  matchNote?: string;
}

export interface BoutiqueInfo {
  name: string;
  location: string;
  address: string;
  representative: string;
  email: string;
  customerId: string;
  reportDate: string;
  orderSeason: string;
  currency: string;
}

export type ViewMode = "lookbook" | "table" | "categories" | "sizes" | "linesheets";

export interface FilterState {
  search: string;
  silhouette: string;
  linesheet: string;
  performanceTier: "all" | "bestseller" | "healthy" | "slow" | "soldout" | "unsold";
  deliveryFilter: "all" | "received" | "pending" | "soldOnly";
  sortBy:
    | "soldDesc"
    | "sellOutDesc"
    | "sellOutAsc"
    | "orderedDesc"
    | "receivedDesc"
    | "stockDesc"
    | "revenueDesc"
    | "nameAsc";
  poFilter: string;
}

export interface ReconciliationSummary {
  sellInRows: number;
  sellOutRows: number;
  matchedSellOutRows: number;
  unmatchedSellOutRows: number;
  totalOrdered: number;
  rawJoorOrdered: number;
  totalReceived: number;
  totalSold: number;
  totalInStoreStock: number;
  totalPendingDelivery: number;
  excludedSkus: number;
  excludedUnits: number;
  distinctStyles: number;
  distinctSkus: number;
}
