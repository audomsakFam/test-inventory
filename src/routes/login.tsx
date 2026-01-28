import { Title } from '@solidjs/meta';
import { createSignal, onMount, createEffect } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { useAuth } from '../contexts/AuthContext';
import { validateLogin, getErrorMessage } from '../utils/validation';
import type { ValidationError } from '../types';
import { TbOutlinePackage } from 'solid-icons/tb';

export default function Login() {
  const [username, setUsername] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [errors, setErrors] = createSignal<ValidationError[]>([]);
  const [loginError, setLoginError] = createSignal('');
  const auth = useAuth();
  const navigate = useNavigate();

  createEffect(() => {
    if (auth.isAuthenticated()) {
      navigate('/dashboard', { replace: true });
    }
  });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoginError('');
    
    const validation = validateLogin(username(), password());
    setErrors(validation.errors);

    if (validation.valid) {
      const result = await auth.login(username(), password());
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setLoginError(result.error || 'Login failed');
      }
    }
  };

  return (
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-purple-600">
      <Title>Login - Inventory System</Title>
      <div class="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <div class="text-center mb-8">
          <div class="flex items-center justify-center gap-2 mb-4">
            <div class="text-blue-600">
              <TbOutlinePackage size={40} />
            </div>
            <h1 class="text-3xl font-bold text-gray-900">Inventory System</h1>
          </div>
          <p class="text-gray-600 font-semibold">Please sign in to continue</p>
        </div>

        <form class="space-y-6" onSubmit={handleSubmit}>
          <div class="flex flex-col">
            <label for="username" class="text-sm font-semibold text-gray-700 mb-2">Username</label>
            <input
              id="username"
              type="text"
              value={username()}
              onInput={(e) => setUsername(e.currentTarget.value)}
              class={`input-field ${getErrorMessage('username', errors()) ? 'border-red-500' : ''}`}
              placeholder="Enter your username"
            />
            {getErrorMessage('username', errors()) && (
              <span class="text-red-500 text-xs mt-1">{getErrorMessage('username', errors())}</span>
            )}
          </div>

          <div class="flex flex-col">
            <label for="password" class="text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input
              id="password"
              type="password"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              class={`input-field ${getErrorMessage('password', errors()) ? 'border-red-500' : ''}`}
              placeholder="Enter your password"
            />
            {getErrorMessage('password', errors()) && (
              <span class="text-red-500 text-xs mt-1">{getErrorMessage('password', errors())}</span>
            )}
          </div>

          {loginError() && (
            <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded font-semibold">{loginError()}</div>
          )}

          <button type="submit" class="btn-primary w-full">Sign In</button>
        </form>

        <div class="mt-8 pt-8 border-t border-gray-200">
          <h3 class="font-bold text-gray-900 mb-4">Demo Accounts:</h3>
          <div class="space-y-3">
            <div class="bg-gray-50 p-3 rounded border border-gray-200">
              <strong class="text-gray-900">Admin:</strong> <span class="text-gray-600">admin / admin123</span>
            </div>
            <div class="bg-gray-50 p-3 rounded border border-gray-200">
              <strong class="text-gray-900">Manager:</strong> <span class="text-gray-600">manager / manager123</span>
            </div>
            <div class="bg-gray-50 p-3 rounded border border-gray-200">
              <strong class="text-gray-900">Staff:</strong> <span class="text-gray-600">staff / staff123</span>
            </div>
            <div class="bg-gray-50 p-3 rounded border border-gray-200">
              <strong class="text-gray-900">Viewer:</strong> <span class="text-gray-600">viewer / viewer123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
