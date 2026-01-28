import type { DashboardStats, CategoryStats } from '../types';
import { inventoryAPI } from './inventory.api';
import { activityAPI } from './activity.api';

export const dashboardAPI = {
  getStats: (): DashboardStats => {
    const items = inventoryAPI.getAll();
    const activities = activityAPI.getAll();
    
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const lowStockItems = items.filter(item => item.quantity <= item.minQuantity && item.quantity > 0).length;
    const outOfStockItems = items.filter(item => item.quantity === 0).length;
    
    const categoryMap = new Map<string, CategoryStats>();
    items.forEach(item => {
      const existing = categoryMap.get(item.category);
      if (existing) {
        existing.count += item.quantity;
        existing.value += item.quantity * item.unitPrice;
      } else {
        categoryMap.set(item.category, {
          category: item.category,
          count: item.quantity,
          value: item.quantity * item.unitPrice,
        });
      }
    });
    
    return {
      totalItems,
      totalValue,
      lowStockItems,
      outOfStockItems,
      recentActivities: activities.slice(0, 10),
      topCategories: Array.from(categoryMap.values()).sort((a, b) => b.value - a.value),
    };
  },
};
