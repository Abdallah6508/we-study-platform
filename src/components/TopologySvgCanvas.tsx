"use client";

import React from "react";
import type {
  TopologyDeviceKind,
  TopologyNode,
  TopologySpec,
} from "@/types/practical";

const ZONE_STYLES: Record<
  NonNullable<NonNullable<TopologySpec["zones"]>[number]["tone"]>,
  { fill: string; stroke: string; labelFill: string }
> = {
  blue: {
    fill: "rgba(37, 99, 235, 0.06)",
    stroke: "rgba(37, 99, 235, 0.35)",
    labelFill: "#2563eb",
  },
  emerald: {
    fill: "rgba(16, 185, 129, 0.06)",
    stroke: "rgba(16, 185, 129, 0.38)",
    labelFill: "#059669",
  },
  amber: {
    fill: "rgba(245, 158, 11, 0.07)",
    stroke: "rgba(245, 158, 11, 0.42)",
    labelFill: "#d97706",
  },
  rose: {
    fill: "rgba(225, 29, 72, 0.06)",
    stroke: "rgba(225, 29, 72, 0.35)",
    labelFill: "#e11d48",
  },
  slate: {
    fill: "rgba(100, 116, 139, 0.07)",
    stroke: "rgba(100, 116, 139, 0.35)",
    labelFill: "#475569",
  },
};

const BADGE_TONES: Record<
  NonNullable<TopologyNode["badgeTone"]>,
  { bg: string; text: string }
> = {
  accent: { bg: "#0f6b63", text: "#ffffff" },
  success: { bg: "#059669", text: "#ffffff" },
  danger: { bg: "#dc2626", text: "#ffffff" },
  warn: { bg: "#d97706", text: "#ffffff" },
};

function DeviceIconSvg({ kind }: { kind: TopologyDeviceKind }) {
  switch (kind) {
    case "router":
      return (
        <g>
          <circle r={20} fill="#1d4ed8" stroke="#93c5fd" strokeWidth={2} />
          <path
            d="M-9 -6 L-3 0 L-9 6 M9 -6 L3 0 L9 6 M-6 -9 L0 -3 L6 -9 M-6 9 L0 3 L6 9"
            stroke="#ffffff"
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    case "isp":
    case "cloud":
      return (
        <g>
          <path
            d="M-18 8 C-24 8 -26 -1 -20 -4 C-20 -13 -9 -17 -2 -12 C3 -18 16 -16 18 -6 C25 -5 26 8 17 8 Z"
            fill={kind === "isp" ? "#b45309" : "#0284c7"}
            stroke="#fde68a"
            strokeWidth={1.8}
          />
          <text
            x={0}
            y={3}
            textAnchor="middle"
            fill="#ffffff"
            fontSize={9}
            fontWeight="bold"
          >
            {kind === "isp" ? "ISP" : "CLOUD"}
          </text>
        </g>
      );
    case "switch":
    case "l3switch":
      return (
        <g>
          <rect
            x={-22}
            y={-14}
            width={44}
            height={28}
            rx={5}
            fill={kind === "l3switch" ? "#0369a1" : "#0f766e"}
            stroke="#99f6e4"
            strokeWidth={1.8}
          />
          <path
            d="M-14 -5 L10 -5 M6 -8 L10 -5 L6 -2 M14 5 L-10 5 M-6 2 L-10 5 L-6 8"
            stroke="#ffffff"
            strokeWidth={1.9}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {kind === "l3switch" && <circle cx={0} cy={0} r={4} fill="#fde047" />}
        </g>
      );
    case "pc":
      return (
        <g>
          <rect
            x={-18}
            y={-15}
            width={36}
            height={23}
            rx={3}
            fill="#334155"
            stroke="#94a3b8"
            strokeWidth={1.8}
          />
          <rect
            x={-14}
            y={-11}
            width={28}
            height={15}
            rx={1.5}
            fill="#38bdf8"
            opacity={0.85}
          />
          <path d="M-7 8 L7 8 L10 14 L-10 14 Z" fill="#64748b" />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect
            x={-18}
            y={-14}
            width={36}
            height={28}
            rx={5}
            fill="#047857"
            stroke="#6ee7b7"
            strokeWidth={1.8}
          />
          <rect x={-12} y={-9} width={15} height={10} rx={1.5} fill="#d1fae5" />
          <rect x={6} y={-9} width={6} height={18} rx={2} fill="#ffffff" />
          <circle cx={-8} cy={6} r={1.8} fill="#ffffff" />
          <circle cx={-2} cy={6} r={1.8} fill="#ffffff" />
        </g>
      );
    case "server":
      return (
        <g>
          <rect
            x={-16}
            y={-19}
            width={32}
            height={38}
            rx={4}
            fill="#1e293b"
            stroke="#60a5fa"
            strokeWidth={1.8}
          />
          <line x1={-11} y1={-9} x2={11} y2={-9} stroke="#94a3b8" strokeWidth={2} />
          <line x1={-11} y1={0} x2={11} y2={0} stroke="#94a3b8" strokeWidth={2} />
          <line x1={-11} y1={9} x2={11} y2={9} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={9} cy={-13} r={2} fill="#34d399" />
          <circle cx={9} cy={-4} r={2} fill="#34d399" />
          <circle cx={9} cy={5} r={2} fill="#38bdf8" />
        </g>
      );
    case "attacker":
      return (
        <g>
          <rect
            x={-19}
            y={-15}
            width={38}
            height={24}
            rx={4}
            fill="#991b1b"
            stroke="#fca5a5"
            strokeWidth={1.8}
          />
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fill="#ffffff"
            fontSize={10}
            fontWeight="bold"
            fontFamily="monospace"
          >
            &gt;_
          </text>
          <path d="M-12 9 L12 9 L16 14 L-16 14 Z" fill="#dc2626" />
        </g>
      );
    case "firewall":
      return (
        <g>
          <rect
            x={-19}
            y={-16}
            width={38}
            height={32}
            rx={4}
            fill="#c2410c"
            stroke="#fdba74"
            strokeWidth={1.8}
          />
          <line x1={-19} y1={-5} x2={19} y2={-5} stroke="#fed7aa" strokeWidth={1.4} />
          <line x1={-19} y1={5} x2={19} y2={5} stroke="#fed7aa" strokeWidth={1.4} />
          <line x1={0} y1={-16} x2={0} y2={-5} stroke="#fed7aa" strokeWidth={1.4} />
          <line x1={-8} y1={-5} x2={-8} y2={5} stroke="#fed7aa" strokeWidth={1.4} />
          <line x1={8} y1={-5} x2={8} y2={5} stroke="#fed7aa" strokeWidth={1.4} />
          <line x1={0} y1={5} x2={0} y2={16} stroke="#fed7aa" strokeWidth={1.4} />
        </g>
      );
    case "controller":
      return (
        <g>
          <polygon
            points="0,-21 20,-10 20,10 0,21 -20,10 -20,-10"
            fill="#0f766e"
            stroke="#99f6e4"
            strokeWidth={2}
          />
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize={9.5}
            fontWeight="bold"
          >
            SDN
          </text>
        </g>
      );
    case "mikrotik":
      return (
        <g>
          <rect
            x={-22}
            y={-14}
            width={44}
            height={28}
            rx={6}
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth={2}
          />
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fill="#38bdf8"
            fontSize={10}
            fontWeight="bold"
            fontFamily="monospace"
          >
            MT
          </text>
        </g>
      );
  }
}

function getLinkStroke(style?: string): string {
  if (style === "trusted") return "#10b981";
  if (style === "wan") return "#d97706";
  if (style === "tunnel") return "#0d9488";
  if (style === "dashed") return "#3b82f6";
  if (style === "danger") return "#ef4444";
  return "#64748b";
}

export function TopologySvgCanvas({ topology }: { topology: TopologySpec }) {
  const vbW = topology.viewBoxWidth || 820;
  const vbH = topology.viewBoxHeight || 330;
  const nodeMap = new Map(topology.nodes.map((n) => [n.id, n]));

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className="h-auto w-full select-none"
      role="img"
      aria-label={topology.titleAr}
      direction="ltr"
    >
      <defs>
        <pattern
          id="topoGrid"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      <rect width={vbW} height={vbH} fill="url(#topoGrid)" rx={12} />

      {(topology.zones || []).map((z, idx) => {
        const st = ZONE_STYLES[z.tone || "blue"];
        return (
          <g key={`zone_${idx}`}>
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              rx={12}
              fill={st.fill}
              stroke={st.stroke}
              strokeWidth={1.4}
              strokeDasharray="6 4"
            />
            <text
              x={z.x + 10}
              y={z.y + 15}
              fill={st.labelFill}
              fontSize={10.5}
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {z.label}
            </text>
          </g>
        );
      })}

      {topology.links.map((lk, idx) => {
        const a = nodeMap.get(lk.from);
        const b = nodeMap.get(lk.to);
        if (!a || !b) return null;

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const curve = lk.curve || 0;
        const cx = mx + (-dy / len) * curve;
        const cy = my + (dx / len) * curve;

        const stroke = getLinkStroke(lk.style);
        const strokeWidth =
          lk.style === "tunnel"
            ? 3
            : lk.style === "trusted"
              ? 2.6
              : lk.style === "wan"
                ? 2.5
                : lk.style === "danger"
                  ? 2.3
                  : 2.2;
        const dash =
          lk.style === "tunnel"
            ? "8 5"
            : lk.style === "dashed"
              ? "5 4"
              : lk.style === "danger"
                ? "6 4"
                : undefined;

        const pathD =
          curve === 0
            ? `M ${a.x} ${a.y} L ${b.x} ${b.y}`
            : `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;

        return (
          <path
            key={`link_line_${idx}`}
            d={pathD}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
            strokeLinecap="round"
          />
        );
      })}

      {topology.nodes.map((node) => {
        const badgeStyle = node.badgeTone
          ? BADGE_TONES[node.badgeTone]
          : BADGE_TONES.accent;
        const boxWidth =
          Math.max(
            node.label.length,
            (node.ip || "").length * 0.85,
            (node.sublabel || "").length * 0.78
          ) *
            7 +
          12;

        return (
          <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
            {node.badge && (
              <g transform="translate(0, -31)">
                <rect
                  x={-node.badge.length * 3.1 - 6}
                  y={-8}
                  width={node.badge.length * 6.2 + 12}
                  height={15}
                  rx={7}
                  fill={badgeStyle.bg}
                />
                <text
                  x={0}
                  y={2.5}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight="700"
                  fill={badgeStyle.text}
                >
                  {node.badge}
                </text>
              </g>
            )}

            <DeviceIconSvg kind={node.kind} />

            <rect
              x={-boxWidth / 2}
              y={22}
              width={boxWidth}
              height={node.sublabel ? 41 : node.ip ? 29 : 16}
              rx={5}
              fill="var(--bg-surface)"
              fillOpacity={0.88}
            />

            <text
              x={0}
              y={33}
              textAnchor="middle"
              fontSize={11}
              fontWeight="800"
              fill="var(--text-primary)"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {node.label}
            </text>

            {node.ip && (
              <text
                x={0}
                y={45}
                textAnchor="middle"
                fontSize={9.2}
                fontWeight="700"
                fill="var(--accent)"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                {node.ip}
              </text>
            )}

            {node.sublabel && (
              <text
                x={0}
                y={node.ip ? 57 : 45}
                textAnchor="middle"
                fontSize={8.3}
                fontWeight="500"
                fill="var(--text-secondary)"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                {node.sublabel}
              </text>
            )}
          </g>
        );
      })}

      {topology.links.map((lk, idx) => {
        const a = nodeMap.get(lk.from);
        const b = nodeMap.get(lk.to);
        if (!a || !b) return null;
        if (!lk.fromIf && !lk.toIf && !lk.label) return null;

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const curve = lk.curve || 0;
        const cx = mx + -uy * curve;
        const cy = my + ux * curve;

        const pt = (t: number) => ({
          x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x,
          y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y,
        });

        const stroke = getLinkStroke(lk.style);
        const isMostlyVertical = Math.abs(uy) > 0.65;
        const isMostlyHorizontal = Math.abs(ux) > 0.72;

        const fromT = Math.min(
          0.32,
          Math.max(0.22, (isMostlyVertical && uy > 0 ? 64 : 46) / len)
        );
        const toT = Math.max(
          0.68,
          Math.min(0.78, 1 - (isMostlyVertical && uy < 0 ? 64 : 46) / len)
        );
        const pFrom = pt(fromT);
        const pTo = pt(toT);
        const pMid = pt(0.5);

        const fromOffX = isMostlyVertical ? 34 : 0;
        const fromOffY = isMostlyHorizontal ? -13 : 0;
        const toOffX = isMostlyVertical ? 34 : 0;
        const toOffY = isMostlyHorizontal ? -13 : 0;
        const midOffX = isMostlyVertical ? -42 : 0;
        const midOffY =
          curve !== 0
            ? curve > 0
              ? 13
              : -13
            : isMostlyHorizontal
              ? lk.fromIf || lk.toIf
                ? 15
                : -13
              : 0;

        return (
          <g key={`link_lbl_${idx}`}>
            {lk.fromIf && len >= 115 && (
              <g transform={`translate(${pFrom.x + fromOffX}, ${pFrom.y + fromOffY})`}>
                <rect
                  x={-lk.fromIf.length * 2.85 - 4}
                  y={-7.5}
                  width={lk.fromIf.length * 5.7 + 8}
                  height={14}
                  rx={4}
                  fill="var(--bg-surface)"
                  stroke={stroke}
                  strokeWidth={0.95}
                />
                <text
                  x={0}
                  y={2.5}
                  textAnchor="middle"
                  fontSize={8.2}
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fill="var(--text-primary)"
                >
                  {lk.fromIf}
                </text>
              </g>
            )}

            {lk.toIf && len >= 115 && (
              <g transform={`translate(${pTo.x + toOffX}, ${pTo.y + toOffY})`}>
                <rect
                  x={-lk.toIf.length * 2.85 - 4}
                  y={-7.5}
                  width={lk.toIf.length * 5.7 + 8}
                  height={14}
                  rx={4}
                  fill="var(--bg-surface)"
                  stroke={stroke}
                  strokeWidth={0.95}
                />
                <text
                  x={0}
                  y={2.5}
                  textAnchor="middle"
                  fontSize={8.2}
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fill="var(--text-primary)"
                >
                  {lk.toIf}
                </text>
              </g>
            )}

            {lk.label && (
              <g transform={`translate(${pMid.x + midOffX}, ${pMid.y + midOffY})`}>
                <rect
                  x={-lk.label.length * 3.05 - 6}
                  y={-8.5}
                  width={lk.label.length * 6.1 + 12}
                  height={16}
                  rx={8}
                  fill="var(--bg-surface)"
                  stroke={stroke}
                  strokeWidth={1.1}
                />
                <text
                  x={0}
                  y={2.5}
                  textAnchor="middle"
                  fontSize={8.8}
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, monospace"
                  fill={stroke}
                >
                  {lk.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
