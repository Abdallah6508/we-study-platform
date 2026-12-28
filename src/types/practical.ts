export type TopologyDeviceKind =
  | "router"
  | "switch"
  | "l3switch"
  | "pc"
  | "server"
  | "attacker"
  | "isp"
  | "firewall"
  | "controller"
  | "mikrotik"
  | "phone"
  | "cloud";

export interface TopologyNode {
  id: string;
  label: string;
  kind: TopologyDeviceKind;
  /** X coordinate in viewBox (0..820) */
  x: number;
  /** Y coordinate in viewBox (0..360) */
  y: number;
  /** Primary IP / CIDR shown directly under the node */
  ip?: string;
  /** Secondary metadata (MAC, VLAN SVI, Role) */
  sublabel?: string;
  /** Optional status highlight badge */
  badge?: string;
  badgeTone?: "accent" | "success" | "danger" | "warn";
}

export interface TopologyLink {
  from: string;
  to: string;
  fromIf?: string;
  toIf?: string;
  /** Subnet or link caption displayed on a pill at midpoint */
  label?: string;
  style?: "solid" | "dashed" | "tunnel" | "wan" | "trusted" | "danger";
  /** Optional curve offset (-50..50) so parallel links never overlap */
  curve?: number;
}

export interface TopologyZone {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "blue" | "emerald" | "amber" | "rose" | "slate";
}

export interface TopologySpec {
  titleAr: string;
  titleEn?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
  zones?: TopologyZone[];
  nodes: TopologyNode[];
  links: TopologyLink[];
  legendAr?: string[];
}

export interface AddressingRow {
  device: string;
  iface: string;
  ipAddress: string;
  subnetMask: string;
  gatewayOrRole: string;
}

export type CommandCategory =
  | "config"
  | "verify"
  | "security"
  | "troubleshoot"
  | "recon"
  | "automation"
  | "gui";

export interface CommandPartExplanation {
  token: string;
  meaningAr: string;
}

export interface LessonCommandItem {
  id: string;
  unitNumber: number;
  lessonId: string;
  lessonTitleAr?: string;
  lessonTitleEn?: string;
  category?: CommandCategory;
  command: string;
  syntax: string;
  prompt?: string;
  mode:
    | "Global Config"
    | "Interface Config"
    | "Line Config"
    | "DHCP Config"
    | "ISAKMP / Crypto"
    | "Router Config"
    | "Privileged EXEC"
    | "Client / CMD"
    | "Kali Linux"
    | "MikroTik RouterOS"
    | "Python Automation"
    | "Packet Tracer GUI";
  example: string;
  explanationAr: string;
  parts?: CommandPartExplanation[];
  expectedOutputAr?: string;
  expectedOutputCode?: string;
  examTipAr?: string;
  pageRef?: number;
}

export interface PracticalStepLineNote {
  cmd: string;
  explainAr: string;
}

export interface PracticalStep {
  titleAr: string;
  device: string;
  explanationAr: string;
  commands: string;
  language: "cisco" | "bash" | "python" | "routeros" | "steps";
  lineNotes?: PracticalStepLineNote[];
  verifyCommands?: string;
  expectedOutput?: string;
  warningAr?: string;
}

export interface PracticalLab {
  id: string;
  unitNumber: number;
  term: 1 | 2;
  lessonIds: string[];
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  pageRefs: string;
  difficulty: "أساسي" | "متوسط" | "متقدم";
  durationMinutes?: number;
  toolsUsed?: string[];
  prerequisitesAr?: string[];
  skillsAr: string[];
  topology: TopologySpec;
  addressingTable: AddressingRow[];
  steps: PracticalStep[];
  troubleshootingAr: { problemAr: string; causeAr: string; fixCommand: string }[];
}

export interface PracticalExamTask {
  id: string;
  number: number;
  points: number;
  device: string;
  unitNumber: number;
  titleAr: string;
  promptAr: string;
  promptEn?: string;
  hintAr: string;
  /** Keywords/command patterns used by the smart CLI grader */
  requiredChecks: {
    labelAr: string;
    patterns: string[];
  }[];
  solutionCode: string;
  solutionLanguage: "cisco" | "bash" | "python" | "routeros" | "steps";
  explanationAr: string;
}

export type PracticalExamScope =
  | "term1"
  | "term2"
  | "all"
  | "unit-18"
  | "unit-19"
  | "unit-20"
  | "unit-24";

export interface PracticalExam {
  id: string;
  scope: PracticalExamScope;
  term: 1 | 2 | "all";
  unitNumbers: number[];
  titleAr: string;
  titleEn: string;
  scenarioAr: string;
  durationMinutes: number;
  totalPoints: number;
  isGenerated?: boolean;
  variantLabel?: string;
  topology: TopologySpec;
  addressingTable: AddressingRow[];
  tasks: PracticalExamTask[];
}
