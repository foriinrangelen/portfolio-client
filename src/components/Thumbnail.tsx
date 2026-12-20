import { useQuery } from "@tanstack/react-query";
import { request } from "#/lib/api";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import type { PortfolioSummary } from "#/data/portfolios";
import { Button } from "./UI";

export function Thumbnail({ item }: { item: PortfolioSummary }) {
  // 등록한 썸네일, 첫 섹션 이미지, 제목을 담은 기본 화면 순으로 표시한다.
  const image = useQuery({
    queryKey: ["portfolios", item.id, "thumbnail"],
    enabled: !!item.hasThumbnail,
    queryFn: () => request<{ src: string | null }>(`/portfolio/${encodeURIComponent(item.id)}/thumbnail`),
    staleTime: 300_000,
    retry: false,
  });
  const src = (item.hasThumbnail && image.data?.src) || item.thumbnail || item.sections?.find((s) => s.image)?.image;
  const [failed, setFailed] = useState("");
  return (
    <div className="thumb" aria-hidden="true">
      {src && src !== failed ? (
        <img src={src} alt="" onError={() => setFailed(src)} loading="lazy" />
      ) : (
        <div className="page-mini">
          <div className="mini-bar">
            <i />
            <i />
            <i />
          </div>
          <b>{item.title}</b>
          <span />
          <span />
          <div className="mini-grid">
            <i />
            <i />
            <i />
          </div>
        </div>
      )}
    </div>
  );
}
export function ThumbnailField({
  value,
  setValue,
  setReading,
}: {
  value: string;
  setValue: (s: string) => void;
  setReading: (v: boolean) => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // 카드 프레임을 채우도록 상단 기준으로 자른 뒤 WebP로 압축한다.
  async function select(file: File) {
    setError("");
    setBusy(true);
    setReading(true);
    try {
      if (file.size > 12000000) throw new Error();
      const img = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 540;
      const ctx = canvas.getContext("2d")!;
      const scale = Math.max(
        canvas.width / img.width,
        canvas.height / img.height,
      );
      ctx.drawImage(
        img,
        (canvas.width - img.width * scale) / 2,
        0,
        img.width * scale,
        img.height * scale,
      );
      img.close();
      const data = canvas.toDataURL("image/webp", 0.82);
      if (data.length > 450000) throw new Error();
      setValue(data);
    } catch {
      setError("12MB 이하의 다른 이미지로 다시 시도해 주세요.");
    } finally {
      setReading(false);
      setBusy(false);
    }
  }
  return (
    <div className="stack">
      <label className="field">
        페이지 썸네일
        <span className="file-choice">
          <input
            type="file"
            disabled={busy}
            accept="image/png,image/webp,image/jpeg"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void select(f);
              e.target.value = "";
            }}
          />
          <span className="btn upload full">
            <ImagePlus size={18} />
            {busy
              ? "이미지 처리 중..."
              : value
                ? "썸네일 변경"
                : "페이지 캡처 이미지 선택"}
          </span>
        </span>
      </label>
      {value ? (
        <div className="thumb-current">
          <img src={value} alt="페이지 썸네일 미리보기" />
          <Button variant="alt" disabled={busy} onClick={() => setValue("")}>
            제거
          </Button>
        </div>
      ) : (
        <small>
          16:9 권장 · 미등록 시 첫 섹션 이미지나 페이지 요약을 표시합니다.
        </small>
      )}
      {error && (
        <span className="error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
