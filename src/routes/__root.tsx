import { LogoutButton } from "#/components/LogoutButton";
import { Outlet, createRootRoute, redirect } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { ScrollToTop } from "#/components/ScrollToTop";
import { getIsLoggedIn, getIsAdmin, login } from "#/lib/auth";
import { refreshAccessToken } from "#/lib/api";

import "../styles.css";

export const Route = createRootRoute({
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/login") return;

    if (!getIsLoggedIn()) {
      // 새로고침으로 메모리가 초기화된 경우 → Refresh Token 쿠키로 복구 시도
      const result = await refreshAccessToken();

      if (!result) {
        // Refresh Token도 없거나 만료 → 로그인 필요
        throw redirect({
          to: "/login",
          replace: true,
          search: location.pathname === "/" ? {} : { returnTo: location.href },
        });
      }

      // 서버가 role을 함께 반환하므로 JWT 디코딩 없이 바로 복구
      login(result.role, result.accessToken);
    }
    if (
      (location.pathname === "/admin" ||
        location.pathname === "/portfolio/add") &&
      !getIsAdmin()
    )
      throw redirect({ to: "/" });
  },
  component: RootComponent,
});

function RootComponent() {
  return (
    <>
      <LogoutButton />
      <Outlet />
      <ScrollToTop />
      {import.meta.env.DEV && import.meta.env.VITE_SHOW_DEVTOOLS === "true" && (
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "TanStack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
      )}
    </>
  );
}
