import type {
  CommandCategory,
  LessonCommandItem,
} from "@/types/practical";

export const COMMAND_CATEGORY_META: Record<
  CommandCategory,
  { labelAr: string; shortAr: string }
> = {
  config: { labelAr: "إعداد وتكوين (Config)", shortAr: "إعداد" },
  security: { labelAr: "حماية وأمان (Security)", shortAr: "أمان" },
  verify: { labelAr: "فحص وتحقق (Show / Verify)", shortAr: "تحقق" },
  troubleshoot: { labelAr: "حل أعطال (Troubleshoot)", shortAr: "أعطال" },
  recon: { labelAr: "استطلاع وفحص (Recon / Nmap)", shortAr: "استطلاع" },
  automation: { labelAr: "أتمتة بايثون (Python)", shortAr: "أتمتة" },
  gui: { labelAr: "واجهة الكنترولر (GUI)", shortAr: "واجهة GUI" },
};

export const PRACTICAL_LESSON_META: Record<
  string,
  { unitNumber: number; lessonNumber: number; titleAr: string; titleEn: string }
> = {
  u18_l1: {
    unitNumber: 18,
    lessonNumber: 1,
    titleAr: "الدرس 1: التهديدات الشائعة وبروتوكول Telnet و SSH",
    titleEn: "Common Security Threats and Introduction to SSH Protocol",
  },
  u18_l2: {
    unitNumber: 18,
    lessonNumber: 2,
    titleAr: "الدرس 2: تأمين الراوترات والسويتشات (Console و SVI)",
    titleEn: "Securing Network Devices (Routers and Switches)",
  },
  u18_l3: {
    unitNumber: 18,
    lessonNumber: 3,
    titleAr: "الدرس 3: الجدران النارية والـ DMZ وأنظمة IDS/IPS",
    titleEn: "Introduction to Firewalls and Intrusion Prevention Systems",
  },
  u18_l4: {
    unitNumber: 18,
    lessonNumber: 4,
    titleAr: "الدرس 4: تطبيق أمان منافذ السويتش (Switch Port Security)",
    titleEn: "Implementing Switch Port Security",
  },
  u18_l5: {
    unitNumber: 18,
    lessonNumber: 5,
    titleAr: "الدرس 5: DHCP Snooping وفحص ARP الديناميكي (DAI)",
    titleEn: "DHCP Snooping and ARP Inspection",
  },
  u19_l1: {
    unitNumber: 19,
    lessonNumber: 1,
    titleAr: "الدرس 1: الاستطلاع السلبي و DNSRecon و Dig و Whois",
    titleEn: "Passive Reconnaissance & Client System Administration",
  },
  u19_l2: {
    unitNumber: 19,
    lessonNumber: 2,
    titleAr: "الدرس 2: الاستطلاع النشط وفحص المنافذ بـ Nmap و Wireshark",
    titleEn: "Active Reconnaissance & Endpoint Protection",
  },
  u19_l3: {
    unitNumber: 19,
    lessonNumber: 3,
    titleAr: "الدرس 3: فحص الثغرات (Vulnerability Scanning)",
    titleEn: "Performing Vulnerability Scans",
  },
  u19_l4: {
    unitNumber: 19,
    lessonNumber: 4,
    titleAr: "الدرس 4: تحليل نتائج الثغرات ومعايير CVE و CWE و CVSS",
    titleEn: "Analyze Vulnerability Scan Results",
  },
  u19_l5: {
    unitNumber: 19,
    lessonNumber: 5,
    titleAr: "الدرس 5: سيرفر AAA وبروتوكول 802.1x (TACACS+ و RADIUS)",
    titleEn: "AAA Server & IEEE 802.1x",
  },
  u20_l1: {
    unitNumber: 20,
    lessonNumber: 1,
    titleAr: "الدرس 1: أساسيات الـ NAT وإعداد Static NAT",
    titleEn: "VPN Fundamentals & Static NAT",
  },
  u20_l2: {
    unitNumber: 20,
    lessonNumber: 2,
    titleAr: "الدرس 2: إعداد Dynamic NAT و PAT (NAT Overload)",
    titleEn: "NAT Protocol: Dynamic NAT and PAT",
  },
  u20_l3: {
    unitNumber: 20,
    lessonNumber: 3,
    titleAr: "الدرس 3: مفاهيم الـ VPN وبروتوكولاتها ووضع IPsec",
    titleEn: "Deploying and Configuring Site-to-Site VPN",
  },
  u20_l4: {
    unitNumber: 20,
    lessonNumber: 4,
    titleAr: "الدرس 4: إعداد Site-to-Site IPsec VPN ونفق GRE + OSPF",
    titleEn: "IPsec and GRE Configuration",
  },
  u20_l5: {
    unitNumber: 20,
    lessonNumber: 5,
    titleAr: "الدرس 5: أوامر راوتر MikroTik (RouterOS و Winbox)",
    titleEn: "MikroTik Router",
  },
  u24_l1: {
    unitNumber: 24,
    lessonNumber: 1,
    titleAr: "الدرس 1: أتمتة الشبكات ومعمارية SDN و SBI/NBI و REST API",
    titleEn: "Introduction to APIs, RESTful API & Network Automation",
  },
  u24_l2: {
    unitNumber: 24,
    lessonNumber: 2,
    titleAr: "الدرس 2: حلول سيسكو للأتمتة (DNA Center و Meraki و SD-WAN)",
    titleEn: "Cisco Solutions for Automation",
  },
  u24_l3: {
    unitNumber: 24,
    lessonNumber: 3,
    titleAr: "الدرس 3: إعداد SDN Network Controller في Packet Tracer",
    titleEn: "Interacting with Network Controllers",
  },
  u24_l4: {
    unitNumber: 24,
    lessonNumber: 4,
    titleAr: "الدرس 4: أتمتة بايثون (Telnetlib و Netmiko) في GNS3",
    titleEn: "Python Scripts for Telnet & SSH (Netmiko)",
  },
  u24_l5: {
    unitNumber: 24,
    lessonNumber: 5,
    titleAr: "الدرس 5: أتمتة الـ VLANs وسحب نسخ احتياطية بـ Netmiko",
    titleEn: "Automating VLANs & Pulling Config Backups",
  },
};

/**
 * Exhaustive, 100% textbook-verified catalog of EVERY CLI / Bash / RouterOS / Python / GUI command
 * appearing in WE Applied Technology Schools Grade 3 — Networks & Cybersecurity (Units 17–24).
 * Every command includes prompt mode, clear Arabic explanation, parameter breakdown, expected output, and exam tips.
 */
const RAW_NETWORKS_LESSON_COMMANDS: LessonCommandItem[] = [
  // =========================================================================
  // UNIT 18 — LESSON 1: Telnet & SSH Remote Access (pp. 8–15)
  // =========================================================================
  {
    id: "u18_l1_cmd_00",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "config",
    prompt: "R1#",
    command: "configure terminal",
    syntax: "Router# configure terminal",
    mode: "Privileged EXEC",
    example: "R1# configure terminal",
    explanationAr:
      "بيدخلك من وضع Privileged EXEC (#) إلى وضع الإعدادات العام Global Configuration Mode ((config)#) عشان تقدر تعدّل إعدادات الراوتر أو السويتش.",
    parts: [
      { token: "configure", meaningAr: "بدء وضع التعديل والإعداد" },
      { token: "terminal", meaningAr: "تطبيق التعديلات مباشرة من شاشة الأوامر (اختصاره conf t)" },
    ],
    expectedOutputAr: "يتغير شكل الـ Prompt تلقائياً من R1# إلى R1(config)#.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config)#",
    command: "enable secret",
    syntax: "Router(config)# enable secret <password>",
    mode: "Global Config",
    example: "R1(config)# enable secret WE-ATS",
    explanationAr:
      "بيعمل باسوورد مشفّر للدخول على وضع الـ Privileged EXEC Mode (#)، ومهم جداً عشان تقدر تدخل تعدّل إعدادات الراوتر لما تتصل عن بُعد بـ Telnet أو SSH.",
    parts: [
      { token: "enable", meaningAr: "حماية أمر الدخول لوضع الصلاحيات الكاملة (#)" },
      { token: "secret", meaningAr: "حفظ الباسوورد مشفّر بقوة داخل الـ running-config (أقوى من enable password)" },
      { token: "<password>", meaningAr: "كلمة السر المطلوبة مثل WE-ATS" },
    ],
    expectedOutputAr: "عند كتابة enable عن بُعد، يطلب الجهاز هذا الباسوورد قبل السماح بالدخول لوضع #.",
    examTipAr: "لو نسيت تعمل enable secret مش هتقدر تدخل وضع # عن بُعد بعد ما تسجل دخول.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config)#",
    command: "username <user> secret <password>",
    syntax: "Router(config)# username <username> secret <password>",
    mode: "Global Config",
    example: "R1(config)# username westd secret year3",
    explanationAr:
      "بينشئ حساب مستخدم محلي (Username + Password مشفّر بـ secret) في قاعدة بيانات الجهاز المحلية عشان يطلبهم وقت الدخول عن بُعد أو عبر الـ Console.",
    parts: [
      { token: "username <user>", meaningAr: "اسم المستخدم الذي سيسجل به الأدمن (مثل westd)" },
      { token: "secret <password>", meaningAr: "تشفير كلمة المرور تلقائياً (مثل year3) بدل تخزينها كنص مكشوف" },
    ],
    expectedOutputAr: "يتم حفظ الحساب في قاعدة البيانات المحلية ويعمل فور تفعيل login local على خطوط VTY أو Console.",
    examTipAr: "لازم تستخدم معاه أمر login local جوه line vty عشان الجهاز يفعّل الحسابات المحلية.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "config",
    prompt: "R1(config)#",
    command: "line vty 0 15",
    syntax: "Router(config)# line vty <first> <last>",
    mode: "Global Config",
    example: "R1(config)# line vty 0 15",
    explanationAr:
      "بيدخل على إعدادات الخطوط الافتراضية (VTY Lines) اللي هي «الأبواب» للاتصال عن بُعد بالراوتر أو السويتش عبر Telnet أو SSH (معظم أجهزة سيسكو فيها 5 خطوط افتراضياً 0–4 وبعضها 16 خط 0–15).",
    parts: [
      { token: "line vty", meaningAr: "الدخول إلى وضع إعداد الخطوط الافتراضية للوصول عن بُعد (Virtual Teletype)" },
      { token: "0 15", meaningAr: "نطاق الخطوط من 0 حتى 15 (أي 16 جلسة متزامنة)" },
    ],
    expectedOutputAr: "يتغير الـ Prompt إلى R1(config-line)# لكتابة أوامر التأمين والبروتوكول.",
    examTipAr: "لو كتبت line vty 0 بس يبقى مسموح بجلسة واحدة فقط في نفس الوقت.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config-line)#",
    command: "login local",
    syntax: "Router(config-line)# login local",
    mode: "Line Config",
    example: "R1(config-line)# login local",
    explanationAr:
      "بيجبر الجهاز يتحقق من اسم المستخدم والباسوورد المتسجلين محلياً (اللي اتعملوا بأمر username) قبل ما يسمح بالاتصال.",
    parts: [
      { token: "login", meaningAr: "تفعيل طلب المصادقة عند محاولة الدخول" },
      { token: "local", meaningAr: "استخدام الحسابات المحلية المنشأة بأمر username ... secret" },
    ],
    expectedOutputAr: "عند فتح جلسة Telnet/SSH أو Console يظهر Username: ثم Password:.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config-line)#",
    command: "exec-timeout",
    syntax: "Router(config-line)# exec-timeout <minutes> [seconds]",
    mode: "Line Config",
    example: "R1(config-line)# exec-timeout 5 0",
    explanationAr:
      "بيحدد مدة الخمول اللي بعدها الجهاز يفصل الجلسة تلقائياً لو محدش استخدمها لحماية الجهاز من الجلسات المفتوحة بدون مراقبة.",
    parts: [
      { token: "exec-timeout", meaningAr: "ضبط مؤقت فصل الجلسة عند عدم النشاط" },
      { token: "<minutes>", meaningAr: "عدد الدقائق (مثلاً 5 يعني 5 دقائق)" },
      { token: "[seconds]", meaningAr: "عدد الثواني الاختياري (مثلاً 0 ثانية)" },
    ],
    expectedOutputAr: "إذا لم يُكتب أي أمر لمدة 5 دقائق، يغلق الجهاز الجلسة تلقائياً.",
    examTipAr: "بييجي كتير في سؤال الـ show running-config: exec-timeout 2 0 يعني فصل بعد دقيقتين.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "config",
    prompt: "R1(config-line)#",
    command: "transport input telnet",
    syntax: "Router(config-line)# transport input telnet",
    mode: "Line Config",
    example: "R1(config-line)# transport input telnet",
    explanationAr:
      "بيسمح ببروتوكول Telnet (منفذ TCP 23 — غير مشفّر) للدخول على خطوط الـ VTY.",
    parts: [
      { token: "transport input", meaningAr: "تحديد البروتوكولات المسموح بها للاتصال الوارد على خطوط VTY" },
      { token: "telnet", meaningAr: "السماح بـ Telnet فقط (TCP 23 — Plain Text)" },
    ],
    expectedOutputAr: "يسمح الجهاز بجلسات Telnet الواردة من جهاز الأدمن.",
    examTipAr: "Telnet بيبعت البيانات Plain Text عشان كده غير آمن واستُبدل بـ SSH.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "troubleshoot",
    prompt: "C:\\>",
    command: "ping",
    syntax: "C:\\> ping <target-ip>",
    mode: "Client / CMD",
    example: "C:\\> ping 192.168.1.1",
    explanationAr:
      "أول خطوة في اختبار الاتصال وحل الأعطال — بتتأكد إن فيه IP Connectivity بين جهاز الأدمن والراوتر قبل فتح Telnet أو SSH.",
    parts: [
      { token: "ping", meaningAr: "إرسال حزم ICMP Echo Request لاختبار الوصول" },
      { token: "<target-ip>", meaningAr: "عنوان IP الجهاز المطلوب اختباره (مثل 192.168.1.1)" },
    ],
    expectedOutputAr: "ظهور Reply from 192.168.1.1 مع Lost = 0% يؤكد سلامة التوصيل.",
    pageRef: 10,
  },
  {
    id: "u18_l1_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "config",
    prompt: "C:\\>",
    command: "telnet",
    syntax: "C:\\> telnet <target-ip>",
    mode: "Client / CMD",
    example: "C:\\> telnet 192.168.1.1",
    explanationAr:
      "بيفتح جلسة تحكم عن بُعد ببروتوكول Telnet من جهاز الكمبيوتر للراوتر أو السويتش على منفذ TCP 23.",
    parts: [
      { token: "telnet", meaningAr: "تشغيل عميل Telnet عبر TCP Port 23" },
      { token: "<target-ip>", meaningAr: "عنوان IP الراوتر أو السويتش البعيد" },
    ],
    expectedOutputAr: "يظهر Trying 192.168.1.1 ... Open ثم يطلب Username و Password.",
    pageRef: 10,
  },
  {
    id: "u18_l1_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "verify",
    prompt: "R1#",
    command: "show users",
    syntax: "Router> show users",
    mode: "Privileged EXEC",
    example: "R1> show users",
    explanationAr:
      "بيعرض كل جلسات الدخول النشطة حالياً على الجهاز (مين متصل، على أنهي خط VTY أو Console، ومن أنهي IP).",
    parts: [
      { token: "show users", meaningAr: "عرض جدول المستخدمين المتصلين حالياً بالجهاز" },
    ],
    expectedOutputAr: "يعرض عمود Line (مثل vty 0) و User (مثل westd) و Location (IP الأدمن).",
    expectedOutputCode: "Line       User       Host(s)              Idle       Location\n*  2 vty 0 westd      idle                 00:00:00   192.168.1.10",
    pageRef: 11,
  },
  {
    id: "u18_l1_cmd_10",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "verify",
    prompt: "R1#",
    command: "show ip ssh",
    syntax: "Router# show ip ssh",
    mode: "Privileged EXEC",
    example: "R1# show ip ssh",
    explanationAr:
      "بيفحص هل بروتوكول SSH شغال ومُفعّل على الجهاز ولا لأ، وبيعرض رقم الإصدار والمهلة وعدد محاولات الدخول.",
    parts: [
      { token: "show ip ssh", meaningAr: "عرض حالة خدمة SSH وإصدارها ومهلة المصادقة" },
    ],
    expectedOutputAr: "يعرض SSH Enabled - version 1.99 (يعني يدعم SSHv1 و SSHv2 معاً).",
    expectedOutputCode: "SSH Enabled - version 1.99\nAuthentication timeout: 120 secs; Authentication retries: 3",
    pageRef: 12,
  },
  {
    id: "u18_l1_cmd_11",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "verify",
    prompt: "R1#",
    command: "show version",
    syntax: "Router# show version",
    mode: "Privileged EXEC",
    example: "R1# show version",
    explanationAr:
      "بيعرض اسم نسخة الـ IOS والهاردوير والرخص؛ لو اسم النسخة فيه الحرفين K9 يبقى الجهاز بيدعم التشفير وبروتوكول SSH.",
    parts: [
      { token: "show version", meaningAr: "عرض معلومات نظام التشغيل IOS واسم الـ Image وحزم الأمان" },
    ],
    expectedOutputAr: "ابحث في سطر System image file عن الرمز k9 للتأكد من دعم SSH.",
    examTipAr: "علامة دعم SSH في اسم نسخة IOS هي الحرفين K9.",
    pageRef: 12,
  },
  {
    id: "u18_l1_cmd_12",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "config",
    prompt: "Router(config)#",
    command: "hostname",
    syntax: "Router(config)# hostname <name>",
    mode: "Global Config",
    example: "Router(config)# hostname R1",
    explanationAr:
      "بيغيّر اسم الجهاز من الاسم الافتراضي Router؛ شرط إجباري قبل توليد مفاتيح RSA عشان تكوين الـ FQDN.",
    parts: [
      { token: "hostname", meaningAr: "تعيين اسم مميز للراوتر أو السويتش" },
      { token: "<name>", meaningAr: "الاسم الجديد (مثل R1 — يجب ألا يبقى Router)" },
    ],
    expectedOutputAr: "يتغير الـ Prompt فوراً إلى R1(config)#.",
    examTipAr: "توليد مفاتيح RSA بيفشل لو سبت الاسم الافتراضي Router من غير تغيير!",
    pageRef: 13,
  },
  {
    id: "u18_l1_cmd_13",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config)#",
    command: "ip domain-name",
    syntax: "Router(config)# ip domain-name <domain>",
    mode: "Global Config",
    example: "R1(config)# ip domain-name weschools.com",
    explanationAr:
      "بيحدد اسم الدومين للجهاز عشان يكوّن مع الـ hostname اسم FQDN فريد (مثل R1.weschools.com) يُستخدم لتسمية مفاتيح RSA.",
    parts: [
      { token: "ip domain-name", meaningAr: "ضبط اسم النطاق (Domain) الخاص بالجهاز" },
      { token: "<domain>", meaningAr: "اسم النطاق مثل weschools.com" },
    ],
    expectedOutputAr: "يكتمل اسم الجهاز الكامل R1.weschools.com ويصبح جاهزاً لتوليد مفاتيح RSA.",
    examTipAr: "بدون ip domain-name مش هتقدر تعمل crypto key generate rsa.",
    pageRef: 12,
  },
  {
    id: "u18_l1_cmd_14",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config)#",
    command: "crypto key generate rsa",
    syntax: "Router(config)# crypto key generate rsa",
    mode: "Global Config",
    example: "R1(config)# crypto key generate rsa\n! How many bits in the modulus [512]: 2048",
    explanationAr:
      "بيولّد مفاتيح التشفير RSA ويفعّل خدمة SSH تلقائياً. اختار 2048 bit لأمان عالي (الحد الأدنى لتشغيل SSHv2 هو 768 bit).",
    parts: [
      { token: "crypto key generate", meaningAr: "أمر إنشاء مفاتيح التشفير على الجهاز" },
      { token: "rsa", meaningAr: "خوارزمية التشفير غير المتماثل المطلوبة لـ SSH" },
      { token: "2048", meaningAr: "طول المفتاح بالبت (أقل من 768 يشغّل SSHv1 فقط)" },
    ],
    expectedOutputAr: "تظهر رسالة %SSH-5-ENABLED: SSH 1.99 has been enabled.",
    expectedOutputCode: "The name for the keys will be: R1.weschools.com\nHow many bits in the modulus [512]: 2048\n% Generating 2048 bit RSA keys ... [OK]\n*Mar 1 00:05:10: %SSH-5-ENABLED: SSH 1.99 has been enabled",
    examTipAr: "أقل من 768 bit بيشغّل SSHv1 بس؛ 2048 bit هو الموصى به في الكتاب.",
    pageRef: 13,
  },
  {
    id: "u18_l1_cmd_15",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "security",
    prompt: "R1(config-line)#",
    command: "transport input ssh",
    syntax: "Router(config-line)# transport input ssh",
    mode: "Line Config",
    example: "R1(config-line)# transport input ssh",
    explanationAr:
      "بيقصر الدخول عن بُعد على خطوط الـ VTY ببروتوكول SSH المشفّر فقط (TCP 22) ويقفل Telnet غير الآمن تماماً.",
    parts: [
      { token: "transport input", meaningAr: "تحديد البروتوكولات المسموح لها بالاتصال على خطوط VTY" },
      { token: "ssh", meaningAr: "السماح بـ SSH فقط وإغلاق Telnet" },
    ],
    expectedOutputAr: "أي محاولة telnet بعدها تُرفض فوراً، ولا يقبل الجهاز سوى SSH.",
    pageRef: 13,
  },
  {
    id: "u18_l1_cmd_16",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "verify",
    prompt: "C:\\>",
    command: "ssh -l <user> <ip>",
    syntax: "C:\\> ssh -l <username> <target-ip>",
    mode: "Client / CMD",
    example: "C:\\> ssh -l westd 192.168.1.1",
    explanationAr:
      "بيفتح جلسة SSH مشفّرة من موجه الأوامر على الكمبيوتر نحو الجهاز المحدد باستخدام اسم المستخدم بعد -l.",
    parts: [
      { token: "ssh", meaningAr: "فتح اتصال Secure Shell مشفّر على TCP Port 22" },
      { token: "-l <username>", meaningAr: "تحديد اسم المستخدم المسجّل على الجهاز (مثل westd)" },
      { token: "<target-ip>", meaningAr: "عنوان IP الراوتر أو السويتش (مثل 192.168.1.1)" },
    ],
    expectedOutputAr: "يطلب Password: وبعد إدخاله يفتح موجه أوامر الراوتر R1> بشكل مشفّر.",
    pageRef: 15,
  },
  {
    id: "u18_l1_cmd_17",
    unitNumber: 18,
    lessonId: "u18_l1",
    category: "troubleshoot",
    prompt: "R1#",
    command: "show running-config",
    syntax: "Router# show running-config",
    mode: "Privileged EXEC",
    example: "R1# show running-config",
    explanationAr:
      "بيعرض كل الإعدادات الفعّالة حالياً في الذاكرة (RAM) لمراجعة أوامر VTY و exec-timeout و username والواجهات وحل أي خطأ في الإعداد.",
    parts: [
      { token: "show running-config", meaningAr: "عرض ملف الإعدادات النشط حالياً (اختصاره sh run)" },
    ],
    expectedOutputAr: "تظهر كل الأوامر المطبقة بما فيها line vty و exec-timeout و transport input ssh.",
    pageRef: 11,
  },

  // =========================================================================
  // UNIT 18 — LESSON 2: Securing Console Port & L2 Switch Management SVI (pp. 22–25)
  // =========================================================================
  {
    id: "u18_l2_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "security",
    prompt: "R1(config)#",
    command: "line con 0",
    syntax: "Router(config)# line console 0",
    mode: "Global Config",
    example: "R1(config)# line con 0",
    explanationAr:
      "بيدخل على إعدادات منفذ الـ Console (الكابل المحلي) لتأمينه لأن الـ Console افتراضياً بيفتح بدون باسوورد.",
    parts: [
      { token: "line con 0", meaningAr: "اختيار منفذ الـ Console رقم 0 (المنفذ المحلي المباشر)" },
    ],
    expectedOutputAr: "يتغير الـ Prompt إلى R1(config-line)# لتطبيق login local و exec-timeout.",
    pageRef: 22,
  },
  {
    id: "u18_l2_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "security",
    prompt: "R1(config-line)#",
    command: "password <pw> & login",
    syntax: "Router(config-line)# password <pw>\nRouter(config-line)# login",
    mode: "Line Config",
    example: "R1(config-line)# password weschool\nR1(config-line)# login",
    explanationAr:
      "الطريقة الأساسية لتأمين الـ Console بباسوورد فقط؛ أمر login هو اللي بيفعّل طلب الباسوورد عند توصيل كابل الـ Console.",
    parts: [
      { token: "password <pw>", meaningAr: "تحديد كلمة مرور لمنفذ الـ Console" },
      { token: "login", meaningAr: "إلزام الجهاز بطلب هذه الكلمة عند الدخول (بدونه لن تُطلب!)" },
    ],
    expectedOutputAr: "عند الدخول بالـ Console يطلب User Access Verification ثم Password:.",
    pageRef: 22,
  },
  {
    id: "u18_l2_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "security",
    prompt: "R1(config)#",
    command: "username <user> privilege 15",
    syntax: "Router(config)# username <user> privilege <0-15> secret <pw>",
    mode: "Global Config",
    example: "R1(config)# username westd privilege 15 secret year3",
    explanationAr:
      "بيدي للمستخدم أعلى مستوى صلاحيات في سيسكو (Level 15 = Privileged EXEC Mode) من أصل مستويات 0 إلى 15، فيدخل على # مباشرة.",
    parts: [
      { token: "username <user>", meaningAr: "اسم المستخدم المحلي" },
      { token: "privilege 15", meaningAr: "مستوى الصلاحية الكاملة (0 أقل مستوى، 1 User EXEC، 15 أعلى صلاحية)" },
      { token: "secret <pw>", meaningAr: "كلمة مرور مشفرة للحساب" },
    ],
    expectedOutputAr: "يدخل المستخدم مباشرة على وضع # بدون الحاجة لكتابة enable.",
    examTipAr: "Level 0 أقل مستوى (logout/enable)، Level 1 هو User EXEC (show/ping)، Level 15 أعلى صلاحية كاملة.",
    pageRef: 23,
  },
  {
    id: "u18_l2_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "security",
    prompt: "R1(config)#",
    command: "service password-encryption",
    syntax: "Router(config)# service password-encryption",
    mode: "Global Config",
    example: "R1(config)# service password-encryption",
    explanationAr:
      "بيشفّر كل الباسووردات النصية المخزّنة في ملف الإعدادات (running-config) عشان محدش يقدر يقراها لو عمل show running-config.",
    parts: [
      { token: "service password-encryption", meaningAr: "تفعيل تشفير جميع كلمات المرور النصية داخل الإعدادات الحالية والقادمة" },
    ],
    expectedOutputAr: "تتحول كلمات المرور النصية في show running-config من نص واضح إلى رموز مشفرة (Type 7).",
    pageRef: 23,
  },
  {
    id: "u18_l2_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "config",
    prompt: "SW1(config)#",
    command: "interface vlan <id>",
    syntax: "Switch(config)# vlan <VLAN_ID>\nSwitch(config-vlan)# name <vlan-name>\nSwitch(config)# interface vlan <VLAN_ID>",
    mode: "Global Config",
    example: "SW1(config)# vlan 99\nSW1(config-vlan)# name management_VLAN\nSW1(config-vlan)# exit\nSW1(config)# interface vlan 99",
    explanationAr:
      "بينشئ واجهة افتراضية SVI (Switch Virtual Interface) على سويتش Layer 2 عشان نديله Management IP للتحكم فيه عن بُعد عبر Telnet أو SSH.",
    parts: [
      { token: "vlan 99", meaningAr: "إنشاء VLAN مخصصة للإدارة بعيداً عن VLAN 1 الافتراضية" },
      { token: "interface vlan 99", meaningAr: "الدخول على الواجهة الافتراضية (SVI) الخاصة بـ VLAN 99" },
    ],
    expectedOutputAr: "يتغير الـ Prompt إلى SW1(config-if)# لإعطاء الـ IP وتفعيل الواجهة.",
    examTipAr: "ابعد عن VLAN 1 الافتراضية دايماً واستخدم Management VLAN مخصصة زي VLAN 99!",
    pageRef: 24,
  },
  {
    id: "u18_l2_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "config",
    prompt: "SW1(config-if)#",
    command: "description",
    syntax: "Switch(config-if)# description <text>",
    mode: "Interface Config",
    example: "SW1(config-if)# description management_VLAN",
    explanationAr:
      "بيكتب وصف توضيحي على الواجهة (الـ SVI أو البورت) لتوثيق وظيفتها وتسهيل الإدارة واستكشاف الأعطال.",
    parts: [
      { token: "description", meaningAr: "إضافة وصف نصي للواجهة (لا يؤثر على الترافيك)" },
      { token: "<text>", meaningAr: "النص التوضيحي مثل management_VLAN" },
    ],
    expectedOutputAr: "يظهر الوصف عند تشغيل show running-config أو show interfaces description.",
    pageRef: 25,
  },
  {
    id: "u18_l2_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "config",
    prompt: "SW1(config-if)#",
    command: "ip address & no shutdown",
    syntax: "Switch(config-if)# ip address <ip> <subnet-mask>\nSwitch(config-if)# no shutdown",
    mode: "Interface Config",
    example: "SW1(config-if)# ip address 192.168.3.2 255.255.255.0\nSW1(config-if)# no shutdown",
    explanationAr:
      "بيدي عنوان IP وقناع شبكة لواجهة الإدارة (SVI) على السويتش أو لواجهة الراوتر، و no shutdown بيفتح الواجهة لأنها بتكون مطفية افتراضياً.",
    parts: [
      { token: "ip address <ip> <mask>", meaningAr: "تعيين عنوان الـ IP وقناع الشبكة (مثل 192.168.3.2 255.255.255.0)" },
      { token: "no shutdown", meaningAr: "تفعيل الواجهة وإلغاء حالة administratively down" },
    ],
    expectedOutputAr: "تظهر رسالة %LINK-3-UPDOWN: Interface Vlan99, changed state to up.",
    pageRef: 25,
  },
  {
    id: "u18_l2_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "config",
    prompt: "SW1(config)#",
    command: "ip default-gateway",
    syntax: "Switch(config)# ip default-gateway <router-ip>",
    mode: "Global Config",
    example: "SW1(config)# ip default-gateway 192.168.3.1",
    explanationAr:
      "بيحدد البوابة الافتراضية لسويتش Layer 2 (في وضع Global Config) عشان يقدر يرد على أجهزة الإدارة الموجودة في شبكات تانية عبر الراوتر.",
    parts: [
      { token: "ip default-gateway", meaningAr: "تحديد عنوان الراوتر الذي يخرج منه السويتش للشبكات الأخرى" },
      { token: "<router-ip>", meaningAr: "عنوان IP واجهة الراوتر في نفس شبكة الإدارة (مثل 192.168.3.1)" },
    ],
    expectedOutputAr: "ينجح اتصال Ping و SSH بالسويتش من أي شبكة فرعية أخرى وليس من نفس الـ LAN فقط.",
    examTipAr: "مهم جداً: بيتكتب في Global Config Mode مش جوه interface vlan 99!",
    pageRef: 25,
  },
  {
    id: "u18_l2_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l2",
    category: "verify",
    prompt: "SW1#",
    command: "show ip interface brief",
    syntax: "Switch# show ip interface brief",
    mode: "Privileged EXEC",
    example: "SW1# show ip interface brief",
    explanationAr:
      "بيعرض جدول ملخص لكل واجهات الراوتر أو السويتش وعناوين الـ IP وحالة كل واجهة (Status / Protocol: up / up).",
    parts: [
      { token: "show ip interface brief", meaningAr: "عرض ملخص سريع للواجهات والـ IPs وحالتها (اختصاره sh ip int br)" },
    ],
    expectedOutputAr: "تتأكد من أن Vlan99 واخدة 192.168.3.2 وحالتها up / up.",
    expectedOutputCode: "Interface    IP-Address      OK? Method Status                Protocol\nVlan99       192.168.3.2     YES manual up                    up",
    pageRef: 25,
  },

  // =========================================================================
  // UNIT 18 — LESSON 4: Switch Port Security (pp. 44–54)
  // =========================================================================
  {
    id: "u18_l4_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "troubleshoot",
    prompt: "SW1#",
    command: "show interfaces <if> switchport",
    syntax: "Switch# show interfaces <interface> switchport",
    mode: "Privileged EXEC",
    example: "SW1# show interfaces e0/0 switchport",
    explanationAr:
      "بيكشف وضع البورت الإداري والتشغيلي (هل هو dynamic auto/desirable ولا static access) — مهم لما يظهر خطأ إن البورت ديناميكي ورافض Port Security.",
    parts: [
      { token: "show interfaces <if>", meaningAr: "تحديد البورت المطلوب فحصه (مثل e0/0)" },
      { token: "switchport", meaningAr: "عرض تفاصيل الطبقة الثانية (Administrative Mode و Operational Mode)" },
    ],
    expectedOutputAr: "يُظهر Administrative Mode: dynamic desirable قبل التحويل، ثم static access بعد switchport mode access.",
    pageRef: 45,
  },
  {
    id: "u18_l4_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "config",
    prompt: "SW1(config-if)#",
    command: "switchport mode access",
    syntax: "Switch(config-if)# switchport mode access",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport mode access",
    explanationAr:
      "بيحوّل البورت لوضع Static Access إجبارياً؛ لأن Port Security بيرفض يشتغل على بورت في وضع dynamic auto أو dynamic desirable.",
    parts: [
      { token: "switchport mode", meaningAr: "تحديد وضع عمل بورت السويتش" },
      { token: "access", meaningAr: "تثبيته كبورت مستخدم نهائي (Static Access) لإلغاء الوضع الديناميكي" },
    ],
    expectedOutputAr: "يصبح البورت جاهزاً لقبول أمر switchport port-security بدون رسالة Command rejected.",
    examTipAr: "أول أمر إجباري قبل switchport port-security وإلا هيرفض الأمر برسالة dynamic port!",
    pageRef: 46,
  },
  {
    id: "u18_l4_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "switchport port-security",
    syntax: "Switch(config-if)# switchport port-security",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security",
    explanationAr:
      "بيفعّل ميزة Port Security على البورت بالإعدادات الافتراضية (أقصى عدد MAC = 1، ووضع المخالفة = Shutdown).",
    parts: [
      { token: "switchport port-security", meaningAr: "تشغيل الحماية على البورت للتحكم في الأجهزة عبر عنوان MAC المصدر" },
    ],
    expectedOutputAr: "يتحول Port Security من Disabled إلى Enabled وتصبح الحالة Secure-up.",
    examTipAr: "القيم الافتراضية عند التفعيل: Maximum MAC = 1 و Violation Mode = Shutdown.",
    pageRef: 46,
  },
  {
    id: "u18_l4_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "switchport port-security maximum",
    syntax: "Switch(config-if)# switchport port-security maximum <count>",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security maximum 2",
    explanationAr:
      "بيحدد أقصى عدد عناوين MAC مسموح بيها على البورت الواحد (مثلاً 2 لو فيه PC متوصل عبر IP Phone) لمنع هجمات MAC Flooding و DHCP Starvation.",
    parts: [
      { token: "switchport port-security", meaningAr: "ضبط خيارات Port Security على البورت" },
      { token: "maximum <count>", meaningAr: "الحد الأقصى لعناوين MAC المسموحة (الافتراضي 1؛ مثلاً 2 لـ PC + IP Phone)" },
    ],
    expectedOutputAr: "يسمح البورت بتعلم حتى العدد المحدد فقط، وأي MAC إضافي يُعتبر مخالفة.",
    pageRef: 54,
  },
  {
    id: "u18_l4_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "switchport port-security mac-address sticky",
    syntax: "Switch(config-if)# switchport port-security mac-address sticky",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security mac-address sticky",
    explanationAr:
      "بيخلّي السويتش يتعلم عناوين الـ MAC الآمنة تلقائياً من أول Frame ويكتبها في الـ running-config من غير ما تكتبها بإيدك.",
    parts: [
      { token: "mac-address", meaningAr: "ضبط طريقة تسجيل عناوين MAC المصرح بها" },
      { token: "sticky", meaningAr: "التعلم التلقائي واللصق داخل running-config" },
    ],
    expectedOutputAr: "يظهر عنوان MAC الجهاز تلقائياً تحت البورت في show running-config.",
    examTipAr: "العناوين الـ Sticky بتتحفظ في running-config بس — لازم تعمل write memory عشان متضيعش بعد الريستارت!",
    pageRef: 53,
  },
  {
    id: "u18_l4_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "switchport port-security violation",
    syntax: "Switch(config-if)# switchport port-security violation {shutdown | restrict | protect}",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security violation restrict",
    explanationAr:
      "بيحدد تصرف السويتش عند حدوث مخالفة: shutdown (افتراضي: يقفل البورت err-disabled)، restrict (يرمي المخالف ويبعت Syslog ويزود العداد والبورت شغال)، protect (يرمي المخالف بصمت بدون Log أو عداد).",
    parts: [
      { token: "violation shutdown", meaningAr: "الافتراضي — يغلق البورت في حالة err-disabled + Log + عداد" },
      { token: "violation restrict", meaningAr: "يرمي حزم المخالف + يرسل Syslog + يزيد العداد دون إغلاق البورت" },
      { token: "violation protect", meaningAr: "يرمي حزم المخالف بصمت (بدون Log وبدون زيادة عداد)" },
    ],
    expectedOutputAr: "يتغير Violation Mode داخل مخرجات show port-security interface.",
    examTipAr: "restrict هو الأفضل للـ Troubleshooting لأنه بيعدّ المخالفات ويبعت Syslog من غير ما يفصل البورت.",
    pageRef: 53,
  },
  {
    id: "u18_l4_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "verify",
    prompt: "SW1#",
    command: "show port-security interface",
    syntax: "Switch# show port-security interface <interface>",
    mode: "Privileged EXEC",
    example: "SW1# show port-security interface e0/0",
    explanationAr:
      "أهم أمر للفحص — بيعرض حالة البورت (Secure-up أو Secure-shutdown)، وضع المخالفة، أقصى عدد MACs، عدّاد المخالفات، وآخر MAC اتعلمه البورت.",
    parts: [
      { token: "show port-security interface", meaningAr: "عرض التقرير الكامل لإعدادات وحالة Port Security" },
      { token: "<interface>", meaningAr: "رقم البورت مثل e0/0" },
    ],
    expectedOutputAr: "يعرض Port Security: Enabled و Port Status و Violation Mode و Security Violation Count.",
    expectedOutputCode: "Port Security              : Enabled\nPort Status                : Secure-up\nViolation Mode             : Restrict\nMaximum MAC Addresses      : 2\nSticky MAC Addresses       : 2\nSecurity Violation Count   : 0",
    pageRef: 46,
  },
  {
    id: "u18_l4_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "verify",
    prompt: "SW1#",
    command: "show interface status",
    syntax: "Switch# show interface status",
    mode: "Privileged EXEC",
    example: "SW1# show interface status",
    explanationAr:
      "بيكشف بسرعة حالة كل بورتات السويتش وبيظهر كلمة err-disabled لو البورت وقع نتيجة مخالفة Port Security.",
    parts: [
      { token: "show interface status", meaningAr: "جدول مختصر لحالة جميع منافذ السويتش (connected / notconnect / err-disabled)" },
    ],
    expectedOutputAr: "عند مخالفة Shutdown يظهر في عمود Status كلمة err-disabled.",
    expectedOutputCode: "Port      Name   Status       Vlan   Duplex  Speed Type\nEt0/0            err-disabled 1      auto    auto  unknown",
    pageRef: 48,
  },
  {
    id: "u18_l4_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "troubleshoot",
    prompt: "SW1(config-if)#",
    command: "shutdown / no shutdown",
    syntax: "Switch(config-if)# shutdown\nSwitch(config-if)# no shutdown",
    mode: "Interface Config",
    example: "SW1(config-if)# shutdown\nSW1(config-if)# no shutdown",
    explanationAr:
      "الاستعادة اليدوية لبورت وقع في حالة err-disabled — لازم الأول تفصل الجهاز المخالف وبعدين تقفل البورت وتفتحه تاني.",
    parts: [
      { token: "shutdown", meaningAr: "إغلاق البورت إدارياً لمسح حالة الخطأ err-disabled" },
      { token: "no shutdown", meaningAr: "إعادة تشغيل البورت ليرجع إلى connected / Secure-up" },
    ],
    expectedOutputAr: "يرجع البورت للعمل بشكل طبيعي بعد توصيل الجهاز المصرح به.",
    pageRef: 49,
  },
  {
    id: "u18_l4_cmd_10",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "troubleshoot",
    prompt: "SW1(config)#",
    command: "errdisable recovery cause psecure-violation",
    syntax: "Switch(config)# errdisable recovery cause psecure-violation",
    mode: "Global Config",
    example: "SW1(config)# errdisable recovery cause psecure-violation",
    explanationAr:
      "بيفعّل الاستعادة التلقائية للبورتات اللي وقعت بسبب مخالفة Port Security بعد انتهاء المؤقت (الافتراضي 300 ثانية = 5 دقائق).",
    parts: [
      { token: "errdisable recovery cause", meaningAr: "تفعيل الاستعادة التلقائية لسبب محدد من أسباب err-disabled" },
      { token: "psecure-violation", meaningAr: "السبب الخاص بمخالفات Switch Port Security" },
    ],
    expectedOutputAr: "تتغير حالة psecure-violation في show errdisable recovery إلى Enabled.",
    pageRef: 51,
  },
  {
    id: "u18_l4_cmd_11",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "troubleshoot",
    prompt: "SW1(config)#",
    command: "errdisable recovery interval",
    syntax: "Switch(config)# errdisable recovery interval <seconds>",
    mode: "Global Config",
    example: "SW1(config)# errdisable recovery interval 180",
    explanationAr:
      "بيغيّر مدة الانتظار بالثواني قبل ما البورت يرجع يشتغل تلقائياً (مثلاً 180 ثانية بدل الافتراضي 300 ثانية).",
    parts: [
      { token: "errdisable recovery interval", meaningAr: "تعديل مؤقت الانتظار قبل الاستعادة التلقائية" },
      { token: "<seconds>", meaningAr: "المدة بالثواني (مثل 180 ثانية = 3 دقائق)" },
    ],
    expectedOutputAr: "يعيد السويتش تشغيل البورت تلقائياً بعد 180 ثانية من إزالة المخالفة.",
    pageRef: 51,
  },
  {
    id: "u18_l4_cmd_12",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "verify",
    prompt: "SW1#",
    command: "show errdisable recovery",
    syntax: "Switch# show errdisable recovery",
    mode: "Privileged EXEC",
    example: "SW1# show errdisable recovery",
    explanationAr:
      "بيعرض كل أسباب الـ err-disabled وهل الاستعادة التلقائية مفعّلة ولا لأ ومقدار التايمر (ملاحظة الكتاب: لا يعمل في Packet Tracer).",
    parts: [
      { token: "show errdisable recovery", meaningAr: "عرض جدول أسباب الـ err-disabled وقيمة Timer interval" },
    ],
    expectedOutputAr: "يُظهر سطر psecure-violation: Enabled و Timer interval: 180 seconds.",
    pageRef: 50,
  },
  {
    id: "u18_l4_cmd_13",
    unitNumber: 18,
    lessonId: "u18_l4",
    category: "config",
    prompt: "SW1#",
    command: "write memory",
    syntax: "Switch# write memory   (أو copy running-config startup-config)",
    mode: "Privileged EXEC",
    example: "SW1# write memory",
    explanationAr:
      "بيحفظ الإعدادات (وخصوصاً عناوين Sticky MAC) من الـ running-config إلى الـ startup-config (NVRAM) عشان متتمسحش لما السويتش يعيد التشغيل.",
    parts: [
      { token: "write memory", meaningAr: "نسخ الإعدادات النشطة للذاكرة الدائمة (مرادفه copy running-config startup-config)" },
    ],
    expectedOutputAr: "تظهر رسالة Building configuration... [OK].",
    pageRef: 53,
  },

  // =========================================================================
  // UNIT 18 — LESSON 5: DHCP Snooping & Dynamic ARP Inspection (DAI) (pp. 68–74)
  // =========================================================================
  {
    id: "u18_l5_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "security",
    prompt: "SW1(config)#",
    command: "ip dhcp snooping",
    syntax: "Switch(config)# ip dhcp snooping",
    mode: "Global Config",
    example: "SW1(config)# ip dhcp snooping",
    explanationAr:
      "أمر إجباري بيفعّل ميزة DHCP Snooping بشكل عام على السويتش كله لمنع هجمات DHCP Poisoning و DHCP Starvation، ويعتبر كل البورتات Untrusted افتراضياً.",
    parts: [
      { token: "ip dhcp snooping", meaningAr: "التفعيل العالمي لفحص رسائل DHCP على السويتش" },
    ],
    expectedOutputAr: "يبدأ السويتش برفض رسائل OFFER/ACK/NAK على أي بورت Untrusted.",
    examTipAr: "الأمر ده إجباري مش اختياري — بدون تفعيله عالمياً أمر الـ VLAN لوحده مش هيشتغل!",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "security",
    prompt: "SW1(config)#",
    command: "ip dhcp snooping vlan",
    syntax: "Switch(config)# ip dhcp snooping vlan <vlan-id>",
    mode: "Global Config",
    example: "SW1(config)# ip dhcp snooping vlan 1",
    explanationAr:
      "بيفعّل DHCP Snooping على VLAN معيّنة (أو قائمة VLANs) بعد تفعيله عالمياً عشان يبدأ يبني جدول الـ Binding لها.",
    parts: [
      { token: "ip dhcp snooping vlan", meaningAr: "تحديد الـ VLANs المشمولة بالحماية" },
      { token: "<vlan-id>", meaningAr: "رقم الـ VLAN (مثل 1 أو 10)" },
    ],
    expectedOutputAr: "تبدأ مراقبة رسائل DHCP وتسجيل العناوين الممنوحة في الـ VLAN المحددة.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "troubleshoot",
    prompt: "SW1(config)#",
    command: "no ip dhcp snooping information option",
    syntax: "Switch(config)# no ip dhcp snooping information option",
    mode: "Global Config",
    example: "SW1(config)# no ip dhcp snooping information option",
    explanationAr:
      "بيوقف إضافة Option 82 لرسائل DHCP لما يكون سيرفر الـ DHCP والعملاء في نفس الشبكة (لو سيبته شغال الراوتر أحياناً بيرفض الطلبات).",
    parts: [
      { token: "no", meaningAr: "تعطيل (Disable) الميزة الافتراضية" },
      { token: "ip dhcp snooping information option", meaningAr: "إضافة خيار Option 82 (معلومات البورت والسويتش) لرسائل DHCP" },
    ],
    expectedOutputAr: "يستجيب راوتر DHCP للأجهزة بشكل طبيعي بدون إسقاط رسائل Discover.",
    examTipAr: "خدعة امتحان: الأمر ده بيـ Disable Option 82 مش بيعمله Enable!",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "ip dhcp snooping trust",
    syntax: "Switch(config-if)# ip dhcp snooping trust",
    mode: "Interface Config",
    example: "SW1(config-if)# ip dhcp snooping trust",
    explanationAr:
      "بيخلي بورت الـ Uplink المتوصل بالـ DHCP Server الشرعي أو بالـ Relay Agent موثوق (Trusted)؛ لأن كل البورتات بتكون Untrusted افتراضياً.",
    parts: [
      { token: "ip dhcp snooping trust", meaningAr: "تحديد البورت كمصدر موثوق لرسائل سيرفر DHCP (OFFER/ACK/NAK)" },
    ],
    expectedOutputAr: "تسمح السويتش بمرور عروض الـ DHCP القادمة من السيرفر الرسمي فقط عبر هذا البورت.",
    examTipAr: "أي بورت متوصل بـ PCs (أو متجه ناحية المستخدمين) يفضل Untrusted — والـ Trust بس للـ Uplink نحو السيرفر الحقيقي.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "ip dhcp snooping limit rate",
    syntax: "Switch(config-if)# ip dhcp snooping limit rate <pps>",
    mode: "Interface Config",
    example: "SW1(config-if)# ip dhcp snooping limit rate 15",
    explanationAr:
      "أمر اختياري على البورتات الـ Untrusted بيحدد أقصى عدد رسائل DHCP في الثانية الواحدة للحد من هجوم DHCP Starvation.",
    parts: [
      { token: "limit rate", meaningAr: "تحديد سقف لسرعة استقبال حزم DHCP" },
      { token: "<pps>", meaningAr: "عدد حزم DHCP المسموح بها في الثانية (Packets Per Second مثل 15)" },
    ],
    expectedOutputAr: "إذا تجاوز الجهاز المعدل المحدد يوضع البورت في حالة err-disabled.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "config",
    prompt: "R1(config)#",
    command: "ip dhcp pool",
    syntax: "Router(config)# ip dhcp pool <pool-name>\n  network <net> <mask>\n  default-router <gw-ip>\n  dns-server <dns-ip>\n  lease <days>",
    mode: "DHCP Config",
    example: "R1(config)# ip dhcp pool weschools\nR1(dhcp-config)# network 192.168.10.0 255.255.255.0\nR1(dhcp-config)# default-router 192.168.10.1\nR1(dhcp-config)# dns-server 8.8.8.8\nR1(dhcp-config)# lease 1",
    explanationAr:
      "بيحوّل الراوتر لسيرفر DHCP بيوزع IPs و Default Gateway و DNS ومدة إيجار (Lease) تلقائياً على أجهزة الشبكة.",
    parts: [
      { token: "ip dhcp pool <name>", meaningAr: "إنشاء حوض توزيع IPs باسم مميز (مثل weschools)" },
      { token: "network <net> <mask>", meaningAr: "تحديد الشبكة التي سيوزع منها السيرفر" },
      { token: "default-router <ip>", meaningAr: "عنوان البوابة الافتراضية التي ستصل للأجهزة" },
      { token: "dns-server <ip>", meaningAr: "عنوان سيرفر الـ DNS (مثل 8.8.8.8)" },
      { token: "lease <days>", meaningAr: "مدة احتفاظ الجهاز بالـ IP قبل التجديد (مثل يوم واحد)" },
    ],
    expectedOutputAr: "تحصل الأجهزة PC1/PC2/PC3 تلقائياً على عناوين بدءاً من 192.168.10.11.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "config",
    prompt: "R1(config)#",
    command: "ip dhcp excluded-address",
    syntax: "Router(config)# ip dhcp excluded-address <low-ip> [high-ip]",
    mode: "Global Config",
    example: "R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.10",
    explanationAr:
      "بيستثني نطاق IPs محجوزة للراوترات والسويتشات والسيرفرات عشان سيرفر الـ DHCP ما يوزعهاش للأجهزة ويمنع تعارض الـ IPs.",
    parts: [
      { token: "ip dhcp excluded-address", meaningAr: "حجز عناوين خارج نطاق التوزيع التلقائي" },
      { token: "<low-ip> [high-ip]", meaningAr: "بداية ونهاية العناوين المستثناة (مثل .1 إلى .10)" },
    ],
    expectedOutputAr: "يبدأ التوزيع من العنوان التالي مباشرة (192.168.10.11).",
    examTipAr: "بيتكتب في Global Config Mode مش جوه الـ dhcp-config!",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "verify",
    prompt: "SW1#",
    command: "show ip dhcp snooping binding",
    syntax: "Switch# show ip dhcp snooping binding",
    mode: "Privileged EXEC",
    example: "SW1# show ip dhcp snooping binding",
    explanationAr:
      "بيعرض جدول الـ DHCP Snooping Binding Table اللي فيه كل MAC مع الـ IP اللي خده والبورت والـ VLAN والمدة — وهو الجدول اللي بيعتمد عليه DAI.",
    parts: [
      { token: "show ip dhcp snooping binding", meaningAr: "عرض جدول ربط العناوين الشرعية (MAC <-> IP <-> VLAN <-> Interface)" },
    ],
    expectedOutputAr: "يعرض صف لكل جهاز أخذ IP عبر DHCP (MAC، IP، Lease، Type، VLAN، Interface).",
    expectedOutputCode: "MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface\n00:50:79:66:68:01   192.168.10.11    86340       dhcp-snooping  1     Ethernet0/1",
    pageRef: 70,
  },
  {
    id: "u18_l5_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "security",
    prompt: "SW1(config)#",
    command: "ip arp inspection vlan",
    syntax: "Switch(config)# ip arp inspection vlan <vlan-id>",
    mode: "Global Config",
    example: "SW1(config)# ip arp inspection vlan 1",
    explanationAr:
      "بيفعّل Dynamic ARP Inspection (DAI) على الـ VLAN لمنع ARP Spoofing وهجمات Man-in-the-Middle بمقارنة رسائل ARP بجدول DHCP Snooping.",
    parts: [
      { token: "ip arp inspection", meaningAr: "تشغيل فحص ARP الديناميكي (DAI)" },
      { token: "vlan <vlan-id>", meaningAr: "رقم الـ VLAN المطلوب حمايتها" },
    ],
    expectedOutputAr: "يُسقط السويتش أي رسالة ARP مزوّرة لا تطابق جدول DHCP Snooping Binding.",
    examTipAr: "لازم تفعل DHCP Snooping الأول وإلا DAI مش هيبقى عنده Binding Table يتحقق منه!",
    pageRef: 74,
  },
  {
    id: "u18_l5_cmd_10",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "security",
    prompt: "SW1(config-if)#",
    command: "ip arp inspection trust",
    syntax: "Switch(config-if)# ip arp inspection trust",
    mode: "Interface Config",
    example: "SW1(config-if)# ip arp inspection trust",
    explanationAr:
      "بيخلي بورتات الـ Uplink المتصلة بالراوترات أو السويتشات الموثوقة Trusted في الـ DAI عشان تمرر ARP بدون فحص.",
    parts: [
      { token: "ip arp inspection trust", meaningAr: "استثناء بورت الـ Uplink الموثوق من فحص DAI (باقي البورتات تظل Untrusted)" },
    ],
    expectedOutputAr: "تظهر حالة البورت Trusted في مخرجات show ip arp inspection interfaces.",
    pageRef: 74,
  },
  {
    id: "u18_l5_cmd_11",
    unitNumber: 18,
    lessonId: "u18_l5",
    category: "verify",
    prompt: "SW1#",
    command: "show ip arp inspection interfaces",
    syntax: "Switch# show ip arp inspection interfaces",
    mode: "Privileged EXEC",
    example: "SW1# show ip arp inspection interfaces",
    explanationAr:
      "بيعرض كل بورتات السويتش ومين فيهم Trusted ومين Untrusted في إعدادات الـ DAI مع حد السرعة (Rate).",
    parts: [
      { token: "show ip arp inspection interfaces", meaningAr: "جدول حالة الثقة (Trust State) لكل بورت في DAI" },
    ],
    expectedOutputAr: "تتأكد أن بورت الـ Uplink فقط هو Trusted وبورتات الأجهزة Untrusted.",
    expectedOutputCode: "Interface        Trust State     Rate (pps)    Burst Interval\nEt0/0            Trusted         None          N/A\nEt0/1            Untrusted       15            1",
    pageRef: 74,
  },

  // =========================================================================
  // UNIT 19 — LESSON 1: Passive Reconnaissance & DNS/Whois (pp. 13–16)
  // =========================================================================
  {
    id: "u19_l1_cmd_01",
    unitNumber: 19,
    lessonId: "u19_l1",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "dnsrecon -d <domain>",
    syntax: "dnsrecon -d <domain>",
    mode: "Kali Linux",
    example: "dnsrecon -d h4cker.org",
    explanationAr:
      "أداة في Kali Linux لجمع سجلات الـ DNS (مثل A و NS و SOA و DNSSEC) والـ Subdomains وعناوين الـ IP الخاصة بالدومين ضمن الاستطلاع السلبي.",
    parts: [
      { token: "dnsrecon", meaningAr: "أداة فحص واستكشاف سجلات DNS على Kali Linux" },
      { token: "-d <domain>", meaningAr: "تحديد اسم النطاق الهدف (Domain مثل h4cker.org)" },
    ],
    expectedOutputAr: "تطبع سجلات SOA و NS و A/AAAA و MX المرتبطة بالدومين وعناوين الـ IP الخاصة بها.",
    expectedOutputCode: "[*] Performing General Enumeration of Domain: h4cker.org\n[+] A h4cker.org 185.199.108.153\n[+] NS ns1.example.com ...",
    pageRef: 13,
  },
  {
    id: "u19_l1_cmd_02",
    unitNumber: 19,
    lessonId: "u19_l1",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "dig <domain>",
    syntax: "dig <domain>",
    mode: "Kali Linux",
    example: "dig h4cker.org",
    explanationAr:
      "بيستعلم عن تفاصيل DNS للدومين ويوضح إزاي الموقع بيحوّل اسم الدومين لعنوان IP في قسم ANSWER SECTION.",
    parts: [
      { token: "dig", meaningAr: "أداة Domain Information Groper للاستعلام الدقيق عن سجلات DNS" },
      { token: "<domain>", meaningAr: "اسم الموقع المطلوب فحص سجله" },
    ],
    expectedOutputAr: "يعرض قسم ANSWER SECTION وفيه سجلات A (عناوين الـ IPv4 للموقع).",
    pageRef: 14,
  },
  {
    id: "u19_l1_cmd_03",
    unitNumber: 19,
    lessonId: "u19_l1",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "dig <domain> mx",
    syntax: "dig <domain> mx",
    mode: "Kali Linux",
    example: "dig h4cker.org mx",
    explanationAr:
      "بيجيب سجلات Mail Exchanger (MX) يعني سيرفرات البريد الإلكتروني المسؤولة عن استقبال وإرسال إيميلات الدومين.",
    parts: [
      { token: "dig <domain>", meaningAr: "استعلام DNS للنطاق المحدد" },
      { token: "mx", meaningAr: "تخصيص البحث لسجلات سيرفرات الإيميل (Mail Exchanger) فقط" },
    ],
    expectedOutputAr: "يعرض أسماء سيرفرات البريد الإلكتروني وأولوية كل سيرفر.",
    examTipAr: "سؤال متكرر في البنك: إيه الأمر اللي يجيب سيرفرات الإيميل؟ الإجابة: dig <domain> mx.",
    pageRef: 14,
  },
  {
    id: "u19_l1_cmd_04",
    unitNumber: 19,
    lessonId: "u19_l1",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "whois <domain>",
    syntax: "whois <domain>",
    mode: "Kali Linux",
    example: "whois h4cker.org\nwhois tesla.com",
    explanationAr:
      "بيكشف بيانات ملكية الدومين وتاريخ التسجيل والتفاصيل الإدارية والفنية (أو بيانات شركة التسجيل Registrar لو المالك مفعّل حماية الخصوصية).",
    parts: [
      { token: "whois", meaningAr: "الاستعلام من قواعد بيانات تسجيل النطاقات العامة" },
      { token: "<domain>", meaningAr: "اسم النطاق (مثل h4cker.org أو tesla.com)" },
    ],
    expectedOutputAr: "يعرض Registrar و Creation Date و Name Servers وبيانات المالك إن لم تكن مخفية.",
    examTipAr: "تذكّر سؤال صح وغلط: Whois مش دايماً بيكشف اسم المالك الحقيقي لو مفعّل Privacy Protection!",
    pageRef: 14,
  },
  {
    id: "u19_l1_cmd_05",
    unitNumber: 19,
    lessonId: "u19_l1",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "nslookup / host",
    syntax: "nslookup <domain>   |   host <domain>",
    mode: "Kali Linux",
    example: "nslookup h4cker.org\nhost h4cker.org",
    explanationAr:
      "أدوات DNS أساسية وسريعة للاستعلام عن عناوين الـ IP وسجلات الدومينات (nslookup تعمل على ويندوز ولينكس، و host على لينكس).",
    parts: [
      { token: "nslookup <domain>", meaningAr: "استعلام سريع عن الـ IP الخاص باسم النطاق" },
      { token: "host <domain>", meaningAr: "أمر لينكس مختصر لعرض عناوين IP وسجلات البريد للنطاق" },
    ],
    expectedOutputAr: "يطبع عنوان الـ IPv4/IPv6 المقابل لاسم الدومين فوراً.",
    pageRef: 13,
  },

  // =========================================================================
  // UNIT 19 — LESSON 2: Active Reconnaissance & Nmap Scanning (pp. 21–25)
  // =========================================================================
  {
    id: "u19_l2_cmd_01",
    unitNumber: 19,
    lessonId: "u19_l2",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "nmap -sn <subnet>",
    syntax: "nmap -sn <network/cidr>",
    mode: "Kali Linux",
    example: "nmap -sn 10.6.6.0/24",
    explanationAr:
      "Host Discovery Scan (فحص اكتشاف الأجهزة النشطة) — بيبعت ICMP Ping Sweep لمعرفة الأجهزة الشغالة على الشبكة بسرعة بدون فحص كامل للمنافذ.",
    parts: [
      { token: "nmap", meaningAr: "أداة فحص الشبكات والمنافذ الشهيرة (Network Mapper)" },
      { token: "-sn", meaningAr: "اكتشاف الأجهزة الشغالة فقط بدون فحص المنافذ (No Port Scan / Ping Scan)" },
      { token: "<network/cidr>", meaningAr: "نطاق الشبكة المطلوب مسحها مثل 10.6.6.0/24" },
    ],
    expectedOutputAr: "يعرض قائمة عناوين الـ IP النشطة برسالة Host is up.",
    expectedOutputCode: "Nmap scan report for 10.6.6.1\nHost is up (0.0012s latency).\nNmap done: 256 IP addresses (4 hosts up) scanned",
    examTipAr: "لو جهاز شغال ومظهرش في -sn فغالباً الجدار الناري بتاعه مانع رسائل ICMP.",
    pageRef: 23,
  },
  {
    id: "u19_l2_cmd_02",
    unitNumber: 19,
    lessonId: "u19_l2",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "nmap -sT <target>",
    syntax: "nmap -sT <target-ip>",
    mode: "Kali Linux",
    example: "nmap -sT 172.17.0.2",
    explanationAr:
      "TCP Connect Scan — بيكمّل الـ TCP 3-Way Handshake بالكامل؛ وهو الافتراضي لما متكونش عندك صلاحية إرسال Raw Packets، بس بيزود الترافيك وسهل الـ IDS يكشفه.",
    parts: [
      { token: "-sT", meaningAr: "فحص TCP كامل (Full TCP Connect 3-Way Handshake — لا يحتاج root)" },
      { token: "<target-ip>", meaningAr: "عنوان الجهاز الهدف مثل 172.17.0.2" },
    ],
    expectedOutputAr: "يعرض جدول PORT / STATE / SERVICE للمنافذ المفتوحة مثل 21/tcp ftp و 80/tcp http.",
    expectedOutputCode: "PORT   STATE SERVICE\n21/tcp open  ftp\n80/tcp open  http",
    pageRef: 24,
  },
  {
    id: "u19_l2_cmd_03",
    unitNumber: 19,
    lessonId: "u19_l2",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "sudo nmap -sU <target>",
    syntax: "sudo nmap -sU <target-ip>",
    mode: "Kali Linux",
    example: "sudo nmap -sU 172.17.0.2",
    explanationAr:
      "UDP Scan — لفحص خدمات UDP زي DNS و SNMP و DHCP. يتطلب صلاحيات Root (sudo)؛ لو رد ICMP Port Unreachable يبقى Closed، ولو مفيش رد يبقى open|filtered.",
    parts: [
      { token: "sudo", meaningAr: "تشغيل بصلاحية Root (إجباري لفحص UDP و SYN)" },
      { token: "-sU", meaningAr: "فحص منافذ بروتوكول UDP" },
      { token: "<target-ip>", meaningAr: "عنوان الهدف مثل 172.17.0.2" },
    ],
    expectedOutputAr: "يعرض حالة منافذ UDP مثل 53/udp open|filtered domain أو closed.",
    examTipAr: "تذكّر دايماً: -sU محتاج sudo/root، والرد ICMP port unreachable معناه المنفذ مقفول.",
    pageRef: 24,
  },
  {
    id: "u19_l2_cmd_04",
    unitNumber: 19,
    lessonId: "u19_l2",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "sudo nmap -sS <target>",
    syntax: "sudo nmap -sS <target-ip>",
    mode: "Kali Linux",
    example: "sudo nmap -sS 172.17.0.2",
    explanationAr:
      "SYN Scan (Half-Open Scanning) — بيبعت حزمة SYN بس بدون إكمال الـ Handshake: لو رد SYN/ACK يبقى Open، لو RST يبقى Closed، لو مفيش رد يبقى Filtered.",
    parts: [
      { token: "sudo", meaningAr: "صلاحية Root لإرسال حزم Raw SYN" },
      { token: "-sS", meaningAr: "فحص نصف مفتوح (Half-Open SYN Scan — أسرع وأهدأ من -sT)" },
    ],
    expectedOutputAr: "SYN/ACK = Open | RST = Closed | No Reply = Filtered (محجوب بـ Firewall).",
    pageRef: 21,
  },
  {
    id: "u19_l2_cmd_05",
    unitNumber: 19,
    lessonId: "u19_l2",
    category: "recon",
    prompt: "kali@kali:~$",
    command: "nmap -sV -p <port> <target>",
    syntax: "nmap -sV -p <port> <target-ip>",
    mode: "Kali Linux",
    example: "nmap -sV -p 80 172.17.0.2",
    explanationAr:
      "Version Detection Scan — بيكتشف اسم وإصدار الخدمة (Service & Version) الشغالة على منفذ معيّن (مثلاً بورت 80 للويب أو 21 للـ FTP) لمعرفة هل الإصدار قديم وبه ثغرات أم لا.",
    parts: [
      { token: "-sV", meaningAr: "اكتشاف اسم وإصدار البرنامج/الخدمة على المنفذ المفتوح" },
      { token: "-p <port>", meaningAr: "تحديد منفذ بعينه (مثل -p 80 أو -p 21)" },
      { token: "<target-ip>", meaningAr: "عنوان الجهاز الهدف" },
    ],
    expectedOutputAr: "يضيف عمود VERSION ويظهر اسم السيرفر وإصداره مثل Apache httpd 2.4.x.",
    pageRef: 23,
  },

  // =========================================================================
  // UNIT 20 — LESSON 1: Static NAT Configuration & Verification (pp. 11–16)
  // =========================================================================
  {
    id: "u20_l1_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l1",
    category: "config",
    prompt: "NAT_Router(config-if)#",
    command: "ip nat inside",
    syntax: "Router(config-if)# ip nat inside",
    mode: "Interface Config",
    example: "NAT_Router(config)# interface GigabitEthernet 0/0\nNAT_Router(config-if)# ip nat inside",
    explanationAr:
      "بيحدّد الواجهة المتصلة بالشبكة الداخلية الخاصة (Private LAN) — أول خطوة إجبارية ومشتركة في كل أنواع الـ NAT (Static / Dynamic / PAT).",
    parts: [
      { token: "ip nat inside", meaningAr: "تعريف الواجهة كمدخل للشبكة الداخلية الخاصة (192.168.1.0/24)" },
    ],
    expectedOutputAr: "تظهر الواجهة تحت بند Inside interfaces في مخرجات show ip nat statistics.",
    pageRef: 11,
  },
  {
    id: "u20_l1_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l1",
    category: "config",
    prompt: "NAT_Router(config-if)#",
    command: "ip nat outside",
    syntax: "Router(config-if)# ip nat outside",
    mode: "Interface Config",
    example: "NAT_Router(config)# interface GigabitEthernet 0/1\nNAT_Router(config-if)# ip nat outside",
    explanationAr:
      "بيحدّد الواجهة المواجهة للإنترنت أو الشبكة الخارجية العامة (WAN / ISP).",
    parts: [
      { token: "ip nat outside", meaningAr: "تعريف الواجهة كمخرج للشبكة العامة (الإنترنت / ISP)" },
    ],
    expectedOutputAr: "تظهر الواجهة تحت بند Outside interfaces في مخرجات show ip nat statistics.",
    examTipAr: "نسيان ip nat outside على واجهة الـ WAN من أشهر أعطال الامتحان!",
    pageRef: 11,
  },
  {
    id: "u20_l1_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l1",
    category: "config",
    prompt: "NAT_Router(config)#",
    command: "ip nat inside source static",
    syntax: "Router(config)# ip nat inside source static <inside-local> <inside-global>",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat inside source static 192.168.1.3 200.1.1.100",
    explanationAr:
      "بيعمل ربط دائم 1-to-1 بين عنوان IP خاص (Inside Local أولاً) وعنوان IP عام (Inside Global ثانياً) بدون الحاجة لـ ACL أو Pool.",
    parts: [
      { token: "ip nat inside source static", meaningAr: "ترجمة ثابتة دائمة لعنوان المصدر الداخلي" },
      { token: "<inside-local>", meaningAr: "عنوان الـ IP الخاص الداخلي (مثل 192.168.1.3)" },
      { token: "<inside-global>", meaningAr: "عنوان الـ IP العام المقابل له على الإنترنت (مثل 200.1.1.100)" },
    ],
    expectedOutputAr: "يُضاف سطر دائم في جدول show ip nat translations ويستطيع PC1 عمل Ping على 8.8.8.8.",
    examTipAr: "الترتيب مهم جداً: الـ Private IP الأول وبعدين الـ Public IP!",
    pageRef: 11,
  },
  {
    id: "u20_l1_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l1",
    category: "verify",
    prompt: "NAT_Router#",
    command: "show ip nat translations",
    syntax: "Router# show ip nat translations",
    mode: "Privileged EXEC",
    example: "NAT_Router# show ip nat translations",
    explanationAr:
      "بيعرض جدول ترجمة الـ NAT الحالي بكل الأعمدة الأربعة: Inside Global و Inside Local و Outside Local و Outside Global (ومعها أرقام البورتات في حالة PAT).",
    parts: [
      { token: "show ip nat translations", meaningAr: "عرض جدول التحويلات النشطة والثابتة في الـ NAT" },
    ],
    expectedOutputAr: "يوضح كل عنوان داخلي خاص وما يقابله من عنوان عام (والبورت لو PAT).",
    expectedOutputCode: "Pro  Inside global      Inside local       Outside local      Outside global\nicmp 200.1.1.100:1      192.168.1.3:1      8.8.8.8:1          8.8.8.8:1\n---  200.1.1.100        192.168.1.3        ---                ---",
    pageRef: 15,
  },
  {
    id: "u20_l1_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l1",
    category: "verify",
    prompt: "NAT_Router#",
    command: "show ip nat statistics",
    syntax: "Router# show ip nat statistics",
    mode: "Privileged EXEC",
    example: "NAT_Router# show ip nat statistics",
    explanationAr:
      "بيعرض إحصائيات الـ NAT: عدد الترجمات النشطة، الواجهات المعرّفة كـ inside و outside، وعدّاد الـ Hits (عدد الباكيتات المترجمة) وبيانات الـ Pool.",
    parts: [
      { token: "show ip nat statistics", meaningAr: "عرض ملخص إحصائي لواجهات NAT وعدد الترجمات والـ Hits" },
    ],
    expectedOutputAr: "تتأكد من وجود Gig0/0 تحت Inside و Gig0/1 تحت Outside ومن زيادة عداد Hits.",
    expectedOutputCode: "Total active translations: 2 (1 static, 1 dynamic)\nOutside interfaces: GigabitEthernet0/1\nInside interfaces:  GigabitEthernet0/0\nHits: 4  Misses: 1",
    pageRef: 16,
  },
  {
    id: "u20_l1_cmd_06",
    unitNumber: 20,
    lessonId: "u20_l1",
    category: "verify",
    prompt: "NAT_Router#",
    command: "show ip route",
    syntax: "Router# show ip route",
    mode: "Privileged EXEC",
    example: "NAT_Router# show ip route",
    explanationAr:
      "بيعرض جدول التوجيه للتأكد إن فيه Default Route (S* 0.0.0.0/0) متجه للـ ISP وإن الراوترات الخارجية لا تعرف الشبكة الخاصة 192.168.1.0/24.",
    parts: [
      { token: "show ip route", meaningAr: "عرض جدول التوجيه (Routing Table) للراوتر" },
    ],
    expectedOutputAr: "يظهر مسار S* 0.0.0.0/0 عبر عنوان راوتر الـ ISP (200.1.1.253).",
    pageRef: 13,
  },

  // =========================================================================
  // UNIT 20 — LESSON 2: Dynamic NAT & PAT (NAT Overload) (pp. 21–29)
  // =========================================================================
  {
    id: "u20_l2_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l2",
    category: "config",
    prompt: "NAT_Router(config)#",
    command: "access-list <num> permit <net> <wildcard>",
    syntax: "Router(config)# access-list <1-99> permit <network> <wildcard-mask>",
    mode: "Global Config",
    example: "NAT_Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255",
    explanationAr:
      "بيحدّد أنهي عناوين IP داخلية مسموح لها تترجم في Dynamic NAT أو PAT (لا تُطبَّق على واجهة؛ تُربط بأمر NAT فقط).",
    parts: [
      { token: "access-list 1", meaningAr: "إنشاء Standard ACL برقم من 1 إلى 99" },
      { token: "permit 192.168.1.0", meaningAr: "السماح للشبكة الداخلية بالترجمة" },
      { token: "0.0.0.255", meaningAr: "قناع Wildcard Mask المقابل لـ /24 (عكس 255.255.255.0)" },
    ],
    expectedOutputAr: "يتم مطابقة أي جهاز داخل 192.168.1.0/24 للترجمة عند خروجه للإنترنت.",
    examTipAr: "لـ /24 الـ Wildcard Mask بيكون 0.0.0.255 (عكس الـ Subnet Mask).",
    pageRef: 22,
  },
  {
    id: "u20_l2_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l2",
    category: "config",
    prompt: "NAT_Router(config)#",
    command: "ip nat pool",
    syntax: "Router(config)# ip nat pool <name> <first-ip> <last-ip> {netmask <mask> | prefix-length <len>}",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat pool WE 200.1.1.100 200.1.1.150 netmask 255.255.255.0",
    explanationAr:
      "بينشئ حوض (Pool) من عناوين الـ Public IPs اللي الراوتر هيوزع منها تلقائياً ومؤقتاً في الـ Dynamic NAT (مثال الكتاب: 51 عنوان IP من .100 إلى .150).",
    parts: [
      { token: "ip nat pool <name>", meaningAr: "تسمية حوض العناوين العامة (مثل WE)" },
      { token: "<first-ip> <last-ip>", meaningAr: "أول وآخر IP عام في الحوض (200.1.1.100 إلى 200.1.1.150)" },
      { token: "netmask <mask>", meaningAr: "قناع الشبكة (أو يُستخدم بدلاً منه prefix-length 24)" },
    ],
    expectedOutputAr: "يجهز الحوض ليتم ربطه بالـ ACL؛ وإذا امتلأ بالكامل تُسقط حزم الأجهزة الإضافية (Pool Exhaustion).",
    pageRef: 22,
  },
  {
    id: "u20_l2_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l2",
    category: "config",
    prompt: "NAT_Router(config)#",
    command: "ip nat inside source list <acl> pool <name>",
    syntax: "Router(config)# ip nat inside source list <acl-num> pool <pool-name>",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat inside source list 1 pool WE",
    explanationAr:
      "بيربط قائمة الـ ACL بحوض العناوين العامة لتشغيل Dynamic NAT (تأكد إن رقم الـ ACL واسم الـ Pool مطابقين تماماً!).",
    parts: [
      { token: "list <acl-num>", meaningAr: "رقم الـ ACL التي تحدد الشبكة الداخلية (مثل 1)" },
      { token: "pool <pool-name>", meaningAr: "اسم حوض العناوين العامة (مثل WE — حساس لحالة الأحرف!)" },
    ],
    expectedOutputAr: "يختار الراوتر أول IP فاضي من الـ Pool لكل جهاز يرسل للإنترنت (ترجمة مؤقتة 1:1).",
    pageRef: 22,
  },
  {
    id: "u20_l2_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l2",
    category: "config",
    prompt: "NAT_Router(config)#",
    command: "ip nat inside source list <acl> interface <if> overload",
    syntax: "Router(config)# ip nat inside source list <acl-num> interface <outside-if> overload",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat inside source list 1 interface Gig0/1 overload",
    explanationAr:
      "بيشغّل الـ PAT (NAT Overload) عشان آلاف الأجهزة الداخلية (+65,000 جلسة) تشارك IP عام واحد (IP الواجهة الخارجية) باستخدام أرقام البورتات.",
    parts: [
      { token: "list <acl-num>", meaningAr: "رقم الـ ACL الخاصة بالشبكة الداخلية" },
      { token: "interface <outside-if>", meaningAr: "الواجهة الخارجية التي سيشارك الكل عنوانها العام (مثل Gig0/1)" },
      { token: "overload", meaningAr: "الكلمة السحرية التي تفعّل PAT (التمييز بأرقام البورتات)" },
    ],
    expectedOutputAr: "تظهر كل الأجهزة في show ip nat translations بنفس الـ Public IP (200.1.1.254) لكن بأرقام بورتات مختلفة (:1024, :1025).",
    examTipAr: "كلمة overload في آخر الأمر هي اللي بتحول Dynamic NAT إلى PAT!",
    pageRef: 28,
  },
  {
    id: "u20_l2_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l2",
    category: "troubleshoot",
    prompt: "NAT_Router#",
    command: "clear ip nat translation *",
    syntax: "Router# clear ip nat translation *",
    mode: "Privileged EXEC",
    example: "NAT_Router# clear ip nat translation *",
    explanationAr:
      "بيمسح كل الترجمات الديناميكية المؤقتة من جدول الـ NAT يدوياً فوراً (الترجمات الـ Static مش بتتمسح).",
    parts: [
      { token: "clear ip nat translation", meaningAr: "حذف مدخلات جدول الـ NAT يدوياً" },
      { token: "*", meaningAr: "كل الترجمات الديناميكية النشطة دفعة واحدة" },
    ],
    expectedOutputAr: "يصبح جدول الترجمات الديناميكية فارغاً ومستعداً لترجمات جديدة.",
    pageRef: 21,
  },

  // =========================================================================
  // UNIT 20 — LESSON 4: IPsec Site-to-Site VPN & GRE over IPsec (pp. 45–60)
  // =========================================================================
  {
    id: "u20_l4_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "config",
    prompt: "Router(config)#",
    command: "license boot module ... securityk9",
    syntax: "Router(config)# license boot module <c1900|c2900> technology-package securityk9",
    mode: "Global Config",
    example: "Router(config)# license boot module c1900 technology-package securityk9",
    explanationAr:
      "بيفعّل حزمة الأمان securityk9 على راوترات C1900 و C2900 (بعدها توافق y وتحفظ write وتعمل reload) لأن IPsec مش بيشتغل بدونها (ISR 4331 فيها الحزمة جاهزة).",
    parts: [
      { token: "license boot module c1900", meaningAr: "تفعيل ترخيص على موديل الراوتر (c1900 أو c2900)" },
      { token: "technology-package securityk9", meaningAr: "حزمة الأمان والتشفير اللازمة لتشغيل أوامر crypto IPsec" },
    ],
    expectedOutputAr: "بعد الموافقة (y) و write memory و reload تظهر حزمة securityk9 مفعّلة في show version.",
    pageRef: 46,
  },
  {
    id: "u20_l4_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config-isakmp)#",
    command: "crypto isakmp policy <priority>",
    syntax: "Router(config)# crypto isakmp policy <num>\n  encryption aes 256\n  hash sha\n  authentication pre-share\n  group 5",
    mode: "ISAKMP / Crypto",
    example: "R1(config)# crypto isakmp policy 1\nR1(config-isakmp)# encryption aes 256\nR1(config-isakmp)# hash sha\nR1(config-isakmp)# authentication pre-share\nR1(config-isakmp)# group 5",
    explanationAr:
      "الخطوة 1 في IPsec (IKE Phase 1): تحديد سياسة التفاوض وتبادل المفاتيح لإنشاء نفق الإدارة الآمن بين الراوترين.",
    parts: [
      { token: "crypto isakmp policy 1", meaningAr: "إنشاء سياسة IKE Phase 1 بأولوية 1" },
      { token: "encryption aes 256", meaningAr: "خوارزمية التشفير AES بطول مفتاح 256 بت" },
      { token: "hash sha", meaningAr: "خوارزمية التحقق من السلامة (Integrity) SHA" },
      { token: "authentication pre-share", meaningAr: "المصادقة باستخدام مفتاح سري مشترك (PSK)" },
      { token: "group 5", meaningAr: "مجموعة Diffie-Hellman رقم 5 لتبادل المفاتيح بأمان" },
    ],
    expectedOutputAr: "تجهيز معايير Phase 1 (ويجب أن تتطابق تماماً على الطرفين R1 و R2).",
    examTipAr: "لازم إعدادات الـ ISAKMP Policy تتطابق في الراوترين R1 و R2!",
    pageRef: 48,
  },
  {
    id: "u20_l4_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config)#",
    command: "crypto isakmp key <key> address <peer-ip>",
    syntax: "Router(config)# crypto isakmp key <secret> address <remote-public-ip>",
    mode: "Global Config",
    example: "R1(config)# crypto isakmp key WE address 200.0.200.1",
    explanationAr:
      "بيحدد المفتاح المشترك (Pre-Shared Key) للتحقق من هوية الراوتر المقابل باستخدام عنوان الـ Public IP بتاعه.",
    parts: [
      { token: "crypto isakmp key <key>", meaningAr: "كلمة السر المشتركة المتطابقة على الراوترين (مثل WE)" },
      { token: "address <peer-ip>", meaningAr: "عنوان الـ Public IP الخاص بالراوتر البعيد (Peer مثل 200.0.200.1)" },
    ],
    expectedOutputAr: "يستطيع الراوتران مصادقة بعضهما أثناء بناء نفق IKE Phase 1.",
    pageRef: 48,
  },
  {
    id: "u20_l4_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config)#",
    command: "crypto ipsec transform-set",
    syntax: "Router(config)# crypto ipsec transform-set <name> esp-aes esp-sha-hmac",
    mode: "Global Config",
    example: "R1(config)# crypto ipsec transform-set vpn esp-aes esp-sha-hmac",
    explanationAr:
      "الخطوة 2 في IPsec (IKE Phase 2): بيحدد إزاي البيانات الفعلية للمستخدمين هتتشفّر وتتحمى جوه النفق باستخدام بروتوكول ESP.",
    parts: [
      { token: "transform-set <name>", meaningAr: "اسم مجموعة التحويل والتشفير (مثل vpn)" },
      { token: "esp-aes", meaningAr: "تشفير حزم البيانات بـ AES داخل ESP" },
      { token: "esp-sha-hmac", meaningAr: "توقيع وضمان سلامة الحزم بـ SHA-HMAC داخل ESP" },
    ],
    expectedOutputAr: "يُنشئ Transform-Set جاهز للربط داخل الـ Crypto Map.",
    examTipAr: "تذكّر: الـ Transform-Set تبع IKE Phase 2 مش Phase 1!",
    pageRef: 50,
  },
  {
    id: "u20_l4_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config)#",
    command: "access-list 100 permit ip (Interesting Traffic)",
    syntax: "Router(config)# access-list <100-199> permit ip <local-net> <wc> <remote-net> <wc>",
    mode: "Global Config",
    example: "R1(config)# access-list 100 permit ip 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255",
    explanationAr:
      "الخطوة 3 في IPsec: تعريف الـ Interesting Traffic — يعني تحديد أنهي ترافيك بين الشبكتين الداخليتين المفروض يتشفّر ويمر جوه نفق الـ VPN.",
    parts: [
      { token: "access-list 100 permit ip", meaningAr: "Extended ACL تطابق حزم IP بين مصدر ووجهة محددين" },
      { token: "192.168.1.0 0.0.0.255", meaningAr: "الشبكة الداخلية المحلية (Site A) مع Wildcard Mask" },
      { token: "192.168.2.0 0.0.0.255", meaningAr: "الشبكة الداخلية البعيدة (Site B) مع Wildcard Mask" },
    ],
    expectedOutputAr: "أي Ping من 192.168.1.x إلى 192.168.2.x يُشعِل النفق ويُشفّر تلقائياً.",
    examTipAr: "على الراوتر التاني R2 لازم تعكس الـ Source والـ Destination (192.168.2.0 ثم 192.168.1.0)!",
    pageRef: 51,
  },
  {
    id: "u20_l4_cmd_06",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config-crypto-map)#",
    command: "crypto map <name> <seq> ipsec-isakmp",
    syntax: "Router(config)# crypto map <name> <seq> ipsec-isakmp\n  set peer <peer-ip>\n  set transform-set <ts-name>\n  match address <acl-num>",
    mode: "ISAKMP / Crypto",
    example: "R1(config)# crypto map VPN 1 ipsec-isakmp\nR1(config-crypto-map)# set peer 200.0.200.1\nR1(config-crypto-map)# set transform-set vpn\nR1(config-crypto-map)# match address 100",
    explanationAr:
      "الخطوة 4 في IPsec: الـ Crypto Map هي «الصمغ» اللي بيجمع الـ Peer والـ Transform-Set وقائمة الـ Interesting Traffic مع بعض في كيان واحد.",
    parts: [
      { token: "crypto map VPN 1 ipsec-isakmp", meaningAr: "إنشاء خريطة تشفير باسم VPN وتسلسل 1" },
      { token: "set peer <ip>", meaningAr: "تحديد الـ Public IP للراوتر المقابل (200.0.200.1)" },
      { token: "set transform-set <name>", meaningAr: "ربطها بـ Transform-Set (vpn)" },
      { token: "match address <acl>", meaningAr: "ربطها بـ ACL 100 التي تحدد الترافيك المطلوب تشفيره" },
    ],
    expectedOutputAr: "تصبح الخريطة جاهزة للتطبيق على الواجهة الخارجية في الخطوة 5.",
    pageRef: 51,
  },
  {
    id: "u20_l4_cmd_07",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config-if)#",
    command: "crypto map <name> (on Outside Interface)",
    syntax: "Router(config-if)# crypto map <name>",
    mode: "Interface Config",
    example: "R1(config)# interface gig0/0/0\nR1(config-if)# crypto map VPN",
    explanationAr:
      "الخطوة 5 في IPsec: تطبيق الـ Crypto Map على الواجهة الخارجية المتصلة بالـ ISP عشان النفق يتفعّل ويبدأ يشتغل.",
    parts: [
      { token: "interface gig0/0/0", meaningAr: "الدخول على الواجهة الخارجية المواجهة للـ ISP" },
      { token: "crypto map VPN", meaningAr: "تطبيق الخريطة المسماة VPN على هذه الواجهة" },
    ],
    expectedOutputAr: "تظهر رسالة %CRYPTO-6-ISAKMP_ON_OFF: ISAKMP is ON.",
    pageRef: 52,
  },
  {
    id: "u20_l4_cmd_08",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "verify",
    prompt: "R1#",
    command: "show crypto ipsec sa",
    syntax: "Router# show crypto ipsec sa",
    mode: "Privileged EXEC",
    example: "R1# show crypto ipsec sa",
    explanationAr:
      "أهم أمر للتحقق من Phase 2 (نقل البيانات المشفرة): بيعرض عدد الحزم المشفرة (#pkts encaps / encrypt) والمفكوك تشفيرها (#pkts decaps / decrypt).",
    parts: [
      { token: "show crypto ipsec sa", meaningAr: "عرض حالة IPsec Security Associations وعدّادات التشفير وفك التشفير" },
    ],
    expectedOutputAr: "ارتفاع أرقام encaps و encrypt و decaps و decrypt بعد Ping يثبت أن النفق يشفر البيانات فعلاً.",
    expectedOutputCode: "local ident: (192.168.1.0/255.255.255.0)  remote ident: (192.168.2.0/255.255.255.0)\n#pkts encaps: 4, #pkts encrypt: 4, #pkts decaps: 4, #pkts decrypt: 4",
    pageRef: 55,
  },
  {
    id: "u20_l4_cmd_08b",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "verify",
    prompt: "R1#",
    command: "show crypto isakmp sa & show crypto map",
    syntax: "Router# show crypto isakmp sa\nRouter# show crypto map",
    mode: "Privileged EXEC",
    example: "R1# show crypto isakmp sa\nR1# show crypto map",
    explanationAr:
      "show crypto isakmp sa يفحص حالة نفق Phase 1 (لازم يظهر QM_IDLE و ACTIVE)، و show crypto map يعرض كل إعدادات الـ Crypto Map والواجهة المطبّقة عليها.",
    parts: [
      { token: "show crypto isakmp sa", meaningAr: "التحقق من نجاح تفاوض IKE Phase 1 (الحالة المثالية QM_IDLE ACTIVE)" },
      { token: "show crypto map", meaningAr: "مراجعة الـ Peer و الـ Transform-Set و الـ ACL والواجهة المطبقة عليها" },
    ],
    expectedOutputAr: "ظهور QM_IDLE و ACTIVE يعني أن المرحلة الأولى من IPsec نجحت بالكامل.",
    expectedOutputCode: "dst             src             state          conn-id status\n200.0.200.1     200.0.100.1     QM_IDLE        1001    ACTIVE",
    pageRef: 55,
  },
  {
    id: "u20_l4_cmd_09",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "config",
    prompt: "R1(config-if)#",
    command: "interface tunnel 0 + tunnel mode gre ip",
    syntax: "Router(config)# interface tunnel <num>\n  ip address <tun-ip> <mask>\n  tunnel source <outside-if>\n  tunnel destination <remote-public-ip>\n  tunnel mode gre ip",
    mode: "Interface Config",
    example: "R1(config)# interface tunnel 0\nR1(config-if)# ip address 9.0.0.1 255.255.255.252\nR1(config-if)# tunnel source gig0/0/0\nR1(config-if)# tunnel destination 200.0.200.1\nR1(config-if)# tunnel mode gre ip",
    explanationAr:
      "بينشئ نفق GRE افتراضي لتغليف حزم الـ Multicast والـ Broadcast (زي OSPF) اللي IPsec لوحده مش بيقدر ينقلها (لأن IPsec يدعم Unicast فقط).",
    parts: [
      { token: "interface tunnel 0", meaningAr: "إنشاء واجهة النفق الافتراضية رقم 0" },
      { token: "ip address 9.0.0.1 255.255.255.252", meaningAr: "عنوان النفق الداخلي من شبكة /30" },
      { token: "tunnel source gig0/0/0", meaningAr: "الواجهة الفيزيائية الخارجية كبداية للنفق" },
      { token: "tunnel destination 200.0.200.1", meaningAr: "الـ Public IP للراوتر المقابل كنهاية للنفق" },
      { token: "tunnel mode gre ip", meaningAr: "تشغيل النفق ببروتوكول GRE over IP" },
    ],
    expectedOutputAr: "تتحول Tunnel0 إلى up / up ويمكن عمل Ping على 9.0.0.2 عبر النفق.",
    pageRef: 58,
  },
  {
    id: "u20_l4_cmd_09b",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "config",
    prompt: "R1(config-if)#",
    command: "interface loopback 0",
    syntax: "Router(config)# interface loopback <num>\nRouter(config-if)# ip address <ip> 255.255.255.255",
    mode: "Interface Config",
    example: "R1(config)# interface loopback 0\nR1(config-if)# ip address 1.1.1.1 255.255.255.255",
    explanationAr:
      "بينشئ واجهة افتراضية دائمة التشغيل (Loopback0) تُستخدم في اللاب لاختبار إذاعة الشبكات وتبادلها عبر OSPF فوق نفق الـ GRE.",
    parts: [
      { token: "interface loopback 0", meaningAr: "إنشاء واجهة Loopback افتراضية لا تسقط أبداً" },
      { token: "ip address 1.1.1.1 255.255.255.255", meaningAr: "عنوان host فريد بقناع /32 (وعلى R2 يكون 2.2.2.2/32)" },
    ],
    expectedOutputAr: "يظهر مسار 2.2.2.2/32 في جدول توجيه R1 بحرف O (OSPF) عبر Tunnel0.",
    pageRef: 59,
  },
  {
    id: "u20_l4_cmd_10",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "config",
    prompt: "R1(config-router)#",
    command: "router ospf 1 + network ... area 0",
    syntax: "Router(config)# router ospf <process-id>\nRouter(config-router)# network <net> <wildcard> area 0",
    mode: "Router Config",
    example: "R1(config)# router ospf 1\nR1(config-router)# network 9.0.0.0 0.0.0.3 area 0\nR1(config-router)# network 1.1.1.1 0.0.0.0 area 0",
    explanationAr:
      "بيشغّل التوجيه الديناميكي OSPF عبر نفق الـ GRE عشان يذيع شبكات الفروع والـ Loopbacks تلقائياً (وتتأكد من نجاحه بأمر show ip ospf neighbor).",
    parts: [
      { token: "router ospf 1", meaningAr: "تشغيل بروتوكول OSPF برقم عملية 1" },
      { token: "network 9.0.0.0 0.0.0.3 area 0", meaningAr: "تشغيل OSPF على شبكة النفق /30 داخل Area 0" },
      { token: "network 1.1.1.1 0.0.0.0 area 0", meaningAr: "إذاعة شبكة Loopback0 للراوتر المقابل" },
    ],
    expectedOutputAr: "تقوم جيرة OSPF (FULL/-) عبر Tunnel0 وتظهر شبكات الفرع الآخر في show ip route بحرف O.",
    expectedOutputCode: "R1# show ip ospf neighbor\nNeighbor ID     Pri   State           Dead Time   Address         Interface\n2.2.2.2           0   FULL/  -        00:00:34    9.0.0.2         Tunnel0",
    pageRef: 59,
  },
  {
    id: "u20_l4_cmd_11",
    unitNumber: 20,
    lessonId: "u20_l4",
    category: "security",
    prompt: "R1(config)#",
    command: "access-list 101 permit gre host ... host ...",
    syntax: "Router(config)# access-list 101 permit gre host <local-pub-ip> host <remote-pub-ip>",
    mode: "Global Config",
    example: "R1(config)# access-list 101 permit gre host 200.0.100.1 host 200.0.200.1",
    explanationAr:
      "في GRE over IPsec: بيحدّد ترافيك نفق الـ GRE نفسه كـ Interesting Traffic عشان IPsec يشفره ويحميه (لأن GRE لوحده غير مشفر!).",
    parts: [
      { token: "permit gre", meaningAr: "مطابقة حزم بروتوكول GRE نفسها بدل كل IP على حدة" },
      { token: "host <local-pub-ip>", meaningAr: "الـ Public IP للراوتر المحلي (مصدر النفق)" },
      { token: "host <remote-pub-ip>", meaningAr: "الـ Public IP للراوتر المقابل (وجهة النفق)" },
    ],
    expectedOutputAr: "عند ربط ACL 101 بالـ Crypto Map، يُشفّر كل ترافيك GRE و OSPF بداخل نفق IPsec.",
    examTipAr: "بدون ربط هذه الـ ACL بالـ Crypto Map سيمر ترافيك GRE بدون تشفير!",
    pageRef: 60,
  },

  // =========================================================================
  // UNIT 20 — LESSON 5: MikroTik RouterOS CLI (pp. 66–69)
  // =========================================================================
  {
    id: "u20_l5_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "verify",
    prompt: "[admin@MikroTik] >",
    command: "/system package print",
    syntax: "/system package print",
    mode: "MikroTik RouterOS",
    example: "/system package print",
    explanationAr:
      "بيعرض كل الحزم (Packages) المثبتة على راوتر MikroTik وإصدارها وحالتها (حزمة system أساسية ولا يمكن إلغاؤها أو تعطيلها).",
    parts: [
      { token: "/system", meaningAr: "القسم الرئيسي لإعدادات نظام RouterOS" },
      { token: "package print", meaningAr: "عرض قائمة كل الحزم المثبتة (مثل system و routing و security)" },
    ],
    expectedOutputAr: "يطبع جدولاً بأسماء الحزم المثبتة وإصداراتها.",
    pageRef: 66,
  },
  {
    id: "u20_l5_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "verify",
    prompt: "[admin@MikroTik] >",
    command: "/system license print",
    syntax: "/system license print",
    mode: "MikroTik RouterOS",
    example: "/system license print",
    explanationAr:
      "بيعرض مستوى رخصة RouterOS (من Level 0 حتى Level 6) — رخصة RouterBOARD مدمجة في الجهاز ولا تنتهي صلاحيتها وغير قابلة للنقل.",
    parts: [
      { token: "/system license print", meaningAr: "عرض مستوى الترخيص (Level 0=Trial 24h, Level 1=Demo, Levels 3–6=WISP)" },
    ],
    expectedOutputAr: "يعرض software-id و nlevel (مستوى الرخصة).",
    pageRef: 66,
  },
  {
    id: "u20_l5_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "security",
    prompt: "[admin@MikroTik] >",
    command: "/user set admin password=<pw>",
    syntax: "/user set admin password=<strong-password>",
    mode: "MikroTik RouterOS",
    example: "/user set admin password=year3class2025",
    explanationAr:
      "بيغيّر باسوورد حساب admin الافتراضي (اللي بيكون فاضي بدون باسوورد أول ما تشغّل MikroTik!) لحماية الراوتر من الاختراق.",
    parts: [
      { token: "/user set admin", meaningAr: "تعديل إعدادات حساب المدير الافتراضي admin" },
      { token: "password=<pw>", meaningAr: "تعيين كلمة المرور الجديدة (مثل year3class2025)" },
    ],
    expectedOutputAr: "يصبح تسجيل الدخول عبر CLI أو Winbox محمياً بكلمة المرور الجديدة فوراً.",
    pageRef: 67,
  },
  {
    id: "u20_l5_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "config",
    prompt: "[admin@MikroTik] >",
    command: "/system identity set name=<name>",
    syntax: "/system identity set name=<hostname>",
    mode: "MikroTik RouterOS",
    example: "/system identity set name=WEschool",
    explanationAr:
      "بيغيّر اسم (Hostname) راوتر MikroTik — المقابل تماماً لأمر hostname في أجهزة سيسكو.",
    parts: [
      { token: "/system identity set", meaningAr: "تعديل هوية واسم الراوتر" },
      { token: "name=<hostname>", meaningAr: "الاسم الجديد مثل WEschool" },
    ],
    expectedOutputAr: "يتغير الـ Prompt فوراً إلى [admin@WEschool] >.",
    pageRef: 67,
  },
  {
    id: "u20_l5_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "config",
    prompt: "[admin@WEschool] >",
    command: "/ip address add (CIDR)",
    syntax: "/ip address add address=<ip>/<cidr> interface=<iface>",
    mode: "MikroTik RouterOS",
    example: "/ip address add address=10.10.1.100/24 interface=ether1",
    explanationAr:
      "بيدي عنوان Static IP لواجهة في راوتر MikroTik باستخدام صيغة CIDR المختصرة (مثل /24).",
    parts: [
      { token: "/ip address add", meaningAr: "إضافة عنوان IP جديد إلى قائمة العناوين" },
      { token: "address=10.10.1.100/24", meaningAr: "الـ IP مع البادئة CIDR (/24 = 255.255.255.0)" },
      { token: "interface=ether1", meaningAr: "اسم منفذ الإيثرنت على راوتر MikroTik" },
    ],
    expectedOutputAr: "يُضاف العنوان ويظهر في /ip address print ويصبح الاتصال عبر Winbox متاحاً.",
    pageRef: 68,
  },
  {
    id: "u20_l5_cmd_06",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "config",
    prompt: "[admin@WEschool] >",
    command: "/ip address add (Netmask)",
    syntax: "/ip address add address=<ip> netmask=<mask> interface=<iface>",
    mode: "MikroTik RouterOS",
    example: "/ip address add address=10.10.1.100 netmask=255.255.255.0 interface=ether1",
    explanationAr:
      "الطريقة البديلة لإضافة Static IP على MikroTik باستخدام الـ Subnet Mask الكامل (netmask=) بدل صيغة CIDR.",
    parts: [
      { token: "address=10.10.1.100", meaningAr: "عنوان الـ IP الثابت بدون شرطة /" },
      { token: "netmask=255.255.255.0", meaningAr: "قناع الشبكة بالصيغة العشرية الكاملة" },
      { token: "interface=ether1", meaningAr: "الواجهة المستهدفة" },
    ],
    expectedOutputAr: "يعطي نفس النتيجة تماماً في جدول /ip address print.",
    pageRef: 68,
  },
  {
    id: "u20_l5_cmd_07",
    unitNumber: 20,
    lessonId: "u20_l5",
    category: "verify",
    prompt: "[admin@WEschool] >",
    command: "/interface print & /ip address print",
    syntax: "/interface print\n/interface print detail\n/ip address print",
    mode: "MikroTik RouterOS",
    example: "/interface print\n/interface print detail\n/ip address print",
    explanationAr:
      "أوامر العرض والتحقق في RouterOS: الأول يعرض الواجهات وحالتها، و detail يعرض تفاصيل إضافية (MTU و MAC)، و /ip address print يعرض كل الـ IPs المسجّلة.",
    parts: [
      { token: "/interface print", meaningAr: "عرض جدول الواجهات (ether1, ether2...) وحالتها (R = Running)" },
      { token: "/interface print detail", meaningAr: "عرض تفاصيل إضافية مثل MAC Address و MTU" },
      { token: "/ip address print", meaningAr: "عرض عناوين الـ IP والشبكات المرتبطة بكل واجهة" },
    ],
    expectedOutputAr: "تتأكد من أن ether1 حالتها R (Running) وتحمل 10.10.1.100/24.",
    expectedOutputCode: "Flags: X - disabled, I - invalid, D - dynamic\n #   ADDRESS            NETWORK         INTERFACE\n 0   10.10.1.100/24     10.10.1.0       ether1",
    examTipAr: "واجهة Winbox الرسومية تتصل بـ MikroTik على TCP Port 8291؛ ومفتاح [TAB] يكمل الأوامر و [?] يعرض المساعدة.",
    pageRef: 69,
  },

  // =========================================================================
  // UNIT 24 — LESSON 3: SDN Network Controller in Packet Tracer (pp. 28–35)
  // =========================================================================
  {
    id: "u24_l3_cmd_01",
    unitNumber: 24,
    lessonId: "u24_l3",
    category: "gui",
    prompt: "Packet Tracer GUI",
    command: "Real World Access (localhost:58000)",
    syntax: "Preferences -> Miscellaneous -> External Access for Network Controller REST API\nController -> REAL WORLD -> Access Enabled (Port 58000)",
    mode: "Packet Tracer GUI",
    example: "http://localhost:58000  (or http://192.168.1.100 from PC-1)",
    explanationAr:
      "بيفتح واجهة الـ SDN Network Controller من المتصفح الحقيقي على جهازك عبر بورت HTTP 58000 (أو من داخل Packet Tracer عبر 192.168.1.100).",
    parts: [
      { token: "Preferences -> Miscellaneous", meaningAr: "السماح بالوصول الخارجي لـ REST API من إعدادات Packet Tracer" },
      { token: "REAL WORLD -> Access Enabled", meaningAr: "تشغيل بورت HTTP 58000 على جهاز الكنترولر" },
      { token: "http://localhost:58000", meaningAr: "رابط فتح لوحة التحكم من متصفح جهازك العادي" },
    ],
    expectedOutputAr: "تفتح شاشة إنشاء حساب وتسجيل الدخول للوحة تحكم الـ Network Controller.",
    pageRef: 29,
  },
  {
    id: "u24_l3_cmd_02",
    unitNumber: 24,
    lessonId: "u24_l3",
    category: "gui",
    prompt: "Controller Dashboard",
    command: "Provisioning -> Credentials & Discovery",
    syntax: "Provisioning -> Credentials (add matching user/pass/enable)\nProvisioning -> Discovery -> Add Discovery (hostname, IP, credentials)",
    mode: "Packet Tracer GUI",
    example: "Device: R1 | IP: 192.168.1.1 | Credentials: we / we / we",
    explanationAr:
      "بيسجل بيانات الدخول الموحدة (Standardized Config) للأجهزة، وبعدها يكتشف الأجهزة (R1 و R2...) ويربطها بالكنترولر تلقائياً لتظهر حالتها الحية في Dashboard و Assurance.",
    parts: [
      { token: "Provisioning -> Credentials", meaningAr: "حفظ بيانات الدخول الموحدة (username=we, password=we, enable=we)" },
      { token: "Add Discovery", meaningAr: "البحث عن الأجهزة عبر الـ IP وربطها مركزياً بالكنترولر" },
      { token: "Assurance Tab", meaningAr: "عرض جميع المضيفين المتصلين وحالة الوصول (Ping Reachability)" },
    ],
    expectedOutputAr: "تظهر الأجهزة المكتشفة في Dashboard و Assurance بنسبة Reachability فورية.",
    examTipAr: "شرط نجاح Discovery: لازم الـ Credentials في الكنترولر تطابق تماماً بيانات الـ SSH والـ Enable على الأجهزة!",
    pageRef: 32,
  },
  {
    id: "u24_l3_cmd_03",
    unitNumber: 24,
    lessonId: "u24_l3",
    category: "gui",
    prompt: "Controller Dashboard",
    command: "Policy -> Network Settings -> PUSH CONFIG",
    syntax: "Policy -> Network Settings -> Configure AAA/DNS/NetFlow/NTP/Syslog -> PUSH CONFIG",
    mode: "Packet Tracer GUI",
    example: "Push Syslog / NTP / AAA Server 10.10.10.4 to all managed devices",
    explanationAr:
      "بيدفع الإعدادات والسياسات الموحدة (AAA, DNS, NetFlow, NTP, Syslog) لكل أجهزة الشبكة في ضغطة واحدة من مكان مركزي بدل الدخول على كل راوتر وسويتش يدوياً.",
    parts: [
      { token: "Policy -> Network Settings", meaningAr: "إدخال عناوين السيرفرات المركزية (AAA, DNS, NetFlow, NTP, Syslog)" },
      { token: "PUSH CONFIG", meaningAr: "دفع وتطبيق الإعدادات تلقائياً على كل الأجهزة المدارة دفعة واحدة" },
    ],
    expectedOutputAr: "تُطبق إعدادات Syslog/NTP/AAA/DNS/NetFlow على كل الراوترات والسويتشات المدارة فوراً.",
    pageRef: 34,
  },

  // =========================================================================
  // UNIT 24 — LESSON 4: Python Telnetlib & Netmiko Scripts (pp. 39–46)
  // =========================================================================
  {
    id: "u24_l4_cmd_01",
    unitNumber: 24,
    lessonId: "u24_l4",
    category: "automation",
    prompt: "kali@kali:~$",
    command: "nano & python3",
    syntax: "nano <script.py>   (Ctrl+X -> Y -> Enter)\npython3 <script.py>",
    mode: "Kali Linux",
    example: "nano telnet.py\npython3 telnet.py",
    explanationAr:
      "لإنشاء وتعديل ملف سكربت بايثون على Kali Linux وحفظه (Ctrl+X ثم Y ثم Enter) ثم تشغيله بمفسر Python 3.",
    parts: [
      { token: "nano <script.py>", meaningAr: "فتح محرر النصوص الطرفي لكتابة أو تعديل السكربت" },
      { token: "python3 <script.py>", meaningAr: "تشغيل سكربت الأتمتة بلغة Python 3" },
    ],
    expectedOutputAr: "يبدأ السكربت بالاتصال بالراوتر/السويتش ويطبع نتيجة الأوامر على شاشة Kali.",
    pageRef: 41,
  },
  {
    id: "u24_l4_cmd_02",
    unitNumber: 24,
    lessonId: "u24_l4",
    category: "troubleshoot",
    prompt: "SW-Main#",
    command: "debug telnet",
    syntax: "Switch# debug telnet",
    mode: "Privileged EXEC",
    example: "SW-Main# debug telnet",
    explanationAr:
      "بيتفعّل على السويتش أو الراوتر قبل تشغيل سكربت telnetlib عشان تراقب اتصال Telnet لحظة بلحظة وتكتشف أي خطأ في تسجيل الدخول.",
    parts: [
      { token: "debug telnet", meaningAr: "عرض رسائل تتبع فورية لاتصالات Telnet الواردة والصادرة" },
    ],
    expectedOutputAr: "تظهر رسائل Telnet negotiations مباشرة على شاشة السويتش بمجرد تشغيل python3 telnet.py.",
    pageRef: 42,
  },
  {
    id: "u24_l4_cmd_03",
    unitNumber: 24,
    lessonId: "u24_l4",
    category: "automation",
    prompt: "Python 3",
    command: "getpass.getpass()",
    syntax: "import getpass\npassword = getpass.getpass()",
    mode: "Python Automation",
    example: "password = getpass.getpass()",
    explanationAr:
      "بيطلب من المستخدم يكتب الباسوورد بأمان من غير ما يظهر على الشاشة (عكس input() اللي بتعرض النص واضح).",
    parts: [
      { token: "import getpass", meaningAr: "استيراد مكتبة إدخال كلمات المرور المخفية في بايثون" },
      { token: "getpass.getpass()", meaningAr: "قراءة كلمة المرور من المستخدم دون إظهار حروفها" },
    ],
    expectedOutputAr: "يظهر Password: وتكتب الباسوورد بشكل مخفي تماماً.",
    pageRef: 41,
  },
  {
    id: "u24_l4_cmd_04",
    unitNumber: 24,
    lessonId: "u24_l4",
    category: "automation",
    prompt: "Python 3",
    command: "telnetlib.Telnet(HOST) + read_until / write / read_all",
    syntax: 'tn = telnetlib.Telnet(HOST)\ntn.read_until(b"Username: ")\ntn.write(user.encode(\'ascii\') + b"\\n")\nprint(tn.read_all().decode(\'ascii\'))',
    mode: "Python Automation",
    example: 'tn = telnetlib.Telnet("192.168.200.254")\ntn.write(b"interface loopback0\\n")\ntn.write(b"ip address 1.1.1.1 255.255.255.255\\n")',
    explanationAr:
      "بيفتح اتصال Telnet للأجهزة القديمة ويبعت الأوامر كـ bytes (لازم حرف b قبل النص و \\n في آخره لمحاكاة Enter) وبعدين يقرأ ويطبع كل النتيجة.",
    parts: [
      { token: "telnetlib.Telnet(HOST)", meaningAr: "فتح جلسة Telnet على الـ IP المخزن في HOST" },
      { token: 'read_until(b"Username: ")', meaningAr: "الانتظار حتى يطلب الجهاز اسم المستخدم" },
      { token: 'tn.write(b"...\\n")', meaningAr: "إرسال الأمر بصيغة bytes متبوعاً بـ Enter (\\n)" },
      { token: "read_all().decode('ascii')", meaningAr: "قراءة كل مخرجات الجهاز وتحويلها لنص مقروء للطباعة" },
    ],
    expectedOutputAr: "يُنفذ الأوامر تلقائياً (مثل إنشاء Loopback0) ويطبع ناتج الجلسة كامل على شاشة Kali.",
    examTipAr: "Telnetlib للأجهزة القديمة اللي شغالة Telnet فقط — ولا يدعم SSH!",
    pageRef: 41,
  },
  {
    id: "u24_l4_cmd_05",
    unitNumber: 24,
    lessonId: "u24_l4",
    category: "automation",
    prompt: "Python 3",
    command: "ConnectHandler(**device)",
    syntax: "from netmiko import ConnectHandler\nnet_connect = ConnectHandler(**device_dict)",
    mode: "Python Automation",
    example: 'R1 = {"device_type": "cisco_ios", "host": "192.168.200.254", "username": "we", "password": "we", "secret": "we"}\nnet_connect = ConnectHandler(**R1)',
    explanationAr:
      "بيفتح اتصال SSH آمن ومشفّر مع جهاز سيسكو باستخدام مكتبة Netmiko؛ والقاموس (Dictionary) يحتوي على نوع الجهاز وعنوانه وبيانات الدخول والـ secret.",
    parts: [
      { token: "device_type: cisco_ios", meaningAr: "نوع نظام تشغيل الجهاز (Netmiko تدعم +100 نظام تشغيل)" },
      { token: "host / username / password", meaningAr: "عنوان الـ IP وبيانات تسجيل الدخول بـ SSH" },
      { token: "secret", meaningAr: "كلمة مرور enable للدخول لوضع # عند استدعاء enable()" },
      { token: "ConnectHandler(**R1)", meaningAr: "تفكيك القاموس وفتح جلسة SSH المشفرة فوراً" },
    ],
    expectedOutputAr: "تُفتح جلسة SSH مشفرة وموثوقة مع الراوتر أو السويتش.",
    pageRef: 45,
  },
  {
    id: "u24_l4_cmd_06",
    unitNumber: 24,
    lessonId: "u24_l4",
    category: "automation",
    prompt: "Python 3",
    command: "net_connect.enable() / send_command() / disconnect()",
    syntax: 'net_connect.enable()\noutput = net_connect.send_command("show ip interface brief")\nnet_connect.disconnect()',
    mode: "Python Automation",
    example: 'net_connect.enable()\nprint(net_connect.send_command("show version"))\nnet_connect.disconnect()',
    explanationAr:
      "الدوال الأساسية الثلاث في Netmiko بعد الاتصال: enable() يدخل وضع #، و send_command() ينفّذ الأمر ويرجّع نتيجته، و disconnect() يقفل الجلسة بأمان.",
    parts: [
      { token: "net_connect.enable()", meaningAr: "الانتقال إلى Privileged EXEC Mode (#) باستخدام قيمة secret" },
      { token: 'send_command("...")', meaningAr: "إرسال أمر عرض (مثل show version) واستلام الناتج كنص" },
      { token: "disconnect()", meaningAr: "إغلاق اتصال الـ SSH بشكل نظيف بعد الانتهاء" },
    ],
    expectedOutputAr: "يطبع مخرجات الأمر (مثل show ip interface brief أو show version) ثم ينهي الجلسة.",
    pageRef: 45,
  },

  // =========================================================================
  // UNIT 24 — LESSON 5: Automating VLANs & Pulling Config Backups (pp. 48–52)
  // =========================================================================
  {
    id: "u24_l5_cmd_01",
    unitNumber: 24,
    lessonId: "u24_l5",
    category: "security",
    prompt: "SW-Main(config)#",
    command: "username we privilege 15",
    syntax: "Switch(config)# username <user> privilege 15 secret <pw>",
    mode: "Global Config",
    example: "SW-Main(config)# username we privilege 15",
    explanationAr:
      "بيدي للمستخدم صلاحية كاملة فور تسجيل الدخول؛ فبيخلّي سكربت بايثون يستغنى عن سطرين enable وباسوورد الـ enable (ونقدر نعطلهم بتعليق #).",
    parts: [
      { token: "privilege 15", meaningAr: "إعطاء المستخدم صلاحية # مباشرة بدون أمر enable" },
      { token: "# (في بايثون)", meaningAr: "تحويل السطر لتعليق (Comment) يتجاهله بايثون ولا ينفّذه" },
    ],
    expectedOutputAr: "يدخل السكربت مباشرة في وضع # ويعمل مع تعليق سطري enable بنجاح.",
    examTipAr: "علامة # في بداية السطر في بايثون بتحوّله لتعليق (Comment) لا يتم تنفيذه.",
    pageRef: 48,
  },
  {
    id: "u24_l5_cmd_02",
    unitNumber: 24,
    lessonId: "u24_l5",
    category: "automation",
    prompt: "Python 3",
    command: 'tn.write(b"vlan 2\\n")',
    syntax: 'tn.write(b"conf t\\n")\ntn.write(b"vlan <id>\\n")\ntn.write(b"exit\\n")',
    mode: "Python Automation",
    example: 'tn.write(b"conf t\\n")\ntn.write(b"vlan 2\\n")\ntn.write(b"exit\\n")\ntn.write(b"vlan 3\\n")\ntn.write(b"exit\\n")\ntn.write(b"vlan 4\\n")\ntn.write(b"exit\\n")',
    explanationAr:
      "بيأتمت إنشاء عدة VLANs (مثل VLAN 2 و 3 و 4) على السويتش دفعة واحدة عبر سكربت vlan.py وتقدر تتأكد بـ show vlan brief.",
    parts: [
      { token: 'b"conf t\\n"', meaningAr: "الدخول لوضع Global Config" },
      { token: 'b"vlan 2\\n"', meaningAr: "إنشاء VLAN برقمها (وكرّرها لـ 3 و 4)" },
      { token: 'b"end\\n" & b"exit\\n"', meaningAr: "الخروج وإنهاء الجلسة ليعمل read_all()" },
    ],
    expectedOutputAr: "تظهر VLAN 2 و 3 و 4 تلقائياً في جدول show vlan brief على السويتش.",
    pageRef: 48,
  },
  {
    id: "u24_l5_cmd_03",
    unitNumber: 24,
    lessonId: "u24_l5",
    category: "automation",
    prompt: "Python 3",
    command: 'send_command("terminal length 0")',
    syntax: 'net_connect.send_command("terminal length 0")',
    mode: "Python Automation",
    example: 'net_connect.send_command("terminal length 0")',
    explanationAr:
      "بيوقف التوقف التلقائي للصفحات (--More--) عشان show running-config يتسحب كامل مرة واحدة من غير تقطيع.",
    parts: [
      { token: "terminal length 0", meaningAr: "تعطيل تقسيم المخرجات لصفحات (Pagination) على جهاز سيسكو" },
    ],
    expectedOutputAr: "يُرسل الجهاز ملف الإعدادات كاملاً دفعة واحدة بدون توقف عند --More--.",
    examTipAr: "نسيان terminal length 0 يسبب انقطاع ملف الـ Backup قبل نهايته!",
    pageRef: 52,
  },
  {
    id: "u24_l5_cmd_04",
    unitNumber: 24,
    lessonId: "u24_l5",
    category: "automation",
    prompt: "Python 3",
    command: 'find_prompt().strip("#") & show running-config',
    syntax: 'hostname = net_connect.find_prompt().strip("#")\nconfig = net_connect.send_command("show running-config")\nwith open(f"config_{hostname}.txt", "w") as f:\n    f.write(config)',
    mode: "Python Automation",
    example: 'hostname = net_connect.find_prompt().strip("#")\nconfig = net_connect.send_command("show running-config")\nfilename = f"config_{hostname}.txt"',
    explanationAr:
      "بيجيب اسم الجهاز تلقائياً من الـ Prompt (بعد حذف رمز #) ويسحب إعداداته الكاملة ويحفظها في ملف نسخة احتياطية باسمه (مثل config_R1.txt و config_SW-Main.txt).",
    parts: [
      { token: 'find_prompt().strip("#")', meaningAr: "قراءة اسم الجهاز تلقائياً (مثلاً R1# تصبح R1)" },
      { token: 'send_command("show running-config")', meaningAr: "سحب كامل إعدادات الجهاز النشطة" },
      { token: 'with open(f"config_{hostname}.txt", "w")', meaningAr: "فتح ملف نصي باسم الجهاز وحفظ النسخة الاحتياطية فيه" },
    ],
    expectedOutputAr: "ينشئ ملفات مثل config_R1.txt و config_IOU1.txt في نفس مجلد السكربت على Kali.",
    pageRef: 52,
  },
];

// Hydrate lessonTitleAr / lessonTitleEn automatically from PRACTICAL_LESSON_META
export const NETWORKS_LESSON_COMMANDS: LessonCommandItem[] =
  RAW_NETWORKS_LESSON_COMMANDS.map((cmd) => {
    const meta = PRACTICAL_LESSON_META[cmd.lessonId];
    return {
      ...cmd,
      lessonTitleAr: cmd.lessonTitleAr || meta?.titleAr,
      lessonTitleEn: cmd.lessonTitleEn || meta?.titleEn,
    };
  });

export function getCommandsForLesson(
  subjectId: string,
  lessonId: string
): LessonCommandItem[] {
  if (subjectId !== "networks-cybersecurity") return [];
  return NETWORKS_LESSON_COMMANDS.filter((c) => c.lessonId === lessonId);
}

export function getCommandsForUnit(
  subjectId: string,
  unitNumber: number
): LessonCommandItem[] {
  if (subjectId !== "networks-cybersecurity") return [];
  return NETWORKS_LESSON_COMMANDS.filter((c) => c.unitNumber === unitNumber);
}

export interface UnitLessonCommandGroup {
  lessonId: string;
  lessonNumber: number;
  titleAr: string;
  titleEn: string;
  commands: LessonCommandItem[];
}

export function getUnitCommandsGroupedByLesson(
  subjectId: string,
  unitNumber: number
): UnitLessonCommandGroup[] {
  const unitCmds = getCommandsForUnit(subjectId, unitNumber);
  const byLesson = new Map<string, LessonCommandItem[]>();
  for (const cmd of unitCmds) {
    const arr = byLesson.get(cmd.lessonId) || [];
    arr.push(cmd);
    byLesson.set(cmd.lessonId, arr);
  }
  return Array.from(byLesson.entries())
    .map(([lessonId, commands]) => {
      const meta = PRACTICAL_LESSON_META[lessonId];
      return {
        lessonId,
        lessonNumber: meta?.lessonNumber || 0,
        titleAr: meta?.titleAr || lessonId,
        titleEn: meta?.titleEn || lessonId,
        commands,
      };
    })
    .sort((a, b) => a.lessonNumber - b.lessonNumber);
}

/**
 * Smart Cisco / Bash / RouterOS / Python command normalizer & grader for command drills & practical exams.
 * Strips device prompts (e.g. R1(config-if)#, SW1#, C:\>, $), expands common Cisco IOS abbreviations,
 * and checks required command tokens cleanly.
 */
export function normalizeCliLine(line: string): string {
  return line
    .trim()
    .replace(/^(?:[A-Za-z0-9_-]+(?:\([a-zA-Z0-9_-]+\))?[#>]|C:\\>|\[[^\]]+\]\s*>|[$])\s*/i, "")
    .replace(/\s+/g, " ")
    .toLowerCase()
    // Expand common Cisco IOS abbreviations cleanly
    .replace(/^conf\s+t\b/, "configure terminal")
    .replace(/^int\s+/, "interface ")
    .replace(/^sh\s+run\b/, "show running-config")
    .replace(/^sh\s+ip\s+int\s+br\b/, "show ip interface brief")
    .replace(/^sh\s+/, "show ")
    .replace(/\bsw\s+mo\s+ac\b/, "switchport mode access")
    .replace(/\bsw\s+port-sec(?:urity)?\b/, "switchport port-security")
    .replace(/^sw\s+/, "switchport ")
    .replace(/\bport-sec\b/, "port-security")
    .replace(/^no\s+sh(?:ut)?\b/, "no shutdown")
    .replace(/^wr(\s+mem)?\b/, "write memory")
    .replace(/^copy\s+run\s+start\b/, "copy running-config startup-config")
    .replace(/\bgi(?:g|gabitethernet)?\s*(\d)/g, "gig$1")
    .replace(/\bfa(?:stethernet)?\s*(\d)/g, "fa$1")
    .replace(/\beth(?:ernet)?\s*(\d)/g, "e$1")
    .replace(/\blo(?:opback)?\s*(\d)/g, "loopback$1")
    .replace(/\btun(?:nel)?\s*(\d)/g, "tunnel$1")
    .replace(/\bcon\s+0\b/, "console 0");
}

export function gradeSingleCommandInput(
  userInput: string,
  expected: LessonCommandItem
): { correct: boolean; feedbackAr: string } {
  const cleanedUser = normalizeCliLine(userInput);
  if (!cleanedUser || cleanedUser.length < 2) {
    return { correct: false, feedbackAr: "اكتب الأمر الأول وبعدين اضغط تحقق." };
  }

  const candidateTargets = [
    expected.command,
    expected.syntax.split("\n")[0],
    expected.example.split("\n")[0],
  ].map((t) => normalizeCliLine(t));

  // Direct containment or exact match after normalization
  for (const target of candidateTargets) {
    const coreTarget = target
      .replace(/<[^>]+>/g, "")
      .replace(/\{[^}]+\}/g, "")
      .replace(/\[[^\]]+\]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (
      coreTarget.length >= 3 &&
      (cleanedUser === target ||
        cleanedUser.includes(coreTarget) ||
        (cleanedUser.length >= 5 &&
          coreTarget.includes(cleanedUser) &&
          cleanedUser.split(" ").length >= Math.max(1, coreTarget.split(" ").length - 1)))
    ) {
      return { correct: true, feedbackAr: "ممتاز! الأمر صح 100% ✅" };
    }
  }

  // Handle well-known valid equivalents
  if (
    expected.id === "u18_l4_cmd_13" &&
    (cleanedUser.includes("write") ||
      cleanedUser.includes("copy running-config startup-config"))
  ) {
    return {
      correct: true,
      feedbackAr: "ممتاز! write memory أو copy running-config startup-config الاتنين صح ✅",
    };
  }

  // Token overlap score on core keywords (excluding placeholders)
  const coreTokens = normalizeCliLine(expected.command)
    .replace(/<[^>]+>/g, " ")
    .replace(/[&/()]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && w !== "or");
  const userTokens = new Set(cleanedUser.split(/\s+/));
  const matched = coreTokens.filter((t) => userTokens.has(t)).length;
  if (coreTokens.length >= 2 && matched >= Math.ceil(coreTokens.length * 0.85)) {
    return {
      correct: true,
      feedbackAr: "صح جداً! كتبت الصيغة الأساسية للأمر بشكل سليم ✅",
    };
  }

  return {
    correct: false,
    feedbackAr: `قريب، لكن الصيغة الدقيقة من الكتاب هي: ${expected.syntax.split("\n")[0]}`,
  };
}

export interface TaskGradeResult {
  passed: boolean;
  earnedPoints: number;
  totalPoints: number;
  checks: { labelAr: string; ok: boolean }[];
}

export function gradePracticalTaskSubmission(
  userSubmission: string,
  requiredChecks: { labelAr: string; patterns: string[] }[],
  totalPoints: number
): TaskGradeResult {
  const rawLines = userSubmission
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("!"));

  const normalizedLines = rawLines.map(normalizeCliLine);
  const fullNormalized = normalizedLines.join("\n");
  const rawLower = userSubmission.toLowerCase();

  const checks = requiredChecks.map((rc) => {
    const ok = rc.patterns.some((pat) => {
      const normPat = normalizeCliLine(pat);
      if (fullNormalized.includes(normPat)) return true;
      if (rawLower.includes(pat.toLowerCase())) return true;
      // Regex pattern support when prefixed with "re:"
      if (pat.startsWith("re:")) {
        try {
          const rx = new RegExp(pat.slice(3), "i");
          return rx.test(fullNormalized) || rx.test(rawLower);
        } catch {
          return false;
        }
      }
      return false;
    });
    return { labelAr: rc.labelAr, ok };
  });

  const hitCount = checks.filter((c) => c.ok).length;
  const ratio = checks.length > 0 ? hitCount / checks.length : 0;
  const earnedPoints = Math.round(totalPoints * ratio);
  return {
    passed: ratio >= 0.8,
    earnedPoints,
    totalPoints,
    checks,
  };
}
