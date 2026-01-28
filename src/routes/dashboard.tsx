import { Title } from '@solidjs/meta';
import { createSignal, onMount, For } from 'solid-js';
import { Layout } from '../components/Layout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { dashboardAPI } from '../services/dashboard.api';
import type { DashboardStats } from '../types';
import { BiRegularPlus, BiRegularEdit, BiRegularTrash } from 'solid-icons/bi';
import { TbOutlinePackage, TbFillShoppingCart, TbFillFileAnalytics } from 'solid-icons/tb';
import { AiOutlineBarChart, AiOutlineDollar, AiOutlineWarning, AiOutlineClose } from 'solid-icons/ai';

export default function Dashboard() {
  const [stats, setStats] = createSignal<DashboardStats | null>(null);

  onMount(() => {
    loadStats();
  });

  const loadStats = () => {
    const dashboardStats = dashboardAPI.getStats();
    setStats(dashboardStats);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
    }).format(value);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'create': return <BiRegularPlus size={24} />;
      case 'update': return <BiRegularEdit size={24} />;
      case 'delete': return <BiRegularTrash size={24} />;
      case 'restock': return <TbOutlinePackage size={24} />;
      case 'sale': return <TbFillShoppingCart size={24} />;
      default: return <TbFillFileAnalytics size={24} />;
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <Title>Dashboard - Inventory System</Title>
        <div class="space-y-8">
          <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>

          {stats() && (
            <>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div class="bg-white rounded-lg shadow-md p-6">
                  <div class="flex items-center justify-between">
                    <div>
                      <p class="text-sm text-gray-500 font-semibold mb-2">Total Items</p>
                      <p class="text-3xl font-bold text-gray-900">{stats()!.totalItems.toLocaleString()}</p>
                    </div>
                    <div class="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg p-3 text-white">
                      <AiOutlineBarChart size={28} />
                    </div>
                  </div>
                </div>

                <div class="bg-white rounded-lg shadow-md p-6">
                  <div class="flex items-center justify-between">
                    <div>
                      <p class="text-sm text-gray-500 font-semibold mb-2">Total Value</p>
                      <p class="text-3xl font-bold text-gray-900">{formatCurrency(stats()!.totalValue)}</p>
                    </div>
                    <div class="bg-gradient-to-br from-pink-400 to-red-600 rounded-lg p-3 text-white">
                      <AiOutlineDollar size={28} />
                    </div>
                  </div>
                </div>

                <div class="bg-white rounded-lg shadow-md p-6">
                  <div class="flex items-center justify-between">
                    <div>
                      <p class="text-sm text-gray-500 font-semibold mb-2">Low Stock Items</p>
                      <p class="text-3xl font-bold text-gray-900">{stats()!.lowStockItems}</p>
                    </div>
                    <div class="bg-gradient-to-br from-orange-400 to-red-600 rounded-lg p-3 text-white">
                      <AiOutlineWarning size={28} />
                    </div>
                  </div>
                </div>

                <div class="bg-white rounded-lg shadow-md p-6">
                  <div class="flex items-center justify-between">
                    <div>
                      <p class="text-sm text-gray-500 font-semibold mb-2">Out of Stock</p>
                      <p class="text-3xl font-bold text-gray-900">{stats()!.outOfStockItems}</p>
                    </div>
                    <div class="bg-gradient-to-br from-red-400 to-yellow-500 rounded-lg p-3 text-white">
                      <AiOutlineClose size={28} />
                    </div>
                  </div>
                </div>
              </div>


              <div class="bg-white rounded-lg shadow-md p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-6">Category Distribution</h2>
                <div class="space-y-4">
                  <For each={stats()!.topCategories}>
                    {(category) => {
                      const percentage = (category.value / stats()!.totalValue) * 100;
                      return (
                        <div>
                          <div class="flex justify-between items-center mb-2">
                            <span class="font-semibold text-gray-700">{category.category}</span>
                            <span class="text-sm text-gray-500">
                              {category.count} items • {formatCurrency(category.value)}
                            </span>
                          </div>
                          <div class="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              class="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300" 
                              style={`width: ${percentage}%`}
                            />
                          </div>
                        </div>
                      );
                    }}
                  </For>
                </div>
              </div>


              <div class="bg-white rounded-lg shadow-md p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-6">Recent Activities</h2>
                <div class="space-y-4">
                  <For each={stats()!.recentActivities}>
                    {(activity) => (
                      <div class="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div class="text-blue-600 flex-shrink-0 mt-1">
                          {getActionIcon(activity.action)}
                        </div>
                        <div class="flex-1 min-w-0">
                          <div class="flex items-center gap-2 mb-1">
                            <span class="font-semibold text-gray-900 uppercase text-sm">{activity.action}</span>
                            <span class="text-gray-700 font-medium">{activity.itemName}</span>
                          </div>
                          <div class="text-sm text-gray-600 flex flex-wrap gap-2">
                            <span>{activity.userName}</span>
                            <span>•</span>
                            <span>{activity.details}</span>
                            {activity.quantityChange && (
                              <>
                                <span>•</span>
                                <span class={activity.quantityChange > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                                  {activity.quantityChange > 0 ? '+' : ''}{activity.quantityChange}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div class="text-sm text-gray-500 flex-shrink-0">{formatDate(activity.timestamp)}</div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
