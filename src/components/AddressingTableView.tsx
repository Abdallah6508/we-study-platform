"use client";

import React from "react";
import { BidiText } from "@/components/BidiText";
import type { AddressingRow } from "@/types/practical";

export function AddressingTableView({
  rows,
  bordered = false,
}: {
  rows: AddressingRow[];
  bordered?: boolean;
}) {
  if (!rows || rows.length === 0) return null;

  return (
    <div
      className={
        bordered
          ? "mt-4 overflow-x-auto rounded-xl border border-[var(--border-soft)]"
          : "overflow-x-auto"
      }
    >
      <table className="w-full text-left text-xs" dir="ltr">
        <thead>
          <tr className="border-y border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 text-left text-[11px] font-bold text-[var(--text-secondary)]">
            <th className="px-3 py-2">Device</th>
            <th className="px-3 py-2">Interface</th>
            <th className="px-3 py-2">IP Address</th>
            <th className="px-3 py-2">Subnet Mask</th>
            <th className="px-3 py-2">Gateway / Role</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-soft)] text-left">
          {rows.map((row, idx) => (
            <tr key={idx} className="hover:bg-[var(--bg-subtle)]/30">
              <td className="px-3 py-2 font-bold text-[var(--text-primary)]">
                {row.device}
              </td>
              <td className="px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)]">
                {row.iface}
              </td>
              <td className="px-3 py-2 font-mono text-[11px] font-bold text-[var(--accent)]">
                {row.ipAddress}
              </td>
              <td className="px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)]">
                {row.subnetMask}
              </td>
              <td className="px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                <BidiText text={row.gatewayOrRole} dir="ltr" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
