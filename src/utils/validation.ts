import type { ValidationResult, ValidationError, InventoryFormData } from '../types';

export const validateInventoryItem = (data: Partial<InventoryFormData>): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!data.name || data.name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (data.name.length < 3) {
    errors.push({ field: 'name', message: 'Name must be at least 3 characters' });
  } else if (data.name.length > 100) {
    errors.push({ field: 'name', message: 'Name must not exceed 100 characters' });
  }

  if (!data.sku || data.sku.trim().length === 0) {
    errors.push({ field: 'sku', message: 'SKU is required' });
  } else if (!/^[A-Z]{3}-[A-Z]{3}-\d{3}$/.test(data.sku)) {
    errors.push({ field: 'sku', message: 'SKU must follow format: XXX-XXX-000 (e.g., LAP-DELL-001)' });
  }

  if (!data.category || data.category.trim().length === 0) {
    errors.push({ field: 'category', message: 'Category is required' });
  }

  if (data.quantity === undefined || data.quantity === null) {
    errors.push({ field: 'quantity', message: 'Quantity is required' });
  } else if (data.quantity < 0) {
    errors.push({ field: 'quantity', message: 'Quantity cannot be negative' });
  } else if (!Number.isInteger(data.quantity)) {
    errors.push({ field: 'quantity', message: 'Quantity must be a whole number' });
  }

  if (data.minQuantity === undefined || data.minQuantity === null) {
    errors.push({ field: 'minQuantity', message: 'Minimum quantity is required' });
  } else if (data.minQuantity < 0) {
    errors.push({ field: 'minQuantity', message: 'Minimum quantity cannot be negative' });
  } else if (!Number.isInteger(data.minQuantity)) {
    errors.push({ field: 'minQuantity', message: 'Minimum quantity must be a whole number' });
  }

  if (data.maxQuantity === undefined || data.maxQuantity === null) {
    errors.push({ field: 'maxQuantity', message: 'Maximum quantity is required' });
  } else if (data.maxQuantity < 0) {
    errors.push({ field: 'maxQuantity', message: 'Maximum quantity cannot be negative' });
  } else if (!Number.isInteger(data.maxQuantity)) {
    errors.push({ field: 'maxQuantity', message: 'Maximum quantity must be a whole number' });
  } else if (data.minQuantity !== undefined && data.maxQuantity < data.minQuantity) {
    errors.push({ field: 'maxQuantity', message: 'Maximum quantity must be greater than minimum quantity' });
  }

  if (data.unitPrice === undefined || data.unitPrice === null) {
    errors.push({ field: 'unitPrice', message: 'Unit price is required' });
  } else if (data.unitPrice <= 0) {
    errors.push({ field: 'unitPrice', message: 'Unit price must be greater than 0' });
  } else if (data.unitPrice > 1000000) {
    errors.push({ field: 'unitPrice', message: 'Unit price seems unreasonably high' });
  }

  if (!data.supplier || data.supplier.trim().length === 0) {
    errors.push({ field: 'supplier', message: 'Supplier is required' });
  }

  if (!data.location || data.location.trim().length === 0) {
    errors.push({ field: 'location', message: 'Location is required' });
  }

  if (data.description && data.description.length > 500) {
    errors.push({ field: 'description', message: 'Description must not exceed 500 characters' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const validateLogin = (username: string, password: string): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!username || username.trim().length === 0) {
    errors.push({ field: 'username', message: 'Username is required' });
  }

  if (!password || password.trim().length === 0) {
    errors.push({ field: 'password', message: 'Password is required' });
  } else if (password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const getErrorMessage = (field: string, errors: ValidationError[]): string | undefined => {
  return errors.find(e => e.field === field)?.message;
};
