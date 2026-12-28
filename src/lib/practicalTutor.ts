import type {
  AddressingRow,
  PracticalExam,
  PracticalExamScope,
  PracticalLab,
  TopologySpec,
} from "@/types/practical";
import { NETWORKS_PRACTICAL_LABS } from "@/data/practical/networks-practical";
import {
  NETWORKS_LESSON_COMMANDS,
  getCommandsForLesson,
  getCommandsForUnit,
} from "@/lib/lessonCommands";
import {
  formatExamForTutorChat,
  formatExamSolutionForTutorChat,
  generatePracticalExam,
  gradeChatAnswerAgainstExam,
} from "@/lib/practicalExamGenerator";

export interface PracticalTutorReply {
  answer: string;
  resolvedTopic?: string;
  topology?: TopologySpec;
  addressingTable?: AddressingRow[];
  generatedExam?: PracticalExam;
  sources: {
    id: string;
    subjectId: string;
    unitNumber: number;
    unitId: string;
    unitTitleAr: string;
    lessonId?: string;
    lessonTitleAr?: string;
    page?: number;
    sourceType: string;
    title: string;
  }[];
}

function normAr(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

function inferScopeFromQuery(
  qNorm: string,
  fallbackScope?: PracticalExamScope,
  currentUnitId?: string
): PracticalExamScope {
  if (/الترم\s*الاول|ترم\s*اول|term\s*1|first\s*term/.test(qNorm)) return "term1";
  if (/الترم\s*الثان|الترم\s*التان|ترم\s*تان|ترم\s*ثان|term\s*2|second\s*term/.test(qNorm)) {
    return "term2";
  }
  if (/شامل|المنهج\s*كله|الترمين|كل\s*الوحدات|full\s*year|all\s*units/.test(qNorm)) {
    return "all";
  }
  if (/(?:وحده|unit)\s*18|\b18\b|ssh|port\s*security|dhcp\s*snooping|dai/.test(qNorm)) {
    return "unit-18";
  }
  if (/(?:وحده|unit)\s*19|\b19\b|nmap|recon|whois|cvss|802\.1x|tacacs|radius/.test(qNorm)) {
    return "unit-19";
  }
  if (/(?:وحده|unit)\s*20|\b20\b|\bnat\b|\bpat\b|ipsec|\bgre\b|mikrotik|vpn/.test(qNorm)) {
    return "unit-20";
  }
  if (/(?:وحده|unit)\s*24|\b24\b|devnet|netmiko|telnetlib|python|controller|sdn/.test(qNorm)) {
    return "unit-24";
  }
  if (/(?:وحده|unit)\s*(?:21|22|23)|azure|cloud|hypervisor/.test(qNorm)) {
    return "term2";
  }
  if (fallbackScope) return fallbackScope;
  if (currentUnitId) {
    const m = currentUnitId.match(/(\d+)/);
    if (m) {
      const u = Number(m[1]);
      if (u === 18) return "unit-18";
      if (u === 19) return "unit-19";
      if (u === 20) return "unit-20";
      if (u === 24) return "unit-24";
      if (u >= 17 && u <= 20) return "term1";
      if (u >= 21 && u <= 24) return "term2";
    }
  }
  return "term1";
}

function labToSources(lab: PracticalLab): PracticalTutorReply["sources"] {
  return [
    {
      id: lab.id,
      subjectId: "networks-cybersecurity",
      unitNumber: lab.unitNumber,
      unitId: `unit-${lab.unitNumber}`,
      unitTitleAr: `Unit ${lab.unitNumber}`,
      lessonId: lab.lessonIds[0],
      lessonTitleAr: lab.titleAr,
      sourceType: "practical_lab",
      title: lab.titleAr,
    },
  ];
}

function examToSources(exam: PracticalExam): PracticalTutorReply["sources"] {
  return exam.unitNumbers.slice(0, 3).map((u) => ({
    id: `${exam.id}_u${u}`,
    subjectId: "networks-cybersecurity",
    unitNumber: u,
    unitId: `unit-${u}`,
    unitTitleAr: `Unit ${u}`,
    sourceType: "practical_lab",
    title: `عملي Unit ${u}`,
  }));
}

function formatLabWalkthrough(lab: PracticalLab): string {
  const lines: string[] = [];
  lines.push(`🧪 **شرح اللاب العملي: ${lab.titleAr}**`);
  lines.push(`> ${lab.titleEn} • **${lab.pageRefs}** • المستوى: **${lab.difficulty}**`);
  lines.push("");
  lines.push(`💡 **فكرة اللاب:** ${lab.summaryAr}`);
  lines.push("");

  for (const st of lab.steps) {
    lines.push(`**${st.titleAr}** *(على ${st.device})*`);
    lines.push(st.explanationAr);
    const cmdLines = st.commands
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    for (const cl of cmdLines.slice(0, 12)) {
      if (cl.startsWith("!") || cl.startsWith("#")) {
        lines.push(`*${cl}*`);
      } else {
        lines.push(`\`${cl}\``);
      }
    }
    if (st.verifyCommands) {
      const vLines = st.verifyCommands
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .join("  |  ");
      lines.push(`• ✅ **أوامر التحقق:** \`${vLines}\``);
    }
    if (st.warningAr) {
      lines.push(`• ⚠️ **تنبيه مهم:** ${st.warningAr}`);
    }
    lines.push("");
  }

  if (lab.troubleshootingAr.length > 0) {
    lines.push("🔧 **أشهر أعطال اللاب وإزاي تحلّها:**");
    for (const tr of lab.troubleshootingAr.slice(0, 2)) {
      lines.push(`• **${tr.problemAr}** ← ${tr.causeAr} ← الحل: \`${tr.fixCommand}\``);
    }
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function findBestMatchingLab(qNorm: string): { lab: PracticalLab; score: number } | null {
  const labKeywords: [string, RegExp, number][] = [
    ["lab-u18-ssh", /\bssh\b|telnet|rsa|vty|domain-name|show\s+ip\s+ssh/, 10],
    ["lab-u18-console-svi", /console|line\s+con|\bsvi\b|vlan\s*99|default-gateway|management\s+ip|password-encryption/, 10],
    ["lab-u18-firewall-dmz", /firewall|\bdmz\b|\bngfw\b|\bids\b|\bips\b|جدار\s*ناري|بورت\s*25|port\s*25|avc|amp/, 10],
    ["lab-u18-port-security", /port[\s-]*security|sticky|err[\s-]*disable|violation|restrict|protect|maximum\s+\d|امان\s+منافذ|تامين\s+المنفذ/, 11],
    ["lab-u18-dhcp-dai", /dhcp\s*snooping|\bdai\b|arp\s*inspection|option\s*82|binding\s*table|dhcp\s*pool|dhcp\s*starvation|dhcp\s*poisoning/, 11],
    ["lab-u19-recon-aaa", /nmap|dnsrecon|\bdig\b|whois|wireshark|استطلاع|فحص\s+المنافذ/, 10],
    ["lab-u19-vuln-aaa", /openvas|nessus|cvss|\bcve\b|\bcwe\b|backport|802\.1x|tacacs|radius|\baaa\b|ثغرات/, 11],
    ["lab-u20-nat-pat", /static\s*nat|dynamic\s*nat|\bpat\b|overload|\bnat\b|inside\s+local|inside\s+global|ترجمه\s+العناوين/, 10],
    ["lab-u20-ipsec-gre", /ipsec|isakmp|transform-set|crypto\s+map|\bgre\b|site-to-site|securityk9|\bvpn\b|نفق/, 11],
    ["lab-u20-mikrotik", /mikrotik|routeros|winbox|ميكروتيك|8291/, 11],
    ["lab-u24-controller", /network\s*controller|real\s*world|58000|provisioning|discovery|assurance|push\s*config|كنترولر/, 10],
    ["lab-u24-python", /telnetlib|netmiko|napalm|python|getpass|connecthandler|terminal\s+length|vlan\.py|conf\.py|بايثون|اتمته/, 11],
  ];

  let best: { lab: PracticalLab; score: number } | null = null;
  for (const [labId, rx, base] of labKeywords) {
    const matches = qNorm.match(new RegExp(rx.source, "gi"));
    if (matches && matches.length > 0) {
      const score = base + matches.length * 3;
      const lab = NETWORKS_PRACTICAL_LABS.find((l) => l.id === labId);
      if (lab && (!best || score > best.score)) {
        best = { lab, score };
      }
    }
  }
  return best;
}

/**
 * Main practical tutor router called BEFORE general RAG search for Networks & Cybersecurity
 * (or whenever the student explicitly asks for a practical exam, lab, topology, or lesson commands).
 */
export function tryHandlePracticalTutorQuery(params: {
  question: string;
  subjectId?: string;
  currentUnitId?: string;
  currentLessonId?: string;
  activeExam?: PracticalExam | null;
  examVariantNonce?: number;
}): PracticalTutorReply | null {
  const raw = params.question.trim();
  const qNorm = normAr(raw);
  const isOtherSubject =
    Boolean(params.subjectId) &&
    params.subjectId !== "networks-cybersecurity" &&
    !/شبكات|نيتورك|سيسكو|ميكروتيك|cisco|mikrotik|nmap|ipsec|nat|ssh|port-security|dhcp snooping|netmiko|وحده\s*(?:17|18|19|20|21|22|23|24)|unit\s*(?:17|18|19|20|21|22|23|24)/.test(
      qNorm
    );

  if (isOtherSubject && !params.activeExam) return null;

  // -------------------------------------------------------------------------
  // 1. FOLLOW-UP ON AN ACTIVE GENERATED PRACTICAL EXAM (Solution / Grading / Next Variant)
  // -------------------------------------------------------------------------
  if (params.activeExam) {
    const wantsSolution =
      /(?:اديني|هاتلي|اعرض|وريني|ايه|ما\s*هو)?\s*(?:الحل|الاجاب|الاوامر|النموذج)\s*(?:النموذجي|الكامل|بتاع|الامتحان|الشرح)?/.test(
        qNorm
      ) &&
      !/امتحان\s*(?:تاني|جديد|غير)/.test(qNorm) &&
      qNorm.length <= 65;

    if (wantsSolution) {
      return {
        answer: formatExamSolutionForTutorChat(params.activeExam),
        resolvedTopic: params.activeExam.titleAr,
        generatedExam: params.activeExam,
        sources: examToSources(params.activeExam),
      };
    }

    const wantsAnotherExam =
      /(?:امتحان|نموذج|اختبار).*(?:تاني|ثاني|جديد|غيره|غير\s*ده|مختلف|اخر)|^(?:تاني|واحد\s*تاني|غيره|جديد)$/.test(
        qNorm
      );
    if (wantsAnotherExam) {
      const nextScope = inferScopeFromQuery(
        qNorm,
        params.activeExam.scope,
        params.currentUnitId
      );
      const nextVariant = Math.max(1, (params.examVariantNonce || 0) + 1);
      const freshExam = generatePracticalExam(nextScope, nextVariant);
      return {
        answer: formatExamForTutorChat(freshExam),
        resolvedTopic: freshExam.titleAr,
        topology: freshExam.topology,
        addressingTable: freshExam.addressingTable,
        generatedExam: freshExam,
        sources: examToSources(freshExam),
      };
    }

    const looksLikeCliSubmission =
      /(?:صحح|قيم|راجعلي|شوف)\s*(?:حلي|الاوامر|الحل|اجابتي)/.test(qNorm) ||
      /(?:^|\n)\s*(?:[a-z0-9_-]+\(config[^)]*\)#)?\s*(?:interface\s+|switchport\s+|ip\s+(?:nat|dhcp|arp|domain-name|default-gateway)|crypto\s+|access-list\s+|line\s+(?:vty|con)|enable\s+secret|username\s+|nmap\s+|dig\s+|whois\s+|dnsrecon\s+|\/ip\s+|\/system\s+|\/user\s+|from\s+netmiko|import\s+telnetlib)/im.test(
        raw
      );

    if (looksLikeCliSubmission) {
      return {
        answer: gradeChatAnswerAgainstExam(raw, params.activeExam),
        resolvedTopic: params.activeExam.titleAr,
        generatedExam: params.activeExam,
        sources: examToSources(params.activeExam),
      };
    }
  }

  // -------------------------------------------------------------------------
  // 2. GENERATE A NEW PRACTICAL EXAM ON DEMAND (Always distinct from static exam!)
  // -------------------------------------------------------------------------
  const asksForPracticalExam =
    /(?:اعمل|اعملي|اعمللي|هات|هاتلي|عايز|اديني|ولد|ولّد|اختبرني|امتحني|امتحان|اختبار).*(?:امتحان|اختبار|نموذج).*(?:عملي|لاب|توبولوجي|تاني|جديد|غير\s*اللي\s*في\s*المنصه|الترم|وحده\s*(?:18|19|20|24)|unit\s*(?:18|19|20|24))/.test(
      qNorm
    ) ||
    /(?:امتحان|اختبار)\s*عملي/.test(qNorm) ||
    /(?:practical\s*exam|generate\s*.*exam|lab\s*exam)/.test(qNorm);

  if (asksForPracticalExam) {
    const scope = inferScopeFromQuery(qNorm, undefined, params.currentUnitId);
    // Variant >= 1 guarantees a FRESH scenario/IPs different from the static platform exam (variant 0)!
    const variantIdx = Math.max(1, (params.examVariantNonce || 0) + 1);
    const exam = generatePracticalExam(scope, variantIdx);
    return {
      answer: formatExamForTutorChat(exam),
      resolvedTopic: exam.titleAr,
      topology: exam.topology,
      addressingTable: exam.addressingTable,
      generatedExam: exam,
      sources: examToSources(exam),
    };
  }

  // -------------------------------------------------------------------------
  // 3. EXTRACT & REVIEW ALL COMMANDS IN CURRENT LESSON OR NAMED UNIT
  // -------------------------------------------------------------------------
  const asksAllCommands =
    /(?:طلع|طلعلي|هات|هاتلي|كل|راجع|راجعلي|مراجعه|قائمه).*(?:كمندات|كوماندات|الكمندات|الكوماندات|اوامر|الاوامر|commands)/.test(
      qNorm
    ) ||
    /(?:كمندات|كوماندات|اوامر)\s*(?:الدرس|الوحده|unit)/.test(qNorm);

  if (asksAllCommands) {
    const unitMatch = qNorm.match(/(?:وحده|unit)\s*(\d+)/);
    const refersCurrentLesson =
      Boolean(params.currentLessonId) &&
      (!unitMatch || /الدرس\s*(?:ده|دا|الحالي|هذا)/.test(qNorm));

    if (refersCurrentLesson && params.currentLessonId) {
      const cmds = getCommandsForLesson("networks-cybersecurity", params.currentLessonId);
      if (cmds.length > 0) {
        const lines: string[] = [
          `💻 **كل الأوامر العملية في الدرس الحالي (${cmds.length} أمر من الكتاب):**`,
          "",
        ];
        cmds.forEach((c, i) => {
          lines.push(
            `**${i + 1}) \`${c.command}\`** *(${c.prompt ? `${c.prompt} • ` : ""}${c.mode}${c.pageRef ? ` • ص ${c.pageRef}` : ""})*`
          );
          lines.push(`• ${c.explanationAr}`);
          if (c.parts && c.parts.length > 0) {
            lines.push(
              `• 🔎 **تفكيك الأمر:** ${c.parts.map((p) => `\`${p.token}\` (${p.meaningAr})`).join(" • ")}`
            );
          }
          lines.push(`• مثال: \`${c.example.split("\n")[0]}\``);
          if (c.expectedOutputAr) lines.push(`• ✅ **الناتج:** ${c.expectedOutputAr}`);
          if (c.examTipAr) lines.push(`• ⚡ *${c.examTipAr}*`);
          lines.push("");
        });
        return {
          answer: lines.join("\n").trim(),
          resolvedTopic: `أوامر الدرس ${params.currentLessonId}`,
          sources: [
            {
              id: `cmds_${params.currentLessonId}`,
              subjectId: "networks-cybersecurity",
              unitNumber: cmds[0].unitNumber,
              unitId: `unit-${cmds[0].unitNumber}`,
              unitTitleAr: `Unit ${cmds[0].unitNumber}`,
              lessonId: params.currentLessonId,
              page: cmds[0].pageRef,
              sourceType: "lesson_section",
              title: `أوامر الدرس (${cmds.length} أمر)`,
            },
          ],
        };
      }
    }

    const uNum = unitMatch ? Number(unitMatch[1]) : 0;
    if (uNum && [18, 19, 20, 24].includes(uNum)) {
      const cmds = getCommandsForUnit("networks-cybersecurity", uNum);
      if (cmds.length > 0) {
        const lines: string[] = [
          `💻 **مراجعة أهم أوامر الوحدة ${uNum} العملية (${cmds.length} أمر من الكتاب):**`,
          "",
        ];
        cmds.slice(0, 16).forEach((c, i) => {
          lines.push(`**${i + 1}) \`${c.command}\`** *(${c.mode})* — ${c.explanationAr}`);
        });
        if (cmds.length > 16) {
          lines.push("");
          lines.push(
            `📌 باقي الأوامر كلها مع اختبار الحفظ التفاعلي موجودة في صفحة **العملي واللابات -> دليل كل الكوماندات**.`
          );
        }
        return {
          answer: lines.join("\n").trim(),
          resolvedTopic: `أوامر الوحدة ${uNum}`,
          sources: [
            {
              id: `cmds_u${uNum}`,
              subjectId: "networks-cybersecurity",
              unitNumber: uNum,
              unitId: `unit-${uNum}`,
              unitTitleAr: `Unit ${uNum}`,
              sourceType: "unit_overview",
              title: `دليل أوامر Unit ${uNum}`,
            },
          ],
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. PRACTICAL SYLLABUS OVERVIEW ("إيه اللي علينا عملي؟" / "اشرحلي عملي الوحدة 18")
  // -------------------------------------------------------------------------
  const asksPracticalSyllabus =
    /(?:ايه\s*اللي\s*علينا\s*عملي|المنهج\s*العملي|اللابات\s*اللي\s*علينا|عملي\s*(?:الترم|المنهج|التخصص)|اشرحلي\s*عملي\s*(?:الوحده|وحده|unit))/.test(
      qNorm
    ) ||
    /(?:لابات|توبولوجي|عملي)\s*(?:الوحده|وحده|unit)\s*(?:18|19|20|24)/.test(qNorm);

  if (asksPracticalSyllabus) {
    const uMatch = qNorm.match(/(?:وحده|unit)\s*(\d+)/);
    const term1Only = /الترم\s*الاول|ترم\s*اول/.test(qNorm);
    const term2Only = /الترم\s*الثان|الترم\s*التان|ترم\s*تان|ترم\s*ثان/.test(qNorm);
    const targetUnit = uMatch ? Number(uMatch[1]) : 0;

    const matchingLabs = NETWORKS_PRACTICAL_LABS.filter((l) => {
      if (targetUnit) return l.unitNumber === targetUnit;
      if (term1Only) return l.term === 1;
      if (term2Only) return l.term === 2;
      return true;
    });

    if (matchingLabs.length > 0) {
      const heading = targetUnit
        ? `🧪 **خريطة العملي واللابات المطلوبة في الوحدة ${targetUnit}:**`
        : term1Only
          ? "🧪 **كل العملي واللابات المقررة عليك في الترم الأول (Units 18–20):**"
          : term2Only
            ? "🧪 **كل العملي واللابات المقررة عليك في الترم الثاني (Units 21–24):**"
            : "🧪 **خريطة المنهج العملي الكامل لتخصص الشبكات والأمن السيبراني (الترمين):**";

      const lines: string[] = [heading, ""];
      matchingLabs.forEach((lab, idx) => {
        lines.push(`**${idx + 1}) [Unit ${lab.unitNumber}] ${lab.titleAr}** *(${lab.pageRefs})*`);
        lines.push(`• ${lab.summaryAr}`);
        lines.push(`• **المهارات:** ${lab.skillsAr.slice(0, 3).join(" • ")}`);
        lines.push("");
      });
      lines.push(
        "✨ تقدر تقولي مثلاً **«اشرحلي لاب IPsec خطوة بخطوة»** أو **«اعمل لي امتحان عملي على الوحدة 18»** وهطلعلك التوبولوجي بالـ IPs فوراً!"
      );

      const firstLab = matchingLabs[0];
      return {
        answer: lines.join("\n").trim(),
        resolvedTopic: heading,
        topology: targetUnit ? firstLab.topology : undefined,
        addressingTable: targetUnit ? firstLab.addressingTable : undefined,
        sources: matchingLabs.slice(0, 4).flatMap(labToSources),
      };
    }
  }

  // -------------------------------------------------------------------------
  // 5. EXPLAIN A SPECIFIC PRACTICAL LAB OR SHOW ITS TOPOLOGY DIAGRAM
  // -------------------------------------------------------------------------
  const asksSpecificLabOrTopo =
    /(?:لاب|عملي|توبولوجي|رسمه\s*توبولوجي|خطوات\s*(?:اعداد|تطبيق|تفعيل|عمل)|ازاي\s*(?:اعمل|افعل|اضبط|اطبق)|practical|topology|lab)/.test(
      qNorm
    );

  if (asksSpecificLabOrTopo) {
    const matched = findBestMatchingLab(qNorm);
    if (matched) {
      return {
        answer: formatLabWalkthrough(matched.lab),
        resolvedTopic: matched.lab.titleAr,
        topology: matched.lab.topology,
        addressingTable: matched.lab.addressingTable,
        sources: labToSources(matched.lab),
      };
    }
  }

  return null;
}

export function getAllPracticalIndexDocs() {
  const docs: {
    id: string;
    subjectId: string;
    track: string;
    unitNumber: number;
    unitId: string;
    lessonId?: string;
    page?: number;
    sourceType: "lesson_concept";
    title: string;
    bullets: string[];
    commands: { label: string; code: string; noteAr: string }[];
  }[] = [];

  for (const lab of NETWORKS_PRACTICAL_LABS) {
    docs.push({
      id: `plab_${lab.id}`,
      subjectId: "networks-cybersecurity",
      track: "networks",
      unitNumber: lab.unitNumber,
      unitId: `unit-${lab.unitNumber}`,
      lessonId: lab.lessonIds[0],
      sourceType: "lesson_concept",
      title: `لاب عملي: ${lab.titleAr} (${lab.titleEn})`,
      bullets: [
        lab.summaryAr,
        ...lab.skillsAr,
        ...lab.troubleshootingAr.map(
          (t) => `عطل: ${t.problemAr} — السبب: ${t.causeAr} — الحل: ${t.fixCommand}`
        ),
      ],
      commands: lab.steps.map((s) => ({
        label: `${s.device}: ${s.titleAr}`,
        code: s.commands,
        noteAr: s.explanationAr,
      })),
    });
  }

  for (const cmd of NETWORKS_LESSON_COMMANDS) {
    docs.push({
      id: `pcmd_${cmd.id}`,
      subjectId: "networks-cybersecurity",
      track: "networks",
      unitNumber: cmd.unitNumber,
      unitId: `unit-${cmd.unitNumber}`,
      lessonId: cmd.lessonId,
      page: cmd.pageRef,
      sourceType: "lesson_concept",
      title: `أمر عملي (${cmd.mode}): ${cmd.command}`,
      bullets: [
        cmd.explanationAr,
        ...(cmd.parts || []).map((p) => `${p.token}: ${p.meaningAr}`),
        ...(cmd.expectedOutputAr ? [`الناتج المتوقع: ${cmd.expectedOutputAr}`] : []),
        ...(cmd.examTipAr ? [`تركاية امتحان: ${cmd.examTipAr}`] : []),
      ],
      commands: [
        {
          label: `${cmd.command} (${cmd.mode})`,
          code: cmd.example,
          noteAr: cmd.explanationAr,
        },
      ],
    });
  }

  return docs;
}
