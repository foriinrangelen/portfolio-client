import { useState } from "react";
import { GripVertical } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "#/lib/api";
import { portfolioKeys } from "#/lib/portfolioStore";
import type { PortfolioSummary } from "#/data/portfolios";
import { reorderHandle } from "./reorderHandle";
import { Thumbnail } from "./Thumbnail";

type Props = { items: PortfolioSummary[]; page: number; goTo: (page: number) => void };
const pageSize = 10;
/** 드래그와 키보드 이동 모두 전체 목록 인덱스를 사용한다. 10번째에서 11번째 이동도 같은 방식으로 저장한다. */
export function PortfolioOrder({ items, page, goTo }: Props) {
  const client = useQueryClient();
  const [drag, setDrag] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const reorder = useMutation({
    mutationFn: async ({ next }: { next: PortfolioSummary[]; dest: number }) =>
      request("/admin/order", {
        method: "PUT",
        body: JSON.stringify({ ids: next.map((p) => p.id) }),
      }),
    onSuccess: (_, { next, dest }) => {
      // 서버가 순서 전체를 저장한 뒤 방문자 목록과 공유하는 캐시를 갱신한다.
      client.setQueryData(portfolioKeys.all, next);
      const newPage = Math.floor(dest / pageSize) + 1;
      if (page !== newPage) goTo(newPage);
    },
    onError: () =>
      void client.invalidateQueries({
        queryKey: portfolioKeys.all,
        exact: true,
      }),
  });
  function move(from: number, dest: number) {
    if (reorder.isPending || from === dest || dest < 0 || dest >= items.length)
      return;
    const next = items.slice();
    const [item] = next.splice(from, 1);
    next.splice(dest, 0, item);
    reorder.mutate({ next, dest });
  }
  function reset() {
    setDrag(null);
    setTarget(null);
  }
  const start = (page - 1) * pageSize;
  // 페이지 경계에서는 이전 페이지 끝 또는 다음 페이지 첫 위치로 드롭한다.
  function dropProps(index: number) {
    return {
      "data-order-index": index,
      onDragOver(e: React.DragEvent) {
        if (drag === null) return;
        e.preventDefault();
        setTarget(index);
      },
      onDrop(e: React.DragEvent) {
        e.preventDefault();
        if (drag !== null) move(drag, index);
        reset();
      },
    };
  }
  function boundary(index: number, label: string) {
    if (drag === null || index < 0 || index >= items.length) return null;
    return (
      <div
        {...dropProps(index)}
        className={target === index ? "page-drop drop-target" : "page-drop"}
      >
        {label}
      </div>
    );
  }
  return (
    <>
      <p className="order-help" role="status">
        {reorder.isPending
          ? "순서 저장 중..."
          : reorder.isError
            ? "순서를 저장하지 못했습니다. 목록을 확인하고 다시 시도해 주세요."
            : reorder.isSuccess
              ? "포트폴리오 순서를 저장했습니다."
              : "왼쪽 손잡이를 드래그해 순서를 변경하세요."}
      </p>
      {boundary(start - 1, "이전 페이지 맨 끝으로 이동")}
      {items.slice(start, start + pageSize).map((p, i) => {
        const index = start + i;
        return (
          <div
            key={p.id}
            className={`admin-row order-row ${target === index ? "drop-target" : ""}`}
            {...dropProps(index)}
          >
            <span
              className="drag-handle"
              aria-label={p.title + " 순서 변경"}
              {...reorderHandle(
                index,
                items.length,
                (to) => move(index, to),
                () => setDrag(index),
                setTarget,
                reset,
              )}
              draggable={!reorder.isPending}
              title="드래그하여 순서 변경"
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", p.id);
                setDrag(index);
              }}
              onDragEnd={reset}
            >
              <GripVertical size={18} />
              {index + 1}
            </span>
            <Thumbnail item={p} />
            <div className="admin-title">
              <Link to="/portfolio/$id" params={{ id: p.id }}>
                {p.title}
              </Link>
              <small>{p.description}</small>
            </div>
            <div className="actions">
              <Link
                className="btn alt small"
                to="/portfolio/add"
                search={{ edit: p.id }}
              >
                수정
              </Link>
              <Link
                className="btn light small"
                to="/portfolio/$id"
                params={{ id: p.id }}
              >
                상세 · 삭제
              </Link>
            </div>
          </div>
        );
      })}
      {boundary(start + pageSize, "다음 페이지 맨 앞으로 이동")}
    </>
  );
}
