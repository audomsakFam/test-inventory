import type { StockReport, ReportFilter, ActivityLog, CategoryStats } from '../types';
import { inventoryAPI } from './inventory.api';
import { activityAPI } from './activity.api';

export const reportAPI = {
  getStockReport: (filter?: ReportFilter): StockReport => {
    let items = inventoryAPI.getAll();
    
    if (filter?.category) {
      items = items.filter(item => item.category === filter.category);
    }
    
    const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const lowStockItems = items.filter(item => item.quantity <= item.minQuantity && item.quantity > 0);
    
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
      items,
      totalValue,
      lowStockItems,
      categories: Array.from(categoryMap.values()),
    };
  },

  getActivityReport: (filter: ReportFilter): ActivityLog[] => {
    let logs = activityAPI.getAll();
    
    if (filter.startDate && filter.endDate) {
      logs = logs.filter(log => 
        log.timestamp >= filter.startDate! && log.timestamp <= filter.endDate!
      );
    }
    
    if (filter.action) {
      logs = logs.filter(log => log.action === filter.action);
    }
    
    if (filter.userId) {
      logs = logs.filter(log => log.userId === filter.userId);
    }
    
    return logs;
  },

  exportToCSV: (data: any[], filename: string): void => {
    if (data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          if (value instanceof Date) {
            return value.toISOString();
          }
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  },
};
