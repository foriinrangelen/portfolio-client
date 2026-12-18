import { Pagination, readPage } from "#/components/Pagination";
import { useState, useEffect, useRef } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Plus, RefreshCw, Copy, Shuffle, Archive, X } from "lucide-react";
import { request } from "#/lib/api";

import { portfolioKeys, fetchAllPortfolios } from "#/lib/portfolioStore";
import { Button, Field, StateCard } from "#/components/UI";
import { PortfolioOrder } from "#/components/PortfolioOrder";
import { VisitBadge, useReadVisits } from "#/components/VisitBadge";

type Code = {
  id: string;
  label: string;
  code: string;
  hits: number;
  revoked: number | null;
  created: number;
};
type Visit = {
  id: number;
  ip: string;
  label: string;
  code: string;
  visited: number;
};
type Summary = {
  active: number;
  archived: number;
  page: number;
  pages: number;
  codes: Code[];
  visits: Visit[];
  total: number;
};
const date = (time: number) =>
  new Date(time).toLocaleString("ko-KR", {
    dateStyle: "short",
    timeStyle: "medium",
  });
const tabs = ["포트폴리오", "방문 코드", "접속 기록"] as const;
const tabKeys = {
  포트폴리오: undefined,
  "방문 코드": "codes",
  "접속 기록": "visits",
} as const;
export const Route = createFileRoute("/admin")({
  component: Admin,
  validateSearch: (
    search: Record<string, unknown>,
  ): { tab?: "codes" | "visits"; page?: number } => ({
    tab:
      search.tab === "codes" || search.tab === "visits"
        ? search.tab
        : undefined,
    page: readPage(search.page),
  }),
});
/** 해제된 코드 목록은 모달이 열린 동안만 요청하며 기본 목록과 페이지를 공유하지 않는다. */
function ArchiveDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState(1);
  const { data, isError, refetch } = useQuery({
    queryKey: ["dashboard", "archived", page],
    queryFn: () => request<Summary>("/admin?tab=archived&page=" + page),
    retry: 1,
  });
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [page]);
  return (
    <dialog
      ref={ref}
      className="card archive-dialog"
      aria-labelledby="archive-title"
      onClose={onClose}
    >
      <div className="pane-head">
        <h2 id="archive-title">
          해제된 코드 {data && <small>{data.archived}개</small>}
        </h2>
        <Button
          variant="alt"
          className="square"
          aria-label="닫기"
          onClick={() => ref.current?.close()}
        >
          <X size={20} />
        </Button>
      </div>
      {isError ? (
        <StateCard retry={() => void refetch()}>
          코드를 불러오지 못했습니다.
        </StateCard>
      ) : !data ? (
        <p>불러오는 중...</p>
      ) : !data.codes.length ? (
        <p>해제된 코드가 없습니다.</p>
      ) : (
        <>
          {data.codes.map((c) => (
            <div className="admin-row" key={c.id}>
              <div className="admin-title">
                <b>
                  {c.label} · <code>{c.code}</code>
                </b>
                <small>
                  {date(c.revoked!)} 해제 · 최근 30일 {c.hits}회
                </small>
              </div>
            </div>
          ))}
          <Pagination page={data.page} pages={data.pages} onPage={setPage} />
        </>
      )}
    </dialog>
  );
}
function Admin() {
  const client = useQueryClient(),
    navigate = useNavigate();
  const [label, setLabel] = useState(""),
    [issued, setIssued] = useState(""),
    [copied, setCopied] = useState(false);
  const { tab: current, page: requested = 1 } = Route.useSearch();
  const [draft, setDraft] = useState("");
  const [archive, setArchive] = useState(false);
  const section = current ?? "summary";
  // 탭과 페이지를 URL에 보관해 새로고침과 브라우저 뒤로 가기에서 현재 위치를 복원한다.
  const goTo = (n: number, replace = false) =>
    void navigate({
      to: "/admin",
      search: { tab: current, page: n > 1 ? n : undefined },
      replace,
      resetScroll: !replace,
    });

  const tab = tabs.find((t) => tabKeys[t] === current) ?? tabs[0];
  const {
    data: items,
    isError: failed,
    refetch: reload,
  } = useQuery({ queryKey: portfolioKeys.all, queryFn: fetchAllPortfolios });
  const { data, isError, refetch, isFetching } = useQuery({
    queryKey: ["dashboard", section, current ? requested : 1],
    queryFn: () =>
      request<Summary>(
        "/admin?tab=" + section + "&page=" + (current ? requested : 1),
      ),
    refetchInterval: current === "visits" ? 10000 : 30000,
    retry: 1,
  });
  // 코드는 서버가 페이징하고, 순서 이동이 필요한 프로젝트는 전체 목록을 받은 뒤 나눈다.
  const pages = current
    ? data?.pages
    : items
      ? Math.max(1, Math.ceil(items.length / 10))
      : undefined;
  const page = Math.min(requested, pages ?? requested);
  useEffect(() => {
    if (pages && requested > pages)
      void navigate({
        to: "/admin",
        search: { tab: current, page: pages > 1 ? pages : undefined },
        replace: true,
        resetScroll: false,
      });
  }, [current, requested, pages, navigate]);
  useReadVisits(
    current === "visits" && data?.page === 1 ? data.visits[0]?.id : undefined,
  );
  // 미리보기 단계에서는 코드가 저장되지 않으며 발급 버튼으로만 저장한다.
  const preview = useMutation({
    onSuccess: ({ code }) => setDraft(code),
    mutationFn: () =>
      request<{ id: string; code: string }>("/admin/codes/preview", {
        method: "POST",
      }),
  });
  const change = useMutation({
    mutationFn: async (action: string) => {
      if (action === "issue")
        return (
          await request<{ code: string }>("/admin/codes", {
            method: "POST",
            body: JSON.stringify({
              label: label.trim(),
              code: draft || undefined,
            }),
          })
        ).code;
      await request("/admin/" + action, { method: "DELETE" });
      return "";
    },
    onSuccess: (code) => {
      setCopied(false);
      setIssued(code);
      if (code) {
        setLabel("");
        setDraft("");
        goTo(1, true);
        preview.reset();
      }
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
  const busy = preview.isPending || change.isPending;
  const conflict = change.isError && change.error.message.startsWith("API 409");
  const valid =
    !!label.trim() && (!draft || /^\d{6}$/.test(draft)) && !busy && !conflict;
  function remove(path: string, message: string) {
    if (window.confirm(message)) change.mutate(path);
  }

  return (
    <main className="stage">
      <div className="portfolio-list dashboard">
        <header className="hero">
          <h1>관리자 대시보드</h1>
          <div className="actions">
            <Link className="btn alt" to="/">
              포트폴리오 보기
            </Link>
          </div>
        </header>
        <div className="dashboard-stats">
          {[
            ["포트폴리오", items?.length],
            ["사용 중인 코드", data?.active],
            ["최근 30일 입장", data?.total],
          ].map(([title, count]) => (
            <div key={title} className="card">
              <span>{title}</span>
              <strong>{count ?? "—"}</strong>
            </div>
          ))}
        </div>
        <div className="dashboard-controls">
          <div className="segment" role="group" aria-label="관리 메뉴">
            {tabs.map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() =>
                  void navigate({
                    to: "/admin",
                    search: { tab: tabKeys[t] },
                    resetScroll: false,
                  })
                }
              >
                {t}
                {t === "접속 기록" && <VisitBadge />}
              </button>
            ))}
          </div>
          <Button
            variant="alt"
            className="square"
            aria-label="새로고침"
            disabled={isFetching}
            onClick={() => {
              void refetch();
              void reload();
              void client.invalidateQueries({ queryKey: ["unreadVisits"] });
            }}
          >
            <RefreshCw size={17} />
          </Button>
        </div>
        {change.isError && !conflict && (
          <div role="alert" className="notice bad">
            변경하지 못했습니다. 다시 시도해 주세요.
          </div>
        )}
        {tab === "포트폴리오" ? (
          <section className="card panel-body">
            <div className="pane-head">
              <h2>포트폴리오 관리</h2>
              <Link
                className="btn"
                to="/portfolio/add"
                search={{ edit: undefined }}
              >
                <Plus size={16} />
                추가하기
              </Link>
            </div>
            {failed ? (
              <StateCard retry={() => void reload()}>
                목록을 불러오지 못했습니다.
              </StateCard>
            ) : !items ? (
              <p>불러오는 중...</p>
            ) : !items.length ? (
              <p>등록된 포트폴리오가 없습니다.</p>
            ) : (
              <PortfolioOrder items={items} page={page} goTo={goTo} />
            )}
          </section>
        ) : isError ? (
          <StateCard retry={() => void refetch()}>
            관리 정보를 불러오지 못했습니다.
          </StateCard>
        ) : !data ? (
          <StateCard busy>불러오는 중...</StateCard>
        ) : tab === "방문 코드" ? (
          <section className="card panel-body stack">
            <div className="pane-head code-heading">
              <h2>방문 코드 발급</h2>
              <Button
                variant="alt"
                className="small"
                onClick={() => setArchive(true)}
              >
                <Archive size={16} />
                해제된 코드 ({data.archived})
              </Button>
            </div>
            {archive && <ArchiveDialog onClose={() => setArchive(false)} />}
            <form
              className="issue"
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) {
                  setIssued("");
                  change.mutate("issue");
                }
              }}
            >
              <Field
                label="코드 이름"
                required
                value={label}
                placeholder="예: 디자인팀 면접"
                maxLength={60}
                disabled={change.isPending}
                onChange={(e) => setLabel(e.target.value)}
              />
              <Field
                label="방문 코드"
                placeholder="숫자 6자리 직접 입력"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                pattern="[0-9]{6}"
                disabled={busy}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value.replace(/[^0-9]/g, "").slice(0, 6));
                  setIssued("");
                  change.reset();
                  preview.reset();
                }}
              />
              <Button
                type="button"
                variant="alt"
                disabled={busy}
                busy={preview.isPending}
                onClick={() => {
                  setIssued("");
                  change.reset();
                  preview.mutate();
                }}
              >
                {!preview.isPending && <Shuffle size={17} aria-hidden />}
                {preview.isPending ? "생성 중..." : "코드 자동 생성하기"}
              </Button>
              <Button
                type="submit"
                disabled={!valid}
                busy={change.isPending && change.variables === "issue"}
              >
                코드 발급
              </Button>
              {preview.isError && (
                <div role="alert" className="notice bad">
                  코드를 생성하지 못했습니다. 다시 생성해 주세요.
                </div>
              )}
              {conflict && (
                <div role="alert" className="notice bad">
                  이미 발급된 코드입니다. 다른 번호를 입력하거나 다시 생성해
                  주세요.
                </div>
              )}
            </form>
            <small>
              숫자 6자리를 입력하거나 자동 생성하세요. 비워 두면 발급 시
              자동으로 생성됩니다.
            </small>
            {issued && (
              <div className="issued" role="status">
                <code>{issued}</code>
                <Button
                  className="small"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(issued);
                      setCopied(true);
                    } catch {
                      window.prompt("직접 복사해 주세요.", issued);
                    }
                  }}
                >
                  <Copy size={15} />
                  {copied ? "복사 완료" : "복사"}
                </Button>
                <small>
                  발급한 번호는 아래 목록에서 다시 확인할 수 있습니다.
                </small>
              </div>
            )}
            <div>
              {!data.codes.length && <p>사용 중인 코드가 없습니다.</p>}
              {data.codes.map((c) => (
                <div key={c.id} className="admin-row">
                  <div className="admin-title">
                    <b>
                      {c.label} · <code>{c.code}</code>
                    </b>
                    <small>
                      {date(c.created)} 발급 · 최근 30일 {c.hits}회
                    </small>
                  </div>
                  <Button
                    className="small remove"
                    variant="alt"
                    disabled={change.isPending}
                    onClick={() =>
                      remove(
                        "codes/" + c.id,
                        "이 코드로 더 이상 입장할 수 없습니다. 해제할까요?",
                      )
                    }
                  >
                    코드 해제
                  </Button>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="card panel-body">
            <div className="pane-head">
              <h2>접속 기록</h2>
              <Button
                className="small"
                variant="alt"
                disabled={!data.total || change.isPending}
                onClick={() =>
                  remove("visits", "모든 접속 기록과 집계를 삭제할까요?")
                }
              >
                기록 삭제
              </Button>
            </div>
            <p>
              최근 30일간 코드로 입장한 기록입니다. 코드 이름은 발급 대상이며
              실제 신원을 확인하지 않습니다.
            </p>
            {!data.visits.length ? (
              <p>아직 접속 기록이 없습니다.</p>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>접속 시각</th>
                      <th>코드 이름</th>
                      <th>방문 코드</th>
                      <th>IP 주소</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.visits.map((v) => (
                      <tr key={v.id}>
                        <td data-label="접속 시각">{date(v.visited)}</td>
                        <td data-label="코드 이름">{v.label}</td>
                        <td data-label="방문 코드">
                          <code>{v.code}</code>
                        </td>
                        <td data-label="IP 주소">{v.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
        {pages && (
          <Pagination page={page} pages={pages} onPage={(n) => goTo(n)} />
        )}
      </div>
    </main>
  );
}
