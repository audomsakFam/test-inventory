import type { InventoryItem } from '../types';
import { mockInventoryItems } from './mockData';
import { STORAGE_KEYS } from './storage';
import { activityAPI } from './activity.api';

function parseItemDates(item: any): InventoryItem {
  return {
    ...item,
    lastRestocked: new Date(item.lastRestocked),
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  };
}

function initializeInventory() {
  if (!localStorage.getItem(STORAGE_KEYS.INVENTORY)) {
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(mockInventoryItems));
  }
}

export const inventoryAPI = {
  getAll: (): InventoryItem[] => {
    initializeInventory();
    const items = JSON.parse(localStorage.getItem(STORAGE_KEYS.INVENTORY) || '[]');
    return items.map(parseItemDates);
  },

  getById: (id: string): InventoryItem | null => {
    const items = inventoryAPI.getAll();
    return items.find(item => item.id === id) || null;
  },

  validateUnique: (name: string, sku: string, excludeId?: string): { valid: boolean; errors: { name?: string; sku?: string } } => {
    const items = inventoryAPI.getAll();
    const errors: { name?: string; sku?: string } = {};
    
    const nameExists = items.some(item => item.name.toLowerCase() === name.toLowerCase() && item.id !== excludeId);
    if (nameExists) {
      errors.name = 'An item with this name already exists';
    }
    
    const skuExists = items.some(item => item.sku.toUpperCase() === sku.toUpperCase() && item.id !== excludeId);
    if (skuExists) {
      errors.sku = 'An item with this SKU already exists';
    }
    
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  },

  create: (
    item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>,
    userId: string
  ): { success: boolean; item?: InventoryItem; errors?: { name?: string; sku?: string } } => {
    const items = inventoryAPI.getAll();
    
    const validation = inventoryAPI.validateUnique(item.name, item.sku);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }
    
    const newItem: InventoryItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    items.push(newItem);
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(items));
    
    activityAPI.log('create', newItem.id, newItem.name, userId, 'Created new inventory item');
    
    return { success: true, item: newItem };
  },

  update: (
    id: string,
    updates: Partial<InventoryItem>,
    userId: string
  ): { success: boolean; item?: InventoryItem | null; errors?: { name?: string; sku?: string } } => {
    const items = inventoryAPI.getAll();
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) return { success: false, item: null };
    
    const oldItem = items[index];
    
    if (updates.name || updates.sku) {
      const validation = inventoryAPI.validateUnique(
        updates.name || oldItem.name,
        updates.sku || oldItem.sku,
        id
      );
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }
    }
    
    const updatedItem = {
      ...oldItem,
      ...updates,
      id: oldItem.id,
      createdAt: oldItem.createdAt,
      updatedAt: new Date(),
    };
    
    items[index] = updatedItem;
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(items));
    
    const changes: string[] = [];
    const fieldsToCheck: (keyof InventoryItem)[] = [
      'name', 'sku', 'category', 'quantity', 'minQuantity', 'maxQuantity', 
      'unitPrice', 'supplier', 'location', 'description'
    ];

    fieldsToCheck.forEach(field => {
      if (updates[field] !== undefined && updates[field] !== oldItem[field]) {
        const oldValue = oldItem[field];
        const newValue = updates[field];
        
        if (field === 'unitPrice') {
          changes.push(`Price: ฿${(oldValue as number).toFixed(2)} → ฿${(newValue as number).toFixed(2)}`);
        } 
        else if (field === 'quantity') {
          changes.push(`Quantity: ${oldValue} → ${newValue}`);
        }
        else if (field === 'minQuantity') {
          changes.push(`Min Qty: ${oldValue} → ${newValue}`);
        }
        else if (field === 'maxQuantity') {
          changes.push(`Max Qty: ${oldValue} → ${newValue}`);
        }
        else if (field === 'description') {
          changes.push(`Description updated`);
        }
        else {
          changes.push(`${field.charAt(0).toUpperCase() + field.slice(1)}: ${oldValue} → ${newValue}`);
        }
      }
    });

    const detailsMessage = changes.length > 0 
      ? changes.join('; ') 
      : 'Updated inventory item';
    
    activityAPI.log(
      'update',
      id,
      updatedItem.name,
      userId,
      detailsMessage,
      updates.quantity ? updates.quantity - oldItem.quantity : undefined
    );
    
    return { success: true, item: updatedItem };
  },

  delete: (id: string, userId: string): boolean => {
    const items = inventoryAPI.getAll();
    const item = items.find(i => i.id === id);
    if (!item) return false;
    
    const filtered = items.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(filtered));
    

    activityAPI.log('delete', id, item.name, userId, 'Deleted inventory item');
    
    return true;
  },

  search: (query: string): InventoryItem[] => {
    const items = inventoryAPI.getAll();
    const lowerQuery = query.toLowerCase();
    return items.filter(item =>
      item.name.toLowerCase().includes(lowerQuery) ||
      item.sku.toLowerCase().includes(lowerQuery) ||
      item.category.toLowerCase().includes(lowerQuery) ||
      item.supplier.toLowerCase().includes(lowerQuery)
    );
  },
};
