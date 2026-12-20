declare module "@tanstack/react-router" {
  interface HistoryState {
    fromPortfolioList?: boolean;
  }
}
import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useRouter } from "@tanstack/react-router";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "alt" | "danger" | "light";
  busy?: boolean;
};
export function Button({
  variant,
  className = "",
  busy,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`btn ${variant ?? ""} ${className}`}
      aria-busy={busy}
      disabled={busy || disabled}
    >
      {busy && <span className="spinner" aria-hidden />}
      {children}
    </button>
  );
}
export function Field({
  label,
  icon,
  error,
  ...props
}: ComponentPropsWithoutRef<"input"> & {
  label: string;
  icon?: ReactNode;
  error?: string;
}) {
  const id = useId();
  return (
    <label className="field">
      {label}
      <span className={icon ? "with" : ""}>
        {icon}
        <input
          {...props}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined}
        />
      </span>
      {error && (
        <span id={id} className="error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
/** 상세와 편집기에서 같은 목록 복귀 동작과 모양을 사용한다. */
export function BackToList({ page }: { page?: number }) {
  const router = useRouter();
  return (
    <Link to="/" search={{ page }} className="back-list"
      onClick={(e) => {
        if (router.state.location.state.fromPortfolioList && e.button === 0 &&
            !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          router.history.back();
        }
      }}>
      <ArrowLeft size={17} aria-hidden />
      목록으로
    </Link>
  );
}
export function TopBar({
  children,
  back = true,
  sticky = false,
}: {
  children?: ReactNode;
  back?: boolean;
  sticky?: boolean;
}) {
  return (
    <header className={sticky ? "topbar sticky top-0 z-20" : "topbar"}>
      <div className="wrap bar">
        {back ? (
          <BackToList />
        ) : (
          <nav aria-label="주 메뉴">
            <Link to="/" aria-current="page">
              포트폴리오
            </Link>
          </nav>
        )}
        {children}
      </div>
    </header>
  );
}
export function StateCard({
  children,
  retry,
  busy = false,
}: {
  children: ReactNode;
  retry?: () => void;
  busy?: boolean;
}) {
  return (
    <div className="card state-card" role={retry ? "alert" : "status"}>
      {busy && <span className="spinner" aria-hidden />}
      <div>{children}</div>
      {retry && (
        <Button className="full" onClick={retry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}
export function PendingScreen() {
  return (
    <main className="stage auth">
      <StateCard busy>불러오는 중...</StateCard>
    </main>
  );
}
