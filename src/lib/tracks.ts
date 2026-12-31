"use client";

import { useCallback, useEffect, useState } from "react";
import type { SubjectTrackScope, TrackId } from "@/types/curriculum";

export interface TrackInfo {
  id: TrackId;
  nameAr: string;
  shortAr: string;
  nameEn: string;
  descriptionAr: string;
  specialtySubjectId: string;
  specialtyNameAr: string;
}

export const TRACKS: TrackInfo[] = [
  {
    id: "networks",
    nameAr: "قسم الشبكات وأمن المعلومات",
    shortAr: "شبكات وأمن معلومات",
    nameEn: "Networks & Cybersecurity",
    descriptionAr:
      "يفتحلك كل المواد المشتركة (فيزياء، ماث، عربي، إنجليزي، مهارات التواصل التقني، دراسات، اقتصاد، دين) + مادة الشبكات وأمن المعلومات، ويخفي البرمجة والاتصالات.",
    specialtySubjectId: "networks-cybersecurity",
    specialtyNameAr: "الشبكات وأمن المعلومات",
  },
  {
    id: "programming",
    nameAr: "قسم البرمجة وتطوير المواقع",
    shortAr: "برمجة وتطوير",
    nameEn: "Programming & Web Development",
    descriptionAr:
      "يفتحلك كل المواد المشتركة (فيزياء، ماث، عربي، إنجليزي، مهارات التواصل التقني، دراسات، اقتصاد، دين) + مادة البرمجة، ويخفي الشبكات والاتصالات.",
    specialtySubjectId: "programming",
    specialtyNameAr: "البرمجة وتطوير المواقع",
  },
  {
    id: "telecom",
    nameAr: "قسم الاتصالات",
    shortAr: "اتصالات",
    nameEn: "Telecommunications",
    descriptionAr:
      "يفتحلك كل المواد المشتركة (فيزياء، ماث، عربي، إنجليزي، مهارات التواصل التقني، دراسات، اقتصاد، دين) + مادة الاتصالات، ويخفي الشبكات والبرمجة.",
    specialtySubjectId: "telecom",
    specialtyNameAr: "الاتصالات",
  },
];

export const TRACK_STORAGE_KEY = "we_study_selected_track_v1";
const TRACK_EVENT = "we-study-track-changed";

export function getTrackInfo(trackId: TrackId | null): TrackInfo | null {
  if (!trackId) return null;
  return TRACKS.find((t) => t.id === trackId) || null;
}

export function isSubjectVisibleForTrack(
  subjectTrack: SubjectTrackScope,
  selectedTrack: TrackId | null
): boolean {
  if (!selectedTrack) return false;
  return subjectTrack === "common" || subjectTrack === selectedTrack;
}

export function useSelectedTrack() {
  const [track, setTrackState] = useState<TrackId | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const v = window.localStorage.getItem(TRACK_STORAGE_KEY);
        if (v === "networks" || v === "programming" || v === "telecom") {
          setTrackState(v);
        } else {
          setTrackState(null);
        }
      } catch {
        setTrackState(null);
      }
      setHydrated(true);
    };
    read();
    window.addEventListener("storage", read);
    window.addEventListener(TRACK_EVENT, read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener(TRACK_EVENT, read);
    };
  }, []);

  const setTrack = useCallback((next: TrackId | null) => {
    setTrackState(next);
    try {
      if (next) {
        window.localStorage.setItem(TRACK_STORAGE_KEY, next);
      } else {
        window.localStorage.removeItem(TRACK_STORAGE_KEY);
      }
      window.dispatchEvent(new Event(TRACK_EVENT));
    } catch {
      // ignore
    }
  }, []);

  return {
    track,
    trackInfo: getTrackInfo(track),
    hydrated,
    setTrack,
  };
}
