import { ParentComponent, Show, onMount } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { useAuth } from '../contexts/AuthContext';

export const ProtectedRoute: ParentComponent = (props) => {
  const auth = useAuth();
  const navigate = useNavigate();

  onMount(() => {
    if (!auth.isAuthenticated()) {
      navigate('/login', { replace: true });
    }
  });

  return (
    <Show when={auth.isAuthenticated()} fallback={null}>
      {props.children}
    </Show>
  );
};
