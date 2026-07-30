import { createFileRoute } from "@tanstack/react-router";
import { AppRoot } from "@/components/AppScreens";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <AppRoot />;
}
