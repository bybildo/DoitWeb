import { useId } from "react";
import { FlameStatus } from "@api/dtos";

type Props = {
  status: FlameStatus;
  className?: string;
};

const PALETTE: Record<FlameStatus, [string, string, string]> = {
  [FlameStatus.None]: ["#d1d5db", "#9ca3af", "transparent"],
  [FlameStatus.Spark]: ["#FDE047", "#F59E0B", "#FFFBEB"],
  [FlameStatus.Flame]: ["#FB923C", "#DC2626", "#FEF08A"],
  [FlameStatus.MaxFlame]: ["#C084FC", "#6D28D9", "#F3E8FF"],
  [FlameStatus.Frozen]: ["#7DD3FC", "#0284C7", "#F0F9FF"],
};

const GLOW: Partial<Record<FlameStatus, string>> = {
  [FlameStatus.Spark]: "drop-shadow(0 0 3px rgba(250,204,21,.55))",
  [FlameStatus.Flame]: "drop-shadow(0 0 4px rgba(239,68,68,.55))",
  [FlameStatus.MaxFlame]: "drop-shadow(0 0 5px rgba(168,85,247,.75))",
  [FlameStatus.Frozen]: "drop-shadow(0 0 4px rgba(56,189,248,.6))",
};

const OUTER =
  "M12 2c1 3.2 3.4 4.4 5.2 7 1.7 2.4 2.3 4.1 2.3 6 0 3.6-3.4 7-7.5 7s-7.5-3.4-7.5-7c0-2.1.8-3.7 2-5 .4 1 1 1.7 1.8 2C7.6 8.5 9.6 4.6 12 2z";
const INNER =
  "M12 11.5c.6 2 3.2 3.2 3.2 5.6 0 1.9-1.4 3.4-3.2 3.4s-3.2-1.5-3.2-3.4c0-1.4.6-2.3 1.3-3.1.3.8.9 1.2 1.4 1.3-.2-1.4-.1-2.7.5-3.8z";

export default function FlameIcon({ status, className = "" }: Props) {
  const id = useId().replace(/:/g, "");
  const [top, bottom, inner] = PALETTE[status];

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={{ filter: GLOW[status] }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
      </defs>
      <path d={OUTER} fill={`url(#${id})`} />
      <path d={INNER} fill={inner} />
      {status === FlameStatus.Frozen && (
        <g stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.9">
          <path d="M12 5.5v5M9.8 8h4.4M10.4 6.4l3.2 3.2M13.6 6.4l-3.2 3.2" />
        </g>
      )}
    </svg>
  );
}