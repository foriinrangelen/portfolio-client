import type { KeyboardEvent, PointerEvent } from "react";

// 마우스는 브라우저의 기본 드래그를 사용하고 터치에서는 손잡이에 포인터를 고정한다.
export function reorderHandle(
  index: number,
  count: number,
  move: (to: number) => void,
  start: () => void,
  hover: (to: number | null) => void,
  reset: () => void,
) {
  function destination(e: PointerEvent<HTMLElement>) {
    const row = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-order-index]");
    return row ? Number(row.dataset.orderIndex) : null;
  }
  return {
    tabIndex: 0,
    onKeyDown(e: KeyboardEvent) {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const to = index + (e.key === "ArrowUp" ? -1 : 1);
      if (to >= 0 && to < count) move(to);
    },
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.pointerType === "mouse" || !e.isPrimary) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.startY = String(e.clientY);
      start();
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (
        e.pointerType === "mouse" ||
        !e.currentTarget.hasPointerCapture(e.pointerId)
      )
        return;
      if (e.clientY < 64) window.scrollBy(0, -16);
      else if (e.clientY > window.innerHeight - 64) window.scrollBy(0, 16);
      hover(destination(e));
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      if (
        e.pointerType === "mouse" ||
        !e.currentTarget.hasPointerCapture(e.pointerId)
      )
        return;
      const to = destination(e);
      // 손잡이를 탭한 경우 드롭 영역이 나타나면서 행이 밀려도 순서는 유지한다.
      if (
        Math.abs(e.clientY - Number(e.currentTarget.dataset.startY)) > 5 &&
        to !== null &&
        to !== index
      )
        move(to);
      reset();
    },
    onPointerCancel(e: PointerEvent<HTMLElement>) {
      if (e.pointerType !== "mouse") reset();
    },
  };
}
