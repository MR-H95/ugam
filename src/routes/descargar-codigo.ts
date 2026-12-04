import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/descargar-codigo")({
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});
