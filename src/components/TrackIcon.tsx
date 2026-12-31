"use client";

import React from "react";
import { Code2, Radio, Shield } from "lucide-react";
import type { TrackId } from "@/types/curriculum";

export function TrackIcon({
  id,
  className,
}: {
  id: TrackId;
  className?: string;
}) {
  if (id === "networks") return <Shield className={className} />;
  if (id === "programming") return <Code2 className={className} />;
  return <Radio className={className} />;
}
