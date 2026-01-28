import { ParentComponent } from 'solid-js';
import { A, useNavigate } from '@solidjs/router';
import { useAuth } from '../contexts/AuthContext';
import { TbOutlinePackage } from 'solid-icons/tb';

export const Layout: ParentComponent = (props) => {
  const auth = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.logout();
    navigate('/login', { replace: true });
  };

  return (
    <div class="min-h-screen flex flex-col bg-gray-100">
      <header class="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div class="max-w-7xl mx-auto px-8 py-4">
          <div class="flex justify-between items-center gap-8">
            <h1 class="text-2xl font-bold flex items-center gap-2"><TbOutlinePackage size={32} /> Inventory System</h1>
            <nav class="flex gap-6 flex-1">
              <A href="/dashboard" class="hover:bg-white hover:bg-opacity-20 px-4 py-2 rounded-lg transition font-semibold">Dashboard</A>
              <A href="/inventory" class="hover:bg-white hover:bg-opacity-20 px-4 py-2 rounded-lg transition font-semibold">Inventory</A>
              <A href="/reports" class="hover:bg-white hover:bg-opacity-20 px-4 py-2 rounded-lg transition font-semibold">Reports</A>
            </nav>
            <div class="flex items-center gap-3">
              <span class="font-semibold">{auth.user()?.fullName}</span>
              <span class="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm font-semibold capitalize">({auth.user()?.role})</span>
              <button class="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg font-semibold transition" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </header>
      <main class="flex-1 max-w-7xl w-full mx-auto px-8 py-8">
        {props.children}
      </main>
    </div>
  );
};
