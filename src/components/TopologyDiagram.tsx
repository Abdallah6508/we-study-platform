"use client";

import React, { useEffect, useState } from "react";
import { Maximize2, Network, Table2, X } from "lucide-react";
import { BidiText } from "@/components/BidiText";
import type {
  AddressingRow,
  TopologyDeviceKind,
  TopologyNode,
  TopologySpec,
} from "@/types/practical";

const ZONE_STYLES: Record<
  NonNullable<NonNullable<TopologySpec["zones"]>[number]["tone"]>,
  { fill: string; stroke: string; labelFill: string }
> = {
  blue: { fill: "rgba(37, 99, 235, 0.06)", stroke: "rgba(37, 99, 235, 0.35)", labelFill: "#2563eb" },
  emerald: { fill: "rgba(16, 185, 129, 0.06)", stroke: "rgba(16, 185, 129, 0.38)", labelFill: "#059669" },
  amber: { fill: "rgba(245, 158, 11, 0.07)", stroke: "rgba(245, 158, 11, 0.42)", labelFill: "#d97706" },
  rose: { fill: "rgba(225, 29, 72, 0.06)", stroke: "rgba(225, 29, 72, 0.35)", labelFill: "#e11d48" },
  slate: { fill: "rgba(100, 116, 139, 0.07)", stroke: "rgba(100, 116, 139, 0.35)", labelFill: "#475569" },
};

const BADGE_TONES: Record<
  NonNullable<TopologyNode["badgeTone"]>,
  { bg: string; text: string }
> = {
  accent: { bg: "#2563eb", text: "#ffffff" },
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
          <path d="M-9 -6 L-3 0 L-9 6 M9 -6 L3 0 L9 6 M-6 -9 L0 -3 L6 -9 M-6 9 L0 3 L6 9" stroke="#ffffff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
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
          <text x={0} y={3} textAnchor="middle" fill="#ffffff" fontSize={9} fontWeight="bold">
            {kind === "isp" ? "ISP" : "CLOUD"}
          </text>
        </g>
      );
    case "switch":
    case "l3switch":
      return (
        <g>
          <rect x={-22} y={-14} width={44} height={28} rx={5} fill={kind === "l3switch" ? "#0369a1" : "#0f766e"} stroke="#99f6e4" strokeWidth={1.8} />
          <path d="M-14 -5 L10 -5 M6 -8 L10 -5 L6 -2 M14 5 L-10 5 M-6 2 L-10 5 L-6 8" stroke="#ffffff" strokeWidth={1.9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {kind === "l3switch" && (
            <circle cx={0} cy={0} r={4} fill="#fde047" />
          )}
        </g>
      );
    case "pc":
      return (
        <g>
          <rect x={-18} y={-15} width={36} height={23} rx={3} fill="#334155" stroke="#94a3b8" strokeWidth={1.8} />
          <rect x={-14} y={-11} width={28} height={15} rx={1.5} fill="#38bdf8" opacity={0.85} />
          <path d="M-7 8 L7 8 L10 14 L-10 14 Z" fill="#64748b" />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect x={-18} y={-14} width={36} height={28} rx={5} fill="#047857" stroke="#6ee7b7" strokeWidth={1.8} />
          <rect x={-12} y={-9} width={15} height={10} rx={1.5} fill="#d1fae5" />
          <rect x={6} y={-9} width={6} height={18} rx={2} fill="#ffffff" />
          <circle cx={-8} cy={6} r={1.8} fill="#ffffff" />
          <circle cx={-2} cy={6} r={1.8} fill="#ffffff" />
        </g>
      );
    case "server":
      return (
        <g>
          <rect x={-16} y={-19} width={32} height={38} rx={4} fill="#1e293b" stroke="#60a5fa" strokeWidth={1.8} />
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
          <rect x={-19} y={-15} width={38} height={24} rx={4} fill="#991b1b" stroke="#fca5a5" strokeWidth={1.8} />
          <text x={0} y={0} textAnchor="middle" fill="#ffffff" fontSize={10} fontWeight="bold" fontFamily="monospace">
            &gt;_
          </text>
          <path d="M-12 9 L12 9 L16 14 L-16 14 Z" fill="#dc2626" />
        </g>
      );
    case "firewall":
      return (
        <g>
          <rect x={-19} y={-16} width={38} height={32} rx={4} fill="#c2410c" stroke="#fdba74" strokeWidth={1.8} />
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
          <polygon points="0,-21 20,-10 20,10 0,21 -20,10 -20,-10" fill="#0f766e" stroke="#99f6e4" strokeWidth={2} />
          <text x={0} y={4} textAnchor="middle" fill="#ffffff" fontSize={9.5} fontWeight="bold">
            SDN
          </text>
        </g>
      );
    case "mikrotik":
      return (
        <g>
          <rect x={-22} y={-14} width={44} height={28} rx={6} fill="#0f172a" stroke="#38bdf8" strokeWidth={2} />
          <text x={0} y={4} textAnchor="middle" fill="#38bdf8" fontSize={10} fontWeight="bold" fontFamily="monospace">
            MT
          </text>
        </g>
      );
  }
}

function TopologySvgCanvas({ topology }: { topology: TopologySpec }) {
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
        <pattern id="topoGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Subtle blueprint grid */}
      <rect width={vbW} height={vbH} fill="url(#topoGrid)" rx={12} />

      {/* Logical Network Zones */}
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

      {/* Links (Lines First, Behind Nodes) */}
      {topology.links.map((lk, idx) => {
        const a = nodeMap.get(lk.from);
        const b = nodeMap.get(lk.to);
        if (!a || !b) return null;

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const curve = lk.curve || 0;
        const cx = mx + nx * curve;
        const cy = my + ny * curve;

        let stroke = "#64748b";
        let strokeWidth = 2.2;
        let dash: string | undefined;

        if (lk.style === "trusted") {
          stroke = "#10b981";
          strokeWidth = 2.6;
        } else if (lk.style === "wan") {
          stroke = "#d97706";
          strokeWidth = 2.5;
        } else if (lk.style === "tunnel") {
          stroke = "#0d9488";
          strokeWidth = 3;
          dash = "8 5";
        } else if (lk.style === "dashed") {
          stroke = "#3b82f6";
          strokeWidth = 2;
          dash = "5 4";
        } else if (lk.style === "danger") {
          stroke = "#ef4444";
          strokeWidth = 2.3;
          dash = "6 4";
        }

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

      {/* Nodes */}
      {topology.nodes.map((node) => {
        const badgeStyle = node.badgeTone ? BADGE_TONES[node.badgeTone] : BADGE_TONES.accent;
        return (
          <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
            {/* Optional top status badge */}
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

            {/* Subtle text backdrop so link lines passing underneath never obscure IP/hostname */}
            <rect
              x={-Math.max(node.label.length, (node.ip || "").length * 0.85, (node.sublabel || "").length * 0.78) * 3.5 - 6}
              y={22}
              width={Math.max(node.label.length, (node.ip || "").length * 0.85, (node.sublabel || "").length * 0.78) * 7 + 12}
              height={node.sublabel ? 41 : node.ip ? 29 : 16}
              rx={5}
              fill="var(--bg-surface)"
              fillOpacity={0.88}
            />

            {/* Device Hostname */}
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

            {/* Primary IP / CIDR */}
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

            {/* Sublabel (MAC / Gateway / Role) */}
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

      {/* Link Labels & Interface Pills (Smart Collision-Free Placement Above Lines) */}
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
        const nx = -uy;
        const ny = ux;
        const curve = lk.curve || 0;
        const cx = mx + nx * curve;
        const cy = my + ny * curve;

        // Curve point helper B(t)
        const pt = (t: number) => ({
          x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x,
          y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y,
        });

        let stroke = "#64748b";
        if (lk.style === "trusted") stroke = "#10b981";
        else if (lk.style === "wan") stroke = "#d97706";
        else if (lk.style === "tunnel") stroke = "#0d9488";
        else if (lk.style === "dashed") stroke = "#3b82f6";
        else if (lk.style === "danger") stroke = "#ef4444";

        const isMostlyVertical = Math.abs(uy) > 0.65;
        const isMostlyHorizontal = Math.abs(ux) > 0.72;

        // Keep interface tags outside node icon + label boxes
        const fromT = Math.min(0.32, Math.max(0.22, (isMostlyVertical && uy > 0 ? 64 : 46) / len));
        const toT = Math.max(0.68, Math.min(0.78, 1 - (isMostlyVertical && uy < 0 ? 64 : 46) / len));
        const pFrom = pt(fromT);
        const pTo = pt(toT);
        const pMid = pt(0.5);

        // Side-offset vertical tags so they never touch vertical node labels/badges
        const fromOffX = isMostlyVertical ? 34 : 0;
        const fromOffY = isMostlyHorizontal ? -13 : 0;
        const toOffX = isMostlyVertical ? 34 : 0;
        const toOffY = isMostlyHorizontal ? -13 : 0;

        // Put midpoint label on the opposite side of interface tags when both exist on a horizontal link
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

export function TopologyDiagram({
  topology,
  addressingTable,
  compact = false,
  defaultShowTable = true,
}: {
  topology: TopologySpec;
  addressingTable?: AddressingRow[];
  compact?: boolean;
  defaultShowTable?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showTable, setShowTable] = useState(defaultShowTable && !compact);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <h4 className="truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
              <BidiText text={topology.titleAr} />
            </h4>
            {topology.titleEn && !compact && (
              <p dir="ltr" className="truncate text-left text-[11px] text-[var(--text-muted)]">
                {topology.titleEn}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {addressingTable && addressingTable.length > 0 && (
            <button
              type="button"
              onClick={() => setShowTable((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>
                <BidiText
                  text={
                    showTable
                      ? "إخفاء جدول الـ IPs"
                      : `جدول الـ IPs (${addressingTable.length})`
                  }
                />
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            title="تكبير الرسمة بملء الشاشة"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            {!compact && <span>تكبير</span>}
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className={compact ? "p-2" : "p-3 sm:p-4"}>
        <TopologySvgCanvas topology={topology} />
      </div>

      {/* Legend Notes */}
      {topology.legendAr && topology.legendAr.length > 0 && !compact && (
        <div className="border-t border-[var(--border-soft)] bg-[var(--bg-page)]/60 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
          <ul className="space-y-1">
            {topology.legendAr.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>
                  <BidiText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Addressing Table */}
      {showTable && addressingTable && addressingTable.length > 0 && (
        <div className="border-t border-[var(--border-soft)]">
          <div className="bg-[var(--bg-subtle)]/40 px-3.5 py-2 text-[11px] font-bold text-[var(--text-primary)]">
            <BidiText text="جدول العناوين (IP Addressing Table)" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" dir="ltr">
              <thead>
                <tr className="border-y border-[var(--border-soft)] bg-[var(--bg-subtle)]/50 text-left text-[11px] font-bold text-[var(--text-secondary)]">
                  <th className="px-3 py-2">Device</th>
                  <th className="px-3 py-2">Interface</th>
                  <th className="px-3 py-2">IP Address</th>
                  <th className="px-3 py-2">Subnet Mask</th>
                  <th className="px-3 py-2">Gateway / Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)] text-left">
                {addressingTable.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-subtle)]/30">
                    <td className="px-3 py-2 font-bold text-[var(--text-primary)]">{row.device}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)]">{row.iface}</td>
                    <td className="px-3 py-2 font-mono text-[11px] font-bold text-[var(--accent)]">{row.ipAddress}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)]">{row.subnetMask}</td>
                    <td className="px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                      <BidiText text={row.gatewayOrRole} dir="ltr" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Fullscreen Zoom Dialog */}
      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={topology.titleAr}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="إغلاق عرض التوبولوجي بملء الشاشة"
            onClick={() => setExpanded(false)}
            className="fixed inset-0 bg-black/55"
          />
          <div className="calm-card relative z-10 max-h-[92vh] w-full max-w-6xl overflow-y-auto p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  <BidiText text={topology.titleAr} />
                </h3>
                {topology.titleEn && (
                  <p dir="ltr" className="text-left text-xs text-[var(--text-muted)]">
                    {topology.titleEn}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <TopologySvgCanvas topology={topology} />

            {addressingTable && addressingTable.length > 0 && (
              <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border-soft)]">
                <table className="w-full text-left text-xs" dir="ltr">
                  <thead>
                    <tr className="border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[11px] font-bold text-[var(--text-secondary)]">
                      <th className="px-3 py-2">Device</th>
                      <th className="px-3 py-2">Interface</th>
                      <th className="px-3 py-2">IP Address</th>
                      <th className="px-3 py-2">Subnet Mask</th>
                      <th className="px-3 py-2">Gateway / Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {addressingTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-bold text-[var(--text-primary)]">{row.device}</td>
                        <td className="px-3 py-2 font-mono text-[11px]">{row.iface}</td>
                        <td className="px-3 py-2 font-mono text-[11px] font-bold text-[var(--accent)]">{row.ipAddress}</td>
                        <td className="px-3 py-2 font-mono text-[11px]">{row.subnetMask}</td>
                        <td className="px-3 py-2 text-[11px] text-[var(--text-secondary)]">{row.gatewayOrRole}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
