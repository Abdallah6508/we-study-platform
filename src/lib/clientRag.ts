import type { TrackId } from "@/types/curriculum";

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
  | "general";

const STOPWORDS = new Set([
  "في", "من", "على", "الى", "إلى", "عن", "مع", "هل", "ما", "ماذا", "كيف",
  "لماذا", "ليه", "ايه", "إيه", "هو", "هي", "هم", "ده", "دي", "دول", "اللي",
  "الذي", "التي", "او", "أو", "و", "ان", "أن", "إن", "كان", "تكون", "يكون",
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
  ["تشفير", ["encryption", "cryptography", "cipher", "aes", "rsa"]],
  ["فك التشفير", ["decryption", "ciphertext", "plaintext"]],
  ["توقيع رقمي", ["digital", "signature", "pki", "certificate"]],
  ["تجزئه", ["hash", "hashing", "sha", "md5", "integrity"]],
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

  // === Arabic / Economics / Social Studies / Religion Concept Synonyms ===
  ["راسمال", ["النظام الرأسمالي", "رأسمالي", "الراسمالي"]],
  ["اشتراك", ["النظام الاشتراكي", "اشتراكي", "الاشتراكي"]],
  ["فرصه بديله", ["تكلفة الفرصة البديلة", "الندرة"]],
  ["جدوي", ["دراسة الجدوى", "التسويقية", "الفنية", "التمويلية"]],
  ["احتكار", ["المنافسة الكاملة", "الاحتكار"]],
  ["قروض", ["الاقتراض", "القروض", "البنوك"]],
  ["نفقات", ["النفقات العامة", "المالية العامة"]],
  ["ايرادات", ["الإيرادات العامة", "الضرائب", "الرسوم"]],
  ["بدل", ["البدل", "مطابق", "بعض من كل", "اشتمال"]],
  ["نعت", ["النعت", "مفرد", "جملة", "شبه جملة"]],
  ["توكيد", ["التوكيد", "اللفظي", "المعنوي"]],
  ["عطف", ["العطف", "حروف العطف"]],
  ["نداء", ["النداء", "المنادى", "مضاف", "شبيه بالمضاف", "نكرة"]],
  ["اختصاص", ["الاختصاص", "المختص"]],
  ["تعجب", ["التعجب", "ما أفعله", "أفعل به"]],
  ["مدح وذم", ["نعم", "بئس", "حبذا", "لا حبذا"]],
  ["همزه قطع", ["همزة القطع", "ألف الوصل"]],
  ["بلاغه", ["التشبيه", "الاستعارة", "الكناية", "المجاز", "الطباق", "المقابلة"]],
  ["كلاسيكيه", ["المدرسة الكلاسيكية", "الإحياء والبعث", "البارودي", "شوقي"]],
  ["ديوان", ["مدرسة الديوان", "العقاد", "المازني", "شكري"]],
  ["ابولو", ["مدرسة أبولو", "أحمد زكي أبو شادي", "إبراهيم ناجي"]],
  ["مهاجر", ["مدرسة المهاجر", "إيليا أبو ماضي", "جبران"]],
  ["واقعيه", ["المدرسة الواقعية", "فاروق جويدة"]],
  ["سويس", ["قناة السويس", "الملاحة", "التجارة"]],
  ["بطاله", ["البطالة", "مقنعة", "هيكلية", "موسمية", "احتكاكية"]],
  ["تلوث", ["التلوث", "الهواء", "الماء", "التربة", "الضوضائي"]],
  ["زكاه", ["الزكاة", "المصارف", "النصاب"]],
  ["ميراث", ["الميراث", "التكافل", "التركة"]],
  ["بخاري", ["الإمام البخاري", "صحيح البخاري", "الحديث"]],
  ["اساليب الدعوه", ["الحكمة", "الموعظة", "الحسنة", "الدعوة", "أساليب", "الرسول"]],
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
const queryCache = new Map<string, { answer: string; sources: ClientTutorSource[]; resolvedTopic?: string }>();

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

  // question
  const titleText = `${doc.qPrompt || ""}`;
  const searchable = `${doc.qPrompt || ""} ${doc.qAnswer || ""} ${doc.excerptAr || ""} ${doc.tpkCode || ""}`;
  return {
    searchable,
    titleText,
    haystack: `${doc.qPrompt || ""} ${doc.qAnswer || ""} ${doc.excerptAr || ""}`,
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
      const res = await fetch(`${basePath}/search-index/${subjectId}.json`);
      if (!res.ok) return null;
      const parsed = (await res.json()) as
        | ClientSearchDoc[]
        | { docs: ClientSearchDoc[]; synonyms?: Record<string, string[]> };
      const rawDocs = Array.isArray(parsed) ? parsed : parsed.docs || [];
      const rawSynonyms = Array.isArray(parsed) ? undefined : parsed.synonyms;
      const built = buildCurriculumIndexFromDocs(rawDocs, rawSynonyms);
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
  isFactoidQuestion: boolean;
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

  const isListQuestion =
    /(انواع|اقسام|خصائص|مميزات|عيوب|شروط|اسباب|نتائج|مناطق|مراحل|خطوات|اهداف|اهميه|مكونات|طرق|اساليب|وسائل|مبادئ|سمات|صفات|فوائد|اضرار|ادله|دلائل|استخدامات|تطبيقات|عوامل|اركان|اداب|صور|حالات|انظمه|اذكر|عدد|types\s+of|kinds\s+of|features|steps|advantages|disadvantages|causes|results)/.test(
      norm
    );

  const isFactoidQuestion =
    /(وحده\s+قياس|يقاس|بورت|رقم\s+منفذ|منفذ|سنه\s+كام|عام\s+كام|متي|امتي|اين|فين|من\s+هو|مين\s+هو|وظيفه|فائده|استخدام|فخ|مصيده|trap|port\s+number|unit\s+of|when\s+to\s+use|where\s+is)/.test(
      norm
    );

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
  const comparePatterns = [
    /(?:الفرق\s+(?:ما\s+)?بين|قارن\s+بين|مقارن[هة]\s+بين)\s+(.+?)\s+(?:وبين\s+|مقابل\s+|ضد\s+|و(?=\s|ال|[أإآا-يa-zA-Z]))\s*(.+?)(?:[؟?!.]|$)/i,
    /(?:compare(?:\s+between)?|difference\s+between)\s+(.+?)\s+(?:and|vs\.?|versus)\s+(.+?)(?:[؟?!.]|$)/i,
    /(.+?)\s+(?:vs\.?|versus)\s+(.+?)(?:[؟?!.]|$)/i,
  ];
  for (const re of comparePatterns) {
    const m = trimmed.match(re);
    if (m && m[1].trim().length >= 2 && m[2].trim().length >= 2) {
      return {
        raw: trimmed,
        cleanQuery: effectiveQuery,
        intent: "compare",
        isListQuestion: false,
        isFactoidQuestion: false,
        unitHint,
        lessonHint,
        subjectHint,
        refersToCurrentLesson: false,
        compareTerms: [m[1].trim(), m[2].trim()],
        isFollowUp: false,
      };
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
    !isListQuestion
  ) {
    return {
      raw: trimmed,
      cleanQuery: effectiveQuery,
      intent: "define",
      isListQuestion: false,
      isFactoidQuestion,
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

function pickRelevantSentences(
  text: string | undefined,
  queryTokens: string[],
  maxSentences = 3
): string[] {
  if (!text) return [];
  const rawSents = text
    .split(/(?<=[.!؟\n])\s+/)
    .map((s) => s.replace(/^[•*-]\s*/, "").replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 16 && !(s.length < 36 && /[؟?]$/.test(s)));

  if (rawSents.length <= maxSentences) return rawSents;

  const qSet = new Set(queryTokens);
  const scored = rawSents.map((sent, idx) => {
    const sToks = tokenize(sent, false);
    let hits = 0;
    for (const st of sToks) {
      if (qSet.has(st)) hits++;
    }
    const tieBonus = idx === 0 ? 0.35 : 0;
    return { sent, idx, score: hits + tieBonus };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored
    .slice(0, maxSentences)
    .sort((a, b) => a.idx - b.idx)
    .map((p) => p.sent);
}

function pickRelevantItems(
  items: string[] | undefined,
  queryTokens: string[],
  maxItems = 4
): string[] {
  if (!items || items.length === 0) return [];
  if (items.length <= maxItems) return items;
  const qSet = new Set(queryTokens);
  const scored = items.map((item, idx) => {
    const toks = tokenize(item, false);
    let hits = 0;
    for (const t of toks) {
      if (qSet.has(t)) hits++;
    }
    return { item, idx, score: hits };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored
    .slice(0, maxItems)
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.item);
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
  maxCmds = 3
): string[] {
  const cmds: IndexedCommand[] = [];
  const seen = new Set<string>();
  for (const d of docs) {
    for (const c of d.commands || []) {
      const key = c.code.replace(/\s+/g, " ").trim().slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      cmds.push(c);
    }
  }
  if (cmds.length === 0) return [];

  const qSet = new Set(queryTokens);
  const ranked = cmds
    .map((c, idx) => {
      const toks = tokenize(`${c.label} ${c.code} ${c.noteAr}`, false);
      const hits = toks.filter((t) => qSet.has(t)).length;
      return { c, idx, hits };
    })
    .sort((a, b) => b.hits - a.hits || a.idx - b.idx);

  const chosen = ranked.slice(0, maxCmds).map((r) => r.c);
  const out: string[] = ["💻 **الأوامر / القوانين المرتبطة من الدرس:**"];
  for (const c of chosen) {
    const codeLines = c.code
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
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

  const qTokens = Array.from(
    new Set(tokenize(parsed.cleanQuery, true, index.synonyms))
  );

  const tiered = searchTiered(index, parsed.cleanQuery, {
    subjectId: effSubject,
    track: ctx.track,
    unitHint: parsed.unitHint,
    lessonHint: parsed.lessonHint,
    currentLessonId: effLessonId,
    currentUnitId: effUnitId,
    intent: parsed.intent,
    isFactoid: parsed.isFactoidQuestion,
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

  // ==================== INTENT 6: WHY QUESTION ====================
  if (parsed.intent === "why_question") {
    const matchedQ = topQuestions[0];
    const mainConcept = topConcepts[0];
    const mainSec =
      (mainConcept?.sectionId ? index.sectionById.get(mainConcept.sectionId) : undefined) ||
      topSections[0];

    const strongQuestionMatch =
      matchedQ &&
      (Boolean(parsed.extractedQuestion) ||
        (tiered.questions[0]?.score || 0) >= Math.max(tiered.concepts[0]?.score || 0, tiered.sections[0]?.score || 0) * 0.7);

    if (strongQuestionMatch && matchedQ) {
      lines.push("🎯 **ليه الإجابة دي هي الصح؟ (الشرح من الكتاب):**");
      lines.push(matchedQ.excerptAr || "");
      lines.push("");
      if (matchedQ.qAnswer) {
        lines.push(`✅ **الإجابة المعتمدة:** ${matchedQ.qAnswer}`);
        lines.push("");
      }
    } else if (parsed.extractedAnswer) {
      lines.push(`✅ **الإجابة الصحيحة:** ${parsed.extractedAnswer}`);
      lines.push("");
    }

    if (mainSec) {
      lines.push(
        `📖 **الشرح والتعليل من الدرس (${mainSec.lessonTitleAr || mainSec.title} — Unit ${mainSec.unitNumber}${mainSec.page ? ` • ص ${mainSec.page}` : ""}):**`
      );
      for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, strongQuestionMatch ? 2 : 3)) {
        lines.push(s);
      }

      const conceptBullets = mainConcept
        ? pickRelevantItems(mainConcept.bullets, qTokens, 4)
        : [];
      const pts =
        conceptBullets.length > 0
          ? conceptBullets
          : pickRelevantItems(mainSec.keyPoints, qTokens, 4);
      if (pts.length > 0) {
        lines.push("");
        lines.push("🔑 **نقاط تثبّت بيها الفكرة من الدرس:**");
        for (const p of pts) lines.push(`• ${p}`);
      }

      const cmdLines = formatCommandsSection(
        [mainSec, ...(mainConcept ? [mainConcept] : [])],
        qTokens,
        2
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
    // If termB is a short modifier ("المستمر", "الخافض", "النشط"), carry over the shared noun stem from termA!
    const wordsA = termA.split(/\s+/).filter(Boolean);
    const wordsB = rawTermB.split(/\s+/).filter(Boolean);
    const searchTermB =
      wordsB.length <= 2 && wordsA.length >= 2
        ? `${wordsA.slice(0, -1).join(" ")} ${rawTermB}`
        : rawTermB;
    const termB = rawTermB;

    const compareQ = topQuestions.find(
      (q) =>
        /compare|difference|الفرق|قارن/i.test(q.qPrompt || "") &&
        tokenize(`${q.qPrompt} ${q.qAnswer} ${q.excerptAr}`, false).some((t) =>
          tokenize(termA, true).includes(t)
        ) &&
        tokenize(`${q.qPrompt} ${q.qAnswer} ${q.excerptAr}`, false).some((t) =>
          tokenize(searchTermB, true).includes(t)
        )
    );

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

    lines.push(`⚖️ **الفرق بين (${termA}) و (${termB}) من الدروس:**`);
    lines.push("");

    // Only pull a comparison table from the top-2 matched lesson sections/concepts so unrelated tables never bleed in!
    const cmpTable = pickRelevantTableRows(
      [...topConcepts.slice(0, 2), ...topSections.slice(0, 2)],
      qTokens,
      5
    );
    if (cmpTable && cmpTable.rows.length > 0) {
      lines.push("📋 **نقاط المقارنة من جدول الدرس:**");
      lines.push(...formatTableLines(cmpTable));
      lines.push("");
    }

    const pickSideDesc = (res: TieredSearchResults, term: string): string => {
      const tToks = tokenize(term, true, index.synonyms);
      if (res.terms[0] && res.terms[0].score >= Math.max(res.concepts[0]?.score || 0, res.facts[0]?.score || 0) * 0.85) {
        return res.terms[0].doc.excerptAr || res.terms[0].doc.excerptEn || "";
      }
      if (res.facts[0] && res.facts[0].score >= (res.concepts[0]?.score || 0) * 0.9) {
        const f = res.facts[0].doc;
        return `**${f.title}:** ${f.excerptAr || f.excerptEn || ""}`;
      }
      const con = res.concepts[0]?.doc;
      const sec =
        (con?.sectionId ? index.sectionById.get(con.sectionId) : undefined) ||
        res.sections[0]?.doc;
      const parts: string[] = [];
      if (sec) {
        const sents = pickRelevantSentences(sec.excerptAr, tToks, 2);
        if (sents.length) parts.push(sents.join(" "));
      }
      if (con?.bullets?.length && parts.length === 0) {
        const b = pickRelevantItems(con.bullets, tToks, 2);
        if (b.length) parts.push(b.join(" — "));
      }
      return parts.join(" ");
    };

    const descA = pickSideDesc(hitsA, termA);
    const descB = pickSideDesc(hitsB, searchTermB);
    if (descA) {
      lines.push(`📌 **أولاً — ${termA}:**`);
      lines.push(descA);
      lines.push("");
    }
    if (descB && descB !== descA) {
      lines.push(`📌 **ثانياً — ${termB}:**`);
      lines.push(descB);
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
      lines.push(...formatCommandsSection(cmdDocs.slice(0, 3), qTokens, 3));
      lines.push("");
    }
    if (mainSec) {
      lines.push(
        `💡 **الشرح والخطوات من الدرس (${mainSec.lessonTitleAr || mainSec.title} — ص ${mainSec.page}):**`
      );
      for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, 3)) {
        lines.push(s);
      }
      const arPts = pickRelevantItems(mainSec.keyPoints, qTokens, 3);
      if (arPts.length > 0) {
        lines.push("");
        lines.push("🔑 **أهم النقاط بالعربي من الدرس:**");
        for (const p of arPts) lines.push(`• ${p}`);
      }
      const bullets = mainConcept?.bullets?.length
        ? pickRelevantItems(mainConcept.bullets, qTokens, 3)
        : [];
      if (bullets.length > 0) {
        lines.push("");
        lines.push("📌 **تفاصيل وملاحظات مهمة من الكتاب:**");
        for (const p of bullets) lines.push(`• ${p}`);
      }
    }
    if (topQuestions[0] && (tiered.questions[0]?.matchedTerms || 0) >= 2) {
      lines.push("");
      lines.push("🎯 **سؤال تطبيقي من بنك الأسئلة:**");
      lines.push(`• **السؤال:** ${topQuestions[0].qPrompt}`);
      lines.push(`• **الإجابة:** \`${topQuestions[0].qAnswer}\``);
      lines.push(`• **ليه؟** ${topQuestions[0].excerptAr}`);
    }
  }

  // ==================== INTENT 10: PRACTICE EXAMPLES ====================
  else if (parsed.intent === "practice_example") {
    const qs = topQuestions.slice(0, 3);
    if (qs.length > 0) {
      lines.push("🎯 **أسئلة حقيقية من بنك الأسئلة على النقطة دي مع الشرح:**");
      lines.push("");
      qs.forEach((q, i) => {
        lines.push(`**${i + 1}) ${q.qPrompt}**`);
        lines.push(`• **الإجابة الصحيحة:** ${q.qAnswer}`);
        lines.push(`• **ليه الإجابة كده؟** ${q.excerptAr}`);
        lines.push("");
      });
    } else if (topSections[0]) {
      lines.push("💡 **أهم النقاط المتوقعة في الامتحان من الدرس:**");
      for (const p of pickRelevantItems(topSections[0].keyPoints, qTokens, 5)) {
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
    const mainTerm = topTerms[0];

    lines.push("⚡ **الخلاصة السريعة من الدرس:**");
    lines.push("");
    if (mainTerm && (tiered.terms[0]?.score || 0) >= (tiered.concepts[0]?.score || 0) * 0.7) {
      lines.push(`• **التعريف (${mainTerm.term || mainTerm.title}):** ${mainTerm.excerptAr}`);
    }
    if (mainSec) {
      const pts = pickRelevantItems(mainSec.keyPoints, qTokens, 5);
      if (pts.length > 0) {
        for (const p of pts) lines.push(`• ${p}`);
      } else {
        for (const s of pickRelevantSentences(mainSec.excerptAr, qTokens, 3)) {
          lines.push(`• ${s}`);
        }
      }
    }
    if (mainConcept?.bullets?.length) {
      const extras = pickRelevantItems(mainConcept.bullets, qTokens, 4);
      if (extras.length > 0) {
        lines.push("");
        lines.push("📌 **تفاصيل مهمة من الشرح:**");
        for (const b of extras) lines.push(`• ${b}`);
      }
    }
  }

  // ==================== INTENT 12: DEFINE / GENERAL (ARABIC-FIRST LESSON TEACHING!) ====================
  else {
    const bestLessonScore = tiered.lessons[0]?.score || 0;
    const bestConceptScore = tiered.concepts[0]?.score || 0;
    const bestFactScore = tiered.facts[0]?.score || 0;
    const bestSectionScore = tiered.sections[0]?.score || 0;
    const bestTermScore = tiered.terms[0]?.score || 0;
    const bestQuestionScore = tiered.questions[0]?.score || 0;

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

    const mainFact = topFacts[0];
    const mainConcept = topConcepts[0];
    const factParentSec = mainFact?.sectionId
      ? index.sectionById.get(mainFact.sectionId)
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
    const termNorm = normalizeText(topTerms[0]?.term || "");
    const termDirectlyMatchesQuery =
      termNorm.length > 0 &&
      qTokens.some((qt) => qt.length >= 2 && termNorm.includes(qt));
    const mainTerm =
      topTerms[0] &&
      termDirectlyMatchesQuery &&
      (parsed.intent === "define" ||
        bestTermScore >= Math.max(bestConceptScore, bestSectionScore, bestFactScore) * 0.62)
        ? topTerms[0]
        : undefined;

    // 1. Direct Definition (key_term) OR Laser-Targeted Atomic Fact (especially for factoids like units/ports/locations/rules!)
    if (mainTerm) {
      lines.push(`📘 **المعنى ببساطة (${mainTerm.term || mainTerm.title}):**`);
      lines.push(mainTerm.excerptAr || "");
      if (mainTerm.excerptEn) {
        lines.push(`> بالتعريف الإنجليزي من الكتاب: ${mainTerm.excerptEn}`);
      }
      lines.push("");
    } else if (
      mainFact &&
      (parsed.isFactoidQuestion || bestFactScore >= bestConceptScore * 0.92)
    ) {
      const factBody = mainFact.excerptAr || mainFact.excerptEn || "";
      if (factBody) {
        lines.push(`🎯 **الإجابة المباشرة (${mainFact.title}):**`);
        lines.push(factBody);
        lines.push("");
      }
    }

    // 2. ALWAYS explain clearly in Arabic from the matching Lesson Section first!
    if (mainSec) {
      const headerLabel = mainSec.lessonTitleAr
        ? `${mainSec.lessonTitleAr} — Unit ${mainSec.unitNumber}${mainSec.page ? ` • ص ${mainSec.page}` : ""}`
        : mainSec.title || "";
      lines.push(
        mainTerm || (mainFact && lines.length > 0)
          ? `📖 **الشرح بالتفصيل من الدرس (${headerLabel}):**`
          : `💡 **الشرح من الدرس (${headerLabel}):**`
      );
      const sents = pickRelevantSentences(
        mainSec.excerptAr,
        qTokens,
        lines.length > 1 ? 2 : 3
      );
      for (const s of sents) lines.push(s);
      lines.push("");

      // ALWAYS show relevant Arabic keyPoints from the lesson (never skipped by English bullets!)
      if ((mainSec.keyPoints?.length || 0) > 0) {
        const arPts = pickRelevantItems(
          mainSec.keyPoints,
          qTokens,
          parsed.isListQuestion ? 5 : 3
        );
        if (arPts.length > 0) {
          lines.push("🔑 **أهم النقاط بالعربي من الدرس:**");
          for (const p of arPts) lines.push(`• ${p}`);
          lines.push("");
        }
      }
    }

    // 3. Complement with surgical atomic facts & NotebookLM details (deduplicated against what's already shown!)
    const maxBullets = parsed.isListQuestion ? 6 : 3;
    const shownNorm = normalizeText(lines.join(" "));
    const extraFacts = topFacts
      .filter((f) => f.id !== mainFact?.id || lines.length === 0)
      .slice(0, parsed.isListQuestion ? 5 : 3)
      .filter((f) => {
        const txt = normalizeText(`${f.title || ""} ${f.excerptAr || f.excerptEn || ""}`);
        return txt.length > 8 && !shownNorm.includes(txt.slice(0, 34));
      });

    if (extraFacts.length > 0 && (parsed.isFactoidQuestion || bestFactScore >= bestConceptScore * 0.85)) {
      lines.push("📌 **تفاصيل دقيقة مرتبطة من الدرس:**");
      for (const ef of extraFacts) {
        lines.push(`• **${ef.title}:** ${ef.excerptAr || ef.excerptEn || ""}`);
      }
      lines.push("");
    } else if (mainConcept && (mainConcept.bullets?.length || 0) > 0) {
      const matchedBullets = pickRelevantItems(mainConcept.bullets, qTokens, maxBullets).filter(
        (b) => !shownNorm.includes(normalizeText(b).slice(0, 34))
      );
      if (matchedBullets.length > 0) {
        lines.push(
          `📌 **تفاصيل من الكتاب${mainConcept.title ? ` (${mainConcept.title})` : ""}:**`
        );
        for (const b of matchedBullets) lines.push(`• ${b}`);
        lines.push("");
      }
    }

    const relTable = pickRelevantTableRows(
      [...(mainConcept ? [mainConcept] : []), ...(mainSec ? [mainSec] : [])],
      qTokens,
      parsed.isListQuestion ? 6 : 4
    );
    if (relTable && relTable.rows.length > 0) {
      lines.push("📋 **من جدول الدرس:**");
      lines.push(...formatTableLines(relTable));
      lines.push("");
    }

    const cmdLines = formatCommandsSection(
      [...(mainConcept ? [mainConcept] : []), ...(mainSec ? [mainSec] : [])],
      qTokens,
      2
    );
    if (cmdLines.length > 0) {
      lines.push(...cmdLines);
      lines.push("");
    }

    const strongLessonScore = Math.max(
      bestConceptScore,
      bestSectionScore,
      bestFactScore,
      bestTermScore
    );
    const relQ = topQuestions[0];
    if (
      relQ &&
      (lines.length === 0 ||
        (bestQuestionScore >= strongLessonScore * 0.62 &&
          (tiered.questions[0]?.matchedTerms || 0) >= Math.min(2, qTokens.length)))
    ) {
      lines.push("🎯 **مثال من بنك الأسئلة على النقطة دي:**");
      lines.push(`• **السؤال:** ${relQ.qPrompt}`);
      lines.push(`• **الإجابة:** ${relQ.qAnswer}`);
      lines.push(`• **ليه الإجابة كده؟** ${relQ.excerptAr}`);
    }
  }

  // Deduplicate clean clickable textbook sources (atomic facts & lesson sections first!)
  const navPool = [
    ...topFacts.map((f) => (f.sectionId ? index.sectionById.get(f.sectionId) || f : f)),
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
  }
): {
  answer: string;
  sources: ClientTutorSource[];
  resolvedTopic?: string;
  intent: TutorIntent;
  bestScore: number;
} {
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
}: {
  question: string;
  subjectId?: string;
  track?: TrackId | null;
  apiKey?: string;
  basePath?: string;
  previousTopic?: string;
  currentLessonId?: string;
  currentUnitId?: string;
}): Promise<{
  answer: string;
  mode: string;
  warning?: string;
  sources: ClientTutorSource[];
  resolvedTopic?: string;
}> {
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

      const resp = await fetch(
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
        }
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
