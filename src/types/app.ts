// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface InventoryItems {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    sku?: string;
    name?: string;
    category?: string;
    quantity?: number;
    min_stock?: number;
    location?: string;
  };
}

export const APP_IDS = {
  INVENTORY_ITEMS: '69848111d3783396cd948e06',
} as const;

// Helper Types for creating new records
export type CreateInventoryItems = InventoryItems['fields'];