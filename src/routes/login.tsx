import { useState, useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { login } from "#/lib/auth";
import { login as signIn, visit } from "#/lib/api";
import { Button, Field } from "#/components/UI";
export const Route = createFileRoute("/login")({
  component: Gate,
  validateSearch: (search: Record<string, unknown>): { returnTo?: string } => {
    const path = search.returnTo;
    if (
      typeof path !== "string" ||
      !/^\/(?:admin|portfolio\/[^/?#\\]+)(?:[?#].*)?$/.test(path)
    )
      return {};
    const url = new URL(path, window.location.origin);
    return { returnTo: url.pathname + url.search + url.hash };
  },
});
function Gate() {
  const { returnTo } = Route.useSearch();
  const [admin, setAdmin] = useState(false),
    [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate(),
    client = useQueryClient();
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    ref.current?.querySelector("input")?.focus();
  }, [admin]);
  function toggle() {
    setError("");
    setPassword("");
    setAdmin(!admin);
  }
  // 두 입장 경로는 인증 후 같은 목록으로 이동한다. 재인증이면 요청한 페이지를 우선한다.
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = admin
        ? await signIn({ username: username.trim(), password })
        : await visit(code.trim());
      if (admin && result.role !== "admin") throw new Error("API 401");
      client.clear();
      login(result.role, result.accessToken);
      await navigate({ href: returnTo ?? "/", replace: true });
    } catch (err) {
      setError(
        err instanceof Error && err.message === "API 429"
          ? "입장 시도가 많습니다. 1분 후 다시 시도해 주세요."
          : err instanceof Error && /^API (401|403)/.test(err.message)
            ? admin
              ? "아이디 또는 비밀번호를 확인해 주세요."
              : "사용할 수 없는 코드입니다. 발급받은 코드를 확인해 주세요."
            : "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="stage gate">
      <div className="portfolio-list" aria-hidden="true" inert>
        <div className="hero">
          <h1>포트폴리오</h1>
        </div>
        <div className="project-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div className="card project placeholder-card" key={i}>
              <div className="thumb" />
              <b />
              <span />
              <span />
            </div>
          ))}
        </div>
      </div>
      <dialog
        ref={ref}
        className="card access-dialog"
        aria-labelledby="gate-title"
        onCancel={(e) => {
          e.preventDefault();
          if (admin && !busy) toggle();
        }}
      >
        {admin && <h1 id="gate-title">관리자 로그인</h1>}
        <p id={admin ? undefined : "gate-title"}>
          {admin
            ? "관리자 계정으로 로그인해 주세요."
            : "전달받은 방문 코드를 입력해 주세요."}
        </p>
        <form className="stack" onSubmit={submit}>
          {admin ? (
            <>
              <Field
                label="아이디"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <Field
                label="비밀번호"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </>
          ) : (
            <input
              className="input"
              aria-label="방문 코드"
              placeholder="방문 코드 6자리 입력"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))
              }
              required
            />
          )}
          {error && (
            <div role="alert" className="notice bad">
              {error}
            </div>
          )}
          <Button
            type="submit"
            busy={busy}
            disabled={admin ? !username.trim() || !password : code.length !== 6}
          >
            {busy ? "확인 중..." : admin ? "로그인" : "입장하기"}
            <ArrowRight size={17} />
          </Button>
          <button
            type="button"
            className="mode-switch"
            onClick={toggle}
            disabled={busy}
          >
            {admin ? (
              <>
                <ArrowLeft size={16} />
                방문 코드로 돌아가기
              </>
            ) : (
              "관리자로 들어가기"
            )}
          </button>
        </form>
      </dialog>
    </main>
  );
}
