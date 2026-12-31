import type { TrackId } from "@/types/curriculum";
import type {
  AddressingRow,
  PracticalExam,
  TopologySpec,
} from "@/types/practical";
import {
  getAllPracticalIndexDocs,
  tryHandlePracticalTutorQuery,
} from "@/lib/practicalTutor";
import { fetchWithRetry, fetchWithTimeout } from "@/lib/fetchWithTimeout";

export interface IndexedCommand {
  label: string;
  code: string;
  noteAr: string;
}

export interface IndexedTable {
  headers: string[];
  rows: string[][];
}

export interface IndexedUnitLessonRef {
  lessonId: string;
  lessonNumber: number;
  titleAr: string;
  titleEn?: string;
  startPage: number;
  endPage: number;
}

export interface IndexedSectionRef {
  id: string;
  heading: string;
  headingEn?: string;
  page?: number;
}

export type SearchDocType =
  | "unit_overview"
  | "lesson_overview"
  | "lesson_section"
  | "lesson_concept"
  | "atomic_fact"
  | "key_term"
  | "question";

export interface ClientSearchDoc {
  id: string;
  subjectId: string;
  subjectNameAr?: string;
  subjectLang?: string;
  track: string;
  unitNumber: number;
  unitId: string;
  unitTitleAr?: string;
  unitTitleEn?: string;
  lessonId?: string;
  lessonNumber?: number;
  lessonTitleAr?: string;
  lessonTitleEn?: string;
  sectionId?: string;
  page?: number;
  endPage?: number;
  sourceType: SearchDocType;
  title?: string;
  term?: string;
  qPrompt?: string;
  qAnswer?: string;
  qType?: string;
  tpkCode?: string;
  acceptedAnswers?: string[];
  excerptAr?: string;
  excerptEn?: string;
  keyPoints?: string[];
  keyPointsEn?: string[];
  bullets?: string[];
  commands?: IndexedCommand[];
  tables?: IndexedTable[];
  unitLessons?: IndexedUnitLessonRef[];
  sectionHeadings?: IndexedSectionRef[];
}

export interface ClientTutorSource {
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
  excerptAr?: string;
  excerptEn?: string;
}

export const INDEXED_SUBJECTS = [
  "arabic",
  "economics",
  "english",
  "math",
  "networks-cybersecurity",
  "physics",
  "religion",
  "social-studies",
] as const;

const INDEXED_SUBJECT_SET = new Set<string>(INDEXED_SUBJECTS);

type TutorIntent =
  | "explain_unit"
  | "explain_lesson"
  | "why_question"
  | "compare"
  | "command"
  | "vocab_meaning"
  | "practice_example"
  | "summarize"
  | "define"
  | "practical_lab"
  | "practical_exam"
  | "general";

const STOPWORDS = new Set([
  "في", "من", "على", "الى", "إلى", "عن", "مع", "هل", "ما", "ماذا", "كيف",
  "لماذا", "ليه", "ايه", "إيه", "هو", "هي", "هم", "ده", "دي", "دول", "اللي",
  "الذي", "التي", "او", "أو", "و", "ان", "أن", "إن", "كان", "تكون", "يكون",
  "ال", "الـ", "وال", "والـ",
  "عشان", "علشان", "يعني", "بسيط", "بسيطة", "ببساطة", "ببساطه", "اشرح", "اشرحلي",
  "اشرحها", "اشرحهالي", "شرح", "قولي", "ممكن", "عايز", "اعرف", "الفرق", "بين",
  "تعريف", "معنى", "معني", "قارن", "سؤال", "السؤال", "اجابة", "اجابه", "الاجابة",
  "الاجابه", "الصحيحة", "الصحيحه", "كده", "كدا", "الكتاب", "المنهج", "نقطة", "نقطه",
  "اكتر", "أكتر", "مثال", "امثلة", "لخص", "لخصلي", "لخصهالي", "ملخص", "نقط",
  "باختصار", "هاتلي", "اديني", "عليها", "عليه", "فيها", "فيه", "درس", "الدرس",
  "وحده", "الوحدة", "الوحده", "بالتفصيل", "بالكامل", "كله", "كلها", "كلمه", "كلمة",
  "مفرد", "جمع", "مضاد", "مرادف", "هذا", "هذه", "الحالي", "اذكر", "عرف", "عرفلي",
  "فهمني", "تشرحلي", "اتكلم", "what", "is", "the", "a", "an", "of", "to", "in",
  "for", "and", "or", "how", "why", "explain", "define", "are", "do", "does",
  "difference", "between", "about", "compare", "which", "following", "best",
  "describes", "true", "false", "correct", "answer", "lesson", "unit", "this",
]);

// Comprehensive bilingual & synonym bridge covering ALL 45 units across ALL 8 WE Grade 3 subjects
const BILINGUAL_EXPANSIONS: [string, string[]][] = [
  // === Networks & Cybersecurity (Units 17–24) ===
  ["امن المعلومات", ["information", "security", "infosec", "cia"]],
  ["امن سيبراني", ["cybersecurity", "cyber", "threats"]],
  ["الامن السيبراني", ["cybersecurity", "cyber", "threats"]],
  ["مثلث الامان", ["cia", "triad", "confidentiality", "integrity", "availability"]],
  ["سريه", ["confidentiality", "encryption"]],
  ["سلامه البيانات", ["integrity", "hash", "hashing", "checksum"]],
  ["توافر", ["availability", "redundancy", "dos", "ddos"]],
  ["جدار ناري", ["firewall", "stateful", "stateless", "ngfw"]],
  ["جدران ناريه", ["firewall", "stateful", "ngfw"]],
  ["منع التسلل", ["ips", "intrusion", "prevention"]],
  ["كشف التسلل", ["ids", "intrusion", "detection"]],
  ["بروكسي", ["proxy", "server"]],
  ["تشفير متماثل", ["symmetric", "encryption", "aes", "des", "3des"]],
  ["تشفير غير متماثل", ["asymmetric", "encryption", "rsa", "public", "private"]],
  ["تشفير", ["encryption", "cryptography", "cipher", "plaintext", "ciphertext", "decryption"]],
  ["encryption", ["تشفير", "cryptography", "plaintext", "ciphertext", "decryption", "cipher"]],
  ["فك التشفير", ["decryption", "ciphertext", "plaintext"]],
  ["توقيع رقمي", ["digital", "signature", "pki", "certificate"]],
  ["تجزئه", ["hash", "hashing", "message", "digest", "one-way", "sha", "md5", "integrity"]],
  ["hashing", ["hash", "message", "digest", "one-way", "تجزئه", "sha", "md5", "integrity"]],
  ["hash", ["hashing", "message", "digest", "one-way", "تجزئه", "sha", "md5", "integrity"]],
  ["symmetric", ["متماثل", "secret-key", "aes", "des", "3des"]],
  ["asymmetric", ["غير متماثل", "public-key", "rsa", "private"]],
  ["infosec", ["information", "security", "امن المعلومات", "cia"]],
  ["cybersecurity", ["امن سيبراني", "cyber", "digital"]],
  ["telnet", ["tcp", "23", "plain", "unencrypted"]],
  ["ssh", ["secure", "shell", "tcp", "22", "encrypted"]],
  ["tacacs", ["tcp", "49", "separates", "entire"]],
  ["radius", ["udp", "1645", "1812", "merges"]],
  ["برامج خبيثه", ["malware", "virus", "worm", "trojan", "ransomware", "spyware"]],
  ["برمجيات خبيثه", ["malware", "ransomware", "spyware", "trojan", "worm"]],
  ["فيروس", ["virus", "malware"]],
  ["دوده", ["worm", "malware"]],
  ["حصان طرواده", ["trojan", "malware"]],
  ["فديه", ["ransomware"]],
  ["فيديه", ["ransomware"]],
  ["برامج تجسس", ["spyware", "keylogger"]],
  ["تصيد", ["phishing", "spear", "vishing", "smishing", "social", "engineering"]],
  ["هندسه اجتماعيه", ["social", "engineering", "phishing", "pretexting", "baiting"]],
  ["حجب الخدمه", ["dos", "ddos", "denial", "service", "botnet"]],
  ["رجل في المنتصف", ["mitm", "man-in-the-middle", "arp", "spoofing"]],
  ["حقن sql", ["sql", "injection", "database"]],
  ["اختراق اخلاقي", ["ethical", "hacking", "white", "hat", "penetration"]],
  ["تدقيق امني", ["audit", "internal", "external", "compliance"]],
  ["اخلاقيات", ["ethical", "ethics", "legal"]],
  ["تامين المنفذ", ["port-security", "port", "security", "sticky", "err-disabled", "violation"]],
  ["امن المنفذ", ["port-security", "port", "security", "sticky", "violation"]],
  ["تسميم", ["poisoning", "arp", "dai", "spoofing"]],
  ["انتحال", ["spoofing", "arp", "dhcp", "mac"]],
  ["تنصت dhcp", ["dhcp", "snooping", "trusted", "untrusted"]],
  ["فحص arp", ["dai", "dynamic", "arp", "inspection"]],
  ["شجره الامتداد", ["stp", "spanning-tree", "bpdu", "root", "guard"]],
  ["استطلاع سلبي", ["passive", "reconnaissance", "osint", "whois", "dns"]],
  ["استطلاع نشط", ["active", "reconnaissance", "nmap", "probe", "ping"]],
  ["فحص الثغرات", ["vulnerability", "scan", "scanner", "cve", "cvss", "cwe", "nessus"]],
  ["فحص المنافذ", ["port", "scan", "nmap", "syn", "udp"]],
  ["تنصت", ["sniffing", "wireshark", "passive", "packet"]],
  ["مصادقه", ["authentication", "aaa", "802.1x", "radius", "tacacs"]],
  ["تفويض", ["authorization", "aaa"]],
  ["محاسبه", ["accounting", "aaa"]],
  ["قوائم التحكم", ["acl", "access", "list", "standard", "extended", "permit", "deny"]],
  ["شبكه خاصه افتراضيه", ["vpn", "ipsec", "tunnel", "site-to-site", "remote", "gre"]],
  ["ترجمه العناوين", ["nat", "pat", "static", "dynamic", "inside", "outside", "overload"]],
  ["ميكروتيك", ["mikrotik", "routeros", "winbox", "firewall"]],
  ["محاكاه افتراضيه", ["virtualization", "hypervisor", "type", "vm", "vmware"]],
  ["حاويات", ["containers", "docker", "aci", "aks", "kubernetes"]],
  ["حوسبه سحابيه", ["cloud", "computing", "iaas", "paas", "saas", "azure"]],
  ["سحابه", ["cloud", "azure", "iaas", "paas", "saas", "storage"]],
  ["تخزين ازور", ["azure", "storage", "blob", "file", "queue", "table", "lrs", "zrs", "grs"]],
  ["هويه ازور", ["azure", "entra", "identity", "rbac", "mfa", "zero", "trust"]],
  ["اداره التكاليف", ["cost", "management", "pricing", "calculator", "tco", "azure"]],
  ["موارد ازور", ["arm", "resource", "manager", "group", "subscription", "azure"]],
  ["مراقبه ازور", ["monitor", "advisor", "service", "health", "log", "analytics", "azure"]],
  ["اتمته الشبكات", ["automation", "api", "rest", "restful", "python", "controller", "sdn", "devnet"]],
  ["نت ميكو", ["netmiko", "napalm", "paramiko", "python", "ssh"]],
  ["نابالم", ["napalm", "netmiko", "python", "automation"]],
  ["بيانات منظمه", ["json", "yaml", "xml", "data", "format"]],
  ["برمجه الشبكات", ["sdn", "api", "rest", "netconf", "restconf", "ansible"]],
  ["ويندوز", ["windows", "os", "security", "firewall", "defender"]],
  ["لينكس", ["linux", "os", "security", "chmod", "sudo", "permissions"]],

  // === Physics (Units 9–12) ===
  ["كهرومغناطيس", ["electromagnetism", "electromagnetic", "magnetic", "oersted"]],
  ["اورستد", ["oersted", "compass", "deflected", "magnetic", "field"]],
  ["فيض مغناطيسي", ["magnetic", "flux", "weber", "tesla", "phi"]],
  ["كثافه الفيض", ["magnetic", "flux", "density", "tesla"]],
  ["سلك مستقيم", ["straight", "wire", "conductor", "ampere", "right-hand", "concentric"]],
  ["ملف دائري", ["circular", "coil", "loop", "magnetic"]],
  ["ملف لولبي", ["solenoid", "helix", "coil", "magnetic"]],
  ["براده الحديد", ["iron", "filings", "shape", "magnetic", "field"]],
  ["بوصله", ["compass", "needle", "direction"]],
  ["قاعده اليد اليمني", ["right-hand", "ampere", "fleming", "rule"]],
  ["قاعده فليمنج", ["fleming", "left-hand", "right-hand", "rule", "force"]],
  ["قوه مغناطيسيه", ["magnetic", "force", "bil", "sin", "fleming"]],
  ["عزم الازدواج", ["torque", "magnetic", "dipole", "bian", "coil"]],
  ["جلفانومتر", ["galvanometer", "moving", "coil", "sensitivity"]],
  ["اميتر", ["ammeter", "shunt", "resistor", "parallel"]],
  ["فولتميتر", ["voltmeter", "multiplier", "resistor", "series"]],
  ["اوميتر", ["ohmmeter", "unknown", "resistance", "standard"]],
  ["مجزئ التيار", ["shunt", "resistor", "ammeter"]],
  ["مضاعف الجهد", ["multiplier", "resistor", "voltmeter"]],
  ["حث كهرومغناطيسي", ["electromagnetic", "induction", "faraday", "lenz", "emf"]],
  ["قانون فاراداي", ["faraday", "law", "induction", "emf", "flux"]],
  ["فاراداي", ["faraday", "law", "induction", "emf"]],
  ["قاعده لنز", ["lenz", "law", "opposes", "induction"]],
  ["لنز", ["lenz", "law", "opposes", "induction"]],
  ["تيارات دواميه", ["eddy", "currents", "laminated", "core"]],
  ["حث متبادل", ["mutual", "induction", "henry", "primary", "secondary"]],
  ["حث ذاتي", ["self-induction", "self", "inductance", "henry", "back"]],
  ["دينامو", ["dynamo", "ac", "generator", "slip", "rings", "commutator"]],
  ["مولد كهرب", ["generator", "dynamo", "ac", "dc"]],
  ["محول كهرب", ["transformer", "step-up", "step-down", "efficiency", "turns"]],
  ["محول رافع", ["step-up", "transformer"]],
  ["محول خافض", ["step-down", "transformer"]],
  ["محرك كهرب", ["electric", "motor", "commutator", "torque"]],
  ["جسم اسود", ["black", "body", "radiation", "planck", "wien"]],
  ["بلانك", ["planck", "quantum", "photon", "black", "body"]],
  ["قانون فين", ["wien", "displacement", "wavelength", "temperature"]],
  ["انبعاث حراري", ["thermionic", "emission", "crt", "cathode", "ray"]],
  ["تاثير كهروضوئي", ["photoelectric", "effect", "einstein", "photon", "work", "function"]],
  ["داله الشغل", ["work", "function", "threshold", "frequency", "photoelectric"]],
  ["تردد حرج", ["threshold", "frequency", "critical", "photoelectric"]],
  ["كومبتون", ["compton", "effect", "scattering", "photon", "momentum"]],
  ["كومتون", ["compton", "effect", "scattering", "photon", "momentum"]],
  ["فوتون", ["photon", "energy", "momentum", "compton", "planck"]],
  ["اشعه سينيه", ["x-rays", "x-ray", "coolidge", "bremsstrahlung", "characteristic"]],
  ["دي برولي", ["de", "broglie", "wavelength", "wave", "particle"]],
  ["ميكروسكوب الكتروني", ["electron", "microscope", "wavelength", "resolving"]],
  ["ليزر", ["laser", "stimulated", "spontaneous", "emission", "population", "inversion", "coherent"]],
  ["انبعاث مستحث", ["stimulated", "emission", "laser"]],
  ["اسكان معكوس", ["population", "inversion", "laser", "metastable"]],
  ["اشباه الموصلات", ["semiconductors", "silicon", "germanium", "doping", "intrinsic"]],
  ["تطعيم", ["doping", "n-type", "p-type", "donor", "acceptor"]],
  ["وصله ثنائيه", ["diode", "p-n", "junction", "forward", "reverse", "bias", "rectification"]],
  ["ترانزستور", ["transistor", "bjt", "npn", "pnp", "base", "emitter", "collector", "amplifier", "switch"]],
  ["بوابات منطقيه", ["logic", "gates", "and", "or", "not", "truth", "table"]],

  // === Mathematics (Units 9–12) ===
  ["مشتقات عليا", ["higher", "derivatives", "second", "third", "differentiation"]],
  ["مشتقات", ["derivative", "derivatives", "differentiation", "power", "product", "quotient", "chain"]],
  ["اشتقاق ضمني", ["implicit", "differentiation"]],
  ["اشتقاق بارامتري", ["parametric", "differentiation"]],
  ["قاعده السلسله", ["chain", "rule", "composite", "differentiation"]],
  ["قاعده الضرب", ["product", "rule", "differentiation"]],
  ["حاصل الضرب", ["product", "rule", "differentiation"]],
  ["قاعده القسمه", ["quotient", "rule", "differentiation"]],
  ["حاصل القسمه", ["quotient", "rule", "differentiation"]],
  ["قاعده القوه", ["power", "rule", "differentiation"]],
  ["مماس وعمودي", ["tangent", "normal", "slope", "equation"]],
  ["نقط حرجه", ["critical", "points", "stationary"]],
  ["عظمي وصغري", ["maximum", "minimum", "local", "absolute", "extrema"]],
  ["تحدب وانقلاب", ["concavity", "convexity", "convex", "inflection", "second", "derivative"]],
  ["نقطه انقلاب", ["inflection", "point", "concavity", "convexity"]],
  ["رسم المنحنيات", ["tracing", "graphs", "curve", "sketching"]],
  ["مضروب", ["factorial", "permutations"]],
  ["تباديل", ["permutations", "npr", "arrangement", "order"]],
  ["توافيق", ["combinations", "ncr", "selection"]],
  ["ذات الحدين", ["binomial", "theorem", "expansion", "general", "term"]],
  ["محددات", ["determinants", "determinant", "cramer", "cofactor", "minor"]],
  ["مصفوفات", ["matrices", "matrix", "transpose", "multiplication", "addition"]],
  ["مصفوفه", ["matrix", "matrices", "inverse", "determinant"]],
  ["معكوس ضربي", ["inverse", "matrix", "adjoint", "determinant"]],
  ["معادلات خطيه", ["linear", "equations", "inverse", "matrix", "system"]],
  ["دوال مثلثيه", ["trigonometric", "functions", "sin", "cos", "tan", "sec"]],
  ["تكامل بالتعويض", ["integration", "substitution"]],
  ["تكامل بالتجزيء", ["integration", "parts"]],
  ["تكامل محدد", ["definite", "integral", "integration", "limits"]],
  ["تكامل غير محدد", ["indefinite", "integral", "antiderivative"]],
  ["تكامل", ["integral", "integration", "indefinite", "definite", "area", "volume"]],
  ["مساحه", ["area", "plane", "definite", "integral"]],
  ["حجوم", ["volume", "revolution", "solids", "definite", "integral"]],
  ["نزعه مركزيه", ["central", "tendency", "mean", "median", "mode"]],
  ["وسط حسابي", ["mean", "arithmetic", "average"]],
  ["وسيط", ["median", "central", "tendency"]],
  ["منوال", ["mode", "frequent"]],
  ["تشتت", ["dispersion", "variation", "range", "variance", "standard", "deviation"]],
  ["تباين", ["variance", "dispersion", "standard", "deviation"]],
  ["انحراف معياري", ["standard", "deviation", "variance"]],
  ["معامل الاختلاف", ["coefficient", "variation", "cv"]],
  ["احداث متنافيه", ["mutually", "exclusive", "events", "probability"]],
  ["احتمال", ["probability", "sample", "space", "event", "mutually", "exclusive"]],
  ["توزيع طبيعي", ["normal", "distribution", "standard", "z-score", "bell"]],

  // === English Grammar & Themes (Units 1–12) ===
  ["مبني للمجهول", ["passive", "voice", "active", "past", "participle"]],
  ["كلام غير مباشر", ["reported", "speech", "indirect", "questions", "statements", "commands"]],
  ["مضارع تام بسيط", ["present", "perfect", "simple"]],
  ["مضارع تام مستمر", ["present", "perfect", "continuous"]],
  ["مضارع تام", ["present", "perfect", "simple", "continuous", "since", "for"]],
  ["ماضي تام بسيط", ["past", "perfect", "simple"]],
  ["ماضي تام مستمر", ["past", "perfect", "continuous"]],
  ["ماضي تام", ["past", "perfect", "simple", "continuous", "before", "after"]],
  ["صفات مركبه", ["compound", "adjectives", "hyphen"]],
  ["سببيه", ["causative", "have", "get", "make", "let", "allow"]],
  ["افعال ناقصه", ["modal", "verbs", "deduction", "regret", "blame", "must", "can't", "might"]],
  ["ضمائر الوصل", ["relative", "clauses", "defining", "non-defining", "reduction", "who", "which"]],
  ["سؤال مذيل", ["question", "tags"]],
  ["مقارنه وتفضيل", ["comparative", "superlative", "adjectives"]],
  ["مصدر", ["infinitive", "gerund", "verb", "patterns"]],
  ["الممرضه ساره", ["nurse", "sarah", "hospital", "shift"]],
  ["شعاب مرجانيه", ["coral", "reefs", "ocean", "marine"]],
  ["ثقوب سوداء", ["black", "hole", "holes", "space"]],
  ["حمورابي", ["hammurabi", "babylon", "civilizations"]],
  ["عداله مناخيه", ["climate", "justice", "meteorologist"]],

  // === Arabic / Economics / Social Studies / Religion Concept Synonyms (incl. Term 1 2026–2027) ===
  ["طلعت حرب", ["بنك مصر", "مصر للطيران", "استوديو مصر", "الغزل والنسيج", "شركات", "اقتصاد وطني"]],
  ["بنك مصر", ["طلعت حرب", "شركات", "1920", "اقتصاد وطني"]],
  ["المواطنه", ["الانتماء", "الولاء", "الوطن", "الحقوق", "الواجبات"]],
  ["طاقه نوويه", ["الضبعه", "سلاح ذو حدين", "توليد الكهرباء", "تحليه المياه", "اشعاع"]],
  ["احترام المراه", ["الاسلام", "المساواه", "الكرامه", "المراه"]],
  ["جيش مصر", ["الجيش", "التضحيه", "الوطن", "الكرامه"]],
  ["المساء", ["خليل مطران", "الرومانسيه", "الصخره", "الموج", "العذاب"]],
  ["تعبير وظيفي", ["البرقيه", "اللافته", "التقرير", "التلخيص", "الرساله", "الدعوه"]],
  ["تعبير ابداعي", ["المقال", "القصه", "افكار", "عناصر"]],
  ["تجربه شعريه", ["الوجدان", "الفكر", "الصور التعبيريه", "عناصر"]],
  ["راسمال", ["النظام الرأسمالي", "رأسمالي", "الراسمالي", "ملكية خاصة"]],
  ["اشتراك", ["النظام الاشتراكي", "اشتراكي", "الاشتراكي", "ملكية عامة", "الدولة"]],
  ["مشكله اقتصاديه", ["الندرة", "الاختيار", "التضحية", "الفرصة البديلة", "الموارد"]],
  ["فرصه بديله", ["تكلفة الفرصة البديلة", "الندرة", "أفضل بديل"]],
  ["عناصر الانتاج", ["الأرض", "العمل", "رأس المال", "التنظيم"]],
  ["مرونه سعريه", ["مرن", "غير مرن", "متكافئ المرونة", "عديم المرونة", "لانهائي المرونة", "المرونة"]],
  ["سعر توازني", ["التوازن", "العرض", "الطلب", "فائض", "عجز"]],
  ["سيد السوق", ["المستهلك", "الطلب", "عناصر الطلب"]],
  ["بيروقراطي", ["الهيكل البيروقراطي", "الابداع", "الابتكار", "سلطة القرار"]],
  ["جدوي", ["دراسة الجدوى", "التسويقية", "الفنية", "التمويلية"]],
  ["احتكار", ["المنافسة الكاملة", "المنافسة الاحتكارية", "الاحتكار", "المحتكر"]],
  ["قروض", ["الاقتراض", "القروض", "البنوك"]],
  ["نفقات", ["النفقات العامة", "المالية العامة"]],
  ["ايرادات", ["الإيرادات العامة", "الضرائب", "الرسوم"]],
  ["بدل", ["البدل", "مطابق", "بعض من كل", "اشتمال"]],
  ["نعت", ["النعت", "مفرد", "جملة", "شبه جملة"]],
  ["توكيد", ["التوكيد", "اللفظي", "المعنوي", "كلا", "كلتا"]],
  ["عطف", ["العطف", "حروف العطف", "الفاء", "ثم", "الواو"]],
  ["نداء", ["النداء", "المنادى", "مضاف", "شبيه بالمضاف", "نكرة"]],
  ["اختصاص", ["الاختصاص", "المختص"]],
  ["تعجب", ["التعجب", "ما أفعله", "أفعل به"]],
  ["مدح وذم", ["نعم", "بئس", "حبذا", "لا حبذا"]],
  ["همزه قطع", ["همزة القطع", "ألف الوصل", "تنطق"]],
  ["همزه متوسطه", ["الهمزة المتوسطة", "السطر", "ألف مد"]],
  ["بلاغه", ["التشبيه", "الاستعارة", "الكناية", "المجاز", "الطباق", "المقابلة"]],
  ["كلاسيكيه", ["المدرسة الكلاسيكية", "الإحياء والبعث", "البارودي", "شوقي"]],
  ["ديوان", ["مدرسة الديوان", "العقاد", "المازني", "شكري"]],
  ["ابولو", ["مدرسة أبولو", "أحمد زكي أبو شادي", "إبراهيم ناجي"]],
  ["مهاجر", ["مدرسة المهاجر", "إيليا أبو ماضي", "جبران"]],
  ["واقعيه", ["المدرسة الواقعية", "فاروق جويدة"]],
  ["حديد", ["الواحات البحرية", "الحديد", "أسوان", "التعدين"]],
  ["فوسفات", ["أبو طرطور", "السباعية", "سفاجا", "الفوسفات"]],
  ["منجنيز", ["أم بجمة", "سيناء", "المنجنيز"]],
  ["ذهب", ["السكري", "الصحراء الشرقية", "الذهب"]],
  ["بترول", ["خليج السويس", "الصحراء الغربية", "مرجان", "بلاعيم", "البترول"]],
  ["غاز طبيعي", ["أبو ماضي", "أبو قير", "ظهر", "الغاز الطبيعي"]],
  ["منخفض القطاره", ["القطارة", "الكهرباء", "قناة", "الطاقة"]],
  ["طاقه شمسيه", ["بنبان", "الطاقة الشمسية", "متجددة"]],
  ["طاقه الرياح", ["الزعفرانة", "جبل الزيت", "طاقة الرياح"]],
  ["سكك حديديه", ["الشكل الطولي", "الشكل الشبكي", "الوادي", "الدلتا"]],
  ["ميناء الاسكندريه", ["الإسكندرية", "دمياط", "سفاجا", "الميناء الأول"]],
  ["سويس", ["قناة السويس", "الملاحة", "التجارة", "خليج السويس"]],
  ["بطاله", ["البطالة", "العاطل", "أسباب البطالة", "حلول البطالة", "المشروعات القومية"]],
  ["تلوث", ["التلوث", "الهواء", "الماء", "التربة", "الضوضائي"]],
  ["زكاه", ["الزكاة", "المصارف", "النصاب", "الفقراء", "المساكين", "الغارمين"]],
  ["ميراث", ["الميراث", "التكافل", "التركة"]],
  ["بخاري", ["الإمام البخاري", "صحيح البخاري", "الحديث"]],
  ["اساليب الدعوه", ["الحكمة", "الموعظة", "الحسنة", "الدعوة", "أساليب", "الرسول"]],
  ["motives", ["continuity", "ransom", "revenge", "chaos", "financial", "reputation", "دوافع"]],
  ["دوافع الهجمات", ["motives", "continuity", "ransom", "revenge", "chaos", "financial"]],
  ["incident response", ["plans", "handle", "recover", "الاستجابة للحوادث"]],
  ["violation modes", ["protect", "restrict", "shutdown", "port-security"]],
  ["blog post", ["title", "introduction", "body", "conclusion", "blog"]],
  ["hanging out", ["schedules", "teens", "technology", "friends"]],
  ["cramer", ["determinant", "determinants", "كرامر", "محدد"]],
  ["middle term", ["الحد الأوسط", "binomial", "expansion"]],
];

const ENGLISH_IRREGULAR_STEMS: Record<string, string> = {
  matrices: "matrix",
  indices: "index",
  vertices: "vertex",
  axes: "axis",
  analyses: "analysis",
  crises: "crisis",
  children: "child",
  men: "man",
  women: "woman",
  thieves: "thief",
};

const ARABIC_ORDINALS: [RegExp, number][] = [
  [/الاول[ىي]?|الواحد|1\b/, 1],
  [/الثان[يى]?|التان[يى]?|الثاني[ةه]|التاني[ةه]|2\b/, 2],
  [/الثالث[ةه]?|التالت[ةه]?|3\b/, 3],
  [/الرابع[ةه]?|4\b/, 4],
  [/الخامس[ةه]?|5\b/, 5],
  [/السادس[ةه]?|6\b/, 6],
  [/السابع[ةه]?|7\b/, 7],
  [/الثامن[ةه]?|التامن[ةه]?|8\b/, 8],
  [/التاسع[ةه]?|9\b/, 9],
  [/العاشر[ةه]?|10\b/, 10],
  [/الحادي\s*عشر|11\b/, 11],
  [/الثاني\s*عشر|12\b/, 12],
];

// Strict whole-word subject hints so words like "التعدينية" (contains "دين") or "متماثل" (contains "ماث") NEVER trigger false subject switches!
const SUBJECT_HINTS: [RegExp, string][] = [
  [/(?:^|\s)(?:ال)?(?:فيزياء|فيزيا|physics)(?:\s|$)/, "physics"],
  [/(?:^|\s)(?:ال)?(?:ماث|رياضيات|رياضه|math)(?:\s|$)/, "math"],
  [/(?:^|\s)(?:اللغه\s+العربيه|العربي|عربي|arabic)(?:\s|$)/, "arabic"],
  [/(?:^|\s)(?:اللغه\s+الانجليزيه|الانجليزي|انجليزي|انجلش|english)(?:\s|$)/, "english"],
  [/(?:^|\s)(?:الدراسات(?:\s+الاجتماعيه)?|دراسات|social)(?:\s|$)/, "social-studies"],
  [/(?:^|\s)(?:ماده\s+الاقتصاد|في\s+الاقتصاد|economics)(?:\s|$)/, "economics"],
  [/(?:^|\s)(?:التربيه\s+الدينيه|ماده\s+الدين|في\s+الدين|دين|religion)(?:\s|$)/, "religion"],
  [/(?:^|\s)(?:الشبكات|شبكات|نيتورك|networks)(?:\s|$)/, "networks-cybersecurity"],
];

// Generic question framing words weighted lower so the actual topic always dominates ranking
const GENERIC_FRAMING_TOKENS = new Set([
  "انواع", "نوع", "اقسام", "قسم", "خصائص", "مميزات", "عيوب", "شروط", "شرط",
  "اسباب", "سبب", "نتائج", "نتيجه", "مناطق", "منطقه", "مراحل", "مرحله",
  "خطوات", "خطوه", "اهداف", "هدف", "اهميه", "مكونات", "طرق", "طريقه",
  "عوامل", "عامل", "اركان", "اداب", "صور", "حالات", "انظمه", "نظام",
  "قانون", "قوانين", "قاعده", "قواعد", "مفهوم", "معادله", "مصر",
  "وحده", "قياس", "بورت", "منفذ", "نستخدم", "استخدام", "وضع", "فائده",
  "وظيفه", "rule", "mode", "law", "type", "types", "unit", "port", "use",
]);

const WEAK_TITLE_TOKENS = new Set([
  ...GENERIC_FRAMING_TOKENS,
  "system", "protocol", "security", "service", "services", "point", "points",
  "method", "process", "effect", "study", "data", "network", "switch",
  "function", "basic", "introduction", "overview", "summary", "example",
  "علم", "درس", "الدرس", "الكتاب", "المنهج", "المجال", "المغناطيسي", "الكهربي",
  "التيار", "الكهربائي", "الشبكه", "البيانات", "الامن", "مقدمه", "اساسيات",
]);

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^a-z0-9\u0621-\u064A\s\-/+_.]/g, " ");
}

function pushArabicStems(word: string, out: string[]) {
  // Strip common Arabic prefixes (keeping original word already pushed)
  let base = word;
  if (/^(?:وال|فال|بال|كال)/.test(word) && word.length >= 6) {
    base = word.slice(3);
  } else if (word.startsWith("لل") && word.length >= 5) {
    base = word.slice(2);
  } else if (word.startsWith("ال") && word.length >= 5) {
    base = word.slice(2);
  } else if (/^[وفبكل]/.test(word) && word.length >= 5) {
    base = word.slice(1);
  }
  if (base !== word && base.length >= 3 && !STOPWORDS.has(base)) {
    out.push(base);
  }

  // Strip common Arabic suffixes on words >= 5 chars (pronouns / plurals)
  const target = base.length >= 5 ? base : word;
  if (target.length >= 5) {
    let stemmed = "";
    if (/(?:ها|هم|هن|نا|كم|ات|ين|ون|ان|يه)$/.test(target) && target.length >= 5) {
      stemmed = target.slice(0, -2);
    } else if (/ه$/.test(target) && target.length >= 5) {
      stemmed = target.slice(0, -1);
    }
    if (stemmed.length >= 3 && stemmed !== base && stemmed !== word && !STOPWORDS.has(stemmed)) {
      out.push(stemmed);
    }
  }
}

function pushEnglishStems(word: string, out: string[]) {
  if (ENGLISH_IRREGULAR_STEMS[word]) {
    out.push(ENGLISH_IRREGULAR_STEMS[word]);
    return;
  }
  if (word.length < 4) return;
  if (word.endsWith("ies") && word.length >= 5) {
    out.push(word.slice(0, -3) + "y");
  } else if (word.endsWith("ing") && word.length >= 6) {
    out.push(word.slice(0, -3));
  } else if (word.endsWith("ed") && word.length >= 5) {
    out.push(word.slice(0, -2));
  } else if (/(?:ches|shes|xes|zes|ses)$/.test(word) && word.length >= 5) {
    out.push(word.slice(0, -2));
  } else if (word.endsWith("s") && !word.endsWith("ss") && word.length >= 4) {
    out.push(word.slice(0, -1));
  }
}

/**
 * Convert raw LaTeX notation inside Physics/Math textbook notes into clean, readable Unicode math
 * so students never see raw $\Delta\Phi_m$ or \text{ Wb} in tutor chat bubbles.
 */
export function prettifyMathText(input: string): string {
  if (!input || (!input.includes("$") && !input.includes("\\"))) return input;
  let s = input;
  // Convert \text{...} / \mathrm{...} / \mathbf{...} and unwrap simple _{...} / ^{...} BEFORE \frac so nested braces clean up!
  s = s.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^}]*)\}/g, "$1");
  s = s.replace(/_\{([a-zA-Z0-9+-]+)\}/g, "_$1");
  s = s.replace(/\^\{([a-zA-Z0-9+-]+)\}/g, "^$1");
  // Convert simple \frac{a}{b} -> (a / b)
  for (let pass = 0; pass < 3; pass++) {
    s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1 / $2)");
  }
  // Convert \sqrt{x} -> √(x)
  s = s.replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  // Replace common LaTeX symbols with clean Unicode (use (?![a-zA-Z]) instead of \b so \Phi_m and \mu_0 also match!)
  const symMap: [RegExp, string][] = [
    [/\\Delta(?![a-zA-Z])/g, "Δ"],
    [/\\Phi(?![a-zA-Z])/g, "Φ"],
    [/\\phi(?![a-zA-Z])/g, "φ"],
    [/\\theta(?![a-zA-Z])/g, "θ"],
    [/\\Theta(?![a-zA-Z])/g, "Θ"],
    [/\\lambda(?![a-zA-Z])/g, "λ"],
    [/\\mu(?![a-zA-Z])/g, "μ"],
    [/\\pi(?![a-zA-Z])/g, "π"],
    [/\\omega(?![a-zA-Z])/g, "ω"],
    [/\\Omega(?![a-zA-Z])/g, "Ω"],
    [/\\alpha(?![a-zA-Z])/g, "α"],
    [/\\beta(?![a-zA-Z])/g, "β"],
    [/\\gamma(?![a-zA-Z])/g, "γ"],
    [/\\sigma(?![a-zA-Z])/g, "σ"],
    [/\\Sigma(?![a-zA-Z])/g, "Σ"],
    [/\\sum(?![a-zA-Z])/g, "Σ"],
    [/\\int(?![a-zA-Z])/g, "∫"],
    [/\\infty(?![a-zA-Z])/g, "∞"],
    [/\\pm(?![a-zA-Z])/g, "±"],
    [/\\times(?![a-zA-Z])/g, "×"],
    [/\\cdot(?![a-zA-Z])/g, "·"],
    [/\\div(?![a-zA-Z])/g, "÷"],
    [/\\leq?(?![a-zA-Z])/g, "≤"],
    [/\\geq?(?![a-zA-Z])/g, "≥"],
    [/\\neq?(?![a-zA-Z])/g, "≠"],
    [/\\approx(?![a-zA-Z])/g, "≈"],
    [/\\propto(?![a-zA-Z])/g, "∝"],
    [/\\rightarrow(?![a-zA-Z])|\\to(?![a-zA-Z])/g, "→"],
    [/\\leftarrow(?![a-zA-Z])/g, "←"],
    [/\\leftrightarrow(?![a-zA-Z])/g, "↔"],
    [/\\Rightarrow(?![a-zA-Z])/g, "⇒"],
    [/\\degree(?![a-zA-Z])|\\circ(?![a-zA-Z])/g, "°"],
    [/\\,|\\;|\\:|\\!/g, " "],
    [/\\left|\\right/g, ""],
  ];
  for (const [re, rep] of symMap) {
    s = s.replace(re, rep);
  }
  // Strip inline/display $...$ wrappers and clean braces around simple sub/superscripts
  s = s.replace(/\$\$([^$]+)\$\$/g, "$1");
  s = s.replace(/\$([^$\n]+)\$/g, "$1");
  s = s.replace(/\^\{2\}|\^2\b/g, "²");
  s = s.replace(/\^\{3\}|\^3\b/g, "³");
  s = s.replace(/\^\{-1\}/g, "⁻¹");
  s = s.replace(/_\{([a-zA-Z0-9]+)\}/g, "_$1");
  s = s.replace(/_0\b/g, "₀").replace(/_1\b/g, "₁").replace(/_2\b/g, "₂");
  return s.replace(/[ \t]{2,}/g, " ");
}

function tokenize(
  input: string,
  expandBilingual = false,
  minedSynonyms?: Map<string, string[]>
): string[] {
  const norm = normalizeText(input);
  const raw = norm.split(/\s+/).filter((t) => t.length >= 2);
  const tokens: string[] = [];

  for (const t of raw) {
    if (STOPWORDS.has(t)) continue;
    tokens.push(t);

    if (/^[\u0621-\u064A]+$/.test(t)) {
      pushArabicStems(t, tokens);
    } else if (/^[a-z]+$/.test(t)) {
      pushEnglishStems(t, tokens);
    }

    if (/[\/\-_]/.test(t)) {
      for (const part of t.split(/[\/\-_]+/)) {
        if (part.length >= 2 && !STOPWORDS.has(part)) {
          tokens.push(part);
          if (/^[a-z]+$/.test(part)) pushEnglishStems(part, tokens);
        }
      }
    }
  }

  if (expandBilingual) {
    for (const [phrase, expansions] of BILINGUAL_EXPANSIONS) {
      if (norm.includes(phrase)) {
        for (const exp of expansions) {
          for (const sub of normalizeText(exp).split(/\s+/)) {
            if (sub.length >= 2 && !STOPWORDS.has(sub)) {
              tokens.push(sub);
              if (/^[\u0621-\u064A]+$/.test(sub)) pushArabicStems(sub, tokens);
              else if (/^[a-z]+$/.test(sub)) pushEnglishStems(sub, tokens);
            }
          }
        }
      }
    }

    // Ultra-fast O(1) n-gram expansion over all 3,933 curriculum-mined synonyms!
    if (minedSynonyms && minedSynonyms.size > 0) {
      const words = norm.split(/\s+/).filter(Boolean);
      const maxWin = Math.min(4, words.length);
      for (let i = 0; i < words.length; i++) {
        let phrase = "";
        for (let len = 1; len <= maxWin && i + len <= words.length; len++) {
          phrase = len === 1 ? words[i] : `${phrase} ${words[i + len - 1]}`;
          const linked = minedSynonyms.get(phrase);
          if (linked) {
            for (const lt of linked) {
              if (lt.length >= 2 && !STOPWORDS.has(lt)) {
                tokens.push(lt);
                if (/^[\u0621-\u064A]+$/.test(lt)) pushArabicStems(lt, tokens);
                else if (/^[a-z]+$/.test(lt)) pushEnglishStems(lt, tokens);
              }
            }
          }
        }
      }
    }
  }

  return tokens;
}

// Fast bounded Levenshtein distance for sub-millisecond typo recovery
function boundedEditDistance(a: string, b: string, maxDist: number): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  const prev = new Int32Array(lb + 1);
  const curr = new Int32Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > maxDist) return maxDist + 1;
    prev.set(curr);
  }
  return prev[lb];
}

interface PreparedDoc {
  doc: ClientSearchDoc;
  length: number;
  ownTitleNorm: string;
  titleNorm: string;
  haystackNorm: string;
}

export interface LoadedCurriculumIndex {
  docs: PreparedDoc[];
  postings: Map<string, [number, number][]>; // term -> [docIdx, tf][]
  vocabByFirstChar: Map<string, string[]>;
  synonyms: Map<string, string[]>;
  avgLen: number;
  unitsByKey: Map<string, ClientSearchDoc>;
  lessonsByKey: Map<string, ClientSearchDoc>;
  lessonsByUnitAndNum: Map<string, ClientSearchDoc>;
  sectionsByLesson: Map<string, ClientSearchDoc[]>;
  sectionById: Map<string, ClientSearchDoc>;
  conceptsBySection: Map<string, ClientSearchDoc[]>;
  conceptsByLesson: Map<string, ClientSearchDoc[]>;
  termsByLesson: Map<string, ClientSearchDoc[]>;
  questionsByLesson: Map<string, ClientSearchDoc[]>;
}

const shardCache = new Map<string, LoadedCurriculumIndex>();
const inflightShards = new Map<string, Promise<LoadedCurriculumIndex | null>>();
const queryCache = new Map<
  string,
  {
    answer: string;
    sources: ClientTutorSource[];
    resolvedTopic?: string;
    topology?: TopologySpec;
    addressingTable?: AddressingRow[];
  }
>();

function buildSearchableStrings(doc: ClientSearchDoc): {
  searchable: string;
  titleText: string;
  haystack: string;
} {
  const tableText = (doc.tables || [])
    .map((t) => `${t.headers.join(" ")} ${t.rows.map((r) => r.join(" ")).join(" ")}`)
    .join(" ");
  const cmdText = (doc.commands || [])
    .map((c) => `${c.label} ${c.code} ${c.noteAr}`)
    .join(" ");
  const bulletText = (doc.bullets || []).join(" ");
  const kpText = `${(doc.keyPoints || []).join(" ")} ${(doc.keyPointsEn || []).join(" ")}`;

  if (doc.sourceType === "unit_overview") {
    const lessonNames = (doc.unitLessons || [])
      .map((l) => `${l.titleAr} ${l.titleEn || ""}`)
      .join(" ");
    const titleText = `${doc.title || ""} ${doc.unitTitleAr || ""} ${doc.unitTitleEn || ""} ${doc.subjectNameAr || ""}`;
    const searchable = `${titleText} ${doc.excerptAr || ""} ${lessonNames}`;
    return { searchable, titleText, haystack: searchable };
  }

  if (doc.sourceType === "lesson_overview") {
    const secTitles = (doc.sectionHeadings || [])
      .map((s) => `${s.heading} ${s.headingEn || ""}`)
      .join(" ");
    const titleText = `${doc.title || ""} ${doc.lessonTitleAr || ""} ${doc.lessonTitleEn || ""} ${doc.unitTitleAr || ""}`;
    const searchable = `${titleText} ${titleText} ${doc.excerptAr || ""} ${doc.excerptEn || ""} ${kpText} ${secTitles}`;
    return { searchable, titleText, haystack: `${titleText} ${doc.excerptAr || ""} ${secTitles}` };
  }

  if (doc.sourceType === "lesson_concept") {
    const titleText = `${doc.title || ""} ${doc.lessonTitleAr || ""} ${doc.lessonTitleEn || ""}`;
    const searchable = `${titleText} ${bulletText} ${tableText} ${cmdText}`;
    return {
      searchable,
      titleText,
      haystack: `${doc.title || ""} ${bulletText} ${tableText}`.slice(0, 2000),
    };
  }

  if (doc.sourceType === "lesson_section") {
    const titleText = `${doc.title || ""} ${doc.lessonTitleAr || ""} ${doc.lessonTitleEn || ""}`;
    const searchable = `${titleText} ${doc.excerptAr || ""} ${doc.excerptEn || ""} ${kpText} ${cmdText} ${tableText}`;
    return {
      searchable,
      titleText,
      haystack: `${titleText} ${doc.excerptAr || ""} ${doc.excerptEn || ""}`.slice(0, 2200),
    };
  }

  if (doc.sourceType === "atomic_fact") {
    const titleText = `${doc.title || ""} ${doc.lessonTitleAr || ""}`;
    const body = `${doc.excerptAr || ""} ${doc.excerptEn || ""}`;
    const searchable = `${doc.title || ""} ${doc.title || ""} ${body} ${doc.lessonTitleAr || ""}`;
    return {
      searchable,
      titleText,
      haystack: `${doc.title || ""} ${body}`,
    };
  }

  if (doc.sourceType === "key_term") {
    const titleText = `${doc.term || ""} ${doc.title || ""}`;
    const searchable = `${doc.term || ""} ${doc.term || ""} ${doc.excerptAr || ""} ${doc.excerptEn || ""} ${doc.lessonTitleAr || ""}`;
    return {
      searchable,
      titleText,
      haystack: `${doc.term || ""} ${doc.excerptAr || ""} ${doc.excerptEn || ""}`,
    };
  }

  // question (include bilingual explanationEn & acceptedAnswers so essay questions & new Term 1 questions match accurately!)
  const titleText = `${doc.qPrompt || ""}`;
  const accText = (doc.acceptedAnswers || []).join(" ");
  const searchable = `${doc.qPrompt || ""} ${doc.qPrompt || ""} ${doc.qAnswer || ""} ${accText} ${doc.excerptAr || ""} ${doc.excerptEn || ""} ${doc.tpkCode || ""}`;
  return {
    searchable,
    titleText,
    haystack: `${doc.qPrompt || ""} ${doc.qAnswer || ""} ${doc.excerptAr || ""} ${doc.excerptEn || ""}`,
  };
}

export function buildCurriculumIndexFromDocs(
  rawDocs: ClientSearchDoc[],
  rawSynonyms?: Record<string, string[]>
): LoadedCurriculumIndex {
  const unitsByKey = new Map<string, ClientSearchDoc>();
  const lessonsByKey = new Map<string, ClientSearchDoc>();
  const lessonsByUnitAndNum = new Map<string, ClientSearchDoc>();
  const sectionsByLesson = new Map<string, ClientSearchDoc[]>();
  const sectionById = new Map<string, ClientSearchDoc>();
  const conceptsBySection = new Map<string, ClientSearchDoc[]>();
  const conceptsByLesson = new Map<string, ClientSearchDoc[]>();
  const termsByLesson = new Map<string, ClientSearchDoc[]>();
  const questionsByLesson = new Map<string, ClientSearchDoc[]>();

  // Pass 1: Unit & Lesson metadata registries
  for (const doc of rawDocs) {
    if (doc.sourceType === "unit_overview") {
      unitsByKey.set(`${doc.subjectId}::${doc.unitNumber}`, doc);
    } else if (doc.sourceType === "lesson_overview" && doc.lessonId) {
      lessonsByKey.set(`${doc.subjectId}::${doc.lessonId}`, doc);
      if (doc.lessonNumber != null) {
        lessonsByUnitAndNum.set(
          `${doc.subjectId}::${doc.unitNumber}::${doc.lessonNumber}`,
          doc
        );
      }
    }
  }

  // Pass 2: Hydrate metadata & build fast inverted posting lists
  const docs: PreparedDoc[] = [];
  const postings = new Map<string, [number, number][]>();
  let totalLen = 0;

  for (const doc of rawDocs) {
    const unitMeta = unitsByKey.get(`${doc.subjectId}::${doc.unitNumber}`);
    const lessonMeta = doc.lessonId
      ? lessonsByKey.get(`${doc.subjectId}::${doc.lessonId}`)
      : undefined;

    if (unitMeta) {
      if (!doc.subjectNameAr) doc.subjectNameAr = unitMeta.subjectNameAr;
      if (!doc.subjectLang) doc.subjectLang = unitMeta.subjectLang;
      if (!doc.unitTitleAr) doc.unitTitleAr = unitMeta.unitTitleAr;
      if (!doc.unitTitleEn) doc.unitTitleEn = unitMeta.unitTitleEn;
    }
    if (lessonMeta) {
      if (!doc.lessonTitleAr) doc.lessonTitleAr = lessonMeta.lessonTitleAr;
      if (!doc.lessonTitleEn) doc.lessonTitleEn = lessonMeta.lessonTitleEn;
      if (doc.lessonNumber == null) doc.lessonNumber = lessonMeta.lessonNumber;
    }
    if (!doc.title && doc.qPrompt) {
      doc.title = doc.qPrompt.slice(0, 120);
    }

    const lKey = doc.lessonId ? `${doc.subjectId}::${doc.lessonId}` : "";
    if (doc.sourceType === "lesson_section") {
      sectionById.set(doc.id, doc);
      if (lKey) {
        const arr = sectionsByLesson.get(lKey) || [];
        arr.push(doc);
        sectionsByLesson.set(lKey, arr);
      }
    } else if (doc.sourceType === "lesson_concept") {
      if (doc.sectionId) {
        const arr = conceptsBySection.get(doc.sectionId) || [];
        arr.push(doc);
        conceptsBySection.set(doc.sectionId, arr);
      }
      if (lKey) {
        const arr = conceptsByLesson.get(lKey) || [];
        arr.push(doc);
        conceptsByLesson.set(lKey, arr);
      }
    } else if (doc.sourceType === "key_term" && lKey) {
      const arr = termsByLesson.get(lKey) || [];
      arr.push(doc);
      termsByLesson.set(lKey, arr);
    } else if (doc.sourceType === "question" && lKey) {
      const arr = questionsByLesson.get(lKey) || [];
      arr.push(doc);
      questionsByLesson.set(lKey, arr);
    }

    const { searchable, titleText, haystack } = buildSearchableStrings(doc);
    const tokens = tokenize(searchable, false);
    if (tokens.length === 0) continue;

    const docIdx = docs.length;
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    totalLen += tokens.length;

    for (const [term, count] of tf) {
      let list = postings.get(term);
      if (!list) {
        list = [];
        postings.set(term, list);
      }
      list.push([docIdx, count]);
    }

    docs.push({
      doc,
      length: tokens.length,
      ownTitleNorm: normalizeText(doc.term || doc.title || doc.qPrompt || ""),
      titleNorm: normalizeText(titleText),
      haystackNorm: normalizeText(haystack),
    });
  }

  // Group vocabulary by first char for sub-millisecond typo recovery
  const vocabByFirstChar = new Map<string, string[]>();
  for (const term of postings.keys()) {
    if (term.length < 4) continue;
    const ch = term[0];
    let arr = vocabByFirstChar.get(ch);
    if (!arr) {
      arr = [];
      vocabByFirstChar.set(ch, arr);
    }
    arr.push(term);
  }

  const synonyms = new Map<string, string[]>();
  if (rawSynonyms) {
    for (const [k, arr] of Object.entries(rawSynonyms)) {
      if (Array.isArray(arr) && arr.length > 0) {
        synonyms.set(k, arr);
      }
    }
  }

  return {
    docs,
    postings,
    vocabByFirstChar,
    synonyms,
    avgLen: docs.length > 0 ? totalLen / docs.length : 1,
    unitsByKey,
    lessonsByKey,
    lessonsByUnitAndNum,
    sectionsByLesson,
    sectionById,
    conceptsBySection,
    conceptsByLesson,
    termsByLesson,
    questionsByLesson,
  };
}

async function loadSubjectShard(
  basePath: string,
  subjectId: string
): Promise<LoadedCurriculumIndex | null> {
  if (!INDEXED_SUBJECT_SET.has(subjectId)) return null;
  const cached = shardCache.get(subjectId);
  if (cached) return cached;

  const inflight = inflightShards.get(subjectId);
  if (inflight) return inflight;

  const promise = (async () => {
    try {
      const res = await fetchWithRetry(
        `${basePath}/search-index/${subjectId}.json`,
        {},
        { timeoutMs: 12_000, maxRetries: 2, baseDelayMs: 300 }
      );
      if (!res.ok) return null;
      const parsed = (await res.json()) as
        | ClientSearchDoc[]
        | { docs: ClientSearchDoc[]; synonyms?: Record<string, string[]> };
      const rawDocs = Array.isArray(parsed) ? parsed : parsed.docs || [];
      const rawSynonyms = Array.isArray(parsed) ? undefined : parsed.synonyms;
      const mergedDocs =
        subjectId === "networks-cybersecurity"
          ? [...rawDocs, ...(getAllPracticalIndexDocs() as ClientSearchDoc[])]
          : rawDocs;
      const built = buildCurriculumIndexFromDocs(mergedDocs, rawSynonyms);
      shardCache.set(subjectId, built);
      return built;
    } catch {
      return null;
    } finally {
      inflightShards.delete(subjectId);
    }
  })();

  inflightShards.set(subjectId, promise);
  return promise;
}

/**
 * Call proactively when TutorDrawer opens or user visits a subject/lesson
 * so the active subject's tiny shard is ALREADY in RAM before they press Send!
 */
export function prefetchSubjectIndex(basePath: string, subjectId?: string) {
  if (typeof window === "undefined") return;
  const target =
    subjectId && INDEXED_SUBJECT_SET.has(subjectId)
      ? subjectId
      : "networks-cybersecurity";
  void loadSubjectShard(basePath, target);
}

function getSubjectsForTrack(track?: TrackId | null): string[] {
  const common = [
    "arabic",
    "economics",
    "english",
    "math",
    "physics",
    "religion",
    "social-studies",
  ];
  if (!track || track === "networks") {
    return ["networks-cybersecurity", ...common];
  }
  return common;
}

interface ParsedUserQuery {
  raw: string;
  cleanQuery: string;
  intent: TutorIntent;
  isListQuestion: boolean;
  listHeadWords: string[];
  isEssayStylePrompt: boolean;
  isFactoidQuestion: boolean;
  isUnitMeasureQuestion: boolean;
  isPortQuestion: boolean;
  isUsageQuestion: boolean;
  unitHint?: number;
  lessonHint?: number;
  subjectHint?: string;
  refersToCurrentLesson: boolean;
  compareTerms?: [string, string];
  extractedQuestion?: string;
  extractedAnswer?: string;
  isFollowUp: boolean;
}

function parseArabicOrdinalAfter(
  norm: string,
  prefixPattern: RegExp
): number | undefined {
  const m = norm.match(prefixPattern);
  if (!m) return undefined;
  const tail = m[1].trim();
  const numMatch = tail.match(/^(\d{1,2})\b/);
  if (numMatch) return Number(numMatch[1]);
  for (const [re, num] of ARABIC_ORDINALS) {
    if (re.test(tail)) return num;
  }
  return undefined;
}

function parseUserQuery(
  raw: string,
  opts?: { previousTopic?: string; hasCurrentLesson?: boolean }
): ParsedUserQuery {
  const trimmed = raw.trim();
  const norm = normalizeText(trimmed);

  const unitHint = parseArabicOrdinalAfter(
    norm,
    /(?:unit|وحده|الوحده)\s+(?:رقم\s+)?([a-z0-9\u0621-\u064A]+(?:\s+عشر)?)/i
  );

  const lessonHint = parseArabicOrdinalAfter(
    norm,
    /(?:lesson|درس|الدرس)\s+(?:رقم\s+)?([a-z0-9\u0621-\u064A]+(?:\s+عشر)?)/i
  );

  let subjectHint: string | undefined;
  for (const [re, sid] of SUBJECT_HINTS) {
    if (re.test(norm)) {
      subjectHint = sid;
      break;
    }
  }

  const refersToCurrentLesson =
    Boolean(opts?.hasCurrentLesson) &&
    /(الدرس\s+ده|هذا\s+الدرس|الدرس\s+الحالي|الدرس\s+دا|this\s+lesson|علي\s+الدرس\s+ده|في\s+الدرس\s+ده)/.test(
      norm
    );

  const listHeadMatches = norm.match(
    /(?:انواع|اقسام|خصائص|مميزات|عيوب|شروط|اسباب|نتائج|مناطق|مراحل|خطوات|اهداف|اهميه|مكونات|طرق|اساليب|وسائل|مبادئ|سمات|صفات|فوائد|اضرار|ادله|دلائل|استخدامات|تطبيقات|عوامل|اركان|اداب|صور|حالات|انظمه|عناصر|حلول|جهود|مظاهر|types|kinds|features|steps|advantages|disadvantages|causes|results|motives|reasons|elements|parts|challenges)/g
  );
  const listHeadWords = Array.from(new Set(listHeadMatches || []));
  const isListQuestion =
    listHeadWords.length > 0 || /(اذكر|عدد)/.test(norm);

  const isEssayStylePrompt =
    /^(?:discuss|give\s+reasons|explain\s+why|explain\s+how|state|list|mention|describe|why\s+(?:is|are|do|does)|what\s+(?:is|are)\s+the\s+(?:difference|motives|reasons|types|parts|challenges|purpose|importance)|how\s+do|بم\s+تفسر|ما\s+النتائج|علل|دلل|وضح|اذكر|عدد|اشرح\s+سبب)/i.test(
      norm
    );

  const isUnitMeasureQuestion =
    /(وحده\s+قياس|يقاس\s+ب|وحده\s+ال|ما\s+وحده|ايه\s+وحده|si\s+unit|unit\s+of\s+measure)/.test(
      norm
    );
  const isPortQuestion =
    /(بورت\s+|رقم\s+منفذ|منفذ\s+(?:بروتوكول|ال)|port\s+number|default\s+port)/.test(
      norm
    );
  const isUsageQuestion =
    /(امتي\s+نستخدم|متي\s+نستخدم|متي\s+يستخدم|امتي\s+بنستخدم|الفرق\s+في\s+استخدام|when\s+to\s+use)/.test(
      norm
    );

  const isFactoidQuestion =
    isUnitMeasureQuestion ||
    isPortQuestion ||
    isUsageQuestion ||
    /(سنه\s+كام|عام\s+كام|متي|امتي|اين|فين|من\s+هو|مين\s+هو|وظيفه|فائده|استخدام|فخ|مصيده|trap|where\s+is)/.test(
      norm
    );

  const baseFlags = {
    listHeadWords,
    isEssayStylePrompt,
    isUnitMeasureQuestion,
    isPortQuestion,
    isUsageQuestion,
  };

  // 1. Structured "Ask Bot Why" prompt coming from QuizEngine
  const qLineMatch = trimmed.match(/السؤال:\s*([^\n]+)/);
  const aLineMatch = trimmed.match(/الإجابة الصحيحة:\s*([^\n]+)/);
  if (qLineMatch) {
    const extractedQuestion = qLineMatch[1].trim();
    const extractedAnswer = aLineMatch?.[1]?.trim();
    return {
      raw: trimmed,
      cleanQuery: `${extractedQuestion} ${extractedAnswer || ""}`.trim(),
      intent: "why_question",
      isListQuestion: false,
      isFactoidQuestion: false,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson: false,
      extractedQuestion,
      extractedAnswer,
      isFollowUp: false,
    };
  }

  // 2. Follow-up detection
  const tokensOnly = tokenize(trimmed, true);
  const isShortFollowUp =
    !refersToCurrentLesson &&
    !unitHint &&
    !lessonHint &&
    Boolean(opts?.previousTopic && opts.previousTopic.trim()) &&
    (tokensOnly.length <= 2 ||
      /^(لخص|ملخص|هاتلي|اديني|اشرحها|اشرحهالي|ايه الاوامر|اوامر|قوانين|سؤال|مثال|امثله|في \d|بالتفصيل)/.test(
        norm
      ));

  let effectiveQuery = trimmed;
  if (isShortFollowUp && opts?.previousTopic) {
    effectiveQuery = `${opts.previousTopic} ${trimmed}`;
  }

  // 3. Compare intent
  const cleanCompareTerm = (s: string): string =>
    s
      .trim()
      .replace(/^(?:وبين|بين|عن)\s+/i, "")
      .replace(/^(?:والـ|الـ|وال|ال)\s+(?=[A-Za-z0-9])/i, "")
      .replace(/^(?:و)\s+(?=[A-Za-z0-9])/i, "")
      .replace(/[؟?!.,،؛:]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const comparePatterns = [
    /(?:الفرق\s+(?:ما\s+)?بين|قارن\s+بين|مقارن[هة]\s+بين)\s+(.+?)\s+(?:وبين\s+|مقابل\s+|ضد\s+|والـ\s+|وال\s+|و(?=\s|ال|[أإآا-يa-zA-Z]))\s*(.+?)(?:[؟?!.]|$)/i,
    /(?:compare(?:\s+between)?|difference\s+between)\s+(.+?)\s+(?:and|vs\.?|versus)\s+(.+?)(?:[؟?!.]|$)/i,
    /(.+?)\s+(?:vs\.?|versus)\s+(.+?)(?:[؟?!.]|$)/i,
  ];
  for (const re of comparePatterns) {
    const m = trimmed.match(re);
    if (m) {
      const tA = cleanCompareTerm(m[1]);
      const tB = cleanCompareTerm(m[2]);
      if (tA.length >= 2 && tB.length >= 2) {
        return {
          raw: trimmed,
          cleanQuery: `${tA} ${tB}`,
          intent: "compare",
          isListQuestion: false,
          isFactoidQuestion: false,
          ...baseFlags,
          unitHint,
          lessonHint,
          subjectHint,
          refersToCurrentLesson: false,
          compareTerms: [tA, tB],
          isFollowUp: false,
        };
      }
    }
  }

  // 4. Practice / Question Bank request
  if (
    /(هاتلي\s+سؤال|هاتلي\s+اسئل|اسئله\s+من\s+البنك|سؤال\s+من\s+البنك|اسئله\s+علي|اختبرني|امتحان\s+علي|اديني\s+سؤال)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "practice_example",
      isListQuestion: false,
      isFactoidQuestion: false,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: isShortFollowUp,
    };
  }

  // 5. Command / Formula / Laws request
  if (
    /(امر|اوامر|الاوامر|خطوات\s+(?:ضبط|تشغيل|اعداد|تفعيل)|ازاي\s+اعمل|كيف\s+اضبط|اعدادات|قانون|قوانين|معادله|معادلات|صيغه|command|configure|config|syntax|formula)/.test(
      norm
    ) &&
    !/(?:اشرحلي|اشرح|تشرحلي|شرح)\s+(?:ال)?درس(?:\s|$)/.test(norm)
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "command",
      isListQuestion,
      isFactoidQuestion,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: isShortFollowUp,
    };
  }

  // 6. Vocabulary meaning / singular / plural / opposite
  if (
    /(معني\s+كلمه|مفرد\s+(?:كلمه\s+)?|جمع\s+(?:كلمه\s+)?|مضاد\s+(?:كلمه\s+)?|مرادف\s+(?:كلمه\s+)?)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "vocab_meaning",
      isListQuestion: false,
      isFactoidQuestion: true,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: isShortFollowUp,
    };
  }

  // 7. Summarize request
  if (/(لخص|ملخص|في\s*\d+\s*نقط|باختصار|الخلاصه|اهم\s+النقط|اهم\s+نقاط)/.test(norm)) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "summarize",
      isListQuestion: true,
      isFactoidQuestion: false,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: isShortFollowUp,
    };
  }

  // 8. Explain Unit request
  if (
    unitHint !== undefined &&
    lessonHint === undefined &&
    /(دروس\s+الوحده|محتوي\s+الوحده|الوحده\s+.*بتتكلم|اشرحلي\s+الوحده|اشرح\s+الوحده|شرح\s+الوحده|ايه\s+في\s+الوحده|فيها\s+ايه)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "explain_unit",
      isListQuestion: false,
      isFactoidQuestion: false,
      ...baseFlags,
      unitHint,
      subjectHint,
      refersToCurrentLesson: false,
      isFollowUp: false,
    };
  }

  // 9. Explain Lesson request
  if (
    refersToCurrentLesson ||
    lessonHint !== undefined ||
    /(?:اشرحلي|اشرح|تشرحلي|شرح|فهمني|افهم|اتكلم\s+عن|عايز\s+شرح)\s+(?:ال)?درس(?:\s|$)/.test(
      norm
    ) ||
    /^درس\s+/.test(norm)
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "explain_lesson",
      isListQuestion: false,
      isFactoidQuestion: false,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: false,
    };
  }

  // 10. Why Question
  if (
    /(ليه\s+الاجاب|ليش\s+الاجاب|مش\s+فاهم\s+(?:ليه|السؤال)|علل|بم\s+تفسر|why\s+is|why\s+does|why\s+are)/.test(
      norm
    )
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "why_question",
      isListQuestion,
      isFactoidQuestion,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: isShortFollowUp,
    };
  }

  // 11. Define
  if (
    /(يعني\s+ايه|ايه\s+هو|ايه\s+هي|تعريف|عرفلي|عرف\s+|ما\s+هو|ما\s+هي|ما\s+مفهوم|ما\s+المقصود|ما\s+معني|معني|what\s+is|what\s+are|define|meaning\s+of)/.test(
      norm
    ) &&
    !isListQuestion &&
    !isUnitMeasureQuestion &&
    !isPortQuestion &&
    !isUsageQuestion
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "define",
      isListQuestion: false,
      isFactoidQuestion,
      ...baseFlags,
      unitHint,
      lessonHint,
      subjectHint,
      refersToCurrentLesson,
      isFollowUp: isShortFollowUp,
    };
  }

  return {
    raw: trimmed,
    cleanQuery: effectiveQuery,
    intent: "general",
    isListQuestion,
    isFactoidQuestion,
    ...baseFlags,
    unitHint,
    lessonHint,
    subjectHint,
    refersToCurrentLesson,
    isFollowUp: isShortFollowUp,
  };
}

interface ScoredDoc {
  doc: ClientSearchDoc;
  score: number;
  matchedTerms: number;
}

interface TieredSearchResults {
  units: ScoredDoc[];
  lessons: ScoredDoc[];
  sections: ScoredDoc[];
  concepts: ScoredDoc[];
  facts: ScoredDoc[];
  terms: ScoredDoc[];
  questions: ScoredDoc[];
  allTop: ScoredDoc[];
  bestScore: number;
}

function findFuzzyVocabMatches(
  token: string,
  vocabByFirstChar: Map<string, string[]>
): string[] {
  if (token.length < 4) return [];
  const candidates = vocabByFirstChar.get(token[0]);
  if (!candidates || candidates.length === 0) return [];
  const maxDist = token.length >= 7 ? 2 : 1;
  const hits: { term: string; dist: number }[] = [];
  for (const cand of candidates) {
    if (Math.abs(cand.length - token.length) > maxDist) continue;
    const d = boundedEditDistance(token, cand, maxDist);
    if (d <= maxDist) {
      hits.push({ term: cand, dist: d });
      if (hits.length >= 6) break;
    }
  }
  hits.sort((a, b) => a.dist - b.dist);
  return hits.slice(0, 3).map((h) => h.term);
}

/**
 * Ultra-fast inverted posting-list BM25 retrieval (< 1ms per query!)
 * with automatic fuzzy typo recovery and per-tier buckets so lessons
 * are NEVER crowded out by Question Bank items.
 */
function searchTiered(
  index: LoadedCurriculumIndex,
  query: string,
  opts: {
    subjectId?: string;
    track?: TrackId | null;
    unitHint?: number;
    lessonHint?: number;
    currentLessonId?: string;
    currentUnitId?: string;
    intent: TutorIntent;
    isFactoid?: boolean;
    listHeadWords?: string[];
    onlyTypes?: SearchDocType[];
  }
): TieredSearchResults {
  const qTokens = Array.from(new Set(tokenize(query, true, index.synonyms)));
  const empty: TieredSearchResults = {
    units: [],
    lessons: [],
    sections: [],
    concepts: [],
    facts: [],
    terms: [],
    questions: [],
    allTop: [],
    bestScore: 0,
  };
  if (qTokens.length === 0 || index.docs.length === 0) return empty;

  const normQ = normalizeText(query).trim();
  const k1 = 1.5;
  const b = 0.72;
  const N = index.docs.length;
  const avgLen = index.avgLen;

  // Step 1: Touch ONLY candidate docs via inverted posting lists!
  const docScores = new Map<number, number>();
  const docMatches = new Map<number, number>();
  const matchedQueryTokens: string[] = [];

  for (const qt of qTokens) {
    const tokenWeight = GENERIC_FRAMING_TOKENS.has(qt) ? 0.35 : 1.0;
    const exactList = index.postings.get(qt);
    if (exactList && exactList.length > 0) {
      matchedQueryTokens.push(qt);
      const idf =
        tokenWeight *
        Math.log(1 + (N - exactList.length + 0.5) / (exactList.length + 0.5));
      for (let i = 0; i < exactList.length; i++) {
        const [docIdx, tf] = exactList[i];
        const len = index.docs[docIdx].length;
        const inc =
          idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (len / avgLen))));
        docScores.set(docIdx, (docScores.get(docIdx) || 0) + inc);
        docMatches.set(
          docIdx,
          (docMatches.get(docIdx) || 0) + (GENERIC_FRAMING_TOKENS.has(qt) ? 0.35 : 1)
        );
      }
    } else if (qt.length >= 4 && !GENERIC_FRAMING_TOKENS.has(qt)) {
      // Sub-millisecond typo recovery when exact token isn't in vocabulary
      const fuzzyTerms = findFuzzyVocabMatches(qt, index.vocabByFirstChar);
      const seenForToken = new Set<number>();
      for (const ft of fuzzyTerms) {
        const fList = index.postings.get(ft);
        if (!fList || fList.length === 0) continue;
        matchedQueryTokens.push(ft);
        const idf =
          0.78 *
          Math.log(1 + (N - fList.length + 0.5) / (fList.length + 0.5));
        for (let i = 0; i < fList.length; i++) {
          const [docIdx, tf] = fList[i];
          const len = index.docs[docIdx].length;
          const inc =
            idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (len / avgLen))));
          docScores.set(docIdx, (docScores.get(docIdx) || 0) + inc);
          if (!seenForToken.has(docIdx)) {
            seenForToken.add(docIdx);
            docMatches.set(docIdx, (docMatches.get(docIdx) || 0) + 0.85);
          }
        }
      }
    }
  }

  if (docScores.size === 0) return empty;

  const buckets: Record<SearchDocType, ScoredDoc[]> = {
    unit_overview: [],
    lesson_overview: [],
    lesson_section: [],
    lesson_concept: [],
    atomic_fact: [],
    key_term: [],
    question: [],
  };

  const titleCheckTokens = Array.from(new Set(matchedQueryTokens)).slice(0, 12);

  // Step 2: Apply light contextual & structural boosts ONLY on touched candidates
  for (const [docIdx, baseScore] of docScores) {
    const item = index.docs[docIdx];
    const d = item.doc;

    if (opts.subjectId) {
      if (d.subjectId !== opts.subjectId) continue;
    } else if (opts.track) {
      if (d.track !== "common" && d.track !== opts.track) continue;
    }
    if (opts.onlyTypes && !opts.onlyTypes.includes(d.sourceType)) continue;

    let score = baseScore;
    const matchedTerms = docMatches.get(docIdx) || 1;

    if (opts.unitHint !== undefined && d.unitNumber === opts.unitHint) {
      score *= 1.45;
    }
    if (opts.lessonHint !== undefined && d.lessonNumber === opts.lessonHint) {
      score *= 1.45;
    }
    if (
      opts.unitHint === undefined &&
      opts.lessonHint === undefined &&
      opts.currentLessonId &&
      d.lessonId === opts.currentLessonId
    ) {
      score *= 1.24;
    } else if (
      opts.unitHint === undefined &&
      opts.currentUnitId &&
      d.unitId === opts.currentUnitId
    ) {
      score *= 1.08;
    }

    if (matchedTerms > 1) {
      score *= 1 + 0.42 * (matchedTerms - 1) + 0.12 * matchedTerms * matchedTerms;
    }

    let ownTitleHits = 0;
    let inheritedTitleHits = 0;
    for (let i = 0; i < titleCheckTokens.length; i++) {
      const tk = titleCheckTokens[i];
      const w = GENERIC_FRAMING_TOKENS.has(tk) ? 0.25 : 1;
      if (item.ownTitleNorm.includes(tk)) {
        ownTitleHits += w;
      } else if (item.titleNorm.includes(tk)) {
        inheritedTitleHits += w;
      }
    }
    if (ownTitleHits > 0 || inheritedTitleHits > 0) {
      score *= 1 + 0.62 * ownTitleHits + 0.22 * inheritedTitleHits;
    }

    // List-question structural title alignment: when student asks "ما هي أنواع البطالة؟" or "عناصر الطلب",
    // strongly prefer a doc whose own title explicitly names BOTH the topic AND that structural head word ("أنواع البطالة")!
    if (opts.listHeadWords && opts.listHeadWords.length > 0 && ownTitleHits >= 1) {
      if (opts.listHeadWords.some((hw) => item.ownTitleNorm.includes(hw))) {
        score *= 1.95;
      }
    }

    if (normQ.length >= 4 && normQ.length <= 80 && item.haystackNorm.includes(normQ)) {
      score *= 1.8;
    }

    if (opts.intent === "command" && (d.commands?.length || 0) > 0) {
      score *= 1.65;
    }

    if (opts.intent === "vocab_meaning" && ((d.tables?.length || 0) > 0 || d.sourceType === "atomic_fact")) {
      score *= 1.55;
    }

    if (opts.isFactoid && (d.sourceType === "atomic_fact" || d.sourceType === "key_term")) {
      score *= 1.32;
    }

    buckets[d.sourceType].push({ doc: d, score, matchedTerms });
  }

  for (const k of Object.keys(buckets) as SearchDocType[]) {
    buckets[k].sort((a, b) => b.score - a.score);
  }

  const units = buckets.unit_overview.slice(0, 4);
  const lessons = buckets.lesson_overview.slice(0, 6);
  const sections = buckets.lesson_section.slice(0, 8);
  const concepts = buckets.lesson_concept.slice(0, 10);
  const facts = buckets.atomic_fact.slice(0, 8);
  const terms = buckets.key_term.slice(0, 6);
  const questions = buckets.question.slice(0, 8);

  const allTop = [...lessons, ...facts, ...concepts, ...sections, ...terms, ...questions, ...units]
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  return {
    units,
    lessons,
    sections,
    concepts,
    facts,
    terms,
    questions,
    allTop,
    bestScore: allTop[0]?.score || 0,
  };
}

function buildTokenWeights(
  queryTokens: string[],
  rawQueryTokens: string[],
  index?: LoadedCurriculumIndex
): Map<string, number> {
  const weights = new Map<string, number>();
  const rawSet = new Set(rawQueryTokens);
  const N = index?.docs.length || 500;
  for (const t of queryTokens) {
    if (GENERIC_FRAMING_TOKENS.has(t)) {
      weights.set(t, 0.25);
      continue;
    }
    const df = index?.postings.get(t)?.length || 1;
    let w = Math.log(1 + N / (df + 1));
    if (WEAK_TITLE_TOKENS.has(t)) w *= 0.45;
    // Boost words explicitly typed by the student over indirect synonym expansions!
    if (rawSet.has(t)) w *= 1.55;
    weights.set(t, w);
  }
  return weights;
}

function scoreTextByWeights(text: string, weights: Map<string, number>): number {
  const toks = new Set(tokenize(text, false));
  let score = 0;
  for (const t of toks) {
    const w = weights.get(t);
    if (w) score += w;
  }
  return score;
}

/**
 * Semantic anti-repetition tracker: prevents the tutor from repeating the same
 * definition, table row, or formula across multiple sections of one answer!
 */
class SemanticDeduper {
  private seenSets: Set<string>[] = [];

  private coreTokens(text: string): Set<string> {
    const toks = tokenize(text, false).filter((t) => t.length >= 2 && !GENERIC_FRAMING_TOKENS.has(t));
    return new Set(toks);
  }

  isDuplicate(text: string, threshold = 0.56): boolean {
    const cur = this.coreTokens(text);
    if (cur.size < 2) return false;
    for (const prev of this.seenSets) {
      let overlap = 0;
      for (const t of cur) {
        if (prev.has(t)) overlap++;
      }
      const ratio = overlap / Math.min(cur.size, Math.max(prev.size, 1));
      if (ratio >= threshold) return true;
    }
    return false;
  }

  remember(text: string) {
    const cur = this.coreTokens(text);
    if (cur.size >= 2) this.seenSets.push(cur);
  }

  rememberAll(lines: string[]) {
    for (const l of lines) {
      if (l.trim().length >= 12) this.remember(l);
    }
  }
}

function getSpecificQueryTokens(
  rawQuery: string,
  index?: LoadedCurriculumIndex
): string[] {
  const rawToks = Array.from(new Set(tokenize(rawQuery, false)));
  const specific = rawToks.filter(
    (t) => t.length >= 2 && !WEAK_TITLE_TOKENS.has(t)
  );
  if (specific.length > 0) {
    if (index) {
      specific.sort(
        (a, b) =>
          (index.postings.get(a)?.length || 0) -
          (index.postings.get(b)?.length || 0)
      );
    }
    return specific;
  }
  return rawToks.filter((t) => !GENERIC_FRAMING_TOKENS.has(t));
}

function titleStrictlyMatchesQuery(
  titleText: string,
  rawQuery: string,
  expandedTokens: string[],
  index: LoadedCurriculumIndex
): boolean {
  const normTitle = normalizeText(titleText);
  if (!normTitle) return false;
  const specific = getSpecificQueryTokens(rawQuery, index);
  if (specific.length === 0) return false;

  // Check if the rarest specific word typed by the student (or its mined synonym) is in the title!
  const topSpecific = specific.slice(0, 2);
  let matchedSpecific = 0;
  for (const sp of topSpecific) {
    if (normTitle.includes(sp)) {
      matchedSpecific++;
      continue;
    }
    // Check direct synonym translation of this specific word
    const synFromMined = index.synonyms.get(sp) || [];
    const synFromExp = tokenize(sp, true, index.synonyms).filter(
      (x) => x !== sp && !WEAK_TITLE_TOKENS.has(x)
    );
    if ([...synFromMined, ...synFromExp].some((st) => st.length >= 2 && normTitle.includes(st))) {
      matchedSpecific++;
    }
  }
  if (matchedSpecific === 0) return false;

  // Guard against wrong sibling match (e.g. asked "Product Rule" -> reject "Quotient Rule"!)
  const rawEng = (rawQuery.toLowerCase().match(/[a-z][a-z0-9\-+]{2,}/g) || []).filter(
    (w) => !WEAK_TITLE_TOKENS.has(w)
  );
  if (rawEng.length > 0) {
    const matchedAnyRawEng = rawEng.some((ew) => normTitle.includes(ew));
    if (!matchedAnyRawEng) return false;
  }

  return expandedTokens.some((qt) => !WEAK_TITLE_TOKENS.has(qt) && normTitle.includes(qt));
}

function pickCleanQuestion(questions: ClientSearchDoc[]): ClientSearchDoc | undefined {
  return questions.find(
    (q) =>
      q.qType !== "match" &&
      Boolean(q.qPrompt) &&
      Boolean(q.qAnswer) &&
      !/^\s*1\s*->\s*A/i.test(q.qAnswer || "")
  );
}

function pickRelevantSentences(
  text: string | undefined,
  queryTokens: string[],
  maxSentences = 3,
  weights?: Map<string, number>,
  strictFocus = false
): string[] {
  if (!text) return [];
  const rawSents = text
    .split(/(?<=[.!؟\n])\s+/)
    .map((s) => s.replace(/^[•*-]\s*/, "").replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 16 && !(s.length < 36 && /[؟?]$/.test(s)));

  if (rawSents.length <= maxSentences) return rawSents;

  const qSet = new Set(queryTokens);
  const scored = rawSents.map((sent, idx) => {
    let score = 0;
    if (weights) {
      score = scoreTextByWeights(sent, weights);
    } else {
      for (const st of tokenize(sent, false)) {
        if (qSet.has(st)) score += 1;
      }
    }
    const tieBonus = idx === 0 ? 0.25 : 0;
    return { sent, idx, score: score + tieBonus };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const topSc = scored[0]?.score || 0;
  const filtered =
    strictFocus && weights && topSc >= 2.5
      ? scored.filter((p, i) => i === 0 || p.score >= topSc * 0.35)
      : scored;
  return filtered
    .slice(0, maxSentences)
    .sort((a, b) => a.idx - b.idx)
    .map((p) => p.sent);
}

function pickRelevantItems(
  items: string[] | undefined,
  queryTokens: string[],
  maxItems = 4,
  weights?: Map<string, number>,
  strictFocus = false
): string[] {
  if (!items || items.length === 0) return [];
  if (items.length <= maxItems && (!weights || !strictFocus)) return items;
  const qSet = new Set(queryTokens);
  const scored = items.map((item, idx) => {
    let score = 0;
    if (weights) {
      score = scoreTextByWeights(item, weights);
    } else {
      for (const t of tokenize(item, false)) {
        if (qSet.has(t)) score += 1;
      }
    }
    return { item, idx, score };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  const topSc = scored[0]?.score || 0;
  const filtered =
    strictFocus && weights && topSc >= 2.5
      ? scored.filter((x, i) => i === 0 || x.score >= topSc * 0.32)
      : scored;
  return filtered
    .slice(0, maxItems)
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.item);
}

function isComparisonRowFact(doc: ClientSearchDoc): boolean {
  if (doc.sourceType !== "atomic_fact") return false;
  const body = `${doc.excerptAr || ""} ${doc.excerptEn || ""}`.trim();
  // Serialized multi-column comparison table rows have the shape: "ColA: valA | ColB: valB"
  return /\s\|\s/.test(body) && /^[^|]{2,48}:\s.+?\s\|\s[^|]{2,48}:\s/.test(body);
}

function getDistinctiveTokensForSide(
  term: string,
  otherTerm: string,
  index: LoadedCurriculumIndex
): { raw: string[]; expanded: string[] } {
  const rawSelf = Array.from(new Set(tokenize(term, false))).filter(
    (t) => t.length >= 2 && !GENERIC_FRAMING_TOKENS.has(t)
  );
  const rawOther = new Set(tokenize(otherTerm, false));
  const distRaw = rawSelf.filter((t) => !rawOther.has(t));
  const baseRaw = distRaw.length > 0 ? distRaw : rawSelf;

  const expSelf = Array.from(new Set(tokenize(term, true, index.synonyms))).filter(
    (t) => t.length >= 2 && !GENERIC_FRAMING_TOKENS.has(t)
  );
  const expOther = new Set(tokenize(otherTerm, true, index.synonyms));
  const distExp = expSelf.filter((t) => !expOther.has(t) || baseRaw.includes(t));

  return {
    raw: baseRaw,
    expanded: distExp.length > 0 ? distExp : expSelf,
  };
}

function scoreLabelMatchForSide(
  label: string,
  sideTokens: { raw: string[]; expanded: string[] }
): number {
  const norm = normalizeText(label).trim();
  if (!norm) return 0;
  const labelToks = new Set(tokenize(label, false));
  let score = 0;
  for (const rt of sideTokens.raw) {
    if (labelToks.has(rt)) score += 3.5;
    else if (rt.length >= 3 && norm.includes(rt)) score += 2.2;
  }
  for (const et of sideTokens.expanded) {
    if (sideTokens.raw.includes(et)) continue;
    if (labelToks.has(et)) score += 1.4;
    else if (et.length >= 4 && norm.includes(et)) score += 0.8;
  }
  return score;
}

/**
 * Finds a textbook table ONLY if it genuinely compares BOTH termA and termB:
 *   1) Two distinct column headers match termA vs termB (e.g., | Aspect | Telnet | SSH |), OR
 *   2) Two distinct rows match termA vs termB in their first column (e.g., Static NAT vs Dynamic NAT).
 * Returns null if no table explicitly compares both terms (never bleeds in an unrelated table!).
 */
function pickComparisonTableForPair(
  docs: ClientSearchDoc[],
  termA: string,
  termB: string,
  index: LoadedCurriculumIndex,
  maxRows = 6
): { headers: string[]; rows: string[][] } | null {
  const tokA = getDistinctiveTokensForSide(termA, termB, index);
  const tokB = getDistinctiveTokensForSide(termB, termA, index);
  if (tokA.raw.length === 0 || tokB.raw.length === 0) return null;

  let bestTable: { headers: string[]; rows: string[][]; score: number } | null = null;
  const seenTables = new Set<string>();

  for (const d of docs) {
    for (const tbl of d.tables || []) {
      if (!tbl || tbl.rows.length === 0) continue;
      const sig = `${tbl.headers.join("|")}::${tbl.rows.length}`;
      if (seenTables.has(sig)) continue;
      seenTables.add(sig);

      // Case 1: Column-wise comparison table (headers[1..] represent the compared items)
      if (tbl.headers.length >= 3) {
        let bestColA = { idx: -1, sc: 0 };
        let bestColB = { idx: -1, sc: 0 };
        for (let ci = 1; ci < tbl.headers.length; ci++) {
          const h = tbl.headers[ci];
          const sA = scoreLabelMatchForSide(h, tokA);
          const sB = scoreLabelMatchForSide(h, tokB);
          if (sA >= 2.0 && sA > sB && sA > bestColA.sc) {
            bestColA = { idx: ci, sc: sA };
          }
          if (sB >= 2.0 && sB > sA && sB > bestColB.sc) {
            bestColB = { idx: ci, sc: sB };
          }
        }
        if (bestColA.idx !== -1 && bestColB.idx !== -1 && bestColA.idx !== bestColB.idx) {
          const totalScore = bestColA.sc + bestColB.sc + 10;
          if (!bestTable || totalScore > bestTable.score) {
            const headers = [tbl.headers[0], tbl.headers[bestColA.idx], tbl.headers[bestColB.idx]];
            const rows = tbl.rows
              .slice(0, maxRows)
              .map((r) => [r[0] || "", r[bestColA.idx] || "", r[bestColB.idx] || ""]);
            bestTable = { headers, rows, score: totalScore };
          }
          continue;
        }
      }

      // Case 2: Row-wise table where row[0] names each concept (pick ONLY the 2 rows matching A and B!)
      let bestRowA: { row: string[]; sc: number; idx: number } | null = null;
      let bestRowB: { row: string[]; sc: number; idx: number } | null = null;
      for (let ri = 0; ri < tbl.rows.length; ri++) {
        const row = tbl.rows[ri];
        const label = row[0] || "";
        const sA = scoreLabelMatchForSide(label, tokA);
        const sB = scoreLabelMatchForSide(label, tokB);
        if (sA >= 2.2 && sA > sB && (!bestRowA || sA > bestRowA.sc)) {
          bestRowA = { row, sc: sA, idx: ri };
        }
        if (sB >= 2.2 && sB > sA && (!bestRowB || sB > bestRowB.sc)) {
          bestRowB = { row, sc: sB, idx: ri };
        }
      }
      if (bestRowA && bestRowB && bestRowA.idx !== bestRowB.idx) {
        const totalScore = bestRowA.sc + bestRowB.sc + 4;
        if (!bestTable || totalScore > bestTable.score) {
          bestTable = {
            headers: tbl.headers,
            rows: [bestRowA.row, bestRowB.row],
            score: totalScore,
          };
        }
      }
    }
  }

  return bestTable ? { headers: bestTable.headers, rows: bestTable.rows } : null;
}

function pickRelevantTableRows(
  docs: ClientSearchDoc[],
  queryTokens: string[],
  maxRows = 5
): { headers: string[]; rows: string[][] } | null {
  const qSet = new Set(queryTokens);
  let best: { headers: string[]; rows: string[][]; bestScore: number } | null = null;

  for (const d of docs) {
    for (const tbl of d.tables || []) {
      const scoredRows = tbl.rows.map((row, idx) => {
        const toks = tokenize(row.join(" "), false);
        let hits = 0;
        for (const t of toks) {
          if (qSet.has(t)) hits++;
        }
        return { row, idx, hits };
      });
      const topHit = Math.max(...scoredRows.map((r) => r.hits), 0);
      if (topHit === 0 && tbl.rows.length > maxRows) continue;
      scoredRows.sort((a, b) => b.hits - a.hits || a.idx - b.idx);
      const chosen =
        topHit > 0
          ? scoredRows
              .filter((r) => r.hits > 0)
              .slice(0, maxRows)
              .sort((a, b) => a.idx - b.idx)
              .map((r) => r.row)
          : tbl.rows.slice(0, maxRows);
      if (!best || topHit > best.bestScore) {
        best = { headers: tbl.headers, rows: chosen, bestScore: topHit };
      }
    }
  }
  return best ? { headers: best.headers, rows: best.rows } : null;
}

function formatTableLines(tbl: { headers: string[]; rows: string[][] }): string[] {
  const out: string[] = [];
  for (const row of tbl.rows) {
    if (row.length === 2) {
      out.push(`• **${row[0]}:** ${row[1]}`);
    } else if (tbl.headers.length === row.length && tbl.headers.length >= 2) {
      const head = row[0];
      const details = row
        .slice(1)
        .map((cell, i) => `${tbl.headers[i + 1]}: ${cell}`)
        .join(" | ");
      out.push(`• **${head}:** ${details}`);
    } else {
      out.push(`• ${row.join(" — ")}`);
    }
  }
  return out;
}

function formatCommandsSection(
  docs: ClientSearchDoc[],
  queryTokens: string[],
  maxCmds = 2,
  weights?: Map<string, number>
): string[] {
  const cmds: IndexedCommand[] = [];
  const seen = new Set<string>();
  for (const d of docs) {
    for (const c of d.commands || []) {
      const normCode = normalizeText(c.code).replace(/\s+/g, " ").trim();
      const key = normCode.slice(0, 48);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      cmds.push(c);
    }
  }
  if (cmds.length === 0) return [];

  const qSet = new Set(queryTokens);
  const ranked = cmds
    .map((c, idx) => {
      const full = `${c.label} ${c.code} ${c.noteAr}`;
      const score = weights
        ? scoreTextByWeights(full, weights)
        : tokenize(full, false).filter((t) => qSet.has(t)).length;
      return { c, idx, score };
    })
    .sort((a, b) => b.score - a.score || a.idx - b.idx);

  const topScore = ranked[0]?.score || 0;
  // Filter out unrelated sibling formulas (e.g. Self-Induction when asked about Faraday!)
  const deduper = new SemanticDeduper();
  const chosen: IndexedCommand[] = [];
  for (const r of ranked) {
    if (chosen.length >= maxCmds) break;
    if (chosen.length > 0 && topScore > 0 && r.score < topScore * 0.55) continue;
    if (deduper.isDuplicate(r.c.code, 0.62)) continue;
    deduper.remember(r.c.code);
    chosen.push(r.c);
  }
  if (chosen.length === 0) return [];

  const out: string[] = ["💻 **القانون / الأمر من الدرس:**"];
  for (const c of chosen) {
    let codeLines = c.code
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    // If this is a multi-rule formula box (like 6 Differentiation Rules) and student asked about 1 specific rule, show ONLY matching lines!
    if (codeLines.length >= 5 && weights && !/config|router|switch|interface/i.test(c.code)) {
      const scoredLines = codeLines.map((ln) => ({
        ln,
        sc: scoreTextByWeights(ln, weights),
      }));
      const bestLineScore = Math.max(...scoredLines.map((x) => x.sc), 0);
      if (bestLineScore > 0) {
        const focused = scoredLines
          .filter((x) => x.sc >= bestLineScore * 0.65)
          .map((x) => x.ln);
        if (focused.length > 0 && focused.length < codeLines.length) {
          codeLines = focused;
        }
      }
    }
    const preview = codeLines.slice(0, 10).join("  |  ");
    out.push(`• **${c.label || "الصيغة / الأمر"}:** \`${preview}\``);
    if (c.noteAr) out.push(`  ${c.noteAr}`);
  }
  return out;
}

function resolveTargetLesson(
  index: LoadedCurriculumIndex,
  parsed: ParsedUserQuery,
  tiered: TieredSearchResults,
  ctx: {
    subjectId?: string;
    track?: TrackId | null;
    currentLessonId?: string;
    currentUnitId?: string;
  }
): ClientSearchDoc | null {
  const effSubject = parsed.subjectHint || ctx.subjectId;

  if (parsed.refersToCurrentLesson && effSubject && ctx.currentLessonId) {
    const direct = index.lessonsByKey.get(`${effSubject}::${ctx.currentLessonId}`);
    if (direct) return direct;
  }

  if (parsed.unitHint !== undefined && parsed.lessonHint !== undefined) {
    if (effSubject) {
      const direct = index.lessonsByUnitAndNum.get(
        `${effSubject}::${parsed.unitHint}::${parsed.lessonHint}`
      );
      if (direct) return direct;
    } else {
      for (const [, ldoc] of index.lessonsByUnitAndNum) {
        if (
          ldoc.unitNumber === parsed.unitHint &&
          ldoc.lessonNumber === parsed.lessonHint &&
          (!ctx.track || ldoc.track === "common" || ldoc.track === ctx.track)
        ) {
          return ldoc;
        }
      }
    }
  }

  if (parsed.lessonHint !== undefined && effSubject && ctx.currentUnitId) {
    const unitNumMatch = ctx.currentUnitId.match(/(\d+)/);
    if (unitNumMatch) {
      const direct = index.lessonsByUnitAndNum.get(
        `${effSubject}::${Number(unitNumMatch[1])}::${parsed.lessonHint}`
      );
      if (direct) return direct;
    }
  }

  const topL = tiered.lessons[0];
  const topS = tiered.sections[0];
  const topC = tiered.concepts[0];

  if (topL && (!topS || topL.score >= topS.score * 0.72)) {
    return topL.doc;
  }
  const bestChild = topC && (!topS || topC.score > topS.score) ? topC.doc : topS?.doc;
  if (bestChild?.lessonId) {
    return (
      index.lessonsByKey.get(`${bestChild.subjectId}::${bestChild.lessonId}`) ||
      topL?.doc ||
      null
    );
  }
  return topL?.doc || null;
}

function resolveTargetUnit(
  index: LoadedCurriculumIndex,
  parsed: ParsedUserQuery,
  tiered: TieredSearchResults,
  ctx: { subjectId?: string; track?: TrackId | null; currentUnitId?: string }
): ClientSearchDoc | null {
  const effSubject = parsed.subjectHint || ctx.subjectId;
  if (parsed.unitHint !== undefined) {
    if (effSubject) {
      const direct = index.unitsByKey.get(`${effSubject}::${parsed.unitHint}`);
      if (direct) return direct;
    } else {
      for (const [, udoc] of index.unitsByKey) {
        if (
          udoc.unitNumber === parsed.unitHint &&
          (!ctx.track || udoc.track === "common" || udoc.track === ctx.track)
        ) {
          return udoc;
        }
      }
    }
  }
  return tiered.units[0]?.doc || null;
}

function buildFullLessonWalkthrough(
  lesson: ClientSearchDoc,
  index: LoadedCurriculumIndex,
  summaryOnly = false
): { answer: string; sources: ClientTutorSource[]; resolvedTopic: string; bestScore: number } {
  const lKey = `${lesson.subjectId}::${lesson.lessonId}`;
  const sections = index.sectionsByLesson.get(lKey) || [];
  const terms = index.termsByLesson.get(lKey) || [];
  const lines: string[] = [];

  lines.push(
    summaryOnly
      ? `⚡ **ملخص الدرس كامل: ${lesson.lessonTitleAr || lesson.title}**`
      : `📚 **شرح الدرس بالكامل: ${lesson.lessonTitleAr || lesson.title}**`
  );
  if (lesson.lessonTitleEn && lesson.lessonTitleEn !== lesson.lessonTitleAr) {
    lines.push(
      `> ${lesson.lessonTitleEn} — ${lesson.subjectNameAr || ""} • Unit ${lesson.unitNumber} (ص ${lesson.page}–${lesson.endPage || lesson.page})`
    );
  } else {
    lines.push(
      `> ${lesson.subjectNameAr || ""} • الوحدة ${lesson.unitNumber} (ص ${lesson.page}–${lesson.endPage || lesson.page})`
    );
  }
  lines.push("");

  if (lesson.excerptAr) {
    lines.push(`💡 **فكرة الدرس الأساسية:** ${lesson.excerptAr}`);
    lines.push("");
  }

  sections.forEach((sec, idx) => {
    const cleanTitle = sec.title || `القسم ${idx + 1}`;
    lines.push(`**${idx + 1}) ${cleanTitle}**${sec.page ? ` *(ص ${sec.page})*` : ""}`);

    if (summaryOnly) {
      const pts = (sec.keyPoints || []).slice(0, 3);
      if (pts.length > 0) {
        for (const p of pts) lines.push(`• ${p}`);
      } else {
        for (const s of pickRelevantSentences(sec.excerptAr, [], 2)) {
          lines.push(`• ${s}`);
        }
      }
    } else {
      for (const s of pickRelevantSentences(sec.excerptAr, [], 2)) {
        lines.push(s);
      }
      const pts = (sec.keyPoints || []).slice(0, 3);
      if (pts.length > 0) {
        for (const p of pts) lines.push(`• ${p}`);
      }
      if (sec.commands && sec.commands.length > 0) {
        const c = sec.commands[0];
        const preview = c.code
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 3)
          .join("  |  ");
        lines.push(`• 💻 **${c.label || "أمر / قانون"}:** \`${preview}\``);
      }
    }
    lines.push("");
  });

  if (terms.length > 0) {
    lines.push("🔑 **أهم مصطلحات الدرس:**");
    for (const kt of terms.slice(0, summaryOnly ? 4 : 6)) {
      const shortDef = (kt.excerptAr || "").split(/[.!\n]/)[0].trim();
      lines.push(`• **${kt.term}:** ${shortDef}`);
    }
    lines.push("");
  }

  lines.push(
    "✨ تقدر تسألني عن أي جزء معيّن من الدرس بالتفصيل، أو تدوس على **«هاتلي سؤال من البنك عليها»** عشان تتدرب عليه!"
  );

  const sources: ClientTutorSource[] = [
    {
      id: lesson.id,
      subjectId: lesson.subjectId,
      unitNumber: lesson.unitNumber,
      unitId: lesson.unitId,
      unitTitleAr: lesson.unitTitleAr || "",
      lessonId: lesson.lessonId,
      lessonTitleAr: lesson.lessonTitleAr,
      page: lesson.page,
      sourceType: "lesson_overview",
      title: lesson.title || lesson.lessonTitleAr || "",
    },
    ...sections.slice(0, 3).map((s) => ({
      id: s.id,
      subjectId: s.subjectId,
      unitNumber: s.unitNumber,
      unitId: s.unitId,
      unitTitleAr: s.unitTitleAr || "",
      lessonId: s.lessonId,
      lessonTitleAr: s.lessonTitleAr,
      page: s.page,
      sourceType: "lesson_section",
      title: s.title || "",
    })),
  ];

  return {
    answer: prettifyMathText(lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()),
    sources,
    resolvedTopic: `${lesson.lessonTitleAr || ""} ${lesson.lessonTitleEn || ""}`.trim(),
    bestScore: 99,
  };
}

function findDirectQuestionMatch(
  questions: ClientSearchDoc[],
  rawQuery: string,
  isEssayStyle: boolean,
  listHeadWords: string[] = []
): { doc: ClientSearchDoc; overlap: number; matchedCount: number } | null {
  const rawNorm = normalizeText(rawQuery);
  const normQ = rawNorm
    .replace(/^(?:بم\s+تفسر|ما\s+النتائج(?:\s+المترتبه\s+علي)?|علل|اذكر|وضح|اشرح|قارن\s+بين|discuss|give\s+reasons(?:\s+why)?|explain(?:\s+why)?|state|list|mention|what\s+(?:is|are))\s*[:؟?]*\s*/i, "")
    .trim();
  const qToks = Array.from(new Set(tokenize(normQ || rawQuery, false))).filter(
    (t) => t.length >= 2 && !GENERIC_FRAMING_TOKENS.has(t)
  );
  if (qToks.length < 2) return null;

  // Never hijack "الفرق بين ال 3 ..." / multi-way compare questions with a single fill-in-the-blank/MCQ!
  const asksComparison = /(?:الفرق|قارن|مقارن|compare|difference|vs\.?)/i.test(rawNorm);

  let best: { doc: ClientSearchDoc; overlap: number; matchedCount: number; score: number } | null = null;
  for (const q of questions.slice(0, 6)) {
    if (q.qType === "match" || !q.qPrompt || !q.qAnswer) continue;
    const pNorm = normalizeText(q.qPrompt);
    const pToks = Array.from(new Set(tokenize(q.qPrompt, false))).filter(
      (t) => t.length >= 2 && !GENERIC_FRAMING_TOKENS.has(t)
    );
    if (pToks.length === 0) continue;
    const pTokSet = new Set(pToks);

    // Fill-in-the-blank (complete) & T/F questions should ONLY trigger if user actually pasted a near-full prompt sentence!
    if ((q.qType === "complete" || q.qType === "tf") && qToks.length < 5) {
      continue;
    }

    // If student asked a specific list aspect (e.g. "أنواع البطالة") or comparison ("الفرق بين..."),
    // reject any question whose prompt doesn't also ask for that same aspect!
    if (asksComparison && !/(?:الفرق|قارن|مقارن|compare|difference|vs\.?|distinguish)/i.test(pNorm)) {
      continue;
    }
    if (listHeadWords.length > 0 && !listHeadWords.some((hw) => pNorm.includes(hw))) {
      // Allow English/Arabic equivalents (e.g. "motives" <-> "reasons" <-> "why")
      const hasListCue =
        /(?:انواع|اقسام|عناصر|خصائص|مميزات|عيوب|شروط|اسباب|نتائج|مراحل|خطوات|اهداف|اهميه|مكونات|طرق|types|kinds|elements|parts|features|steps|reasons|motives|causes|challenges|list|mention|discuss)/i.test(
          pNorm
        );
      if (!hasListCue) continue;
    }

    let matched = 0;
    for (const qt of qToks) {
      if (pTokSet.has(qt) || (qt.length >= 4 && pNorm.includes(qt))) {
        matched++;
      }
    }
    const overlap = matched / qToks.length;
    const promptCoverage = matched / Math.min(pToks.length, 10);
    const exactSubstring =
      normQ.length >= 16 && (pNorm.includes(normQ) || normQ.includes(pNorm.slice(0, Math.min(pNorm.length, 45))));
    const essayBonus = q.qType === "short" ? 0.14 : 0;
    const effScore = overlap + promptCoverage * 0.4 + (exactSubstring ? 0.35 : 0) + essayBonus;

    const minOverlap = isEssayStyle ? 0.58 : 0.72;
    const minMatched = Math.min(qToks.length, isEssayStyle ? 2 : 3);
    if (
      ((overlap >= minOverlap && matched >= minMatched && promptCoverage >= 0.34) || exactSubstring)
    ) {
      if (!best || effScore > best.score) {
        best = { doc: q, overlap, matchedCount: matched, score: effScore };
      }
    }
  }
  return best ? { doc: best.doc, overlap: best.overlap, matchedCount: best.matchedCount } : null;
}

function extractEssayExamKeywords(answerText: string, promptText: string): string[] {
  const promptSet = new Set(tokenize(promptText, false));
  const cleanAns = answerText.replace(/\([^()]{12,}\)/g, " ");
  const toks = tokenize(cleanAns, false).filter(
    (t) =>
      t.length >= 3 &&
      !promptSet.has(t) &&
      !GENERIC_FRAMING_TOKENS.has(t) &&
      !WEAK_TITLE_TOKENS.has(t)
  );
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const t of toks) {
    if (seen.has(t)) continue;
    seen.add(t);
    unique.push(t);
    if (unique.length >= 7) break;
  }
  return unique;
}

function synthesizeOfflineTutorAnswer(
  parsed: ParsedUserQuery,
  index: LoadedCurriculumIndex,
  ctx: {
    subjectId?: string;
    track?: TrackId | null;
    currentLessonId?: string;
    currentUnitId?: string;
  }
): {
  answer: string;
  sources: ClientTutorSource[];
  resolvedTopic?: string;
  bestScore: number;
} {
  // Explicit subject mentioned in user query ALWAYS takes priority!
  const effSubject = parsed.subjectHint || ctx.subjectId;
  const sameSubjectAsPage = !parsed.subjectHint || parsed.subjectHint === ctx.subjectId;
  const effLessonId = sameSubjectAsPage ? ctx.currentLessonId : undefined;
  const effUnitId = sameSubjectAsPage ? ctx.currentUnitId : undefined;

  const rawQueryTokens = Array.from(new Set(tokenize(parsed.cleanQuery, false)));
  const qTokens = Array.from(
    new Set(tokenize(parsed.cleanQuery, true, index.synonyms))
  );
  const tokenWeights = buildTokenWeights(qTokens, rawQueryTokens, index);
  const deduper = new SemanticDeduper();

  const tiered = searchTiered(index, parsed.cleanQuery, {
    subjectId: effSubject,
    track: ctx.track,
    unitHint: parsed.unitHint,
    lessonHint: parsed.lessonHint,
    currentLessonId: effLessonId,
    currentUnitId: effUnitId,
    intent: parsed.intent,
    isFactoid: parsed.isFactoidQuestion,
    listHeadWords: parsed.listHeadWords,
  });

  // ==================== INTENT 1: EXPLAIN UNIT ====================
  if (parsed.intent === "explain_unit") {
    const unitDoc = resolveTargetUnit(index, parsed, tiered, {
      ...ctx,
      subjectId: effSubject,
      currentUnitId: effUnitId,
    });
    if (unitDoc) {
      const lines: string[] = [];
      lines.push(`📘 **خريطة ${unitDoc.title}**`);
      if (unitDoc.excerptAr) lines.push(unitDoc.excerptAr);
      lines.push("");
      if (unitDoc.unitLessons && unitDoc.unitLessons.length > 0) {
        lines.push("📑 **دروس الوحدة بالترتيب:**");
        for (const l of unitDoc.unitLessons) {
          const enSuffix = l.titleEn && l.titleEn !== l.titleAr ? ` (${l.titleEn})` : "";
          lines.push(
            `• **الدرس ${l.lessonNumber}:** ${l.titleAr}${enSuffix} — *(ص ${l.startPage}–${l.endPage})*`
          );
        }
        lines.push("");
        lines.push(
          `💡 لو عايزني أشرحلك أي درس منهم بالتفصيل، اكتب مثلاً: **«اشرحلي الدرس 1 في الوحدة ${unitDoc.unitNumber}»**`
        );
      }
      return {
        answer: lines.join("\n").trim(),
        resolvedTopic: unitDoc.title,
        bestScore: 99,
        sources: (unitDoc.unitLessons || []).slice(0, 4).map((l) => ({
          id: `lesson_${unitDoc.subjectId}_${l.lessonId}`,
          subjectId: unitDoc.subjectId,
          unitNumber: unitDoc.unitNumber,
          unitId: unitDoc.unitId,
          unitTitleAr: unitDoc.unitTitleAr || "",
          lessonId: l.lessonId,
          lessonTitleAr: l.titleAr,
          page: l.startPage,
          sourceType: "lesson_overview",
          title: l.titleAr,
        })),
      };
    }
  }

  // ==================== INTENT 2: EXPLAIN LESSON ====================
  if (parsed.intent === "explain_lesson") {
    const targetLesson = resolveTargetLesson(index, parsed, tiered, {
      ...ctx,
      subjectId: effSubject,
      currentLessonId: effLessonId,
      currentUnitId: effUnitId,
    });
    if (targetLesson) {
      return buildFullLessonWalkthrough(targetLesson, index, false);
    }
  }

  // ==================== INTENT 3: SUMMARIZE LESSON ====================
  if (
    parsed.intent === "summarize" &&
    (parsed.refersToCurrentLesson ||
      parsed.lessonHint !== undefined ||
      /(?:^|\s)(?:درس|الدرس)(?:\s|$)/.test(normalizeText(parsed.raw)))
  ) {
    const targetLesson = resolveTargetLesson(index, parsed, tiered, {
      ...ctx,
      subjectId: effSubject,
      currentLessonId: effLessonId,
      currentUnitId: effUnitId,
    });
    if (targetLesson) {
      return buildFullLessonWalkthrough(targetLesson, index, true);
    }
  }

  // ==================== INTENT 4: PRACTICE EXAMPLES FOR CURRENT/NAMED LESSON ====================
  if (
    parsed.intent === "practice_example" &&
    (parsed.refersToCurrentLesson || parsed.lessonHint !== undefined)
  ) {
    const targetLesson = resolveTargetLesson(index, parsed, tiered, {
      ...ctx,
      subjectId: effSubject,
      currentLessonId: effLessonId,
      currentUnitId: effUnitId,
    });
    if (targetLesson?.lessonId) {
      const qs = (
        index.questionsByLesson.get(`${targetLesson.subjectId}::${targetLesson.lessonId}`) || []
      ).slice(0, 4);
      if (qs.length > 0) {
        const lines = [
          `🎯 **أسئلة من بنك الأسئلة على درس «${targetLesson.lessonTitleAr}» مع الشرح:**`,
          "",
        ];
        qs.forEach((q, i) => {
          lines.push(`**${i + 1}) ${q.qPrompt}**`);
          lines.push(`• **الإجابة الصحيحة:** ${q.qAnswer}`);
          lines.push(`• **ليه الإجابة كده؟** ${q.excerptAr}`);
          lines.push("");
        });
        return {
          answer: lines.join("\n").trim(),
          resolvedTopic: targetLesson.lessonTitleAr,
          bestScore: 95,
          sources: [
            {
              id: targetLesson.id,
              subjectId: targetLesson.subjectId,
              unitNumber: targetLesson.unitNumber,
              unitId: targetLesson.unitId,
              unitTitleAr: targetLesson.unitTitleAr || "",
              lessonId: targetLesson.lessonId,
              lessonTitleAr: targetLesson.lessonTitleAr,
              page: targetLesson.page,
              sourceType: "lesson_overview",
              title: targetLesson.lessonTitleAr || "",
            },
          ],
        };
      }
    }
  }

  // ==================== INTENT 5: COMMANDS/LAWS FOR CURRENT LESSON ====================
  if (parsed.intent === "command" && parsed.refersToCurrentLesson && effSubject && effLessonId) {
    const secs = index.sectionsByLesson.get(`${effSubject}::${effLessonId}`) || [];
    const concepts = index.conceptsByLesson.get(`${effSubject}::${effLessonId}`) || [];
    const terms = index.termsByLesson.get(`${effSubject}::${effLessonId}`) || [];
    const cmdLines = formatCommandsSection([...secs, ...concepts], qTokens, 5);
    if (cmdLines.length > 0 || terms.length > 0) {
      const lines: string[] = [];
      if (cmdLines.length > 0) {
        lines.push(...cmdLines);
        lines.push("");
      }
      if (terms.length > 0) {
        lines.push("🔑 **أهم المصطلحات في الدرس الحالي:**");
        for (const kt of terms.slice(0, 6)) {
          lines.push(`• **${kt.term}:** ${kt.excerptAr}`);
        }
      }
      const lessonMeta = index.lessonsByKey.get(`${effSubject}::${effLessonId}`);
      return {
        answer: lines.join("\n").trim(),
        resolvedTopic: lessonMeta?.lessonTitleAr,
        bestScore: 95,
        sources: secs.slice(0, 3).map((s) => ({
          id: s.id,
          subjectId: s.subjectId,
          unitNumber: s.unitNumber,
          unitId: s.unitId,
          unitTitleAr: s.unitTitleAr || "",
          lessonId: s.lessonId,
          lessonTitleAr: s.lessonTitleAr,
          page: s.page,
          sourceType: "lesson_section",
          title: s.title || "",
        })),
      };
    }
  }

  if (tiered.allTop.length === 0) {
    return {
      sources: [],
      bestScore: 0,
      answer: `ملقتش شرح مطابق مباشرة لسؤالك ("${parsed.raw}") جوه كتب المنهج الحالية.\n\nجرّب تكتب اسم الدرس أو المصطلح زي ما هو في الكتاب (مثلاً: \`اشرحلي درس المواطنة والانتماء\`، \`تجربة أورستد\`، \`Product Rule\`، \`DAI\`، \`NAT\`، \`Hypervisor\`).`,
    };
  }

  const topQuestions = tiered.questions.map((x) => x.doc);
  const topTerms = tiered.terms.map((x) => x.doc);
  const topFacts = tiered.facts.map((x) => x.doc);
  const topSections = tiered.sections.map((x) => x.doc);
  const topConcepts = tiered.concepts.map((x) => x.doc);
  const topLessons = tiered.lessons.map((x) => x.doc);

  const lines: string[] = [];
  const compareSourceDocs: ClientSearchDoc[] = [];

  // ==================== INTENT 6: WHY QUESTION ====================
  if (parsed.intent === "why_question") {
    const directQHit = findDirectQuestionMatch(topQuestions, parsed.raw, true, parsed.listHeadWords);
    const matchedQ = directQHit?.doc || (parsed.extractedQuestion ? topQuestions[0] : undefined);
    const mainConcept = topConcepts[0];
    const mainSec =
      (matchedQ?.lessonId
        ? (index.sectionsByLesson.get(`${matchedQ.subjectId}::${matchedQ.lessonId}`) || [])[0]
        : undefined) ||
      (mainConcept?.sectionId ? index.sectionById.get(mainConcept.sectionId) : undefined) ||
      topSections[0];

    const strongQuestionMatch = Boolean(matchedQ);

    if (strongQuestionMatch && matchedQ) {
      lines.push("🎯 **ليه الإجابة دي هي الصح؟ (الشرح من الكتاب وبنك الأسئلة):**");
      if (matchedQ.qAnswer) {
        lines.push(`✅ **الإجابة النموذجية المختصرة:** ${matchedQ.qAnswer}`);
        lines.push("");
      }
      if (matchedQ.excerptAr) {
        lines.push(`💡 **الشرح ببساطة:** ${matchedQ.excerptAr}`);
        deduper.remember(matchedQ.excerptAr);
      }
      if (matchedQ.excerptEn && matchedQ.subjectLang !== "arabic") {
        lines.push(`> EN: ${matchedQ.excerptEn}`);
      }
      if (matchedQ.qType === "short" && matchedQ.qAnswer) {
        const kwHints = extractEssayExamKeywords(matchedQ.qAnswer, matchedQ.qPrompt || parsed.raw);
        if (kwHints.length >= 2) {
          lines.push(`🔑 **أهم الكلمات المفتاحية للدرجة النهائية:** \`${kwHints.join("` • `")}\``);
        }
      }
      lines.push("");
    } else if (parsed.extractedAnswer) {
      lines.push(`✅ **الإجابة الصحيحة:** ${parsed.extractedAnswer}`);
      lines.push("");
    }

    if (mainSec) {
      const secSents = pickRelevantSentences(
        mainSec.excerptAr,
        qTokens,
        strongQuestionMatch ? 2 : 3,
        tokenWeights,
        true
      ).filter((s) => !deduper.isDuplicate(s, 0.55));
      const conceptBullets = mainConcept
        ? pickRelevantItems(mainConcept.bullets, qTokens, 4, tokenWeights, true).filter(
            (b) => !deduper.isDuplicate(b, 0.55)
          )
        : [];
      const pts =
        conceptBullets.length > 0
          ? conceptBullets
          : pickRelevantItems(mainSec.keyPoints, qTokens, 4, tokenWeights, true).filter(
              (p) => !deduper.isDuplicate(p, 0.55)
            );

      if (secSents.length > 0 || pts.length > 0) {
        lines.push(
          `📖 **الشرح والتعليل من الدرس (${mainSec.lessonTitleAr || mainSec.title} — Unit ${mainSec.unitNumber}${mainSec.page ? ` • ص ${mainSec.page}` : ""}):**`
        );
        for (const s of secSents) lines.push(s);
        if (pts.length > 0) {
          lines.push("");
          lines.push("🔑 **نقاط تثبّت بيها الفكرة من الدرس:**");
          for (const p of pts) lines.push(`• ${p}`);
        }
      }

      const cmdLines = formatCommandsSection(
        [mainSec, ...(mainConcept ? [mainConcept] : [])],
        qTokens,
        2,
        tokenWeights
      );
      if (cmdLines.length > 0) {
        lines.push("");
        lines.push(...cmdLines);
      }
    } else if (topTerms[0]) {
      lines.push(`📘 **مفهوم مرتبط (${topTerms[0].term || topTerms[0].title}):**`);
      lines.push(topTerms[0].excerptAr || "");
    }
  }

  // ==================== INTENT 7: VOCABULARY MEANING ====================
  else if (parsed.intent === "vocab_meaning") {
    const tbl = pickRelevantTableRows([...topConcepts, ...topSections], qTokens, 5);
    if (tbl && tbl.rows.length > 0) {
      lines.push("📖 **المعنى / المفرد / الجمع من جدول الدرس:**");
      lines.push(...formatTableLines(tbl));
      lines.push("");
    }
    if (topTerms[0]) {
      const termDefNorm = normalizeText(topTerms[0].excerptAr || "").trim();
      const alreadyShown =
        termDefNorm.length > 0 &&
        lines.some((l) => normalizeText(l).includes(termDefNorm.slice(0, 28)));
      if (!alreadyShown) {
        lines.push(`📘 **تعريف المصطلح (${topTerms[0].term}):**`);
        lines.push(topTerms[0].excerptAr || "");
        lines.push("");
      }
    }
    const mainConcept = topConcepts[0];
    const mainSec =
      (mainConcept?.sectionId ? index.sectionById.get(mainConcept.sectionId) : undefined) ||
      topSections[0];
    if (mainSec && lines.length === 0) {
      lines.push(`💡 **من شرح الدرس (${mainSec.lessonTitleAr || mainSec.title}):**`);
      for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, 3)) {
        lines.push(s);
      }
    } else if (mainConcept?.bullets?.length) {
      const relevantB = pickRelevantItems(mainConcept.bullets, qTokens, 2);
      if (relevantB.length > 0) {
        lines.push("💡 **سياق الكلمة في الدرس:**");
        for (const b of relevantB) lines.push(`• ${b}`);
      }
    }
  }

  // ==================== INTENT 8: COMPARE ====================
  else if (parsed.intent === "compare" && parsed.compareTerms) {
    const [termA, rawTermB] = parsed.compareTerms;
    // Only carry over shared Arabic noun stem when termA has 2+ Arabic words and rawTermB is a 1-word Arabic modifier
    // (e.g. "المحول الرافع" و "الخافض", "المضارع التام البسيط" و "المستمر", "الاستطلاع السلبي" و "النشط")
    const wordsA = termA.split(/\s+/).filter((w) => w && !STOPWORDS.has(normalizeText(w)));
    const wordsB = rawTermB.split(/\s+/).filter((w) => w && !STOPWORDS.has(normalizeText(w)));
    const isArabicModifierCarry =
      wordsB.length === 1 &&
      wordsA.length >= 2 &&
      /^[\u0621-\u064A]+$/.test(wordsB[0]) &&
      wordsA.every((w) => /^[\u0621-\u064A]+$/.test(w));
    const searchTermB = isArabicModifierCarry
      ? `${wordsA.slice(0, -1).join(" ")} ${rawTermB}`
      : rawTermB;
    const termB = rawTermB;

    const tokA = getDistinctiveTokensForSide(termA, searchTermB, index);
    const tokB = getDistinctiveTokensForSide(searchTermB, termA, index);

    const hitsA = searchTiered(index, termA, {
      subjectId: effSubject,
      track: ctx.track,
      unitHint: parsed.unitHint,
      intent: "define",
      onlyTypes: ["key_term", "atomic_fact", "lesson_concept", "lesson_section"],
    });
    const hitsB = searchTiered(index, searchTermB, {
      subjectId: effSubject,
      track: ctx.track,
      unitHint: parsed.unitHint,
      intent: "define",
      onlyTypes: ["key_term", "atomic_fact", "lesson_concept", "lesson_section"],
    });

    // Cross-side lesson & unit affinity: prefer definitions from the SAME lesson/unit where BOTH concepts are taught!
    const collectScopeSets = (res: TieredSearchResults) => {
      const lessons = new Set<string>();
      const units = new Set<string>();
      for (const sd of [...res.terms, ...res.facts, ...res.concepts, ...res.sections]) {
        if (isComparisonRowFact(sd.doc)) continue;
        if (sd.doc.lessonId) lessons.add(`${sd.doc.subjectId}::${sd.doc.lessonId}`);
        units.add(`${sd.doc.subjectId}::${sd.doc.unitNumber}`);
      }
      return { lessons, units };
    };
    const scopeA = collectScopeSets(hitsA);
    const scopeB = collectScopeSets(hitsB);
    const sharedLessons = new Set(
      Array.from(scopeA.lessons).filter((l) => scopeB.lessons.has(l))
    );
    const sharedUnits = new Set(
      Array.from(scopeA.units).filter((u) => scopeB.units.has(u))
    );

    // Build candidate pool for strict dual-term comparison table lookup
    const tableSearchPool: ClientSearchDoc[] = [];
    const seenTblDocIds = new Set<string>();
    const pushTblDoc = (d?: ClientSearchDoc) => {
      if (!d || seenTblDocIds.has(d.id)) return;
      seenTblDocIds.add(d.id);
      tableSearchPool.push(d);
    };
    // Prioritize concepts & sections from shared lessons first, then top combined hits
    for (const lKey of sharedLessons) {
      for (const c of index.conceptsByLesson.get(lKey) || []) pushTblDoc(c);
      for (const s of index.sectionsByLesson.get(lKey) || []) pushTblDoc(s);
    }
    for (const d of [...topConcepts.slice(0, 4), ...topSections.slice(0, 4)]) pushTblDoc(d);
    for (const sd of [...hitsA.concepts.slice(0, 3), ...hitsB.concepts.slice(0, 3), ...hitsA.sections.slice(0, 2), ...hitsB.sections.slice(0, 2)]) {
      pushTblDoc(sd.doc);
    }

    const cmpTable = pickComparisonTableForPair(
      tableSearchPool,
      termA,
      searchTermB,
      index,
      6
    );

    // Strict exam comparison question: BOTH termA and termB MUST appear in the question's PROMPT itself!
    const questionCandidates: ClientSearchDoc[] = [...topQuestions];
    for (const lKey of sharedLessons) {
      for (const q of index.questionsByLesson.get(lKey) || []) {
        if (!questionCandidates.some((x) => x.id === q.id)) {
          questionCandidates.push(q);
        }
      }
    }
    const compareQ = questionCandidates.find((q) => {
      if (q.qType === "match" || !q.qPrompt) return false;
      if (!/compare|difference|vs\.?|versus|الفرق|قارن|مقارن/i.test(q.qPrompt)) return false;
      const pScoreA = scoreLabelMatchForSide(q.qPrompt, tokA);
      const pScoreB = scoreLabelMatchForSide(q.qPrompt, tokB);
      return pScoreA >= 2.0 && pScoreB >= 2.0;
    });

    const pickSideExplanation = (
      res: TieredSearchResults,
      sideTerm: string,
      sideTokens: { raw: string[]; expanded: string[] },
      otherTokens: { raw: string[]; expanded: string[] }
    ): { text: string; refLabel: string; sourceDoc?: ClientSearchDoc } => {
      const sideRawToks = Array.from(new Set(tokenize(sideTerm, false)));
      const sideExpToks = Array.from(
        new Set([...sideTokens.expanded, ...tokenize(sideTerm, true, index.synonyms)])
      );
      const sideWeights = buildTokenWeights(sideExpToks, sideRawToks, index);

      const rankCandidates = (list: ScoredDoc[]) =>
        list
          .filter((sd) => !isComparisonRowFact(sd.doc))
          .map((sd) => {
            const d = sd.doc;
            let adj = sd.score;
            const lKey = d.lessonId ? `${d.subjectId}::${d.lessonId}` : "";
            const uKey = `${d.subjectId}::${d.unitNumber}`;
            if (lKey && sharedLessons.has(lKey)) adj *= 2.35;
            else if (sharedUnits.has(uKey)) adj *= 1.45;

            const ownLabel = d.term || d.title || "";
            const selfTitleScore = scoreLabelMatchForSide(ownLabel, sideTokens);
            const otherTitleScore = scoreLabelMatchForSide(ownLabel, otherTokens);
            // Penalize subtype key_terms that introduce an unasked specific modifier (e.g. "Symmetric Encryption" when user asked general "encryption")
            const labelCoreToks = Array.from(new Set(tokenize(ownLabel, false))).filter(
              (t) => t.length >= 2 && !WEAK_TITLE_TOKENS.has(t)
            );
            const unaskedLabelToks = labelCoreToks.filter(
              (t) => !sideTokens.expanded.includes(t) && !sideTokens.raw.includes(t)
            );
            const isSubtypeMismatch =
              d.sourceType === "key_term" &&
              sideTokens.raw.length === 1 &&
              unaskedLabelToks.length >= 1 &&
              !sideTokens.expanded.some((et) => unaskedLabelToks.includes(et));

            if (selfTitleScore >= 2.2) {
              adj *= 1 + selfTitleScore * (isSubtypeMismatch ? 0.12 : 0.45);
            }
            // Demote docs whose title is specifically about the OTHER side
            if (otherTitleScore > selfTitleScore + 1.5 && selfTitleScore < 2.0) adj *= 0.35;
            // Prefer exact textbook key_terms over secondary mentions, unless it's a narrower unasked subtype
            if (d.sourceType === "key_term" && selfTitleScore >= 2.0 && !isSubtypeMismatch) {
              adj *= 1.5;
            }
            if (isSubtypeMismatch) adj *= 0.45;
            return { doc: d, adj, selfTitleScore, isSubtypeMismatch };
          })
          .sort((a, b) => b.adj - a.adj);

      const rankedTerms = rankCandidates(res.terms);
      const rankedFacts = rankCandidates(res.facts);
      const rankedSections = rankCandidates(res.sections);
      const rankedConcepts = rankCandidates(res.concepts);

      const bestTerm = rankedTerms[0];
      const bestFact = rankedFacts[0];
      const bestSec = rankedSections[0];
      const bestCon = rankedConcepts[0];

      const fmtRef = (d?: ClientSearchDoc): string => {
        if (!d) return "";
        const parts: string[] = [];
        if (d.unitNumber) parts.push(`Unit ${d.unitNumber}`);
        if (d.page) parts.push(`ص ${d.page}`);
        return parts.length > 0 ? ` *(${parts.join(" • ")})*` : "";
      };

      const sideParts: string[] = [];
      const sideDeduper = new SemanticDeduper();
      let primaryDoc: ClientSearchDoc | undefined;

      // 1. Direct matching Key Term (gives crisp Egyptian-Arabic definition!) — skip unasked narrower subtypes!
      if (bestTerm && bestTerm.selfTitleScore >= 2.0 && !bestTerm.isSubtypeMismatch) {
        const defText = bestTerm.doc.excerptAr || bestTerm.doc.excerptEn || "";
        if (defText) {
          const termLabel = bestTerm.doc.term ? `**${bestTerm.doc.term}:** ` : "";
          sideParts.push(`${termLabel}${defText}`);
          sideDeduper.remember(defText);
          primaryDoc = bestTerm.doc;
        }
      }

      // 2. Direct matching Atomic Fact (non-table-row!) if its title directly names this concept
      if (
        bestFact &&
        bestFact.selfTitleScore >= 2.5 &&
        (!bestTerm || bestFact.adj >= bestTerm.adj * 0.8)
      ) {
        const fBody = bestFact.doc.excerptAr || bestFact.doc.excerptEn || "";
        if (fBody && !sideDeduper.isDuplicate(fBody, 0.55)) {
          sideParts.push(`**${bestFact.doc.title}:** ${fBody}`);
          sideDeduper.remember(fBody);
          if (!primaryDoc) primaryDoc = bestFact.doc;
        }
      }

      // 3. Parent or best Lesson Section Arabic explanation + focused key points
      const parentSec = primaryDoc?.sectionId
        ? index.sectionById.get(primaryDoc.sectionId)
        : bestCon?.doc.sectionId
          ? index.sectionById.get(bestCon.doc.sectionId)
          : undefined;
      const targetSec =
        bestSec && (!parentSec || bestSec.adj >= (bestCon?.adj || 0) * 0.9)
          ? bestSec.doc
          : parentSec || bestSec?.doc;

      if (targetSec) {
        const sents = pickRelevantSentences(
          targetSec.excerptAr,
          sideExpToks,
          sideParts.length > 0 ? 1 : 2,
          sideWeights,
          true
        ).filter((s) => !sideDeduper.isDuplicate(s, 0.52));

        if (sents.length > 0) {
          sideParts.push(sents.join(" "));
          sideDeduper.rememberAll(sents);
          if (!primaryDoc) primaryDoc = targetSec;
        }

        // Add up to 2 crisp bullet points specifically explaining this side (especially if no table matched)
        const maxExtraPts = cmpTable ? 1 : 2;
        const pts = pickRelevantItems(
          targetSec.keyPoints,
          sideExpToks,
          maxExtraPts,
          sideWeights,
          true
        ).filter((p) => !sideDeduper.isDuplicate(p, 0.52));
        for (const p of pts) {
          sideParts.push(`• ${p}`);
          sideDeduper.remember(p);
        }
      }

      // 4. Fallback to best Concept bullets if still empty
      if (sideParts.length === 0 && bestCon?.doc.bullets?.length) {
        const b = pickRelevantItems(bestCon.doc.bullets, sideExpToks, 2, sideWeights, true);
        for (const item of b) sideParts.push(`• ${item}`);
        primaryDoc = bestCon.doc;
      }

      return {
        text: sideParts.join("\n").trim(),
        refLabel: fmtRef(primaryDoc || targetSec),
        sourceDoc: primaryDoc || targetSec,
      };
    };

    const sideA = pickSideExplanation(hitsA, termA, tokA, tokB);
    const sideB = pickSideExplanation(hitsB, searchTermB, tokB, tokA);

    if (sideA.sourceDoc) compareSourceDocs.push(sideA.sourceDoc);
    if (sideB.sourceDoc) compareSourceDocs.push(sideB.sourceDoc);

    lines.push(`⚖️ **الفرق بين (${termA}) و (${termB}) من الدروس:**`);
    lines.push("");

    if (cmpTable && cmpTable.rows.length > 0) {
      lines.push("📋 **نقاط المقارنة من جدول الدرس:**");
      lines.push(...formatTableLines(cmpTable));
      lines.push("");
    }

    if (sideA.text) {
      lines.push(`📌 **أولاً — ${termA}${sideA.refLabel}:**`);
      lines.push(sideA.text);
      lines.push("");
    }
    if (sideB.text && sideB.text !== sideA.text) {
      lines.push(`📌 **ثانياً — ${termB}${sideB.refLabel}:**`);
      lines.push(sideB.text);
      lines.push("");
    }

    if (compareQ) {
      lines.push("🎯 **الخلاصة المباشرة للامتحان (من بنك الأسئلة):**");
      lines.push(compareQ.excerptAr || "");
      if (compareQ.qAnswer && compareQ.qAnswer.length > 12) {
        lines.push(`> النص النموذجي: ${compareQ.qAnswer}`);
      }
    }
  }

  // ==================== INTENT 9: COMMAND / FORMULA / HOW-TO ====================
  else if (parsed.intent === "command") {
    const cmdDocs = [...topConcepts, ...topSections].filter(
      (d) => (d.commands?.length || 0) > 0
    );
    const mainConcept = topConcepts[0];
    const mainSec =
      (mainConcept?.sectionId ? index.sectionById.get(mainConcept.sectionId) : undefined) ||
      topSections[0];

    if (cmdDocs.length > 0) {
      const cmdLines = formatCommandsSection(cmdDocs.slice(0, 3), qTokens, 2, tokenWeights);
      lines.push(...cmdLines);
      deduper.rememberAll(cmdLines);
      lines.push("");
    }
    if (mainSec) {
      lines.push(
        `💡 **الشرح ببساطة (${mainSec.lessonTitleAr || mainSec.title} — ص ${mainSec.page}):**`
      );
      for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, 2, tokenWeights)) {
        if (!deduper.isDuplicate(s)) {
          lines.push(s);
          deduper.remember(s);
        }
      }
      const arPts = pickRelevantItems(mainSec.keyPoints, qTokens, 3, tokenWeights).filter(
        (p) => !deduper.isDuplicate(p)
      );
      if (arPts.length > 0) {
        lines.push("");
        lines.push("🔑 **أهم النقاط بالعربي:**");
        for (const p of arPts) {
          lines.push(`• ${p}`);
          deduper.remember(p);
        }
      }
    }
    const cleanQ = pickCleanQuestion(topQuestions);
    if (cleanQ && (tiered.questions[0]?.matchedTerms || 0) >= 2 && lines.join("\n").length < 950) {
      lines.push("");
      lines.push("🎯 **مثال سريع من بنك الأسئلة:**");
      lines.push(`• **السؤال:** ${cleanQ.qPrompt}`);
      lines.push(`• **الإجابة:** \`${cleanQ.qAnswer}\``);
      if (cleanQ.excerptAr && !deduper.isDuplicate(cleanQ.excerptAr)) {
        lines.push(`• **ليه؟** ${cleanQ.excerptAr}`);
      }
    }
  }

  // ==================== INTENT 10: PRACTICE EXAMPLES ====================
  else if (parsed.intent === "practice_example") {
    const qs = topQuestions.filter((q) => q.qType !== "match").slice(0, 3);
    const finalQs = qs.length > 0 ? qs : topQuestions.slice(0, 3);
    if (finalQs.length > 0) {
      lines.push("🎯 **أسئلة حقيقية من بنك الأسئلة على النقطة دي مع الشرح:**");
      lines.push("");
      finalQs.forEach((q, i) => {
        lines.push(`**${i + 1}) ${q.qPrompt}**`);
        lines.push(`• **الإجابة الصحيحة:** ${q.qAnswer}`);
        lines.push(`• **ليه الإجابة كده؟** ${q.excerptAr}`);
        lines.push("");
      });
    } else if (topSections[0]) {
      lines.push("💡 **أهم النقاط المتوقعة في الامتحان من الدرس:**");
      for (const p of pickRelevantItems(topSections[0].keyPoints, qTokens, 5, tokenWeights)) {
        lines.push(`• ${p}`);
      }
    }
  }

  // ==================== INTENT 11: SUMMARIZE CONCEPT ====================
  else if (parsed.intent === "summarize") {
    const mainConcept = topConcepts[0];
    const mainSec =
      (mainConcept?.sectionId ? index.sectionById.get(mainConcept.sectionId) : undefined) ||
      topSections[0];
    const mainTerm =
      topTerms[0] &&
      titleStrictlyMatchesQuery(topTerms[0].term || "", parsed.cleanQuery, qTokens, index)
        ? topTerms[0]
        : undefined;

    lines.push("⚡ **الخلاصة السريعة من الدرس:**");
    lines.push("");
    if (mainTerm) {
      const defLine = `• **التعريف (${mainTerm.term || mainTerm.title}):** ${mainTerm.excerptAr}`;
      lines.push(defLine);
      deduper.remember(defLine);
    }
    if (mainSec) {
      const pts = pickRelevantItems(mainSec.keyPoints, qTokens, 5, tokenWeights);
      if (pts.length > 0) {
        for (const p of pts) {
          if (!deduper.isDuplicate(p)) {
            lines.push(`• ${p}`);
            deduper.remember(p);
          }
        }
      } else {
        for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, 3, tokenWeights)) {
          if (!deduper.isDuplicate(s)) {
            lines.push(`• ${s}`);
            deduper.remember(s);
          }
        }
      }
    }
  }

  // ==================== INTENT 12: DEFINE / GENERAL (RAZOR-PRECISE + SIMPLE ARABIC!) ====================
  else {
    const bestLessonScore = tiered.lessons[0]?.score || 0;
    const bestConceptScore = tiered.concepts[0]?.score || 0;
    const bestFactScore = tiered.facts[0]?.score || 0;
    const bestSectionScore = tiered.sections[0]?.score || 0;
    const bestTermScore = tiered.terms[0]?.score || 0;
    const bestQuestionScore = tiered.questions[0]?.score || 0;

    // --- PRECISION FAST-PATH A: SI UNIT MEASUREMENT QUESTIONS ("وحدة قياس X إيه؟") ---
    if (parsed.isUnitMeasureQuestion) {
      const unitPattern =
        /(?:وحدت[ها]|وحدة\s+قياس|SI\s*Unit|Unit:|Weber|Tesla|Henry|Volt|Ampere|Ohm|Joule|Watt|Hertz|\bWb\b|\bHz\b|\beV\b)/i;
      const candLines: { text: string; score: number }[] = [];
      for (const s of topSections.slice(0, 3)) {
        for (const sent of (s.excerptAr || "").split(/(?<=[.!؟\n])\s+/)) {
          const clean = sent.replace(/^[•*-]\s*/, "").trim();
          if (clean.length >= 16 && unitPattern.test(clean)) {
            candLines.push({ text: clean, score: scoreTextByWeights(clean, tokenWeights) + 2 });
          }
        }
        for (const kp of s.keyPoints || []) {
          if (unitPattern.test(kp)) {
            candLines.push({ text: kp, score: scoreTextByWeights(kp, tokenWeights) + 1.5 });
          }
        }
      }
      for (const q of topQuestions.slice(0, 3)) {
        if (q.qType !== "match" && unitPattern.test(`${q.qAnswer} ${q.excerptAr}`)) {
          candLines.push({
            text: `${q.excerptAr}`,
            score: scoreTextByWeights(`${q.qPrompt} ${q.qAnswer} ${q.excerptAr}`, tokenWeights),
          });
        }
      }
      candLines.sort((a, b) => b.score - a.score);

      if (candLines.length > 0) {
        lines.push("✅ **الإجابة الدقيقة (وحدة القياس):**");
        lines.push(candLines[0].text);
        deduper.remember(candLines[0].text);
        const relatedUnits = candLines
          .slice(1)
          .filter((c) => !deduper.isDuplicate(c.text, 0.5))
          .slice(0, 2);
        if (relatedUnits.length > 0) {
          lines.push("");
          lines.push("💡 **مقارنة سريعة عشان متتلخبطش:**");
          for (const ru of relatedUnits) {
            lines.push(`• ${ru.text}`);
            deduper.remember(ru.text);
          }
        }
        const cmdLines = formatCommandsSection(topSections.slice(0, 2), qTokens, 1, tokenWeights);
        if (cmdLines.length > 0) {
          lines.push("");
          lines.push(...cmdLines);
        }
      }
    }

    // --- PRECISION FAST-PATH B: PORT NUMBER QUESTIONS ("بورت SSH كام وبورت Telnet كام؟") ---
    if (lines.length === 0 && parsed.isPortQuestion) {
      const portRe = /\b(?:TCP|UDP)?\s*Port\s*\d+|\bمنفذ\s*\d+|\bبورت\s*\d+/i;
      const portLines: { text: string; score: number }[] = [];
      for (const s of topSections.slice(0, 3)) {
        for (const kp of s.keyPoints || []) {
          if (portRe.test(kp)) {
            portLines.push({ text: kp, score: scoreTextByWeights(kp, tokenWeights) + 2 });
          }
        }
        for (const sent of (s.excerptAr || "").split(/(?<=[.!؟\n])\s+/)) {
          const clean = sent.replace(/^[•*-]\s*/, "").trim();
          if (clean.length >= 16 && portRe.test(clean)) {
            portLines.push({ text: clean, score: scoreTextByWeights(clean, tokenWeights) + 1 });
          }
        }
      }
      portLines.sort((a, b) => b.score - a.score);
      const pickedPorts: string[] = [];
      for (const pl of portLines) {
        if (pickedPorts.length >= 3) break;
        if (!deduper.isDuplicate(pl.text, 0.52)) {
          pickedPorts.push(pl.text);
          deduper.remember(pl.text);
        }
      }
      if (pickedPorts.length > 0) {
        lines.push("✅ **الإجابة الدقيقة (أرقام المنافذ Ports):**");
        for (const p of pickedPorts) lines.push(`• ${p}`);
        const mainSec = topSections[0];
        if (mainSec) {
          const simpleSents = pickRelevantSentences(mainSec.excerptAr, qTokens, 2, tokenWeights).filter(
            (s) => !deduper.isDuplicate(s, 0.5)
          );
          if (simpleSents.length > 0) {
            lines.push("");
            lines.push(`💡 **الشرح ببساطة (${mainSec.lessonTitleAr} — ص ${mainSec.page}):**`);
            for (const s of simpleSents) lines.push(s);
          }
        }
      }
    }

    // --- PRECISION FAST-PATH C: USAGE / "WHEN TO USE" QUESTIONS ("إمتى نستخدم since و for؟") ---
    if (lines.length === 0 && parsed.isUsageQuestion) {
      const explicitEng = (parsed.cleanQuery.toLowerCase().match(/[a-z][a-z0-9'\-]{1,}/g) || []).filter(
        (w) => !STOPWORDS.has(w)
      );
      const candLines: { text: string; score: number; engHits: number }[] = [];
      for (const f of topFacts.slice(0, 6)) {
        const txt = `**${f.title}:** ${f.excerptAr || f.excerptEn || ""}`;
        const low = txt.toLowerCase();
        const engHits = explicitEng.filter((ew) => new RegExp(`\\b${ew}\\b`, "i").test(low)).length;
        if (explicitEng.length === 0 || engHits > 0) {
          candLines.push({
            text: txt,
            score: scoreTextByWeights(txt, tokenWeights) + engHits * 5,
            engHits,
          });
        }
      }
      for (const s of topSections.slice(0, 3)) {
        for (const kp of s.keyPoints || []) {
          const low = kp.toLowerCase();
          const engHits = explicitEng.filter((ew) => new RegExp(`\\b${ew}\\b`, "i").test(low)).length;
          if (explicitEng.length === 0 || engHits > 0) {
            candLines.push({
              text: kp,
              score: scoreTextByWeights(kp, tokenWeights) + engHits * 5 + 1.5,
              engHits,
            });
          }
        }
        for (const sent of (s.excerptAr || "").split(/(?<=[.!؟\n])\s+/)) {
          const clean = sent.replace(/^[•*-]\s*/, "").trim();
          const low = clean.toLowerCase();
          const engHits = explicitEng.filter((ew) => new RegExp(`\\b${ew}\\b`, "i").test(low)).length;
          if (clean.length >= 16 && (explicitEng.length === 0 || engHits > 0)) {
            candLines.push({
              text: clean,
              score: scoreTextByWeights(clean, tokenWeights) + engHits * 4,
              engHits,
            });
          }
        }
      }
      const maxEngHits = Math.max(...candLines.map((c) => c.engHits), 0);
      const focusedCands =
        explicitEng.length >= 2 && maxEngHits >= 2
          ? candLines.filter((c) => c.engHits >= 2)
          : candLines;
      focusedCands.sort((a, b) => b.score - a.score);
      const picked: string[] = [];
      for (const c of focusedCands) {
        if (picked.length >= 3) break;
        if (!deduper.isDuplicate(c.text, 0.52)) {
          picked.push(c.text);
          deduper.remember(c.text);
        }
      }
      if (picked.length > 0) {
        lines.push("✅ **الإجابة الدقيقة (متى نستخدمها؟):**");
        for (const p of picked.slice(0, 3)) lines.push(`• ${p}`);
        const mainSec = topSections[0];
        if (mainSec) {
          const extraSents = pickRelevantSentences(mainSec.excerptAr, qTokens, 2, tokenWeights).filter(
            (s) => !deduper.isDuplicate(s, 0.5)
          );
          if (extraSents.length > 0) {
            lines.push("");
            lines.push(`💡 **الشرح ببساطة (${mainSec.lessonTitleAr} — ص ${mainSec.page}):**`);
            for (const s of extraSents) lines.push(s);
          }
        }
      }
    }

    // --- PRECISION FAST-PATH D: DIRECT ESSAY / QUESTION-BANK PROMPT MATCH! ---
    // When student pastes or asks a real essay or bank question (e.g. "Discuss the motives behind information security attacks.",
    // "Give reasons why incident response is important.", "اذكر عناصر الطلب الخمسة", etc.), give the exact textbook essay answer + keywords!
    if (lines.length === 0) {
      const directQ = findDirectQuestionMatch(
        topQuestions,
        parsed.raw,
        parsed.isEssayStylePrompt,
        parsed.listHeadWords
      );
      if (
        directQ &&
        (directQ.doc.qType === "short" || parsed.isEssayStylePrompt || directQ.overlap >= 0.78)
      ) {
        const dq = directQ.doc;
        lines.push(
          dq.qType === "short"
            ? "✅ **الإجابة النموذجية المختصرة للمقالي (من بنك الأسئلة والكتاب):**"
            : "✅ **الإجابة النموذجية (من بنك الأسئلة):**"
        );
        lines.push(dq.qAnswer || "");
        deduper.remember(dq.qAnswer || "");
        lines.push("");

        if (dq.excerptAr && !deduper.isDuplicate(dq.excerptAr, 0.72)) {
          lines.push("💡 **الشرح ببساطة من الكتاب:**");
          lines.push(dq.excerptAr);
          deduper.remember(dq.excerptAr);
          if (dq.excerptEn && dq.subjectLang !== "arabic" && !deduper.isDuplicate(dq.excerptEn, 0.72)) {
            lines.push(`> EN: ${dq.excerptEn}`);
          }
          lines.push("");
        }

        if (dq.qType === "short" && dq.qAnswer) {
          const kwHints = extractEssayExamKeywords(dq.qAnswer, dq.qPrompt || parsed.raw);
          if (kwHints.length >= 2) {
            lines.push(`🔑 **الكلمات المفتاحية اللي لازم تكتبها للدرجة النهائية:** \`${kwHints.join("` • `")}\``);
            lines.push("");
          }
        }

        // Attach concise non-redundant lesson support from the question's own lesson
        const parentSecs = dq.lessonId
          ? index.sectionsByLesson.get(`${dq.subjectId}::${dq.lessonId}`) || []
          : [];
        const bestParentSec =
          parentSecs.find((s) => !dq.page || s.page === dq.page) ||
          parentSecs[0] ||
          topSections[0];
        if (bestParentSec) {
          compareSourceDocs.push(bestParentSec);
          const extraPts = pickRelevantItems(
            bestParentSec.keyPoints,
            qTokens,
            2,
            tokenWeights,
            true
          ).filter((p) => !deduper.isDuplicate(p, 0.52));
          if (extraPts.length > 0) {
            lines.push(
              `📖 **تثبيت إضافي من الدرس (${bestParentSec.lessonTitleAr || bestParentSec.title} — ص ${dq.page || bestParentSec.page || ""}):**`
            );
            for (const ep of extraPts) lines.push(`• ${ep}`);
          }
        }
      }
    }

    // --- STANDARD PRECISION + SIMPLE ARABIC EXPLANATION FLOW ---
    if (lines.length === 0) {
      if (
        topLessons[0] &&
        !parsed.isListQuestion &&
        !parsed.isFactoidQuestion &&
        bestLessonScore > bestConceptScore * 1.15 &&
        bestLessonScore > bestFactScore * 1.1 &&
        bestLessonScore > bestTermScore * 1.1 &&
        parsed.intent === "general"
      ) {
        return buildFullLessonWalkthrough(topLessons[0], index, false);
      }

      const mainFact =
        topFacts[0] &&
        !isComparisonRowFact(topFacts[0]) &&
        titleStrictlyMatchesQuery(topFacts[0].title || "", parsed.cleanQuery, qTokens, index)
          ? topFacts[0]
          : undefined;
      const mainConcept = topConcepts[0];
      const factParentSec = (mainFact || topFacts[0])?.sectionId
        ? index.sectionById.get((mainFact || topFacts[0])!.sectionId!)
        : undefined;
      const conceptParentSec = mainConcept?.sectionId
        ? index.sectionById.get(mainConcept.sectionId)
        : undefined;
      const mainSec =
        bestSectionScore > Math.max(bestConceptScore, bestFactScore) * 1.15
          ? topSections[0]
          : bestFactScore >= bestConceptScore && factParentSec
          ? factParentSec
          : conceptParentSec || topSections[0];

      // STRICT guard: NEVER show a wrong sibling key_term (like Quotient Rule when asked for Product Rule!)
      const mainTerm =
        topTerms[0] &&
        !parsed.isListQuestion &&
        titleStrictlyMatchesQuery(topTerms[0].term || "", parsed.cleanQuery, qTokens, index) &&
        (parsed.intent === "define" ||
          bestTermScore >= Math.max(bestConceptScore, bestSectionScore, bestFactScore) * 0.6)
          ? topTerms[0]
          : undefined;

      // PART 1: Crisp Direct Answer (key_term OR strict atomic_fact)
      if (mainTerm) {
        lines.push(`✅ **المعنى ببساطة (${mainTerm.term || mainTerm.title}):**`);
        lines.push(mainTerm.excerptAr || "");
        deduper.remember(mainTerm.excerptAr || "");
        if (mainTerm.excerptEn && !deduper.isDuplicate(mainTerm.excerptEn)) {
          lines.push(`> بالتعريف الإنجليزي: ${mainTerm.excerptEn}`);
        }
        lines.push("");
      } else if (mainFact) {
        const factBody = mainFact.excerptAr || mainFact.excerptEn || "";
        if (factBody) {
          lines.push(`✅ **الإجابة الدقيقة (${mainFact.title}):**`);
          lines.push(factBody);
          deduper.remember(`${mainFact.title} ${factBody}`);
          lines.push("");
        }
      }

      // PART 2: Simple, Clear Egyptian-Arabic Explanation from the Lesson (ZERO duplication!)
      if (mainSec) {
        const headerLabel = mainSec.lessonTitleAr
          ? `${mainSec.lessonTitleAr} — Unit ${mainSec.unitNumber}${mainSec.page ? ` • ص ${mainSec.page}` : ""}`
          : mainSec.title || "";

        const strictFocus = !parsed.isListQuestion;
        const sents = pickRelevantSentences(
          mainSec.excerptAr,
          qTokens,
          parsed.isListQuestion ? 4 : lines.length > 0 ? 2 : 3,
          tokenWeights,
          strictFocus
        ).filter((s) => !deduper.isDuplicate(s, 0.56));

        const arPts = pickRelevantItems(
          mainSec.keyPoints,
          qTokens,
          parsed.isListQuestion ? 5 : 3,
          tokenWeights,
          strictFocus
        ).filter((p) => !deduper.isDuplicate(p, 0.56));

        if (sents.length > 0 || arPts.length > 0) {
          lines.push(`💡 **الشرح ببساطة (${headerLabel}):**`);
          for (const s of sents) {
            lines.push(s);
            deduper.remember(s);
          }
          if (arPts.length > 0) {
            if (sents.length > 0) lines.push("");
            for (const p of arPts) {
              if (!deduper.isDuplicate(p, 0.55)) {
                lines.push(`• ${p}`);
                deduper.remember(p);
              }
            }
          }
          lines.push("");
        }
      }

      // PART 3: Focused Non-Redundant Supplement (ONLY adds NEW facts/table/formula not already explained!)
      const extraFacts = topFacts
        .filter((f) => f.id !== mainFact?.id)
        .slice(0, parsed.isListQuestion ? 4 : 2)
        .filter((f) => !deduper.isDuplicate(`${f.title || ""} ${f.excerptAr || f.excerptEn || ""}`, 0.5));

      const currentLen = lines.join("\n").length;

      if (extraFacts.length > 0 && (parsed.isListQuestion || parsed.isFactoidQuestion || currentLen < 450)) {
        lines.push("📌 **نقاط مهمة إضافية من الدرس:**");
        for (const ef of extraFacts.slice(0, parsed.isListQuestion ? 4 : 2)) {
          const lineTxt = `• **${ef.title}:** ${ef.excerptAr || ef.excerptEn || ""}`;
          if (!deduper.isDuplicate(lineTxt, 0.52)) {
            lines.push(lineTxt);
            deduper.remember(lineTxt);
          }
        }
        lines.push("");
      } else if (
        mainConcept &&
        (mainConcept.bullets?.length || 0) > 0 &&
        (currentLen < 700 ||
          (currentLen < 900 &&
            titleStrictlyMatchesQuery(mainConcept.title || "", parsed.cleanQuery, qTokens, index)))
      ) {
        const matchedBullets = pickRelevantItems(
          mainConcept.bullets,
          qTokens,
          parsed.isListQuestion ? 4 : 3,
          tokenWeights
        ).filter((b) => !deduper.isDuplicate(b, 0.52));
        if (matchedBullets.length > 0) {
          lines.push(`📌 **تفاصيل من الكتاب${mainConcept.title ? ` (${mainConcept.title})` : ""}:**`);
          for (const b of matchedBullets) {
            lines.push(`• ${b}`);
            deduper.remember(b);
          }
          lines.push("");
        }
      }

      // Only show a command/formula if directly relevant to the student's question
      const cmdLines = formatCommandsSection(
        [...(mainConcept ? [mainConcept] : []), ...(mainSec ? [mainSec] : [])],
        qTokens,
        1,
        tokenWeights
      );
      if (cmdLines.length > 0 && !deduper.isDuplicate(cmdLines.join(" "), 0.65)) {
        lines.push(...cmdLines);
        deduper.rememberAll(cmdLines);
        lines.push("");
      }

      // Only show a clean table if it adds genuinely NEW rows not already covered in the bullets above!
      if (lines.join("\n").length < 950) {
        const relTable = pickRelevantTableRows(
          [...(mainConcept ? [mainConcept] : []), ...(mainSec ? [mainSec] : [])],
          qTokens,
          4
        );
        if (relTable && relTable.rows.length > 0) {
          const tblLines = formatTableLines(relTable).filter(
            (tl) => !deduper.isDuplicate(tl, 0.52)
          );
          if (tblLines.length > 0) {
            lines.push("📋 **ملخص سريع من جدول الدرس:**");
            lines.push(...tblLines);
            deduper.rememberAll(tblLines);
            lines.push("");
          }
        }
      }

      // Optional single clean practice question ONLY if the reply is still concise and not a match question
      const strongLessonScore = Math.max(
        bestConceptScore,
        bestSectionScore,
        bestFactScore,
        bestTermScore
      );
      const relQ = pickCleanQuestion(topQuestions);
      if (
        relQ &&
        (lines.length === 0 ||
          (lines.join("\n").length < 950 &&
            bestQuestionScore >= strongLessonScore * 0.65 &&
            (tiered.questions[0]?.matchedTerms || 0) >= Math.min(2, qTokens.length)))
      ) {
        lines.push("🎯 **مثال سريع من بنك الأسئلة:**");
        lines.push(`• **السؤال:** ${relQ.qPrompt}`);
        lines.push(`• **الإجابة:** ${relQ.qAnswer}`);
        if (relQ.excerptAr && !deduper.isDuplicate(relQ.excerptAr, 0.58)) {
          lines.push(`• **ليه؟** ${relQ.excerptAr}`);
        }
      }
    }
  }

  // Deduplicate clean clickable textbook sources (compare sides & atomic facts & lesson sections first!)
  const navPool = [
    ...compareSourceDocs.map((d) =>
      d.sectionId ? index.sectionById.get(d.sectionId) || d : d
    ),
    ...topFacts
      .filter((f) => !isComparisonRowFact(f))
      .map((f) => (f.sectionId ? index.sectionById.get(f.sectionId) || f : f)),
    ...topConcepts.map((c) => (c.sectionId ? index.sectionById.get(c.sectionId) || c : c)),
    ...topSections,
    ...topLessons,
    ...topTerms,
    ...topQuestions,
  ];
  const dedupedSources: ClientTutorSource[] = [];
  const seenKeys = new Set<string>();
  for (const d of navPool) {
    const key = `${d.subjectId}_${d.unitNumber}_${d.lessonId || ""}_${d.page || ""}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    dedupedSources.push({
      id: d.id,
      subjectId: d.subjectId,
      unitNumber: d.unitNumber,
      unitId: d.unitId,
      unitTitleAr: d.unitTitleAr || "",
      lessonId: d.lessonId,
      lessonTitleAr: d.lessonTitleAr,
      page: d.page,
      sourceType: d.sourceType,
      title: d.title || d.lessonTitleAr || "",
      excerptAr: d.excerptAr,
      excerptEn: d.excerptEn,
    });
    if (dedupedSources.length >= 4) break;
  }

  return {
    answer: prettifyMathText(lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()),
    sources: dedupedSources,
    bestScore: tiered.bestScore,
  };
}

export function runTutorQueryOnIndex(
  index: LoadedCurriculumIndex,
  params: {
    question: string;
    subjectId?: string;
    track?: TrackId | null;
    previousTopic?: string;
    currentLessonId?: string;
    currentUnitId?: string;
    activeExam?: PracticalExam | null;
    examVariantNonce?: number;
  }
): {
  answer: string;
  sources: ClientTutorSource[];
  resolvedTopic?: string;
  topology?: TopologySpec;
  addressingTable?: AddressingRow[];
  generatedExam?: PracticalExam;
  intent: TutorIntent;
  bestScore: number;
} {
  const practicalHit = tryHandlePracticalTutorQuery({
    question: params.question,
    subjectId: params.subjectId,
    currentUnitId: params.currentUnitId,
    currentLessonId: params.currentLessonId,
    activeExam: params.activeExam,
    examVariantNonce: params.examVariantNonce,
  });
  if (practicalHit) {
    return {
      answer: practicalHit.answer,
      sources: practicalHit.sources,
      resolvedTopic: practicalHit.resolvedTopic,
      topology: practicalHit.topology,
      addressingTable: practicalHit.addressingTable,
      generatedExam: practicalHit.generatedExam,
      intent: practicalHit.generatedExam ? "practical_exam" : "practical_lab",
      bestScore: 100,
    };
  }

  const parsed = parseUserQuery(params.question, {
    previousTopic: params.previousTopic,
    hasCurrentLesson: Boolean(params.currentLessonId),
  });
  const res = synthesizeOfflineTutorAnswer(parsed, index, {
    subjectId: params.subjectId,
    track: params.track,
    currentLessonId: params.currentLessonId,
    currentUnitId: params.currentUnitId,
  });
  return { ...res, intent: parsed.intent };
}

export async function runClientTutorQuery({
  question,
  subjectId,
  track,
  apiKey,
  basePath = "",
  previousTopic,
  currentLessonId,
  currentUnitId,
  activeExam,
  examVariantNonce,
}: {
  question: string;
  subjectId?: string;
  track?: TrackId | null;
  apiKey?: string;
  basePath?: string;
  previousTopic?: string;
  currentLessonId?: string;
  currentUnitId?: string;
  activeExam?: PracticalExam | null;
  examVariantNonce?: number;
}): Promise<{
  answer: string;
  mode: string;
  warning?: string;
  sources: ClientTutorSource[];
  resolvedTopic?: string;
  topology?: TopologySpec;
  addressingTable?: AddressingRow[];
  generatedExam?: PracticalExam;
}> {
  // Handle Practical Exam Generation, Follow-ups, Grading, Lesson Commands & Lab Topologies instantaneously (0ms, no cache for randomized exams!)
  const practicalHit = tryHandlePracticalTutorQuery({
    question,
    subjectId,
    currentUnitId,
    currentLessonId,
    activeExam,
    examVariantNonce,
  });
  if (practicalHit) {
    return {
      mode: "offline",
      answer: practicalHit.answer,
      sources: practicalHit.sources,
      resolvedTopic: practicalHit.resolvedTopic,
      topology: practicalHit.topology,
      addressingTable: practicalHit.addressingTable,
      generatedExam: practicalHit.generatedExam,
    };
  }

  const parsed = parseUserQuery(question, {
    previousTopic,
    hasCurrentLesson: Boolean(currentLessonId),
  });

  // Fast LRU cache lookup for offline queries (< 0.1ms!)
  const cacheKey = `${subjectId || ""}|${track || ""}|${currentLessonId || ""}|${previousTopic || ""}|${question.trim()}`;
  if (!apiKey?.trim()) {
    const hit = queryCache.get(cacheKey);
    if (hit) {
      return { mode: "offline", ...hit };
    }
  }

  const preferredSubject = parsed.subjectHint || subjectId;
  let winningIndex: LoadedCurriculumIndex | null = null;
  let offline: {
    answer: string;
    sources: ClientTutorSource[];
    resolvedTopic?: string;
    bestScore: number;
  } = {
    answer: "",
    sources: [],
    bestScore: 0,
  };

  // Fast path: query ONLY the single active/mentioned subject shard (~100-310 KB gzipped, usually already prefetched!)
  if (preferredSubject && INDEXED_SUBJECT_SET.has(preferredSubject)) {
    const shard = await loadSubjectShard(basePath, preferredSubject);
    if (shard) {
      winningIndex = shard;
      offline = synthesizeOfflineTutorAnswer(parsed, shard, {
        subjectId: preferredSubject,
        track,
        currentLessonId:
          !parsed.subjectHint || parsed.subjectHint === subjectId
            ? currentLessonId
            : undefined,
        currentUnitId:
          !parsed.subjectHint || parsed.subjectHint === subjectId
            ? currentUnitId
            : undefined,
      });
    }
  }

  // Automatic cross-subject fallback if active subject had no strong match (e.g. student on Physics asking an Arabic question)
  if (offline.sources.length === 0 || (!parsed.subjectHint && offline.bestScore < 18)) {
    const candidateSubjects = getSubjectsForTrack(track).filter(
      (sid) => sid !== preferredSubject
    );
    const loadedShards = (
      await Promise.all(candidateSubjects.map((sid) => loadSubjectShard(basePath, sid)))
    ).filter((x): x is LoadedCurriculumIndex => x !== null);

    for (const shard of loadedShards) {
      const alt = synthesizeOfflineTutorAnswer(parsed, shard, {
        subjectId: undefined,
        track,
      });
      if (alt.sources.length > 0 && alt.bestScore > offline.bestScore) {
        offline = alt;
        winningIndex = shard;
      }
    }
  }

  if (offline.sources.length === 0) {
    return {
      mode: "offline",
      answer:
        offline.answer ||
        `ملقتش شرح مطابق مباشرة لسؤالك ("${parsed.raw}") جوه كتب المنهج الحالية.\n\nجرّب تكتب اسم الدرس أو المصطلح زي ما هو في الكتاب.`,
      sources: [],
    };
  }

  // Save offline result in LRU cache
  if (queryCache.size >= 80) {
    const firstKey = queryCache.keys().next().value;
    if (firstKey) queryCache.delete(firstKey);
  }
  queryCache.set(cacheKey, {
    answer: offline.answer,
    sources: offline.sources,
    resolvedTopic: offline.resolvedTopic,
  });

  // Optional direct browser Gemini API call if user provided their own free key
  if (apiKey && apiKey.trim() && winningIndex) {
    try {
      const effSubject = offline.sources[0]?.subjectId || preferredSubject;
      const tiered = searchTiered(winningIndex, parsed.cleanQuery, {
        subjectId: effSubject,
        track,
        unitHint: parsed.unitHint,
        lessonHint: parsed.lessonHint,
        currentLessonId,
        currentUnitId,
        intent: parsed.intent,
      });

      const richDocs: ClientSearchDoc[] = [];
      const seenIds = new Set<string>();
      const pushDoc = (d?: ClientSearchDoc) => {
        if (!d || seenIds.has(d.id) || richDocs.length >= 7) return;
        seenIds.add(d.id);
        richDocs.push(d);
      };

      if (parsed.intent === "explain_lesson") {
        const targetLesson = resolveTargetLesson(winningIndex, parsed, tiered, {
          subjectId: effSubject,
          track,
          currentLessonId,
          currentUnitId,
        });
        if (targetLesson?.lessonId) {
          pushDoc(targetLesson);
          for (const s of (
            winningIndex.sectionsByLesson.get(
              `${targetLesson.subjectId}::${targetLesson.lessonId}`
            ) || []
          ).slice(0, 5)) {
            pushDoc(s);
          }
        }
      }

      for (const c of tiered.concepts.slice(0, 2)) pushDoc(c.doc);
      for (const s of tiered.sections.slice(0, 2)) pushDoc(s.doc);
      for (const t of tiered.terms.slice(0, 1)) pushDoc(t.doc);
      for (const q of tiered.questions.slice(0, 2)) pushDoc(q.doc);

      const contextText = richDocs
        .map((d, idx) => {
          const parts = [
            `[مصدر ${idx + 1} | ${d.subjectNameAr || d.subjectId} | Unit ${d.unitNumber}${d.page ? ` ص ${d.page}` : ""} | ${d.sourceType} | ${d.title || d.lessonTitleAr || ""}]`,
          ];
          if (d.qPrompt) parts.push(`السؤال في البنك: ${d.qPrompt}`);
          if (d.qAnswer) parts.push(`الإجابة المعتمدة: ${d.qAnswer}`);
          if (d.excerptAr) parts.push(`الشرح العربي: ${d.excerptAr}`);
          if (d.bullets?.length) parts.push(`نقاط الدرس: ${d.bullets.slice(0, 6).join(" | ")}`);
          if (d.keyPoints?.length) parts.push(`أهم النقاط: ${d.keyPoints.slice(0, 6).join(" | ")}`);
          if (d.tables?.length) {
            parts.push(
              `جدول من الدرس: ${d.tables[0].rows.slice(0, 6).map((r) => r.join(" — ")).join(" | ")}`
            );
          }
          if (d.commands?.length) {
            parts.push(
              `أوامر/قوانين: ${d.commands.map((c) => `${c.label}: ${c.code} (${c.noteAr})`).join(" | ")}`
            );
          }
          if (d.excerptEn) parts.push(`نص الكتاب: ${d.excerptEn}`);
          return parts.join("\n");
        })
        .join("\n\n---\n\n");

      const resp = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey.trim()
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: "أنت مدرس شاطر وصبور لطلاب الصف الثالث بمدارس WE للتكنولوجيا التطبيقية. لا تنسخ نص الكتاب كما هو أبداً! اشرح للطالب الدرس أو المفهوم بأسلوبك البسيط بالعربية المصرية مع الحفاظ على المصطلحات والأوامر والقوانين الإنجليزية كما هي، نظّم الشرح في نقاط واضحة ومرتبة، والتزم 100% فقط بالمعلومات الموجودة في المصادر المرفقة دون أي إضافة من خارج المنهج.",
                },
              ],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `المصادر الرسمية من الدروس والكتاب وبنك الأسئلة:\n${contextText}\n\nسؤال الطالب: ${parsed.raw}`,
                  },
                ],
              },
            ],
          }),
        },
        20_000
      );

      if (resp.ok) {
        const json = await resp.json();
        const text =
          json?.candidates?.[0]?.content?.parts
            ?.map((p: { text?: string }) => p.text || "")
            .join("")
            .trim() || "";
        if (text) {
          return {
            mode: "gemini",
            answer: text,
            sources: offline.sources,
            resolvedTopic: offline.resolvedTopic,
          };
        }
      }
    } catch {
      // Fall back cleanly to offline synthesizer
    }
  }

  return {
    mode: "offline",
    answer: offline.answer,
    sources: offline.sources,
    resolvedTopic: offline.resolvedTopic,
  };
}
