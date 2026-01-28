import { Title } from '@solidjs/meta';
import { createSignal, onMount, Show, For } from 'solid-js';
import { Layout } from '../components/Layout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { InventoryTable } from '../components/InventoryTable';
import { InventoryForm } from '../components/InventoryForm';
import { useAuth } from '../contexts/AuthContext';
import { inventoryAPI } from '../services/inventory.api';
import type { InventoryItem, InventoryFormData } from '../types';
import { BiRegularPlus, BiRegularSearch } from 'solid-icons/bi';

export default function Inventory() {
  const auth = useAuth();
  const [items, setItems] = createSignal<InventoryItem[]>([]);
  const [filteredItems, setFilteredItems] = createSignal<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = createSignal('');
  const [showForm, setShowForm] = createSignal(false);
  const [editingItem, setEditingItem] = createSignal<InventoryItem | null>(null);
  const [filterCategory, setFilterCategory] = createSignal('all');
  const [filterStatus, setFilterStatus] = createSignal('all');

  onMount(() => {
    loadItems();
  });

  const loadItems = () => {
    const allItems = inventoryAPI.getAll();
    setItems(allItems);
    applyFilters(allItems);
  };

  const applyFilters = (itemList?: InventoryItem[]) => {
    let filtered = itemList || items();

    const query = searchQuery().toLowerCase();
    if (query) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    }

    if (filterCategory() !== 'all') {
      filtered = filtered.filter(item => item.category === filterCategory());
    }

    if (filterStatus() !== 'all') {
      if (filterStatus() === 'in-stock') {
        filtered = filtered.filter(item => item.quantity > item.minQuantity);
      } else if (filterStatus() === 'low-stock') {
        filtered = filtered.filter(item => item.quantity <= item.minQuantity && item.quantity > 0);
      } else if (filterStatus() === 'out-of-stock') {
        filtered = filtered.filter(item => item.quantity === 0);
      }
    }

    setFilteredItems(filtered);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters();
  };

  const handleCategoryFilter = (category: string) => {
    setFilterCategory(category);
    applyFilters();
  };

  const handleStatusFilter = (status: string) => {
    setFilterStatus(status);
    applyFilters();
  };

  const handleCreate = () => {
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      const success = inventoryAPI.delete(id, auth.user()?.id || '');
      if (success) {
        loadItems();
      }
    }
  };

  const handleSubmit = (data: InventoryFormData) => {
    if (editingItem()) {
      const result = inventoryAPI.update(editingItem()!.id, data, auth.user()?.id || '');
      if (!result.success) {
        const errors: any[] = [];
        if (result.errors?.name) {
          errors.push({ field: 'name', message: result.errors.name });
        }
        if (result.errors?.sku) {
          errors.push({ field: 'sku', message: result.errors.sku });
        }
        const event = new CustomEvent('validation-errors', { detail: errors });
        window.dispatchEvent(event);
        return;
      }
    } else {
      const result = inventoryAPI.create(
        { ...data, createdBy: auth.user()?.id || '' },
        auth.user()?.id || ''
      );
      if (!result.success) {
        const errors: any[] = [];
        if (result.errors?.name) {
          errors.push({ field: 'name', message: result.errors.name });
        }
        if (result.errors?.sku) {
          errors.push({ field: 'sku', message: result.errors.sku });
        }
        const event = new CustomEvent('validation-errors', { detail: errors });
        window.dispatchEvent(event);
        return;
      }
    }
    setShowForm(false);
    setEditingItem(null);
    loadItems();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  const getCategories = () => {
    const categories = new Set(items().map(item => item.category));
    return ['all', ...Array.from(categories)];
  };

  return (
    <ProtectedRoute>
      <Layout>
        <Title>Inventory Management - Inventory System</Title>
        <div class="space-y-6">
          <div class="flex justify-between items-center">
            <h1 class="text-3xl font-bold text-gray-900">Inventory Management</h1>
            {auth.hasPermission('create') && !showForm() && (
              <button class="btn-primary flex items-center gap-2" onClick={handleCreate}>
                <BiRegularPlus size={20} /> Add New Item
              </button>
            )}
          </div>

          <Show when={showForm()}>
            <InventoryForm
              item={editingItem() || undefined}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
            />
          </Show>

          <Show when={!showForm()}>
            <div class="space-y-6">
              <div class="bg-white rounded-lg shadow-md p-6">
                <div class="space-y-4">
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Search:</label>
                    <input
                      type="text"
                      placeholder="Search by name, SKU, or category..."
                      value={searchQuery()}
                      onInput={(e) => handleSearch(e.currentTarget.value)}
                      class="input-field w-full"
                    />
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm font-semibold text-gray-700 mb-2">Category:</label>
                      <select
                        value={filterCategory()}
                        onChange={(e) => handleCategoryFilter(e.currentTarget.value)}
                        class="input-field w-full"
                      >
                        <For each={getCategories()}>
                          {(category) => (
                            <option value={category}>
                              {category === 'all' ? 'All Categories' : category}
                            </option>
                          )}
                        </For>
                      </select>
                    </div>

                    <div>
                      <label class="block text-sm font-semibold text-gray-700 mb-2">Status:</label>
                      <select
                        value={filterStatus()}
                        onChange={(e) => handleStatusFilter(e.currentTarget.value)}
                        class="input-field w-full"
                      >
                        <option value="all">All Status</option>
                        <option value="in-stock">In Stock</option>
                        <option value="low-stock">Low Stock</option>
                        <option value="out-of-stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div class="text-sm text-gray-600 mt-4">
                  Showing <span class="font-semibold">{filteredItems().length}</span> of <span class="font-semibold">{items().length}</span> items
                </div>
              </div>

              <InventoryTable
                items={filteredItems()}
                onEdit={handleEdit}
                onDelete={handleDelete}
                canEdit={auth.hasPermission('update')}
                canDelete={auth.hasPermission('delete')}
              />

              {filteredItems().length === 0 && (
                <div class="bg-white rounded-lg shadow-md p-8 text-center">
                  <p class="text-gray-500 font-semibold">No items found matching your filters.</p>
                </div>
              )}
            </div>
          </Show>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
