import { Component, For } from 'solid-js';
import type { InventoryItem } from '../types';

interface Props {
  items: InventoryItem[];
  onEdit?: (item: InventoryItem) => void;
  onDelete?: (id: string) => void;
  canEdit: boolean;
  canDelete: boolean;
}

export const InventoryTable: Component<Props> = (props) => {
  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return 'out-of-stock';
    if (item.quantity <= item.minQuantity) return 'low-stock';
    return 'in-stock';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  return (
    <div class="overflow-x-auto bg-white rounded-lg shadow-md">
      <table class="w-full border-collapse text-base">
        <thead>
          <tr class="bg-gray-100 border-b border-gray-300">
            <th class="px-5 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">SKU</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Name</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Category</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Quantity</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Status</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Unit Price</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Total Value</th>
            <th class="px-5 py-3 text-left font-semibold text-gray-700">Supplier</th>
            {(props.canEdit || props.canDelete) && <th class="px-5 py-3 text-left font-semibold text-gray-700">Actions</th>}
          </tr>
        </thead>
        <tbody>
          <For each={props.items}>
            {(item) => (
              <tr class="border-b border-gray-200 hover:bg-gray-50">
                <td class="px-5 py-3 font-mono text-gray-700 whitespace-nowrap">{item.sku}</td>
                <td class="px-5 py-3 text-gray-700">{item.name}</td>
                <td class="px-5 py-3 text-gray-700">{item.category}</td>
                <td class="px-5 py-3 text-gray-700 text-center">{item.quantity}</td>
                <td class="px-5 py-3">
                  {getStockStatus(item) === 'out-of-stock' && (
                    <span class="inline-block bg-red-100 text-red-800 px-3 py-1 rounded text-sm font-semibold whitespace-nowrap">
                      out of stock
                    </span>
                  )}
                  {getStockStatus(item) === 'low-stock' && (
                    <span class="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm font-semibold whitespace-nowrap">
                      low stock
                    </span>
                  )}
                  {getStockStatus(item) === 'in-stock' && (
                    <span class="inline-block bg-green-100 text-green-800 px-3 py-1 rounded text-sm font-semibold whitespace-nowrap">
                      in stock
                    </span>
                  )}
                </td>
                <td class="px-5 py-3 text-gray-700">{formatCurrency(item.unitPrice)}</td>
                <td class="px-5 py-3 text-gray-700">{formatCurrency(item.quantity * item.unitPrice)}</td>
                <td class="px-5 py-3 text-gray-700">{item.supplier}</td>
                {(props.canEdit || props.canDelete) && (
                  <td class="px-5 py-3">
                    <div class="flex gap-2 whitespace-nowrap">
                      {props.canEdit && props.onEdit && (
                        <button 
                          class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm font-semibold transition" 
                          onClick={() => props.onEdit!(item)}
                        >
                          Edit
                        </button>
                      )}
                      {props.canDelete && props.onDelete && (
                        <button 
                          class="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded text-sm font-semibold transition" 
                          onClick={() => props.onDelete!(item.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
};
