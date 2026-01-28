export type UserRole = 'admin' | 'manager' | 'staff' | 'viewer';

export interface User {
  id: string;
  username: string;
  password: string;
  email: string;
  role: UserRole;
  fullName: string;
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  unitPrice: number;
  supplier: string;
  location: string;
  description: string;
  lastRestocked: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface ActivityLog {
  id: string;
  action: 'create' | 'update' | 'delete' | 'restock' | 'sale';
  itemId: string;
  itemName: string;
  userId: string;
  userName: string;
  details: string;
  timestamp: Date;
  quantityChange?: number;
}

export interface DashboardStats {
  totalItems: number;
  totalValue: number;
  lowStockItems: number;
  outOfStockItems: number;
  recentActivities: ActivityLog[];
  topCategories: CategoryStats[];
}

export interface CategoryStats {
  category: string;
  count: number;
  value: number;
}

export interface ReportFilter {
  startDate?: Date;
  endDate?: Date;
  category?: string;
  action?: string;
  userId?: string;
}

export interface StockReport {
  items: InventoryItem[];
  totalValue: number;
  lowStockItems: InventoryItem[];
  categories: CategoryStats[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export type InventoryFormData = Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>;
