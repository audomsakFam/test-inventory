import { Component, createSignal, Show, For, onMount } from 'solid-js';
import type { InventoryItem, InventoryFormData, ValidationError } from '../types';
import { validateInventoryItem, getErrorMessage } from '../utils/validation';

interface Props {
  item?: InventoryItem;
  onSubmit: (data: InventoryFormData) => void;
  onCancel: () => void;
}

export const InventoryForm: Component<Props> = (props) => {
  const [formData, setFormData] = createSignal<Partial<InventoryFormData>>({
    name: props.item?.name || '',
    sku: props.item?.sku || '',
    category: props.item?.category || '',
    quantity: props.item?.quantity || 0,
    minQuantity: props.item?.minQuantity || 0,
    maxQuantity: props.item?.maxQuantity || 100,
    unitPrice: props.item?.unitPrice || 0,
    supplier: props.item?.supplier || '',
    location: props.item?.location || '',
    description: props.item?.description || '',
    lastRestocked: props.item?.lastRestocked || new Date(),
  });

  const [errors, setErrors] = createSignal<ValidationError[]>([]);
  const [uniqueErrors, setUniqueErrors] = createSignal<{ name?: string; sku?: string }>({});

  onMount(() => {
    const handleValidationErrors = (event: any) => {
      const apiErrors = event.detail || [];
      const errorMap: { name?: string; sku?: string } = {};
      apiErrors.forEach((err: any) => {
        if (err.field === 'name' || err.field === 'sku') {
          const field = err.field as 'name' | 'sku';
          errorMap[field] = err.message;
        }
      });
      setUniqueErrors(errorMap);
    };

    window.addEventListener('validation-errors', handleValidationErrors);
    return () => window.removeEventListener('validation-errors', handleValidationErrors);
  });

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    
    const validation = validateInventoryItem(formData());
    setErrors(validation.errors);

    if (validation.valid) {
      props.onSubmit(formData() as InventoryFormData);
    }
  };

  const updateField = (field: keyof InventoryFormData, value: any) => {
    setFormData({ ...formData(), [field]: value });
  };

  return (
    <form class="bg-white rounded-lg shadow-md p-6 space-y-6" onSubmit={handleSubmit}>
      <h2 class="text-2xl font-bold text-gray-900">{props.item ? 'Edit Item' : 'Create New Item'}</h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="flex flex-col">
          <label for="name" class="text-sm font-semibold text-gray-700 mb-2">Name *</label>
          <input
            id="name"
            type="text"
            value={formData().name}
            onInput={(e) => {
              updateField('name', e.currentTarget.value);
              setUniqueErrors({ ...uniqueErrors(), name: undefined });
            }}
            class={`input-field ${getErrorMessage('name', errors()) || uniqueErrors().name ? 'border-red-500' : ''}`}
          />
          <Show when={uniqueErrors().name}>
            <span class="text-red-500 text-xs mt-1">{uniqueErrors().name}</span>
          </Show>
          <Show when={!uniqueErrors().name && getErrorMessage('name', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('name', errors())}</span>
          </Show>
        </div>

        <div class="flex flex-col">
          <label for="sku" class="text-sm font-semibold text-gray-700 mb-2">SKU * (Format: XXX-XXX-000)</label>
          <input
            id="sku"
            type="text"
            value={formData().sku}
            onInput={(e) => {
              updateField('sku', e.currentTarget.value.toUpperCase());
              setUniqueErrors({ ...uniqueErrors(), sku: undefined });
            }}
            placeholder="LAP-DEL-001"
            class={`input-field ${getErrorMessage('sku', errors()) || uniqueErrors().sku ? 'border-red-500' : ''}`}
          />
          <Show when={uniqueErrors().sku}>
            <span class="text-red-500 text-xs mt-1">{uniqueErrors().sku}</span>
          </Show>
          <Show when={!uniqueErrors().sku && getErrorMessage('sku', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('sku', errors())}</span>
          </Show>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="flex flex-col">
          <label for="category" class="text-sm font-semibold text-gray-700 mb-2">Category *</label>
          <input
            id="category"
            type="text"
            value={formData().category}
            onInput={(e) => updateField('category', e.currentTarget.value)}
            class={`input-field ${getErrorMessage('category', errors()) ? 'border-red-500' : ''}`}
          />
          <Show when={getErrorMessage('category', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('category', errors())}</span>
          </Show>
        </div>

        <div class="flex flex-col">
          <label for="supplier" class="text-sm font-semibold text-gray-700 mb-2">Supplier *</label>
          <input
            id="supplier"
            type="text"
            value={formData().supplier}
            onInput={(e) => updateField('supplier', e.currentTarget.value)}
            class={`input-field ${getErrorMessage('supplier', errors()) ? 'border-red-500' : ''}`}
          />
          <Show when={getErrorMessage('supplier', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('supplier', errors())}</span>
          </Show>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="flex flex-col">
          <label for="quantity" class="text-sm font-semibold text-gray-700 mb-2">Quantity *</label>
          <input
            id="quantity"
            type="number"
            value={formData().quantity}
            onInput={(e) => updateField('quantity', parseInt(e.currentTarget.value) || 0)}
            class={`input-field ${getErrorMessage('quantity', errors()) ? 'border-red-500' : ''}`}
          />
          <Show when={getErrorMessage('quantity', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('quantity', errors())}</span>
          </Show>
        </div>

        <div class="flex flex-col">
          <label for="minQuantity" class="text-sm font-semibold text-gray-700 mb-2">Min Quantity *</label>
          <input
            id="minQuantity"
            type="number"
            value={formData().minQuantity}
            onInput={(e) => updateField('minQuantity', parseInt(e.currentTarget.value) || 0)}
            class={`input-field ${getErrorMessage('minQuantity', errors()) ? 'border-red-500' : ''}`}
          />
          <Show when={getErrorMessage('minQuantity', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('minQuantity', errors())}</span>
          </Show>
        </div>

        <div class="flex flex-col">
          <label for="maxQuantity" class="text-sm font-semibold text-gray-700 mb-2">Max Quantity *</label>
          <input
            id="maxQuantity"
            type="number"
            value={formData().maxQuantity}
            onInput={(e) => updateField('maxQuantity', parseInt(e.currentTarget.value) || 0)}
            class={`input-field ${getErrorMessage('maxQuantity', errors()) ? 'border-red-500' : ''}`}
          />
          <Show when={getErrorMessage('maxQuantity', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('maxQuantity', errors())}</span>
          </Show>
        </div>

        <div class="flex flex-col">
          <label for="unitPrice" class="text-sm font-semibold text-gray-700 mb-2">Unit Price ($) *</label>
          <input
            id="unitPrice"
            type="number"
            step="0.01"
            value={formData().unitPrice}
            onInput={(e) => updateField('unitPrice', parseFloat(e.currentTarget.value) || 0)}
            class={`input-field ${getErrorMessage('unitPrice', errors()) ? 'border-red-500' : ''}`}
          />
          <Show when={getErrorMessage('unitPrice', errors())}>
            <span class="text-red-500 text-xs mt-1">{getErrorMessage('unitPrice', errors())}</span>
          </Show>
        </div>
      </div>

      <div class="flex flex-col">
        <label for="location" class="text-sm font-semibold text-gray-700 mb-2">Location *</label>
        <input
          id="location"
          type="text"
          value={formData().location}
          onInput={(e) => updateField('location', e.currentTarget.value)}
          placeholder="Warehouse A - Shelf 12"
          class={`input-field ${getErrorMessage('location', errors()) ? 'border-red-500' : ''}`}
        />
        <Show when={getErrorMessage('location', errors())}>
          <span class="text-red-500 text-xs mt-1">{getErrorMessage('location', errors())}</span>
        </Show>
      </div>

      <div class="flex flex-col">
        <label for="description" class="text-sm font-semibold text-gray-700 mb-2">Description</label>
        <textarea
          id="description"
          value={formData().description}
          onInput={(e) => updateField('description', e.currentTarget.value)}
          rows={3}
          class={`input-field ${getErrorMessage('description', errors()) ? 'border-red-500' : ''}`}
        />
        <Show when={getErrorMessage('description', errors())}>
          <span class="text-red-500 text-xs mt-1">{getErrorMessage('description', errors())}</span>
        </Show>
      </div>

      <div class="flex gap-4 pt-4">
        <button type="submit" class="btn-primary">
          {props.item ? 'Update' : 'Create'}
        </button>
        <button type="button" class="btn-secondary" onClick={props.onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};
