import { Title } from '@solidjs/meta';
import { createSignal, onMount, For } from 'solid-js';
import { Layout } from '../components/Layout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { reportAPI } from '../services/report.api';
import type { StockReport, ActivityLog, ReportFilter } from '../types';
import { AiOutlineBarChart, AiOutlineFileText, AiOutlineSave, AiOutlineWarning } from 'solid-icons/ai';

export default function Reports() {
  const [activeTab, setActiveTab] = createSignal<'stock' | 'activity'>('stock');
  const [stockReport, setStockReport] = createSignal<StockReport | null>(null);
  const [allCategories, setAllCategories] = createSignal<string[]>([]);
  const [activityLogs, setActivityLogs] = createSignal<ActivityLog[]>([]);
  const [filterCategory, setFilterCategory] = createSignal('');
  const [filterAction, setFilterAction] = createSignal('');
  const [startDate, setStartDate] = createSignal('');
  const [endDate, setEndDate] = createSignal('');

  onMount(() => {
    const fullReport = reportAPI.getStockReport({});
    const categories = fullReport.categories.map(c => c.category);
    setAllCategories(categories);
    loadReports();
  });

  const loadReports = () => {
    const filter: ReportFilter = {};
    if (filterCategory()) {
      filter.category = filterCategory();
    }
    setStockReport(reportAPI.getStockReport(filter));

    const activityFilter: ReportFilter = {};
    if (filterAction()) {
      activityFilter.action = filterAction();
    }
    if (startDate() && endDate()) {
      activityFilter.startDate = new Date(startDate());
      activityFilter.endDate = new Date(endDate());
    }
    setActivityLogs(reportAPI.getActivityReport(activityFilter));
  };

  const handleFilterChange = () => {
    loadReports();
  };

  const exportStockReport = () => {
    if (!stockReport()) return;
    
    const data = stockReport()!.items.map(item => ({
      SKU: item.sku,
      Name: item.name,
      Category: item.category,
      Quantity: item.quantity,
      'Min Quantity': item.minQuantity,
      'Max Quantity': item.maxQuantity,
      'Unit Price': item.unitPrice,
      'Total Value': item.quantity * item.unitPrice,
      Supplier: item.supplier,
      Location: item.location,
      'Last Restocked': item.lastRestocked.toISOString().split('T')[0],
    }));

    reportAPI.exportToCSV(data, `stock-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const exportActivityReport = () => {
    const data = activityLogs().map(log => ({
      Date: log.timestamp.toISOString(),
      Action: log.action,
      Item: log.itemName,
      User: log.userName,
      Details: log.details,
      'Quantity Change': log.quantityChange || 0,
    }));

    reportAPI.exportToCSV(data, `activity-report-${new Date().toISOString().split('T')[0]}.csv`);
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
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getStockStatus = (quantity: number, minQuantity: number) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= minQuantity) return 'low-stock';
    return 'in-stock';
  };

  const getCategories = () => {
    return allCategories();
  };

  return (
    <ProtectedRoute>
      <Layout>
        <Title>Reports - Inventory System</Title>
        <div class="space-y-6">
          <h1 class="text-3xl font-bold text-gray-900">Reports & Analytics</h1>

          <div class="flex gap-0 border-b border-gray-300">
            <button
              class={`px-6 py-3 font-semibold transition border-b-2 ${activeTab() === 'stock' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
              onClick={() => {
                setActiveTab('stock');
                setFilterCategory('');
                setFilterAction('');
                setStartDate('');
                setEndDate('');
                loadReports();
              }}
            >
              <AiOutlineBarChart size={20} class="inline mr-2" /> Stock Report
            </button>
            <button
              class={`px-6 py-3 font-semibold transition border-b-2 ${activeTab() === 'activity' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
              onClick={() => {
                setActiveTab('activity');
                setFilterCategory('');
                setFilterAction('');
                setStartDate('');
                setEndDate('');
                loadReports();
              }}
            >
              <AiOutlineFileText size={20} class="inline mr-2" /> Activity Report
            </button>
          </div>

          {activeTab() === 'stock' && stockReport() && (
            <div class="space-y-6">
              <div class="bg-white rounded-lg shadow-md p-6">
                <div class="flex justify-between items-center gap-4 flex-wrap">
                  <select
                    value={filterCategory()}
                    onChange={(e) => {
                      setFilterCategory(e.currentTarget.value);
                      handleFilterChange();
                    }}
                    class="input-field"
                  >
                    <option value="">All Categories</option>
                    <For each={getCategories()}>
                      {(category) => <option value={category}>{category}</option>}
                    </For>
                  </select>
                  <button class="btn-primary flex items-center gap-2" onClick={exportStockReport}>
                    <AiOutlineSave size={20} /> Export CSV
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div class="bg-white rounded-lg shadow-md p-6">
                  <p class="text-sm text-gray-500 font-semibold mb-2">Total Items</p>
                  <p class="text-3xl font-bold text-gray-900">{stockReport()!.items.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}</p>
                </div>
                <div class="bg-white rounded-lg shadow-md p-6">
                  <p class="text-sm text-gray-500 font-semibold mb-2">Total Value</p>
                  <p class="text-3xl font-bold text-gray-900">{formatCurrency(stockReport()!.totalValue)}</p>
                </div>
                <div class="bg-white rounded-lg shadow-md p-6">
                  <p class="text-sm text-gray-500 font-semibold mb-2">Unique Products</p>
                  <p class="text-3xl font-bold text-gray-900">{stockReport()!.items.length}</p>
                </div>
                <div class="bg-white rounded-lg shadow-md p-6">
                  <p class="text-sm text-gray-500 font-semibold mb-2">Low Stock Items</p>
                  <p class="text-3xl font-bold text-red-600">{stockReport()!.lowStockItems.length}</p>
                </div>
              </div>

              <div class="bg-white rounded-lg shadow-md p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-4">Category Breakdown</h2>
                <div class="overflow-x-auto">
                  <table class="w-full border-collapse text-sm">
                    <thead>
                      <tr class="bg-gray-100 border-b border-gray-300">
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Category</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Items Count</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Total Value</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={stockReport()!.categories}>
                        {(category) => {
                          const totalValue = stockReport()!.totalValue;
                          const percentage = totalValue > 0 ? (category.value / totalValue) * 100 : 0;
                          const displayPercentage = isNaN(percentage) || !isFinite(percentage) ? 0 : percentage;
                          return (
                            <tr class="border-b border-gray-200 hover:bg-gray-50">
                              <td class="px-6 py-3 font-semibold text-gray-700">{category.category}</td>
                              <td class="px-6 py-3 text-gray-700">{category.count}</td>
                              <td class="px-6 py-3 text-gray-700">{formatCurrency(category.value)}</td>
                              <td class="px-6 py-3">
                                <div class="flex items-center gap-2">
                                  <div class="w-20 bg-gray-200 rounded-full h-2">
                                    <div class="bg-blue-600 h-2 rounded-full" style={`width: ${displayPercentage}%`} />
                                  </div>
                                  <span class="text-xs font-semibold text-gray-700 min-w-12">{displayPercentage.toFixed(1)}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        }}
                      </For>
                    </tbody>
                  </table>
                </div>
              </div>

              {stockReport()!.lowStockItems.length > 0 && (
                <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-600">
                  <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <AiOutlineWarning size={24} class="text-red-600" /> Low Stock Alert
                  </h2>
                  <div class="overflow-x-auto">
                    <table class="w-full border-collapse text-sm">
                      <thead>
                        <tr class="bg-gray-100 border-b border-gray-300">
                          <th class="px-6 py-3 text-left font-semibold text-gray-700">SKU</th>
                          <th class="px-6 py-3 text-left font-semibold text-gray-700">Name</th>
                          <th class="px-6 py-3 text-left font-semibold text-gray-700">Current</th>
                          <th class="px-6 py-3 text-left font-semibold text-gray-700">Min Required</th>
                          <th class="px-6 py-3 text-left font-semibold text-gray-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={stockReport()!.lowStockItems}>
                          {(item) => (
                            <tr class="border-b border-gray-200 hover:bg-gray-50">
                              <td class="px-6 py-3 font-mono text-gray-700">{item.sku}</td>
                              <td class="px-6 py-3 text-gray-700">{item.name}</td>
                              <td class="px-6 py-3 text-gray-700 font-semibold">{item.quantity}</td>
                              <td class="px-6 py-3 text-gray-700">{item.minQuantity}</td>
                              <td class="px-6 py-3">
                                {getStockStatus(item.quantity, item.minQuantity) === 'out-of-stock' && (
                                  <span class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold">
                                    Out of Stock
                                  </span>
                                )}
                                {getStockStatus(item.quantity, item.minQuantity) === 'low-stock' && (
                                  <span class="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
                                    Low Stock
                                  </span>
                                )}
                              </td>
                            </tr>
                          )}
                        </For>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab() === 'activity' && (
            <div class="space-y-6">
              <div class="bg-white rounded-lg shadow-md p-6">
                <div class="flex justify-between items-center gap-4 flex-wrap">
                  <div class="flex gap-4 flex-wrap">
                    <select
                      value={filterAction()}
                      onChange={(e) => {
                        setFilterAction(e.currentTarget.value);
                        handleFilterChange();
                      }}
                      class="input-field"
                    >
                      <option value="">All Actions</option>
                      <option value="create">Create</option>
                      <option value="update">Update</option>
                      <option value="delete">Delete</option>
                      <option value="restock">Restock</option>
                      <option value="sale">Sale</option>
                    </select>

                    <input
                      type="date"
                      value={startDate()}
                      onChange={(e) => {
                        setStartDate(e.currentTarget.value);
                        if (endDate()) handleFilterChange();
                      }}
                      class="input-field"
                    />

                    <input
                      type="date"
                      value={endDate()}
                      onChange={(e) => {
                        setEndDate(e.currentTarget.value);
                        if (startDate()) handleFilterChange();
                      }}
                      class="input-field"
                    />
                  </div>
                  <button class="btn-primary flex items-center gap-2" onClick={exportActivityReport}>
                    <AiOutlineSave size={20} /> Export CSV
                  </button>
                </div>
              </div>

              <div class="bg-white rounded-lg shadow-md p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-4">Activity Log</h2>
                <div class="overflow-x-auto">
                  <table class="w-full border-collapse text-sm">
                    <thead>
                      <tr class="bg-gray-100 border-b border-gray-300">
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Date & Time</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Action</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Item</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">User</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Details</th>
                        <th class="px-6 py-3 text-left font-semibold text-gray-700">Qty Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={activityLogs()}>
                        {(log) => (
                          <tr class="border-b border-gray-200 hover:bg-gray-50">
                            <td class="px-6 py-3 text-gray-700 text-xs">{formatDate(log.timestamp)}</td>
                            <td class="px-6 py-3">
                              {log.action === 'create' && <span class="bg-green-100 text-green-800 px-3 py-1 rounded text-xs font-semibold">CREATE</span>}
                              {log.action === 'update' && <span class="bg-blue-100 text-blue-800 px-3 py-1 rounded text-xs font-semibold">UPDATE</span>}
                              {log.action === 'delete' && <span class="bg-red-100 text-red-800 px-3 py-1 rounded text-xs font-semibold">DELETE</span>}
                              {log.action === 'restock' && <span class="bg-purple-100 text-purple-800 px-3 py-1 rounded text-xs font-semibold">RESTOCK</span>}
                              {log.action === 'sale' && <span class="bg-orange-100 text-orange-800 px-3 py-1 rounded text-xs font-semibold">SALE</span>}
                            </td>
                            <td class="px-6 py-3 text-gray-700">{log.itemName}</td>
                            <td class="px-6 py-3 text-gray-700">{log.userName}</td>
                            <td class="px-6 py-3 text-gray-700">{log.details}</td>
                            <td class={`px-6 py-3 font-semibold ${log.quantityChange && log.quantityChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {log.quantityChange ? (log.quantityChange > 0 ? '+' : '') + log.quantityChange : '-'}
                            </td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
