import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RequireAuth } from "@/components/club/require-auth";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <RequireAuth>
      <Outlet />
    </RequireAuth>
  );
}
