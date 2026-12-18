import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "#/lib/api";

const unreadKey = ["unreadVisits"] as const;

/** 목록과 관리 탭에서 같은 캐시를 구독한다. 전체 접속 기록 대신 건수만 주기적으로 받는다. */
export function VisitBadge() {
  const { data } = useQuery({
    queryKey: unreadKey,
    queryFn: () => request<{ count: number }>("/admin/unread"),
    refetchInterval: 10000,
    retry: 1,
  });
  if (!data?.count) return null;
  return (
    <span
      className="visit-badge"
      role="status"
      aria-label={`새 접속 ${data.count}건`}
    >
      +{data.count}
    </span>
  );
}

/** 첫 페이지를 실제로 볼 때만 읽음 처리한다. 탭을 닫아 두거나 과거 페이지를 보는 동안의 알림은 남긴다. */
export function useReadVisits(through: number | undefined) {
  const client = useQueryClient();
  useEffect(() => {
    if (!through) return;
    const mark = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        await request("/admin/read", {
          method: "POST",
          body: JSON.stringify({ through }),
        });
        await client.invalidateQueries({ queryKey: unreadKey });
      } catch {
        // 일시적인 오류에는 미확인 건수를 유지하고 다시 창을 활성화했을 때 재시도한다.
      }
    };
    void mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [client, through]);
}
