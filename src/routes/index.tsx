import { Title } from "@solidjs/meta";
import { onMount } from "solid-js";
import { useNavigate } from "@solidjs/router";

export default function Home() {
  const navigate = useNavigate();

  onMount(() => {
    navigate('/login', { replace: true });
  });

  return (
    <main>
      <Title>Inventory Management System</Title>
      <p>Redirecting...</p>
    </main>
  );
}
