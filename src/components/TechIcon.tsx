import { TECH_CATALOG, techIconUrl } from "#/data/techCatalog";
const localIcons = new Map(
  TECH_CATALOG.map((tech) => [tech.name, techIconUrl(tech)]),
);
import { useState } from "react";

type Props = {
  src: string;
  name: string;
  color?: string;
  className?: string;
};

function getAbbreviation(name: string): string {
  if (name.length <= 3) return name;
  const parts = name.replace(/[.\-_/]/g, " ").split(/\s+/);
  if (parts.length >= 2) {
    return parts
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join("");
  }
  return name.slice(0, 2).toUpperCase();
}

export function TechIcon({
  src,
  name,
  color = "41539b",
  className = "h-8 w-8",
}: Props) {
  // 이전 프로젝트도 저장된 CDN 주소보다 로컬 파일을 우선한다. 미등록 기술만 원래 URL을 사용한다.
  const icon = localIcons.get(name) ?? src;
  const [failed, setFailed] = useState<string>();

  if (icon && failed !== icon) {
    return (
      <img
        src={icon}
        alt={name}
        className={`${className} shrink-0 object-contain`}
        onError={() => setFailed(icon)}
      />
    );
  }

  const abbr = getAbbreviation(name);

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0`}
      role="img"
      aria-label={name}
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5"
        fill={`#${color}22`}
        stroke={`#${color}88`}
        strokeWidth="0.8"
      />
      <text
        x="12"
        y="13"
        textAnchor="middle"
        dominantBaseline="central"
        fill={`#${color}`}
        fontSize="8"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {abbr}
      </text>
    </svg>
  );
}
