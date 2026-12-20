import { reorderHandle } from "#/components/reorderHandle";
import { ThumbnailField } from "#/components/Thumbnail";
import {
  Field,
  Button,
  PendingScreen,
  TopBar,
  StateCard,
} from "#/components/UI";
import {
  Trash2,
  X,
  GripVertical,
  FolderOpen,
  Search,
  Github,
  Globe,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { projectUrl } from "#/lib/projectUrl";
import { createFileRoute, Link, useBlocker } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CATEGORIES, TECH_CATALOG, techIconUrl } from "#/data/techCatalog";
import type { CatalogTech } from "#/data/techCatalog";
import { getIsAdmin } from "#/lib/auth";
import {
  generateId,
  fetchPortfolioById,
  savePortfolio,
  updatePortfolio,
  portfolioKeys,
} from "#/lib/portfolioStore";
import { MarkdownRenderer } from "#/components/MarkdownRenderer";
import { TechIcon } from "#/components/TechIcon";

export const Route = createFileRoute("/portfolio/add")({
  component: AddPortfolioPage,
  validateSearch: (search: Record<string, unknown>) => ({
    edit: (search.edit as string) || undefined,
  }),
});

/* ── Types ───────────────────────────────────────────────── */
type SelectedTech = { name: string; version: string; icon: string };

type SectionDraft = {
  id: string;
  title: string;
  body: string;
  image: string | null;
  fileName?: string;
  tab: "write" | "preview";
};

/* ── Helpers ─────────────────────────────────────────────── */
function confirmDiscard() {
  return window.confirm("저장하지 않은 변경사항이 사라집니다. 이동할까요?");
}
function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
function makeSection(): SectionDraft {
  return { id: uid(), title: "", body: "", image: null, tab: "write" };
}

/* ── Section Editor ──────────────────────────────────────── */
function SectionEditor({
  readDelta,
  section,
  index,
  total,
  onChange,
  onRemove,
  onMove,
  startTouch,
  hoverTouch,
  isSectionDragging,
  onDragStart,
  onDragEnd,
}: {
  readDelta: (delta: number) => void;
  section: SectionDraft;
  index: number;
  total: number;
  onChange: (u: Partial<SectionDraft>) => void;
  onRemove: () => void;
  startTouch: () => void;
  hoverTouch: (to: number | null) => void;
  onMove: (target: number) => void;
  isSectionDragging: boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);

  // 선택한 파일은 섹션 초안에서 미리 보고 프로젝트 저장 시 함께 전송한다.
  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    readDelta(1);
    reader.onloadend = () => readDelta(-1);
    reader.onerror = () => window.alert("이미지를 읽지 못했습니다.");
    reader.onload = (e) =>
      onChange({ image: e.target?.result as string, fileName: file.name });
    reader.readAsDataURL(file);
  }

  function handleDragEnter(e: React.DragEvent) {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.types.includes("Files")) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(e: React.DragEvent) {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    e.stopPropagation();
  }

  function handleDrop(e: React.DragEvent) {
    if (!e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div
      className={`card editor-section ${isSectionDragging ? "dragging" : ""}`}
    >
      {/* Header */}
      <div className="section-tools">
        <div
          draggable
          {...reorderHandle(
            index,
            total,
            onMove,
            startTouch,
            hoverTouch,
            onDragEnd,
          )}
          aria-label="섹션 순서 변경"
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          className="touch-none select-none flex h-9 w-6 shrink-0 cursor-grab items-center justify-center rounded text-gray-500 transition hover:bg-gray-200/60 hover:text-gray-500 active:cursor-grabbing"
          title="드래그하여 순서 변경"
        >
          <GripVertical size={18} aria-hidden />
        </div>
        <span className="badge">{index + 1}</span>
        <input
          className="input section-title"
          value={section.title}
          onChange={(e) => onChange({ title: e.target.value })}
          aria-label="섹션 제목"
          placeholder="섹션 제목 (예: 트러블슈팅, 아키텍처, 성과)"
        />

        <div className="segment" role="group" aria-label="섹션 보기 방식">
          {(["write", "preview"] as const).map((t) => (
            <button
              type="button"
              key={t}
              aria-pressed={section.tab === t}
              onClick={() => onChange({ tab: t })}
            >
              {t === "write" ? "작성" : "미리보기"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {total > 1 && (
            <button
              type="button"
              onClick={onRemove}
              className="remove-tool"
              aria-label="섹션 삭제"
            >
              <Trash2 size={24} aria-hidden />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="panel-body stack">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            handleFile(file);
            e.target.value = "";
          }}
        />

        {section.image ? (
          <div
            className="group relative overflow-hidden rounded-xl border border-gray-100 bg-gray-50/60"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <img
              src={section.image}
              alt={section.title || "섹션 이미지"}
              className="w-full object-contain bg-white"
            />
            {isDragging && (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--primary)]/20 backdrop-blur-sm">
                <div className="rounded-xl bg-white/90 px-6 py-3 shadow-lg">
                  <p className="text-[14px] font-semibold text-[var(--primary)]">
                    이미지를 놓아주세요
                  </p>
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2 p-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="btn alt small"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M2.5 4.5h11v9h-11z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5.2 9.6l2-2 2.2 2.2 1.3-1.3 2.1 2.1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                변경
              </button>
              <button
                type="button"
                onClick={() => onChange({ image: null, fileName: undefined })}
                className="btn danger small"
              >
                <Trash2 size={20} aria-hidden /> 삭제
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`btn full upload ${isDragging ? "over" : ""}`}
          >
            <FolderOpen size={20} aria-hidden />
            {isDragging
              ? "여기에 놓아주세요"
              : "이미지를 드래그하거나 클릭하여 업로드"}
          </button>
        )}
        <span className="filename">
          {section.fileName || (!section.image && "PNG, JPG, GIF, WebP")}
        </span>

        {section.tab === "write" ? (
          <label className="field">
            본문
            <textarea
              value={section.body}
              onChange={(e) => onChange({ body: e.target.value })}
              placeholder="마크다운으로 내용을 작성하세요..."
              rows={10}
              className="section-text"
            />
          </label>
        ) : (
          <div className="min-h-[160px] rounded-xl border border-gray-100 bg-gray-50/50 px-5 py-4">
            {section.body.trim() ? (
              <MarkdownRenderer content={section.body} />
            ) : (
              <p className="text-sm text-gray-500">
                미리보기가 여기에 표시됩니다.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Section Minimap ──────────────────────────────────────── */
function SectionMinimap({
  sections,
  activeIdx,
  onReorder,
  onScrollTo,
}: {
  sections: SectionDraft[];
  activeIdx: number;
  onReorder: (from: number, to: number) => void;
  onScrollTo: (idx: number) => void;
}) {
  const [mDrag, setMDrag] = useState<number | null>(null);
  const [mOver, setMOver] = useState<number | null>(null);

  if (sections.length < 2) return null;

  function onTileDragOver(e: React.DragEvent, idx: number) {
    if (!e.dataTransfer.types.includes("application/minimap-drag")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const rect = e.currentTarget.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    const target = e.clientY < mid ? idx : idx + 1;
    if (target !== mOver) setMOver(target);
  }

  function onTileDrop(e: React.DragEvent) {
    e.preventDefault();
    if (mDrag != null && mOver != null) {
      const to = mOver > mDrag ? mOver - 1 : mOver;
      if (to !== mDrag) onReorder(mDrag, to);
    }
    setMDrag(null);
    setMOver(null);
  }

  return (
    <div className="card p-3 max-h-[75dvh] overflow-y-auto">
      <div className="flex flex-col gap-2">
        {sections.map((s, i) => {
          const active = activeIdx === i;
          const dragging = mDrag === i;
          const showLine =
            mDrag != null &&
            mOver === i &&
            mOver !== mDrag &&
            mOver !== mDrag + 1;
          return (
            <div key={s.id}>
              <div
                className={`rounded-full transition-all duration-150 ${showLine ? "mb-2 h-[3px] bg-[var(--primary)]" : "h-0"}`}
              />
              <button
                type="button"
                draggable
                onClick={() => onScrollTo(i)}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("application/minimap-drag", String(i));
                  requestAnimationFrame(() => setMDrag(i));
                }}
                onDragOver={(e) => onTileDragOver(e, i)}
                onDrop={onTileDrop}
                onDragEnd={() => {
                  setMDrag(null);
                  setMOver(null);
                }}
                className={`flex h-16 w-16 cursor-grab flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-150 active:cursor-grabbing ${
                  dragging
                    ? "scale-90 border-2 border-dashed border-[var(--primary)] opacity-40"
                    : active
                      ? "bg-[var(--primary)] text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-[var(--primary-50)]"
                }`}
                title={s.title || `섹션 ${i + 1}`}
              >
                {/* 미니맵 숫자 */}
                <span className="text-sm font-bold leading-none">{i + 1}</span>
                {s.title && !dragging && (
                  // 미니맵 타이틀
                  <span
                    className={`w-full truncate px-1.5 text-center text-[10px] font-medium leading-tight ${active ? "text-white/70" : "text-gray-400"}`}
                  >
                    {s.title}
                  </span>
                )}
              </button>
            </div>
          );
        })}
        {mDrag != null && (
          <div
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes("application/minimap-drag"))
                return;
              e.preventDefault();
              if (mOver !== sections.length) setMOver(sections.length);
            }}
            onDrop={onTileDrop}
            className="min-h-[10px]"
          >
            <div
              className={`rounded-full transition-all duration-150 ${mOver === sections.length && mOver !== (mDrag ?? -1) + 1 ? "h-[3px] bg-[var(--primary)]" : "h-0"}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────────────── */
function AddPortfolioPage() {
  const { edit } = Route.useSearch();
  return <PortfolioEditor key={edit ?? "new"} />;
}
function PortfolioEditor() {
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const { edit: editId } = Route.useSearch();
  const isEditMode = !!editId;

  const {
    data: editTarget,
    isLoading: loadingEdit,
    refetch,
  } = useQuery({
    queryKey: portfolioKeys.detail(editId ?? ""),
    queryFn: () => fetchPortfolioById(editId!),
    enabled: !!editId,
    staleTime: 1000 * 60 * 5,
  });

  // Basic info
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [reading, setReading] = useState(false);
  const [github, setGithub] = useState("");
  const [selectedTechs, setSelectedTechs] = useState<SelectedTech[]>([]);
  const [techSearch, setTechSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("전체");
  const [sections, setSections] = useState<SectionDraft[]>([makeSection()]);
  const [formReady, setFormReady] = useState(!isEditMode);
  const sectionElRefs = useRef(new Map<string, HTMLDivElement>());
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    if (!getIsAdmin()) {
      navigate({ to: "/" });
      return;
    }
  }, [navigate]);

  useEffect(() => {
    // 백그라운드 재조회가 작성 중인 내용을 덮어쓰지 않도록 초기값은 한 번만 채운다.
    if (!editTarget || formReady) return;
    setTitle(editTarget.title);
    setDescription(editTarget.description ?? "");
    setUrl(editTarget.url ?? "");
    setThumbnail(editTarget.thumbnail ?? "");
    setGithub(editTarget.github ?? "");
    setSelectedTechs(editTarget.techs ?? []);
    if (editTarget.sections && editTarget.sections.length > 0) {
      setSections(
        editTarget.sections.map((s) => ({
          id: s.id,
          title: s.title,
          body: s.body,
          image: s.image ?? null,
          tab: "write" as const,
        })),
      );
    } else if (editTarget.body || editTarget.detail) {
      setSections([
        {
          id: uid(),
          title: "",
          body: editTarget.body || editTarget.detail,
          image: null,
          tab: "write" as const,
        },
      ]);
    }
    setFormReady(true);
  }, [editTarget, formReady]);

  const [filesPending, setFilesPending] = useState(0);
  const [checkLinks, setCheckLinks] = useState(false);
  const site = projectUrl(url);
  const repo = projectUrl(github);
  const draft = useMemo(() => ({
    title, description, url, github, thumbnail, selectedTechs, sections,
  }), [title, description, url, github, thumbnail, selectedTechs, sections]);
  const [initial, setInitial] = useState<typeof draft | null>(null);
  useEffect(() => {
    if (formReady && !initial) setInitial(draft);
  }, [formReady, initial, draft]);
  const dirty = reading || filesPending > 0 || !!initial && (
    title !== initial.title || description !== initial.description ||
    url !== initial.url || github !== initial.github || thumbnail !== initial.thumbnail ||
    JSON.stringify(selectedTechs) !== JSON.stringify(initial.selectedTechs) ||
    sections.length !== initial.sections.length || sections.some((s, i) => {
      const old = initial.sections[i];
      return old.id !== s.id || old.title !== s.title || old.body !== s.body || old.image !== s.image;
    })
  );

  const sectionIdsKey = sections.map((s) => s.id).join(",");
  useEffect(() => {
    // 화면에 들어온 섹션 ID를 현재 순서와 대조해 미니맵 위치를 갱신한다.
    const ids = sectionIdsKey.split(",");
    const refs = sectionElRefs.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-section-id");
            if (id) {
              const idx = ids.indexOf(id);
              if (idx !== -1) setActiveSection(idx);
            }
          }
        }
      },
      { threshold: 0.15, rootMargin: "-15% 0px -55% 0px" },
    );
    refs.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIdsKey]);

  const filteredTechs = useMemo(
    () =>
      TECH_CATALOG.filter((t) => {
        const matchCat =
          activeCategory === "전체" || t.category === activeCategory;
        const matchQ =
          !techSearch ||
          t.name.toLowerCase().includes(techSearch.toLowerCase()) ||
          t.category.toLowerCase().includes(techSearch.toLowerCase()) ||
          t.slug.includes(techSearch.toLowerCase().replace(/\s/g, "")) ||
          (t.name === "Claude Code" &&
            "클로드코드".includes(techSearch.replace(/\s/g, ""))) ||
          (t.name === "Codex" && "코덱스".includes(techSearch));
        return matchCat && matchQ;
      }),
    [techSearch, activeCategory],
  );

  function isSelected(t: CatalogTech) {
    return selectedTechs.some((s) => s.name === t.name);
  }
  function toggleTech(t: CatalogTech) {
    if (isSelected(t)) {
      setSelectedTechs((p) => p.filter((s) => s.name !== t.name));
    } else {
      setSelectedTechs((p) => [
        ...p,
        { name: t.name, version: t.version, icon: techIconUrl(t) },
      ]);
    }
  }
  function updateVersion(name: string, v: string) {
    setSelectedTechs((p) =>
      p.map((s) => (s.name === name ? { ...s, version: v } : s)),
    );
  }
  function removeTech(name: string) {
    setSelectedTechs((p) => p.filter((s) => s.name !== name));
  }

  function updateSection(id: string, updates: Partial<SectionDraft>) {
    setSections((p) => p.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }
  function removeSection(id: string) {
    setSections((p) => p.filter((s) => s.id !== id));
  }
  function addSection() {
    setSections((p) => [...p, makeSection()]);
  }

  // 드래그와 키보드 이동이 같은 순서를 사용하도록 한 곳에서 배열을 갱신한다.
  function moveSection(from: number, to: number) {
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  function scrollToSection(idx: number) {
    const id = sections[idx]?.id;
    if (!id) return;
    const el = sectionElRefs.current.get(id);
    el?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "center",
    });
  }

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  function handleSectionDragStart(e: React.DragEvent, idx: number) {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("application/section-drag", String(idx));
    setDragIdx(idx);
  }

  function handleSectionDragOver(e: React.DragEvent, idx: number) {
    if (!e.dataTransfer.types.includes("application/section-drag")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const target = dragIdx !== null && idx > dragIdx ? idx + 1 : idx;
    if (target !== overIdx) setOverIdx(target);
    const edge = 80;
    const speed = 14;
    if (e.clientY < edge) window.scrollBy(0, -speed);
    else if (e.clientY > window.innerHeight - edge) window.scrollBy(0, speed);
  }

  // 마지막 드래그 이벤트의 상태와 무관하게 놓은 섹션의 순번을 사용한다.
  function handleSectionDrop(e: React.DragEvent, to: number) {
    if (!e.dataTransfer.types.includes("application/section-drag")) return;
    e.preventDefault();
    if (dragIdx !== null && dragIdx !== to) moveSection(dragIdx, to);
    setDragIdx(null);
    setOverIdx(null);
  }

  function handleSectionDragEnd() {
    setDragIdx(null);
    setOverIdx(null);
  }

  // 편집기 전용 탭과 파일명은 제외하고, 이미지 단독 섹션과 기존 본문을 보존해 저장한다.
  const saveMutation = useMutation({
    mutationFn: async () => {
      const cleanSections = sections
        .filter((s) => s.title.trim() || s.body.trim() || s.image)
        .map(({ id: sid, title: stitle, body, image }) => ({
          id: sid,
          title: stitle,
          body,
          image: image ?? undefined,
        }));
      const combinedBody = cleanSections.map((s) => s.body).join("\n\n");
      const portfolio = {
        title: title.trim(),
        description: description.trim(),
        detail: "",
        body: combinedBody,
        sections: cleanSections.length ? cleanSections : undefined,
        techs: selectedTechs,
        url: site!,
        thumbnail: thumbnail || undefined,
        github: repo || undefined,
      };
      if (isEditMode && editTarget) {
        await updatePortfolio({ ...portfolio, id: editTarget.id });
        return editTarget.id;
      } else {
        const newId = generateId(title);
        await savePortfolio({ ...portfolio, id: newId });
        return newId;
      }
    },
    onSuccess: (savedId) => {
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      queryClient.invalidateQueries({
        queryKey: portfolioKeys.detail(savedId),
      });
      return navigate({ to: "/portfolio/$id", params: { id: savedId }, ignoreBlocker: true });
    },
  });

  const saving = saveMutation.isPending;
  useEffect(() => {
    function beforeLogout(event: Event) {
      if (saving || (dirty && !confirmDiscard())) event.preventDefault();
    }
    window.addEventListener("before-logout", beforeLogout);
    return () => window.removeEventListener("before-logout", beforeLogout);
  }, [saving, dirty]);
  useBlocker({
    enableBeforeUnload: dirty || saving,
    shouldBlockFn: () => saving || (dirty && !confirmDiscard()),
  });
  const cannotSave = reading || filesPending > 0 || !title.trim() || saveMutation.isPending;
  function handleSave() {
    if (cannotSave) return;
    setCheckLinks(true);
    if (site === null || repo === null) {
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>('.editor input[aria-invalid="true"]')?.focus());
      return;
    }
    saveMutation.mutate();
  }

  if (isEditMode && loadingEdit) return <PendingScreen />;
  if (isEditMode && !editTarget)
    return (
      <div className="stage">
        <TopBar />
        <main className="wrap pt-6">
          <StateCard retry={() => void refetch()}>
            수정할 프로젝트를 불러오지 못했습니다.
          </StateCard>
        </main>
      </div>
    );
  const saveError = saveMutation.isError ? (
    <div role="alert" className="notice bad">
      저장하지 못했습니다. 섹션 제목과 GitHub 주소를 확인한 뒤 다시 시도해
      주세요.
    </div>
  ) : null;
  return (
    <div className="stage editor">
      <TopBar sticky>
        <h1>{isEditMode ? "포트폴리오 수정" : "포트폴리오 추가"}</h1>
        <Button
          onClick={handleSave}
          disabled={cannotSave}
          busy={saveMutation.isPending}
        >
          {saveMutation.isPending
            ? "저장 중..."
            : isEditMode
              ? "수정 완료"
              : "저장하기"}
        </Button>
      </TopBar>
      {saveError && <div className="wrap save-alert">{saveError}</div>}
      <main className="wrap" inert={saveMutation.isPending}>
        <div className="editor-layout">
          <div className="stack editor-settings">
            {/* ── 기본 정보 ── */}
            <section className="card panel-body stack">
              <h2>기본 정보</h2>
              <Field
                label="프로젝트 제목 *"
                aria-required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="프로젝트 제목 *"
              />
              <Field
                label="한 줄 소개"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="한 줄 소개 (카드에 표시됩니다)"
              />
              <Field
                label="사이트 URL"
                type="url"
                icon={<Globe className="icon" aria-hidden />}
                error={checkLinks && site === null ? "올바른 사이트 주소를 입력해 주세요." : undefined}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="사이트 URL (https://...)"
              />
              <Field
                label="GitHub 저장소 URL"
                type="url"
                icon={<Github className="icon" aria-hidden />}
                error={checkLinks && repo === null ? "올바른 저장소 주소를 입력해 주세요." : undefined}
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="GitHub 저장소 URL (https://github.com/...)"
              />
              <ThumbnailField
                value={thumbnail}
                setValue={setThumbnail}
                setReading={setReading}
              />
            </section>
            <section className="card panel-body stack">
              <h2>기술 스택</h2>

              {/* 선택된 기술 */}
              {selectedTechs.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-gray-500">
                    선택된 기술{" "}
                    <span className="text-[var(--primary)]">
                      {selectedTechs.length}
                    </span>
                    개
                  </p>
                  <div className="selected-techs">
                    {selectedTechs.map((tech) => {
                      const cat = TECH_CATALOG.find(
                        (c) => c.name === tech.name,
                      );
                      return (
                        <div key={tech.name} className="tech selected-tech">
                          <TechIcon
                            src={tech.icon}
                            name={tech.name}
                            color={cat?.color ?? "41539b"}
                            className="h-7 w-7"
                          />
                          <span className="min-w-0 flex-1 text-sm font-semibold text-gray-800">
                            {tech.name}
                          </span>
                          <div className="version">
                            <span>v</span>
                            <input
                              type="text"
                              value={tech.version.replace(/^v/, "")}
                              onChange={(e) =>
                                updateVersion(
                                  tech.name,
                                  e.target.value ? `v${e.target.value}` : "",
                                )
                              }
                              placeholder="1.0"
                              aria-label={`${tech.name} 버전`}
                              className="w-14"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeTech(tech.name)}
                            className="remove-tool"
                            aria-label={`${tech.name} 삭제`}
                          >
                            <X size={22} aria-hidden />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 검색 */}
              <Field
                label="기술 검색"
                icon={<Search className="icon" aria-hidden />}
                value={techSearch}
                onChange={(e) => {
                  setTechSearch(e.target.value);
                  setActiveCategory("전체");
                }}
                placeholder="기술 검색..."
              />

              {/* 카테고리 */}
              {!techSearch && (
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className="category"
                      aria-pressed={activeCategory === cat}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {/* 기술 그리드 — 정사각형 타일 */}
              <div className="tech-library">
                {filteredTechs.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    검색 결과 없음
                  </p>
                ) : (
                  <div className="tech-grid">
                    {filteredTechs.map((tech) => {
                      const sel = isSelected(tech);
                      return (
                        <button
                          key={`${tech.name}-${tech.category}`}
                          type="button"
                          onClick={() => toggleTech(tech)}
                          className="tech-option"
                          aria-pressed={sel}
                        >
                          {sel && (
                            <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary)]">
                              <svg
                                viewBox="0 0 12 12"
                                className="h-3 w-3 text-white"
                                aria-hidden="true"
                              >
                                <path
                                  d="M2 6l3 3 5-5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                          )}
                          <TechIcon
                            src={techIconUrl(tech)}
                            name={tech.name}
                            color={tech.color}
                          />
                          <p className="tech-name">{tech.name}</p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* ── 섹션 목록 ── */}
          </div>
          <div className="flex min-w-0 gap-4">
            {sections.length >= 2 && (
              <div className="minimap sticky top-24 self-start">
                <SectionMinimap
                  sections={sections}
                  activeIdx={activeSection}
                  onReorder={moveSection}
                  onScrollTo={scrollToSection}
                />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <h2>내용 섹션</h2>
                <span className="count">{sections.length}개</span>
              </div>

              {sections.map((section, i) => {
                const showBefore =
                  dragIdx != null &&
                  overIdx === i &&
                  overIdx !== dragIdx &&
                  overIdx !== dragIdx + 1;
                return (
                  <div
                    key={section.id}
                    ref={(el) => {
                      if (el) sectionElRefs.current.set(section.id, el);
                      else sectionElRefs.current.delete(section.id);
                    }}
                    data-section-id={section.id}
                    data-order-index={i}
                    onDragOver={(e) => handleSectionDragOver(e, i)}
                    onDrop={(e) => handleSectionDrop(e, i)}
                  >
                    <div
                      className={`mx-6 rounded-full transition-all duration-200 ease-out ${showBefore ? "mb-3 h-[3px] bg-[var(--primary)]" : "h-0"}`}
                    />
                    <SectionEditor
                      readDelta={(delta) => setFilesPending(n => n + delta)}
                      section={section}
                      index={i}
                      total={sections.length}
                      onChange={(u) => updateSection(section.id, u)}
                      onRemove={() => removeSection(section.id)}
                      onMove={(to) => moveSection(i, to)}
                      startTouch={() => setDragIdx(i)}
                      hoverTouch={(to) =>
                        setOverIdx(to !== null && to > i ? to + 1 : to)
                      }
                      isSectionDragging={dragIdx === i}
                      onDragStart={(e) => handleSectionDragStart(e, i)}
                      onDragEnd={handleSectionDragEnd}
                    />
                  </div>
                );
              })}
              {dragIdx != null && (
                <div
                  onDragOver={(e) => {
                    if (
                      !e.dataTransfer.types.includes("application/section-drag")
                    )
                      return;
                    e.preventDefault();
                    if (overIdx !== sections.length)
                      setOverIdx(sections.length);
                    const edge = 80;
                    const speed = 14;
                    if (e.clientY > window.innerHeight - edge)
                      window.scrollBy(0, speed);
                  }}
                  onDrop={(e) => handleSectionDrop(e, sections.length - 1)}
                  className="min-h-[20px]"
                >
                  <div
                    className={`mx-6 rounded-full transition-all duration-200 ease-out ${overIdx === sections.length && overIdx !== dragIdx + 1 ? "h-[3px] bg-[var(--primary)]" : "h-0"}`}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={addSection}
                className="btn light full upload"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                  <path
                    d="M8 3v10M3 8h10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                섹션 추가하기
              </button>
            </div>
          </div>

          {/* 하단 저장 */}
        </div>
        <div className="actions justify-between py-6">
          <Link to="/" className="btn alt">
            취소
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={cannotSave}
            className="btn alt"
          >
            {saveMutation.isPending ? "저장 중..." : "저장하기"}
          </button>
        </div>
      </main>
    </div>
  );
}
