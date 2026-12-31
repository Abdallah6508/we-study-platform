"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  BookOpen,
  Copy,
  FlaskConical,
  KeyRound,
  Loader2,
  Send,
  Settings,
  Sparkles,
  X,
  ExternalLink,
  Check,
} from "lucide-react";
import { getStoredGeminiKey, setStoredGeminiKey } from "@/lib/progress";
import {
  prefetchSubjectIndex,
  prettifyMathText,
  runClientTutorQuery,
} from "@/lib/clientRag";
import { fetchWithTimeout } from "@/lib/fetchWithTimeout";
import { TopologyDiagram } from "@/components/TopologyDiagram";
import { BidiBlock, BidiText, renderBidiNodes } from "@/components/BidiText";
import { detectParagraphDir, type TextDirection } from "@/lib/bidi";
import type { TrackId } from "@/types/curriculum";
import type {
  AddressingRow,
  PracticalExam,
  TopologySpec,
} from "@/types/practical";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

interface TutorSource {
  id: string;
  subjectId: string;
  unitNumber: number;
  unitId: string;
  unitTitleAr: string;
  lessonId?: string;
  lessonTitleAr?: string;
  page?: number;
  title: string;
  sourceType: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: string;
  warning?: string;
  sources?: TutorSource[];
  topology?: TopologySpec;
  addressingTable?: AddressingRow[];
  generatedExam?: PracticalExam;
}

const SUBJECT_SUGGESTED_QUESTIONS: Record<string, string[]> = {
  "networks-cybersecurity": [
    "اعمل لي امتحان عملي على الترم الأول",
    "اعمل لي امتحان عملي على الوحدة 18",
    "إيه اللي علينا عملي في المنهج؟",
    "اشرحلي لاب Site-to-Site IPsec VPN خطوة بخطوة",
    "إيه أوامر Static NAT و Dynamic NAT و PAT؟",
    "إيه الفرق بين Information Security و Cybersecurity؟",
  ],
  physics: [
    "اشرحلي تجربة أورستد والاستنتاج منها",
    "اشرحلي درس قانون فاراداي وقاعدة لنز",
    "إيه الفرق بين المحول الرافع والخافض للجهد؟",
    "إيه قوانين عزم الازدواج والجلفانومتر؟",
    "يعني إيه التأثير الكهروضوئي ودالة الشغل؟",
    "إيه دروس الوحدة 9؟",
  ],
  math: [
    "اشرحلي درس المشتقات العليا للدالة",
    "إيه هي قاعدة حاصل الضرب Product Rule وحاصل القسمة؟",
    "إزاي بنحل التكامل بالتجزيء؟",
    "إيه الفرق بين التباديل والتوافيق؟",
    "إيه قوانين التباين والانحراف المعياري؟",
    "إيه دروس الوحدة 9؟",
  ],
  english: [
    "اشرحلي درس 1 في الوحدة 1",
    "اشرحلي قاعدة Passive Voice",
    "إيه الفرق بين Past Simple و Past Continuous؟",
    "اشرحلي قاعدة Reported Speech",
    "إيه هي الـ Causative Verbs؟",
    "إيه دروس الوحدة 1؟",
  ],
  arabic: [
    "اشرحلي درس المواطنة والانتماء",
    "معنى كلمة أواصر ومفردها إيه؟",
    "لخصلي الدرس الأول في الوحدة 1",
    "إيه دروس الوحدة 1؟",
  ],
  "social-studies": [
    "اشرحلي درس التوزيع الجغرافي للمعادن في مصر",
    "إيه هي المناطق التعدينية الطولية الثلاث في مصر؟",
    "لخصلي الدرس الأول في الوحدة 5",
    "إيه دروس الوحدة 5؟",
  ],
  economics: [
    "اشرحلي درس مدخل إلى علم الاقتصاد",
    "إيه هي المشكلة الاقتصادية والندرة؟",
    "لخصلي الدرس الأول في الوحدة 1",
    "إيه دروس الوحدة 1؟",
  ],
  religion: [
    "اشرحلي درس من وصايا لقمان الحكيم",
    "إيه هي وصايا لقمان لابنه؟",
    "لخصلي الدرس الأول في الوحدة 1",
    "إيه دروس الوحدة 1؟",
  ],
};

const CURRENT_LESSON_SUGGESTIONS = [
  "اشرحلي الدرس ده بالكامل",
  "طلعلي كل الكوماندات اللي في الدرس ده",
  "لخصلي أهم نقاط الدرس ده",
  "اعمل لي امتحان عملي على الوحدة دي",
];

function getSuggestedQuestions(subjectId?: string, hasCurrentLesson?: boolean): string[] {
  if (hasCurrentLesson) {
    if (subjectId === "networks-cybersecurity") return CURRENT_LESSON_SUGGESTIONS;
    return [
      "اشرحلي الدرس ده بالكامل",
      "لخصلي أهم نقاط الدرس ده",
      "إيه القوانين أو الأوامر والمصطلحات في الدرس ده؟",
      "هاتلي أسئلة من البنك على الدرس ده",
    ];
  }
  if (subjectId && SUBJECT_SUGGESTED_QUESTIONS[subjectId]) {
    return SUBJECT_SUGGESTED_QUESTIONS[subjectId];
  }
  return SUBJECT_SUGGESTED_QUESTIONS["networks-cybersecurity"];
}

function TutorCodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div
      dir="ltr"
      className="my-2 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] text-left"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-subtle)]/75 px-3 py-1">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
          CLI / Code
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(code).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent)]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[var(--success)]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInlineTokens(
  line: string,
  baseDir: TextDirection = "rtl",
  keyPrefix = "it"
): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return parts.map((part, j) => {
    const key = `${keyPrefix}_${j}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-bold text-[var(--text-primary)]">
          {renderInlineTokens(part.slice(2, -2), baseDir, `${key}_b`)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={key}
          dir="ltr"
          className="bidi-ltr mx-0.5 inline rounded-md border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[var(--accent)] break-words [box-decoration-break:clone]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={key} className="text-xs not-italic text-[var(--text-muted)]">
          {renderInlineTokens(part.slice(1, -1), baseDir, `${key}_i`)}
        </em>
      );
    }
    return (
      <React.Fragment key={key}>
        {renderBidiNodes(part, baseDir, `${key}_t`)}
      </React.Fragment>
    );
  });
}

function isStandaloneCliLine(trimmed: string): string | null {
  // Single backtick-wrapped CLI/code line e.g. `R1(config)# hostname R1`
  if (/^`[^`]+`$/.test(trimmed)) {
    return trimmed.slice(1, -1);
  }
  return null;
}

function isCliCommentLine(trimmed: string): string | null {
  // Italicized CLI/Python comment emitted by lab/exam formatters: *! Modulus: 2048* or *# comment*
  if (/^\*[!#][^*]+\*$/.test(trimmed)) {
    return trimmed.slice(1, -1);
  }
  return null;
}

function renderFormattedText(text: string) {
  const lines = prettifyMathText(text).split("\n");
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      nodes.push(<div key={`sp_${i}`} className="h-1.5" />);
      i++;
      continue;
    }

    // Fenced code blocks ```...```
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      nodes.push(<TutorCodeBlock key={`fc_${i}`} code={codeLines.join("\n")} />);
      continue;
    }

    // Group consecutive standalone CLI lines (`cmd`) & CLI comment lines (*! ...* / *# ...*)
    const firstCli = isStandaloneCliLine(trimmed);
    const firstComment = isCliCommentLine(trimmed);
    if (firstCli !== null || firstComment !== null) {
      const codeLines: string[] = [];
      const startIdx = i;
      while (i < lines.length) {
        const t = lines[i].trim();
        const cli = isStandaloneCliLine(t);
        const cmt = isCliCommentLine(t);
        if (cli !== null) {
          codeLines.push(cli);
          i++;
        } else if (cmt !== null) {
          codeLines.push(cmt);
          i++;
        } else {
          break;
        }
      }
      nodes.push(
        <TutorCodeBlock key={`cli_${startIdx}`} code={codeLines.join("\n")} />
      );
      continue;
    }

    // Blockquote lines (> ...)
    if (trimmed.startsWith(">")) {
      const inner = trimmed.replace(/^>\s*/, "");
      const dir = detectParagraphDir(inner, "rtl");
      nodes.push(
        <p
          key={`bq_${i}`}
          dir={dir}
          className={`my-1.5 rounded-lg border-s-2 border-[var(--accent)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs leading-relaxed text-[var(--text-secondary)] ${
            dir === "ltr" ? "text-left" : "text-right"
          }`}
        >
          {renderInlineTokens(inner, dir, `bq_${i}`)}
        </p>
      );
      i++;
      continue;
    }

    // Bullet lines (• ... or - ...)
    if (trimmed.startsWith("• ") || trimmed.startsWith("- ")) {
      const inner = trimmed.slice(2);
      const dir = detectParagraphDir(inner, "rtl");
      nodes.push(
        <div
          key={`li_${i}`}
          dir={dir}
          className={`flex items-start gap-2 ps-1 leading-relaxed ${
            dir === "ltr" ? "text-left" : "text-right"
          }`}
        >
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
          <p className="min-w-0 flex-1">
            {renderInlineTokens(inner, dir, `li_${i}`)}
          </p>
        </div>
      );
      i++;
      continue;
    }

    // Regular paragraph line
    const dir = detectParagraphDir(trimmed, "rtl");
    nodes.push(
      <p
        key={`p_${i}`}
        dir={dir}
        className={`leading-relaxed ${dir === "ltr" ? "text-left" : "text-right"}`}
      >
        {renderInlineTokens(trimmed, dir, `p_${i}`)}
      </p>
    );
    i++;
  }

  return nodes;
}

const FOLLOW_UP_CHIPS = [
  "لخصهالي في نقط",
  "هاتلي سؤال من البنك عليها",
  "إيه الأوامر أو القوانين المرتبطة؟",
];

const EXAM_FOLLOW_UP_CHIPS = [
  "اديني الحل النموذجي والشرح",
  "اعمل لي امتحان عملي تاني جديد",
];

export function TutorChatPanel({
  subjectId,
  track,
  currentUnitId,
  currentLessonId,
  compact = false,
  onNavigate,
  initialQuestion,
  promptNonce,
}: {
  subjectId?: string;
  track?: TrackId | null;
  currentUnitId?: string;
  currentLessonId?: string;
  compact?: boolean;
  onNavigate?: () => void;
  initialQuestion?: string;
  promptNonce?: number;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: currentLessonId
        ? "أهلاً بيك! أنا **بوت المنهج الذكي** ومدرّب على **كل الدروس والوحدات وبنوك الأسئلة**.\nبما إنك فاتح درس دلوقتي، تقدر تقولي **«اشرحلي الدرس ده بالكامل»** أو تسألني عن أي نقطة أو مصطلح أو قانون في المنهج!"
        : "أهلاً بيك! أنا **بوت المنهج الذكي** ومدرّب على **كل الدروس والوحدات وبنوك الأسئلة**.\nاطلب مني أشرحلك أي درس بالكامل، أو قارن بين مفهومين، أو اسألني عن أي قانون أو أمر أو مفردة من الكتاب فقط.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [savedToast, setSavedToast] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const handledNonceRef = useRef<number>(0);
  const lastTopicRef = useRef<string>("");
  const activeExamRef = useRef<PracticalExam | null>(null);
  const examVariantNonceRef = useRef<number>(0);
  const inflightAbortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      inflightAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    setApiKey(getStoredGeminiKey());
    if (IS_STATIC) {
      prefetchSubjectIndex(BASE_PATH, subjectId);
    }
  }, [subjectId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages, loading]);

  useEffect(() => {
    if (
      initialQuestion &&
      promptNonce &&
      promptNonce !== handledNonceRef.current
    ) {
      handledNonceRef.current = promptNonce;
      void ask(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion, promptNonce]);

  async function ask(questionText?: string) {
    const q = (questionText ?? input).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    inflightAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    inflightAbortRef.current = abortCtrl;

    try {
      const isShortFollowUp = FOLLOW_UP_CHIPS.includes(q) || q.length <= 24;
      const previousTopic = isShortFollowUp ? lastTopicRef.current : undefined;
      if (!isShortFollowUp) {
        const qLine = q.match(/السؤال:\s*([^\n]+)/);
        lastTopicRef.current = qLine ? qLine[1].trim() : q;
      }

      const data = IS_STATIC
        ? await runClientTutorQuery({
            question: q,
            subjectId: subjectId || undefined,
            track: track || undefined,
            apiKey: apiKey.trim() || undefined,
            basePath: BASE_PATH,
            previousTopic,
            currentLessonId,
            currentUnitId,
            activeExam: activeExamRef.current,
            examVariantNonce: examVariantNonceRef.current,
          })
        : await fetchWithTimeout(
            "/api/tutor",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: abortCtrl.signal,
              body: JSON.stringify({
                question: q,
                previousTopic,
                subjectId: subjectId || undefined,
                track: track || undefined,
                currentLessonId,
                currentUnitId,
                activeExam: activeExamRef.current,
                examVariantNonce: examVariantNonceRef.current,
                apiKey: apiKey.trim() || undefined,
              }),
            },
            25_000
          ).then((r) => r.json());
      if (!mountedRef.current || abortCtrl.signal.aborted) return;
      if (data.resolvedTopic) {
        lastTopicRef.current = String(data.resolvedTopic);
      }
      if (data.generatedExam) {
        if (data.generatedExam.id !== activeExamRef.current?.id) {
          examVariantNonceRef.current += 1;
        }
        activeExamRef.current = data.generatedExam;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: data.answer || data.error || "معلش حصل خطأ، جرّب تاني.",
          mode: data.mode,
          warning: data.warning,
          sources: data.sources || [],
          topology: data.topology,
          addressingTable: data.addressingTable,
          generatedExam: data.generatedExam,
        },
      ]);
    } catch {
      if (!mountedRef.current || abortCtrl.signal.aborted) return;
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: "تعذر الاتصال بمحرك البحث حالياً. تأكد من الاتصال وجرّب تاني.",
        },
      ]);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }

  function handleSaveKey(e: React.FormEvent) {
    e.preventDefault();
    setStoredGeminiKey(apiKey);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      setShowSettings(false);
    }, 900);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Mode bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-soft)] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{
              backgroundColor: apiKey ? "var(--success)" : "var(--accent)",
            }}
          />
          <span>
            <BidiText
              text={
                apiKey
                  ? "وضع Gemini API المجاني مفعّل (ملتزم بالكتاب)"
                  : "وضع البحث المجاني الأوفلاين في الكتب (بدون API Key)"
              }
            />
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowSettings((s) => !s)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          title="إعدادات مفتاح Gemini المجاني"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>
            <BidiText text="إعدادات AI" />
          </span>
        </button>
      </div>

      {/* Optional Gemini Free API Key Panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveKey}
          className="border-b border-[var(--border-soft)] bg-[var(--bg-subtle)] p-4 text-xs"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <KeyRound className="h-3.5 w-3.5 text-[var(--accent)]" />
              <BidiText text="مفتاح Gemini API المجاني (اختياري)" />
            </span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--accent)] underline"
            >
              <BidiText text="احصل عليه مجاناً من Google AI Studio" />
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <p className="mb-2.5 text-[var(--text-secondary)]">
            <BidiText text="البوت شغال مجاناً أوفلاين من غير مفتاح. لو حابب يشرحلك بأسلوب محادثة أذكى من الكتاب، اعمل مفتاح مجاني من Google AI Studio وحطه هنا (بيتحفظ على جهازك بس):" />
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              dir="ltr"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              {savedToast ? <Check className="h-3.5 w-3.5" /> : null}
              {savedToast ? "تم الحفظ" : "حفظ"}
            </button>
          </div>
        </form>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((m, mIdx) => {
          const isLatestAssistant =
            m.role === "assistant" &&
            mIdx === messages.length - 1 &&
            m.id !== "welcome" &&
            !loading;

          return (
          <div
            key={m.id}
            className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm ${
                m.role === "user"
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              }`}
            >
              {m.warning && (
                <div className="mb-2 rounded-lg bg-[var(--warn-soft)] px-2.5 py-1.5 text-xs text-[var(--warn)]">
                  <BidiText text={m.warning} />
                </div>
              )}
              <div className="space-y-1.5">
                {m.role === "user" ? (
                  <BidiBlock text={m.content} baseDir="auto" className="leading-relaxed" />
                ) : (
                  renderFormattedText(m.content)
                )}
              </div>

              {m.topology && (
                <div className="mt-3">
                  <TopologyDiagram
                    topology={m.topology}
                    addressingTable={m.addressingTable}
                    compact
                    defaultShowTable={false}
                  />
                </div>
              )}

              {isLatestAssistant && (m.generatedExam || (m.sources && m.sources.length > 0)) && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--border-soft)] pt-2.5">
                  {(m.generatedExam ? EXAM_FOLLOW_UP_CHIPS : FOLLOW_UP_CHIPS).map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => ask(chip)}
                      className="rounded-lg border border-[var(--accent)]/30 bg-[var(--bg-accent-soft)]/60 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
                    >
                      {chip}
                    </button>
                  ))}
                  {(m.generatedExam || m.topology) && (
                    <Link
                      href={`/subjects/networks-cybersecurity/labs?tab=${m.generatedExam ? "exams" : "labs"}`}
                      onClick={onNavigate}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <FlaskConical className="h-3 w-3 text-[var(--accent)]" />
                      <span>افتح المعمل العملي</span>
                    </Link>
                  )}
                </div>
              )}

              {m.sources && m.sources.length > 0 && (
                <div className="mt-3 border-t border-[var(--border-soft)] pt-2.5">
                  <p className="mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                    المصادر من الكتاب:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {m.sources.slice(0, 4).map((s) => {
                      const href = s.lessonId
                        ? `/subjects/${s.subjectId}/units/${s.unitId}/lessons/${s.lessonId}${
                            s.page ? `?pdf=1&page=${s.page}` : ""
                          }`
                        : `/subjects/${s.subjectId}`;
                      return (
                        <Link
                          key={s.id}
                          href={href}
                          onClick={onNavigate}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>
                            <BidiText
                              text={`Unit ${s.unitNumber}${s.page ? ` • ص ${s.page}` : ""}`}
                            />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
          );
        })}

        {loading && (
          <div className="flex justify-end">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
              بيدوّر في صفحات الكتاب...
            </div>
          </div>
        )}

        {messages.length <= 1 && (
          <div className="pt-2">
            <p className="mb-2 text-xs text-[var(--text-muted)]">
              {currentLessonId
                ? "أسئلة سريعة على الدرس المفتوح حالياً:"
                : "جرّب تسألني مثلاً:"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {getSuggestedQuestions(subjectId, Boolean(currentLessonId))
                .slice(0, compact ? 4 : 6)
                .map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => ask(sq)}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-start text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <BidiText text={sq} />
                  </button>
                ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)] p-3"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            dir="auto"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اسأل عن أي تعريف أو أمر أو درس في الكتاب..."
            className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-primary inline-flex h-10 w-10 items-center justify-center rounded-xl disabled:opacity-45"
            aria-label="إرسال"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

export function TutorDrawer({
  open,
  onClose,
  subjectId,
  track,
  currentUnitId,
  currentLessonId,
  initialQuestion,
  promptNonce,
}: {
  open: boolean;
  onClose: () => void;
  subjectId?: string;
  track?: TrackId | null;
  currentUnitId?: string;
  currentLessonId?: string;
  initialQuestion?: string;
  promptNonce?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="بوت المنهج"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <button
        type="button"
        aria-label="إغلاق نافذة بوت المنهج"
        onClick={onClose}
        className="fixed inset-0 bg-black/30"
      />
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-e border-[var(--border-soft)] bg-[var(--bg-page)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)]">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                بوت المنهج الذكي
              </h2>
              <p className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                <Sparkles className="h-3 w-3" />
                {currentLessonId
                  ? "مرتبط بالدرس المفتوح + كل دروس المنهج"
                  : "مدرّب على كل الدروس وبنوك الأسئلة 100%"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1">
          <TutorChatPanel
            subjectId={subjectId}
            track={track}
            currentUnitId={currentUnitId}
            currentLessonId={currentLessonId}
            compact
            onNavigate={onClose}
            initialQuestion={initialQuestion}
            promptNonce={promptNonce}
          />
        </div>
      </div>
    </div>
  );
}
