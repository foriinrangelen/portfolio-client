import { useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { logoutApi } from "#/lib/api";
import { logout } from "#/lib/auth";
import { Button } from "./UI";

/** 보호된 화면에서 하나만 렌더링한다. 로그아웃 후 계정별 쿼리가 다음 사용자에게 남지 않도록 제거한다. */
export function LogoutButton() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate(),
    client = useQueryClient();
  const [busy, setBusy] = useState(false);
  if (path === "/login") return null;
  async function exit() {
    if (!window.dispatchEvent(new Event("before-logout", { cancelable: true }))) return;
    setBusy(true);
    try {
      await logoutApi();
      logout();
      await navigate({ to: "/login", replace: true, ignoreBlocker: true });
      client.clear();
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button
      className="logout"
      variant="alt"
      onClick={exit}
      busy={busy}
      aria-label="로그아웃"
      title="로그아웃"
    >
      {!busy && <LogOut size={17} aria-hidden />}
      <span>로그아웃</span>
    </Button>
  );
}
