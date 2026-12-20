import { readPage } from "#/components/Pagination";
import { projectUrl } from "#/lib/projectUrl";
import { useRef } from "react";
import { ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { BackToList, Button, StateCard, TopBar } from "#/components/UI";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchPortfolioById,
  deletePortfolio,
  portfolioKeys,
} from "#/lib/portfolioStore";
import { getIsAdmin } from "#/lib/auth";
import { isApiEnabled } from "#/lib/api";
import { MarkdownRenderer } from "#/components/MarkdownRenderer";
import { TechIcon } from "#/components/TechIcon";
import { TECH_CATALOG } from "#/data/techCatalog";
import type { Tech, Section } from "#/data/portfolios";

export const Route = createFileRoute("/portfolio/$id")({
  component: PortfolioDetailPage,
  validateSearch: (search): { page?: number } => ({ page: readPage(search.page) }),
});

/* ── Tech tile (square) ──────────────────────────────────── */
function TechTile({ tech }: { tech: Tech }) {
  const cat = TECH_CATALOG.find((c) => c.name === tech.name);
  return (
    <li className="tech">
      <TechIcon
        src={tech.icon}
        name={tech.name}
        color={cat?.color ?? "41539b"}
        className="size-7"
      />
      <div>
        {tech.name}
        {tech.version && <small>{tech.version}</small>}
      </div>
    </li>
  );
}
/** 순서대로 저장된 섹션의 이미지와 마크다운을 하나의 카드에 표시한다. */
function SectionBlock({ section }: { section: Section }) {
  return (
    <section className="card panel-body stack">
      {section.title && <h2>{section.title}</h2>}
      {section.image && (
        <img
          className="section-img"
          src={section.image}
          alt={section.title || "이미지"}
          loading="lazy"
        />
      )}
      {section.body && <MarkdownRenderer content={section.body} />}
    </section>
  );
}
/* ── Page ────────────────────────────────────────────────── */
function PortfolioDetailPage() {
  const { page } = Route.useSearch();
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAdmin = getIsAdmin();

  const {
    data: portfolio,
    isLoading: loading,
    isError,
    refetch,
  } = useQuery({
    queryKey: portfolioKeys.detail(id),
    queryFn: () => fetchPortfolioById(id),
    staleTime: 1000 * 60 * 5,
  });

  const site = projectUrl(portfolio?.url);
  const repo = projectUrl(portfolio?.github);
  const isEditable = isAdmin && (isApiEnabled() || !!portfolio);

  const deleteMutation = useMutation({
    mutationFn: () => deletePortfolio(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      navigate({ to: "/" });
    },
  });

  const dialog = useRef<HTMLDialogElement>(null);
  if (loading || isError || !portfolio)
    return (
      <div className="stage">
        <TopBar />
        <main className="wrap pt-6">
          {loading ? (
            <StateCard busy>불러오는 중...</StateCard>
          ) : isError ? (
            <StateCard retry={() => void refetch()}>
              포트폴리오를 불러오지 못했습니다.
            </StateCard>
          ) : (
            <StateCard>포트폴리오를 찾을 수 없습니다.</StateCard>
          )}
        </main>
      </div>
    );
  return (
    <div className="stage">
      <main className="portfolio-detail">
        <header>
          <div className="actions">
            <BackToList page={page} />
            {isEditable && (
              <>
                <Link
                  to="/portfolio/add"
                  search={{ edit: id }}
                  className="btn alt"
                >
                  <Pencil size={16} aria-hidden />
                  수정하기
                </Link>
                <Button
                  className="remove"
                  variant="alt"
                  onClick={() => {
                    deleteMutation.reset();
                    dialog.current?.showModal();
                  }}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 size={16} aria-hidden />
                  삭제하기
                </Button>
              </>
            )}
          </div>
          <div className="hero">
            <div className="project-heading">
              <h1>{portfolio.title}</h1>
              {(site || repo) && (
                <div className="project-links">
                  {site && (
                    <a
                      className="btn project-link"
                      href={site}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="사이트 방문"
                      title="사이트 방문"
                    >
                      <ArrowUpRight size={24} strokeWidth={2.3} aria-hidden />
                    </a>
                  )}
                  {repo && (
                    <a
                      className="btn project-link github-link"
                      href={repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub 저장소 이동"
                      title="GitHub 저장소 이동"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        width="22"
                        height="22"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"
                          fill="currentColor"
                        />
                      </svg>
                    </a>
                  )}
                </div>
              )}
            </div>
            {portfolio.description && <p>{portfolio.description}</p>}
          </div>
        </header>
        <div className="detail-layout">
          {portfolio.techs.length > 0 && (
            <section className="card panel-body tech-panel">
              <h2>기술 스택</h2>
              <ul>
                {portfolio.techs.map((t) => (
                  <TechTile key={t.name} tech={t} />
                ))}
              </ul>
            </section>
          )}
          <div className="stack content-column">
            {portfolio.sections?.length ? (
              portfolio.sections.map((section) => (
                <SectionBlock key={section.id} section={section} />
              ))
            ) : (portfolio.body || portfolio.detail)?.trim() && (
              <div className="card panel-body">
                <MarkdownRenderer
                  content={portfolio.body || portfolio.detail}
                />
              </div>
            )}
          </div>
        </div>
      </main>
      {isEditable && (
        <dialog className="card" ref={dialog} aria-labelledby="delete-title">
          <h2 id="delete-title">포트폴리오 삭제</h2>
          <p className="my-4">정말 이 포트폴리오를 삭제하시겠습니까?</p>
          {deleteMutation.isError && (
            <div role="alert" className="notice bad mb-4">
              삭제하지 못했습니다. 다시 시도해 주세요.
            </div>
          )}
          <div className="actions justify-end">
            <Button variant="alt" onClick={() => dialog.current?.close()}>
              취소
            </Button>
            <Button
              variant="danger"
              busy={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              {deleteMutation.isPending ? "삭제 중..." : "삭제하기"}
            </Button>
          </div>
        </dialog>
      )}
    </div>
  );
}
