export type SchemaMode =
  | "auto"
  | "crm_leads"
  | "ecommerce_orders"
  | "product_inventory"
  | "custom";

export type ColumnType =
  | "string"
  | "email"
  | "phone"
  | "number"
  | "currency"
  | "date"
  | "boolean"
  | "category";

export interface ValueMappingEntry {
  from: string;
  to: string;
}

export interface TargetColumn {
  key: string;
  label: string;
  sourceColumns: string[];
  type: ColumnType;
  joinWith?: string | null;
  valueMap?: ValueMappingEntry[];
  description?: string | null;
}

export interface TransformPlan {
  detectedDomain: string;
  summary: string;
  issuesDetected: string[];
  columns: TargetColumn[];
}

export interface ImportOptions {
  schemaMode: SchemaMode;
  customColumns?: string[];
  requiredFields?: string[];
  deduplicate?: boolean;
}

export interface SchemaPresetField {
  key: string;
  label: string;
  type: ColumnType;
  description: string;
}

export interface SchemaPreset {
  id: Exclude<SchemaMode, "custom">;
  name: string;
  description: string;
  fields: SchemaPresetField[];
}

export const SCHEMA_PRESETS: SchemaPreset[] = [
  {
    id: "auto",
    name: "Auto-Clean (Any CSV)",
    description:
      "Keeps your file's natural structure, cleans headers, normalizes dates/numbers/categories, and flags anomalies.",
    fields: [],
  },
  {
    id: "crm_leads",
    name: "CRM Leads & Contacts",
    description:
      "Maps ad exports, spreadsheets, or CRM dumps into a clean universal contact schema.",
    fields: [
      { key: "name", label: "Name", type: "string", description: "Full name" },
      { key: "email", label: "Email", type: "email", description: "Primary email" },
      { key: "phone", label: "Phone", type: "phone", description: "Primary phone number" },
      { key: "company", label: "Company", type: "string", description: "Organization or company" },
      { key: "city", label: "City", type: "string", description: "City" },
      { key: "country", label: "Country", type: "string", description: "Country" },
      { key: "status", label: "Status", type: "category", description: "Lead stage or status" },
      { key: "source", label: "Source", type: "category", description: "Lead source or channel" },
      { key: "owner", label: "Owner", type: "string", description: "Assigned rep or owner" },
      { key: "notes", label: "Notes", type: "string", description: "Notes, comments, extra details" },
      { key: "created_at", label: "Created At", type: "date", description: "Creation date" },
    ],
  },
  {
    id: "ecommerce_orders",
    name: "E-commerce Orders",
    description: "Standardizes order exports from Shopify, WooCommerce, Stripe, or spreadsheets.",
    fields: [
      { key: "order_id", label: "Order ID", type: "string", description: "Order identifier" },
      { key: "customer_name", label: "Customer", type: "string", description: "Customer full name" },
      { key: "email", label: "Email", type: "email", description: "Customer email" },
      { key: "product", label: "Product", type: "string", description: "Item or SKU name" },
      { key: "quantity", label: "Quantity", type: "number", description: "Units ordered" },
      { key: "amount", label: "Amount", type: "currency", description: "Order total" },
      { key: "status", label: "Status", type: "category", description: "Order/payment status" },
      { key: "order_date", label: "Order Date", type: "date", description: "Date placed" },
    ],
  },
  {
    id: "product_inventory",
    name: "Product Inventory",
    description: "Cleans SKU catalogs, warehouse stock sheets, and supplier price lists.",
    fields: [
      { key: "sku", label: "SKU", type: "string", description: "Product SKU or code" },
      { key: "name", label: "Product Name", type: "string", description: "Product title" },
      { key: "category", label: "Category", type: "category", description: "Product category" },
      { key: "price", label: "Price", type: "currency", description: "Unit price" },
      { key: "stock", label: "Stock", type: "number", description: "Available quantity" },
      { key: "supplier", label: "Supplier", type: "string", description: "Vendor or brand" },
      { key: "in_stock", label: "In Stock", type: "boolean", description: "Availability flag" },
    ],
  },
];