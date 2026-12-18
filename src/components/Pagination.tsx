import { ChevronLeft, ChevronRight } from "lucide-react";
export function readPage(value: unknown) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 1 ? n : undefined;
}
export function Pagination({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (n: number) => void;
}) {
  if (pages < 2) return null;
  // 현재 페이지를 중심으로 최대 다섯 번호를 표시하고 양 끝에서는 범위를 고정한다.
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  return (
    <nav className="pagination" aria-label="페이지 선택">
      <button
        type="button"
        aria-label="이전 페이지"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        <ChevronLeft size={18} />
      </button>
      {Array.from({ length: Math.min(5, pages) }, (_, i) => start + i).map(
        (n) => (
          <button
            type="button"
            key={n}
            aria-current={page === n ? "page" : undefined}
            onClick={() => onPage(n)}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="다음 페이지"
        disabled={page === pages}
        onClick={() => onPage(page + 1)}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
