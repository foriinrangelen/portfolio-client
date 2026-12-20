import { VisitBadge } from "#/components/VisitBadge";
import { Pagination, readPage } from "#/components/Pagination";
import { Thumbnail } from "#/components/Thumbnail";
import { Plus, ArrowRight } from "lucide-react";
import { StateCard } from "#/components/UI";
import { TechIcon } from "#/components/TechIcon";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getIsAdmin } from "#/lib/auth";

import { fetchAllPortfolios, portfolioKeys } from "#/lib/portfolioStore";
import { TECH_CATALOG } from "#/data/techCatalog";
import type { Tech } from "#/data/portfolios";

const NAME_TO_CATEGORY = new Map(TECH_CATALOG.map((t) => [t.name, t.category]));
const INFRA_CATS = new Set(["클라우드"]);
const GROUP_ORDER = [
  "언어",
  "프론트엔드",
  "백엔드",
  "데이터베이스",
  "인프라",
  "AI",
];

/** 카드에는 분야별 첫 기술만 표시하고 나머지는 개수로 요약한다. */
function getTechSummary(techs: Tech[]) {
  const seen = new Set<string>();
  const icons: { name: string; icon: string }[] = [];

  for (const tech of techs) {
    const cat = NAME_TO_CATEGORY.get(tech.name);
    if (!cat) continue;
    const group = INFRA_CATS.has(cat) ? "인프라" : cat;
    if (GROUP_ORDER.includes(group) && !seen.has(group)) {
      seen.add(group);
      icons.push({ name: tech.name, icon: tech.icon });
    }
  }

  if (!icons.length) icons.push(...techs.slice(0, 3));
  const remaining = techs.length - icons.length;
  return { icons, remaining };
}

export const Route = createFileRoute("/")({
  component: PortfolioListPage,
  validateSearch: (search: Record<string, unknown>): { page?: number } => ({
    page: readPage(search.page),
  }),
});

function PortfolioListPage() {
  const navigate = useNavigate();
  const isAdmin = getIsAdmin();
  const {
    data: portfolios = [],
    isLoading: loading,
    isError,
    refetch,
  } = useQuery({
    queryKey: portfolioKeys.all,
    queryFn: fetchAllPortfolios,
    staleTime: 0,
  });

  const pages = Math.max(1, Math.ceil(portfolios.length / 9));
  const page = Math.min(Route.useSearch().page ?? 1, pages);

  return (
    <div className="stage">
      <main className="portfolio-list">
        <div className="hero">
          <div>
            <h1>포트폴리오</h1>
            {!loading && !isError && <p>{portfolios.length}개의 프로젝트</p>}
          </div>
          <div className="actions">
            {isAdmin && (
              <Link className="btn alt" to="/admin">
                관리자 대시보드
                <VisitBadge />
              </Link>
            )}
            {isAdmin && (
              <Link
                className="btn"
                to="/portfolio/add"
                search={{ edit: undefined }}
              >
                <Plus size={18} aria-hidden />
                추가하기
              </Link>
            )}
          </div>
        </div>
        {loading ? (
          <StateCard busy>불러오는 중...</StateCard>
        ) : isError ? (
          <StateCard retry={() => void refetch()}>
            포트폴리오를 불러오지 못했습니다.
          </StateCard>
        ) : !portfolios.length ? (
          <StateCard>등록된 포트폴리오가 없습니다.</StateCard>
        ) : (
          <ul className="project-grid">
            {portfolios.slice((page - 1) * 9, page * 9).map((item) => {
              const { icons, remaining } = getTechSummary(item.techs);
              return (
                <li key={item.id}>
                  <Link
                    className="project card"
                    to="/portfolio/$id"
                    params={{ id: item.id }}
                    search={{ page: page > 1 ? page : undefined }}
                    state={{ fromPortfolioList: true }}
                  >
                    <Thumbnail item={item} />
                    <h2>{item.title}</h2>
                    {item.description && (
                      <p className="line-clamp-3">{item.description}</p>
                    )}
                    <div className="project-foot">
                      <div className="flex items-center flex-wrap gap-2">
                        {icons.map((t) => (
                          <span key={t.name} title={t.name}>
                            <TechIcon
                              name={t.name}
                              src={t.icon}
                              className="size-6"
                            />
                          </span>
                        ))}
                        {remaining > 0 && (
                          <span className="count">+{remaining}</span>
                        )}
                      </div>
                      <span className="more">
                        자세히 보기 <ArrowRight size={16} aria-hidden />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        <Pagination
          page={page}
          pages={pages}
          onPage={(n) =>
            void navigate({
              to: "/",
              search: { page: n === 1 ? undefined : n },
            })
          }
        />
      </main>
    </div>
  );
}
