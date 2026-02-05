// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface InventoryItems {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    sku?: string;
    name?: string;
    category?: 'elektronik' | 'zubehoer' | 'moebel' | 'bueromaterial';
    quantity?: number;
    min_stock?: number;
    location?: 'a1_01' | 'a1_05' | 'b2_15' | 'c3_08' | 'd1_22' | 'e4_10';
  };
}

export const APP_IDS = {
  INVENTORY_ITEMS: '69848111d3783396cd948e06',
} as const;

// Helper Types for creating new records
export type CreateInventoryItems = InventoryItems['fields'];