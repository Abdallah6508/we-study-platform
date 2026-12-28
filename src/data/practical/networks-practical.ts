import type { PracticalLab } from "@/types/practical";

/**
 * 12 Official Textbook Practical Labs for WE Grade 3 — Networks & Cybersecurity (Units 18, 19, 20, 24).
 * Every IP address, interface, MAC address, hostname, CLI command, line-by-line explanation,
 * expected verification output, and troubleshooting step is extracted directly from the official WE Student Guides.
 */
export const NETWORKS_PRACTICAL_LABS: PracticalLab[] = [
  // =========================================================================
  // LAB 1 — Unit 18, Lesson 1: Telnet & SSH Remote Access
  // =========================================================================
  {
    id: "lab-u18-ssh",
    unitNumber: 18,
    term: 1,
    lessonIds: ["u18_l1"],
    titleAr: "إعداد الوصول عن بُعد الآمن عبر Telnet و SSH (RSA 2048-bit)",
    titleEn: "Remote Access Configuration — Telnet vs. SSHv2",
    summaryAr:
      "تطبيق عملي كامل على توبولوجي الكتاب (PC1 — R1 — R2 — SW1): تفعيل Telnet أولاً لفهم خطوط VTY، ثم التحويل الكامل إلى SSHv2 المشفّر (FQDN + RSA 2048-bit + transport input ssh) والتحقق بـ show ip ssh و show users.",
    pageRefs: "Unit 18 • ص 9–15",
    difficulty: "أساسي",
    durationMinutes: 20,
    toolsUsed: ["Cisco Packet Tracer / GNS3", "Cisco IOS CLI (K9)", "Admin PC CMD"],
    prerequisitesAr: [
      "وجود IP Connectivity سليم بين PC1 (192.168.1.10) والراوتر R1 (192.168.1.1)",
      "التأكد من أن نسخة الـ IOS على الراوتر تحتوي على الحرفين K9 لدعم التشفير",
    ],
    skillsAr: [
      "التحقق من دعم نسخة IOS (حرفي K9)",
      "تكوين Hostname + ip domain-name لإنشاء FQDN",
      "توليد مفاتيح RSA بحجم 2048 bit (لـ SSHv2)",
      "تأمين VTY Lines (0–15) بـ login local و exec-timeout",
      "الاتصال من PC1 بالأمر ssh -l واستكشاف الأعطال",
    ],
    topology: {
      titleAr: "توبولوجي لاب Telnet و SSH الرسمي (Unit 18 — ص 10)",
      titleEn: "Unit 18 Lesson 1 — Remote Management Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 355,
      zones: [
        { label: "Admin LAN (192.168.1.0/24)", x: 18, y: 20, w: 255, h: 175, tone: "blue" },
        { label: "WAN Link (192.168.2.0/24)", x: 288, y: 20, w: 235, h: 175, tone: "amber" },
        { label: "Switch LAN (192.168.3.0/24)", x: 538, y: 20, w: 264, h: 318, tone: "emerald" },
      ],
      nodes: [
        {
          id: "pc1",
          label: "PC1",
          kind: "pc",
          x: 92,
          y: 108,
          ip: "192.168.1.10/24",
          sublabel: "GW: 192.168.1.1",
          badge: "SSH Client",
          badgeTone: "accent",
        },
        {
          id: "r1",
          label: "R1",
          kind: "router",
          x: 345,
          y: 108,
          ip: "G0/0: .1.1 | G1/0: .2.1",
          sublabel: "R1.weschools.com",
          badge: "SSHv2 Server",
          badgeTone: "success",
        },
        {
          id: "r2",
          label: "R2",
          kind: "router",
          x: 668,
          y: 108,
          ip: "G1/0: .2.2 | G0/0: .3.1",
          sublabel: "Gateway for SW1",
        },
        {
          id: "sw1",
          label: "SW1",
          kind: "switch",
          x: 668,
          y: 268,
          ip: "VLAN 99: 192.168.3.2/24",
          sublabel: "GW: 192.168.3.1",
        },
      ],
      links: [
        { from: "pc1", to: "r1", fromIf: "NIC", toIf: "Gig0/0", label: "192.168.1.0/24", style: "solid" },
        { from: "r1", to: "r2", fromIf: "Gig1/0", toIf: "Gig1/0", label: "192.168.2.0/24", style: "wan" },
        { from: "r2", to: "sw1", label: "192.168.3.0/24 (G0/0–G0/1)", style: "solid" },
      ],
      legendAr: [
        "Telnet يستخدم TCP Port 23 (Plain Text — غير آمن)",
        "SSHv2 يستخدم TCP Port 22 (مشفّر بـ RSA 2048-bit)",
      ],
    },
    addressingTable: [
      { device: "PC1", iface: "FastEthernet0", ipAddress: "192.168.1.10", subnetMask: "255.255.255.0", gatewayOrRole: "GW: 192.168.1.1 (Admin Client)" },
      { device: "R1", iface: "Gig0/0", ipAddress: "192.168.1.1", subnetMask: "255.255.255.0", gatewayOrRole: "Admin LAN Gateway (SSH Server)" },
      { device: "R1", iface: "Gig1/0", ipAddress: "192.168.2.1", subnetMask: "255.255.255.0", gatewayOrRole: "Transit Link to R2" },
      { device: "R2", iface: "Gig1/0", ipAddress: "192.168.2.2", subnetMask: "255.255.255.0", gatewayOrRole: "Transit Link to R1" },
      { device: "R2", iface: "Gig0/0", ipAddress: "192.168.3.1", subnetMask: "255.255.255.0", gatewayOrRole: "SW1 Management Gateway" },
      { device: "SW1", iface: "VLAN 99 (SVI)", ipAddress: "192.168.3.2", subnetMask: "255.255.255.0", gatewayOrRole: "GW: 192.168.3.1 (Layer 2 Mgmt)" },
    ],
    steps: [
      {
        titleAr: "1) التأكد إن نسخة الـ IOS تدعم التشفير (K9) وفحص حالة SSH",
        device: "R1",
        explanationAr:
          "قبل ما تبدأ إعداد SSH، افحص اسم نسخة الـ IOS؛ لازم يكون فيها الحرفين K9. أمر show ip ssh بيوضحلك هل SSH مفعّل وإصداره كام.",
        commands: `R1# show version
R1# show ip ssh`,
        language: "cisco",
        lineNotes: [
          { cmd: "show version", explainAr: "يبحث عن الحرفين K9 في اسم ملف الـ IOS للتأكد من دعم التشفير" },
          { cmd: "show ip ssh", explainAr: "يتحقق هل SSH مفعّل أم معطّل حالياً ويعرض رقم الإصدار" },
        ],
        expectedOutput: `SSH Disabled - version 1.99
%Please create RSA keys to enable SSH (and of atleast 768 bits for SSH v2).`,
      },
      {
        titleAr: "2) إعداد Hostname و Domain Name وتوليد مفاتيح RSA (2048-bit)",
        device: "R1",
        explanationAr:
          "لازم تغيّر اسم الراوتر من Router وتكتب ip domain-name عشان يكوّن FQDN (R1.weschools.com). وبعدها ولّد مفاتيح RSA بحجم 2048 bit (أقل من 768 bit بيشغّل SSHv1 بس!).",
        commands: `R1# configure terminal
R1(config)# hostname R1
R1(config)# ip domain-name weschools.com
R1(config)# crypto key generate rsa
! How many bits in the modulus [512]: 2048`,
        language: "cisco",
        lineNotes: [
          { cmd: "hostname R1", explainAr: "تغيير الاسم الافتراضي Router (شرط إجباري قبل توليد المفاتيح)" },
          { cmd: "ip domain-name weschools.com", explainAr: "إضافة اسم الدومين لتكوين FQDN فريد: R1.weschools.com" },
          { cmd: "crypto key generate rsa", explainAr: "إنشاء مفاتيح RSA بحجم 2048 bit وتفعيل SSHv2 تلقائياً" },
        ],
        expectedOutput: `The name for the keys will be: R1.weschools.com
How many bits in the modulus [512]: 2048
% Generating 2048 bit RSA keys, keys will be non-exportable...[OK]
%SSH-5-ENABLED: SSH 1.99 has been enabled`,
        warningAr: "لو سبت الاسم Router أو نسيت ip domain-name أمر crypto key generate rsa هيرفض يشتغل!",
      },
      {
        titleAr: "3) إنشاء enable secret والمستخدم المحلي وتأمين خطوط VTY بـ SSH فقط",
        device: "R1",
        explanationAr:
          "اعمل enable secret عشان الدخول لوضع #، وأنشئ مستخدم محلي، وادخل على line vty 0 15 فعّل login local و exec-timeout 5 0 واقصر الدخول على SSH فقط.",
        commands: `R1(config)# enable secret WE-ATS
R1(config)# username westd secret year3
R1(config)# line vty 0 15
R1(config-line)# login local
R1(config-line)# exec-timeout 5 0
R1(config-line)# transport input ssh
R1(config-line)# end`,
        language: "cisco",
        lineNotes: [
          { cmd: "enable secret WE-ATS", explainAr: "تأمين الدخول لوضع Privileged EXEC (#) بكلمة مرور مشفرة" },
          { cmd: "username westd secret year3", explainAr: "إنشاء حساب مستخدم محلي مشفّر" },
          { cmd: "line vty 0 15", explainAr: "الدخول على خطوط الاتصال عن بُعد (16 جلسة متزامنة)" },
          { cmd: "login local", explainAr: "إجبار الراوتر على التحقق من الحساب المحلي عند الدخول" },
          { cmd: "exec-timeout 5 0", explainAr: "فصل الجلسة تلقائياً بعد 5 دقائق و 0 ثانية من الخمول" },
          { cmd: "transport input ssh", explainAr: "السماح بـ SSH فقط (TCP 22) ومنع Telnet غير الآمن" },
        ],
        verifyCommands: `R1# show ip ssh
R1# show users
R1# show running-config`,
        expectedOutput: `SSH Enabled - version 1.99
Authentication timeout: 120 secs; Authentication retries: 3`,
      },
      {
        titleAr: "4) اختبار الاتصال المشفّر من PC1 والتحقق من الجلسة النشطة",
        device: "PC1",
        explanationAr:
          "أولاً اعمل ping للـ Gateway عشان تتأكد من التوصيل، وبعدها افتح جلسة SSH بالأمر ssh -l متبوعاً باسم المستخدم ثم الـ IP.",
        commands: `C:\\> ping 192.168.1.1
C:\\> ssh -l westd 192.168.1.1`,
        language: "bash",
        lineNotes: [
          { cmd: "ping 192.168.1.1", explainAr: "التأكد من سلامة التوصيل على الطبقة الثالثة قبل فتح SSH" },
          { cmd: "ssh -l westd 192.168.1.1", explainAr: "الاتصال بـ R1 باستخدام اسم المستخدم westd على TCP Port 22" },
        ],
        expectedOutput: `Open
Password:
R1> enable
Password:
R1# show users
    Line       User       Host(s)              Idle       Location
*  2 vty 0     westd      idle                 00:00:00   192.168.1.10`,
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "أمر crypto key generate rsa بيطلع خطأ ورافض يولّد المفاتيح",
        causeAr: "الراوتر لسه اسمه الافتراضي Router أو متعملش ip domain-name.",
        fixCommand: "hostname R1 ثم ip domain-name weschools.com",
      },
      {
        problemAr: "الجهاز شغال SSHv1 بدل SSHv2",
        causeAr: "حجم مفتاح RSA أقل من 768 bit (زي 512 الافتراضي).",
        fixCommand: "crypto key generate rsa واكتب 2048",
      },
      {
        problemAr: "سجّلت دخول SSH بنجاح لكن مش قادر تدخل enable",
        causeAr: "نسيت تعمل enable secret في Global Config.",
        fixCommand: "R1(config)# enable secret WE-ATS",
      },
    ],
  },

  // =========================================================================
  // LAB 2 — Unit 18, Lesson 2: Console Hardening & L2 Switch Management SVI
  // =========================================================================
  {
    id: "lab-u18-console-svi",
    unitNumber: 18,
    term: 1,
    lessonIds: ["u18_l2"],
    titleAr: "تأمين منفذ الـ Console + إعداد Management SVI (VLAN 99) لسويتش Layer 2",
    titleEn: "Console Port Hardening & Layer 2 Switch SVI Management",
    summaryAr:
      "تأمين منفذ الـ Console المحلي (line con 0) بـ login local و exec-timeout وتشفير كل الباسووردات بـ service password-encryption، ثم إنشاء واجهة إدارة SVI على VLAN 99 (بعيداً عن VLAN 1) وضبط ip default-gateway.",
    pageRefs: "Unit 18 • ص 22–25",
    difficulty: "أساسي",
    durationMinutes: 15,
    toolsUsed: ["Cisco Packet Tracer / GNS3", "Cisco IOS Switch CLI", "Console Cable"],
    prerequisitesAr: [
      "فهم مستويات الصلاحيات في سيسكو (Privilege Levels من 0 إلى 15)",
      "معرفة لماذا يُمنع استخدام VLAN 1 الافتراضية للإدارة عن بُعد",
    ],
    skillsAr: [
      "تأمين line console 0 بـ login local و exec-timeout",
      "تشفير الباسووردات المخزنة بـ service password-encryption",
      "فهم مستويات الصلاحيات (Privilege Levels 0–15)",
      "إنشاء Management SVI على VLAN 99 وتجنّب VLAN 1",
      "ضبط ip default-gateway في Global Config لسويتش L2",
    ],
    topology: {
      titleAr: "توبولوجي إدارة سويتش Layer 2 عبر VLAN 99 وتأمين Console (Unit 18 — ص 25)",
      titleEn: "Unit 18 Lesson 2 — Console & Switch SVI Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 300,
      zones: [
        { label: "Local Console Access", x: 30, y: 30, w: 225, h: 230, tone: "amber" },
        { label: "Management Subnet — VLAN 99 (192.168.3.0/24)", x: 280, y: 30, w: 510, h: 230, tone: "emerald" },
      ],
      nodes: [
        {
          id: "admin",
          label: "Admin Laptop",
          kind: "pc",
          x: 140,
          y: 145,
          ip: "Console Cable",
          sublabel: "RS-232 / USB",
          badge: "Local CLI",
          badgeTone: "warn",
        },
        {
          id: "sw1",
          label: "SW1 (L2)",
          kind: "switch",
          x: 420,
          y: 145,
          ip: "SVI VLAN 99: 192.168.3.2/24",
          sublabel: "GW: 192.168.3.1",
          badge: "Avoid VLAN 1",
          badgeTone: "success",
        },
        {
          id: "r2",
          label: "R2 (Gateway)",
          kind: "router",
          x: 685,
          y: 145,
          ip: "G0/0: 192.168.3.1/24",
          sublabel: "Routes Mgmt Traffic",
          badge: "Default GW",
          badgeTone: "accent",
        },
      ],
      links: [
        { from: "admin", to: "sw1", fromIf: "COM", toIf: "Console 0", label: "Console Port", style: "dashed" },
        { from: "sw1", to: "r2", fromIf: "Gig0/1 (VLAN 99)", toIf: "Gig0/0", label: "192.168.3.0/24", style: "trusted" },
      ],
      legendAr: [
        "سويتش Layer 2 لا يوجّه الباكيتات لكنه يحتاج SVI + ip default-gateway للإدارة عن بُعد",
        "VLAN 1 هي الافتراضية على كل البورتات لذا يُمنع استخدامها للإدارة",
      ],
    },
    addressingTable: [
      { device: "SW1", iface: "Interface VLAN 99 (SVI)", ipAddress: "192.168.3.2", subnetMask: "255.255.255.0", gatewayOrRole: "GW: 192.168.3.1 (management_VLAN)" },
      { device: "R2", iface: "Gig0/0", ipAddress: "192.168.3.1", subnetMask: "255.255.255.0", gatewayOrRole: "Default Gateway for VLAN 99" },
      { device: "Admin Laptop", iface: "Console Cable", ipAddress: "N/A (Serial)", subnetMask: "N/A", gatewayOrRole: "Connects to line con 0" },
    ],
    steps: [
      {
        titleAr: "1) تأمين منفذ الـ Console وتشفير الباسووردات (الطريقة الأقوى)",
        device: "R1 / SW1",
        explanationAr:
          "افصل الدخول الفوري بدون باسوورد على منفذ Console باستخدام حساب محلي بصلاحية 15 مع exec-timeout وتشغيل service password-encryption.",
        commands: `SW1(config)# username westd privilege 15 secret year3
SW1(config)# service password-encryption
SW1(config)# line con 0
SW1(config-line)# login local
SW1(config-line)# exec-timeout 5 0
SW1(config-line)# exit`,
        language: "cisco",
        lineNotes: [
          { cmd: "username westd privilege 15 secret year3", explainAr: "إنشاء حساب محلي بأعلى صلاحية (Level 15 = Privileged EXEC)" },
          { cmd: "service password-encryption", explainAr: "تشفير كل كلمات المرور النصية داخل show running-config" },
          { cmd: "line con 0", explainAr: "الدخول إلى إعدادات منفذ الكونسول المحلي" },
          { cmd: "login local", explainAr: "طلب اسم المستخدم والباسوورد المحليين عند توصيل كابل Console" },
          { cmd: "exec-timeout 5 0", explainAr: "تسجيل خروج تلقائي بعد 5 دقائق خمول" },
        ],
      },
      {
        titleAr: "2) إنشاء واجهة الإدارة SVI على VLAN 99 وضبط البوابة الافتراضية",
        device: "SW1",
        explanationAr:
          "أنشئ VLAN 99 (بدل VLAN 1)، ادخل على interface vlan 99 واديلها وصف و IP وافتحها بـ no shutdown، وبعدين اخرج للـ Global Config واضبط ip default-gateway.",
        commands: `SW1(config)# vlan 99
SW1(config-vlan)# name management_VLAN
SW1(config-vlan)# exit
SW1(config)# interface vlan 99
SW1(config-if)# description management_VLAN
SW1(config-if)# ip address 192.168.3.2 255.255.255.0
SW1(config-if)# no shutdown
SW1(config-if)# exit
SW1(config)# ip default-gateway 192.168.3.1`,
        language: "cisco",
        lineNotes: [
          { cmd: "vlan 99 / name management_VLAN", explainAr: "إنشاء VLAN مستقلة للإدارة بعيداً عن VLAN 1" },
          { cmd: "interface vlan 99", explainAr: "إنشاء واجهة السويتش الافتراضية (SVI)" },
          { cmd: "ip address 192.168.3.2 255.255.255.0", explainAr: "تعيين عنوان الإدارة الثابت للسويتش" },
          { cmd: "no shutdown", explainAr: "تفعيل واجهة SVI لأنها مطفية افتراضياً" },
          { cmd: "ip default-gateway 192.168.3.1", explainAr: "تحديد البوابة في Global Config عشان يرد على شبكات أخرى" },
        ],
        verifyCommands: `SW1# show ip interface brief
SW1# show running-config`,
        expectedOutput: `Interface              IP-Address      OK? Method Status                Protocol
Vlan99                 192.168.3.2     YES manual up                    up`,
        warningAr: "تأكد إن فيه على الأقل بورت واحد شغال (up) تابع لـ VLAN 99 أو Trunk بيمرر VLAN 99 عشان الـ Protocol بتاع SVI يبقى up.",
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "تقدر تعمل ping على SW1 من نفس الشبكة بس مش قادر تدخل عليها من شبكة تانية",
        causeAr: "نسيت أمر ip default-gateway 192.168.3.1 في وضع Global Config.",
        fixCommand: "SW1(config)# ip default-gateway 192.168.3.1",
      },
      {
        problemAr: "حالة Interface VLAN 99 ظاهرة administratively down",
        causeAr: "الـ SVI بتكون مطفية افتراضياً ولم يتم تفعيلها.",
        fixCommand: "SW1(config-if)# no shutdown",
      },
    ],
  },

  // =========================================================================
  // LAB 3 — Unit 18, Lesson 3: Firewall, DMZ & IDS vs IPS Architecture Lab
  // =========================================================================
  {
    id: "lab-u18-firewall-dmz",
    unitNumber: 18,
    term: 1,
    lessonIds: ["u18_l3"],
    titleAr: "تصميم شبكة الجدار الناري ومنطقة الـ DMZ ونشر أنظمة IDS و IPS",
    titleEn: "Firewall Network Design — Private/Public, DMZ & IDS vs. IPS Placement",
    summaryAr:
      "تطبيق عملي لتصميم الشبكة الآمن من الكتاب (Unit 18 — ص 31–37): وضع الجدار الناري كنقطة اختناق وحيدة (Single Chokepoint)، عزل السيرفرات العامة (Web/Email) داخل منطقة DMZ كطبقة وسطى، تطبيق قاعدة منع Port 25 لمنع Spam من جهاز مصاب، والتمييز العملي بين وضع IDS (سلبي للمراقبة والتنبيه) و IPS (نشط للحجب التلقائي).",
    pageRefs: "Unit 18 • ص 31–37",
    difficulty: "أساسي",
    durationMinutes: 15,
    toolsUsed: ["Network Security Design", "NGFW (AVC / AMP / URL Filtering)", "IDS & IPS Architecture"],
    prerequisitesAr: [
      "فهم الفرق بين Stateless (L3–L4) و Stateful (L4–L5) و NGFW",
      "التمييز بين الشبكة الخاصة (House) والإنترنت العام (Street) ومنطقة الـ DMZ (Front Yard)",
    ],
    skillsAr: [
      "تصميم شبكة بـ 3 مناطق أمان: Private LAN و DMZ و Public Internet",
      "تطبيق قواعد Access Control Policy (مثل حجب SMTP Port 25 من جهاز مصاب)",
      "تمييز قدرات NGFW الثلاث: AVC و AMP و URL Filtering",
      "التمييز العملي بين IDS (كاميرا مراقبة — تنبيه فقط) و IPS (حارس أمن — حجب تلقائي)",
    ],
    topology: {
      titleAr: "توبولوجي الجدار الناري ومنطقة الـ DMZ مع IDS و IPS (Unit 18 — ص 34–36)",
      titleEn: "Unit 18 Lesson 3 — Firewall, DMZ & IDS/IPS Security Zones",
      viewBoxWidth: 820,
      viewBoxHeight: 350,
      zones: [
        { label: "Private Internal LAN (House — Highest Trust)", x: 18, y: 120, w: 235, h: 210, tone: "emerald" },
        { label: "DMZ Buffer Zone (Front Yard)", x: 280, y: 18, w: 260, h: 120, tone: "amber" },
        { label: "Public Internet (Street — Untrusted)", x: 575, y: 120, w: 228, h: 210, tone: "rose" },
      ],
      nodes: [
        {
          id: "internal_pc",
          label: "Internal PCs",
          kind: "pc",
          x: 92,
          y: 205,
          ip: "192.168.10.0/24",
          sublabel: "Trusted LAN Users",
          badge: "Protected",
          badgeTone: "success",
        },
        {
          id: "ids_sensor",
          label: "IDS Sensor",
          kind: "server",
          x: 175,
          y: 285,
          ip: "Passive Monitor",
          sublabel: "Alerts Only (No Block)",
          badge: "Security Camera",
          badgeTone: "warn",
        },
        {
          id: "fw",
          label: "NGFW / IPS",
          kind: "firewall",
          x: 410,
          y: 215,
          ip: "Single Chokepoint",
          sublabel: "Stateful + AVC + AMP + URL",
          badge: "Blocks Attacks",
          badgeTone: "accent",
        },
        {
          id: "dmz_srv",
          label: "Web & Mail Servers",
          kind: "server",
          x: 410,
          y: 80,
          ip: "DMZ (172.16.50.0/24)",
          sublabel: "HTTP/HTTPS & SMTP",
          badge: "Public Services",
          badgeTone: "warn",
        },
        {
          id: "internet",
          label: "Public Internet",
          kind: "cloud",
          x: 690,
          y: 215,
          ip: "External Users",
          sublabel: "Direct LAN = BLOCKED",
          badge: "Untrusted",
          badgeTone: "danger",
        },
      ],
      links: [
        { from: "internal_pc", to: "fw", label: "Outbound Allowed", style: "trusted" },
        { from: "ids_sensor", to: "fw", label: "Mirror / Alert Only", style: "dashed" },
        { from: "fw", to: "dmz_srv", label: "Controlled Access", style: "wan" },
        { from: "fw", to: "internet", label: "Unsolicited Inbound BLOCKED", style: "danger" },
      ],
      legendAr: [
        "الـ DMZ منطقة وسطى (أقل أماناً من الشبكة الداخلية وأكثر أماناً من الإنترنت) وتستضيف سيرفرات الويب والبريد",
        "IDS يراقب ويبعت تنبيه فقط (لا يحجب الترافيك أبداً)، بينما IPS يحجب الهجمات تلقائياً",
      ],
    },
    addressingTable: [
      { device: "Internal LAN", iface: "Inside Zone", ipAddress: "192.168.10.0/24", subnetMask: "255.255.255.0", gatewayOrRole: "Private Trusted Network (Blocked from direct Internet)" },
      { device: "DMZ Servers", iface: "DMZ Zone", ipAddress: "172.16.50.0/24", subnetMask: "255.255.255.0", gatewayOrRole: "Public School Website & Email Server (Middle Buffer)" },
      { device: "NGFW / IPS", iface: "Chokepoint", ipAddress: "Inside / DMZ / Outside", subnetMask: "3 Security Zones", gatewayOrRole: "Enforces Access Control Policy + AVC + AMP + URL Filtering" },
      { device: "IDS Sensor", iface: "Passive Tap", ipAddress: "Monitoring Only", subnetMask: "N/A", gatewayOrRole: "Logs & Alerts Admin — NEVER blocks traffic" },
    ],
    steps: [
      {
        titleAr: "1) تصميم سياسة تدفق الترافيك بين المناطق الثلاث (Access Control Policy)",
        device: "NGFW Firewall",
        explanationAr:
          "الجدار الناري هو نقطة الدخول والخروج الوحيدة (Single Chokepoint) ويُطبّق 3 قواعد ذهبية حسب المصدر والوجهة ونوع الترافيك:",
        commands: `Rule 1 [Private -> Public]:  ALLOW outbound web/DNS + Stateful return traffic
Rule 2 [Public  -> DMZ]:     ALLOW specific public services only (Web HTTP/HTTPS, Email)
Rule 3 [Public  -> Private]: DENY ALL unsolicited incoming connections directly into LAN`,
        language: "steps",
        lineNotes: [
          { cmd: "Private -> Public", explainAr: "يسمح للطلبات الخارجة من الداخل وردودها الشرعية (Stateful Table)" },
          { cmd: "Public -> DMZ", explainAr: "يسمح للمستخدمين الخارجيين بالوصول لموقع المدرسة والإيميل داخل الـ DMZ فقط" },
          { cmd: "Public -> Private", explainAr: "يمنع تماماً أي اتصال خارجي مباشر نحو الشبكة الداخلية الخاصة" },
        ],
      },
      {
        titleAr: "2) تطبيق عملي من الكتاب: عزل فيروس Spam عبر حجب Port 25 + تفعيل قدرات NGFW و IPS",
        device: "Stateless / NGFW / IPS",
        explanationAr:
          "في حالة إصابة جهاز داخلي بفيروس يرسل رسائل Spam، يطبق الجدار الناري قاعدة لحجب منفذ البريد 25 على الجهاز المصاب فقط دون إيقاف باقي الشبكة، ومع NGFW نفعّل الحماية المتقدمة:",
        commands: `1. Packet Filtering Example: Block TCP Port 25 (Email/SMTP) from Infected PC -> stops spam without shutting down network
2. NGFW AVC (Application Visibility & Control): Inspects packet DATA (not just ports) to block disguised threats
3. NGFW AMP (Advanced Malware Protection): Antivirus scanning -> blocks harmful files & STORES them for later inspection
4. NGFW URL Filtering: Categorizes & blocks malicious web URLs (does NOT store URLs for inspection)
5. IDS vs IPS Check: IDS = Passive Alert ONLY | IPS = Automatic Active Blocking`,
        language: "steps",
        warningAr: "ملحوظة مهمة: الدرس ده في الكتاب نظري وتصميمي فقط بدون أوامر Cisco CLI — لا تحفظ أوامر خارجية؛ ركّز على القواعد والمقارنات والمناطق!",
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "هجوم Man-in-the-Middle أو ترافيك خبيث استمر رغم وجود نظام IDS شغال",
        causeAr: "نظام IDS سلبي (Passive) يرسل تنبيهات فقط ولا يستطيع حجب أي ترافيك تلقائياً.",
        fixCommand: "استخدم IPS (أو NGIPS) للحجب التلقائي الفوري للترافيك الخبيث.",
      },
      {
        problemAr: "جدار ناري تقليدي (Stateless) لم يكتشف تطبيقاً خبيثاً متنكراً على بورت عادي",
        causeAr: "الـ Stateless يفحص Layer 3/4 فقط بدون فحص حالة الاتصال أو محتوى التطبيق.",
        fixCommand: "استخدم NGFW مع ميزة AVC (Application Visibility & Control) لفحص بيانات التطبيقات نفسها.",
      },
    ],
  },

  // =========================================================================
  // LAB 4 — Unit 18, Lesson 4: Switch Port Security & ErrDisable Recovery
  // =========================================================================
  {
    id: "lab-u18-port-security",
    unitNumber: 18,
    term: 1,
    lessonIds: ["u18_l4"],
    titleAr: "تطبيق Switch Port Security وأوضاع المخالفات و Sticky MAC و ErrDisable Recovery",
    titleEn: "Switch Port Security — Sticky MAC, Maximum Limit & ErrDisable Recovery",
    summaryAr:
      "منع توصيل الأجهزة الغريبة وهجمات MAC Flooding و DHCP Starvation: تحويل البورت إلى static access، تحديد maximum 2 (للكمبيوتر + IP Phone)، تفعيل Sticky MAC وحفظه بـ write memory، وتجربة أوضاع Shutdown و Restrict و Protect والاستعادة التلقائية ErrDisable.",
    pageRefs: "Unit 18 • ص 42–54",
    difficulty: "متوسط",
    durationMinutes: 25,
    toolsUsed: ["Cisco Packet Tracer / GNS3", "Cisco IOS Switch CLI"],
    prerequisitesAr: [
      "معرفة أن Port Security يعمل على Layer 2 باستخدام Source MAC Address وليس الـ IP",
      "فهم سبب رفض الأمر على البورتات الديناميكية (dynamic auto / desirable)",
    ],
    skillsAr: [
      "تحويل البورت من dynamic auto إلى switchport mode access",
      "تفعيل switchport port-security وتحديد maximum 2",
      "تفعيل Sticky MAC وحفظه بـ write memory",
      "المقارنة العملية بين Shutdown و Restrict و Protect",
      "الاستعادة اليدوية (shutdown/no shutdown) والتلقائية (ErrDisable Recovery)",
    ],
    topology: {
      titleAr: "توبولوجي Port Security الرسمي — PC + IP Phone + Unauthorized Laptop (Unit 18 — ص 44 و 54)",
      titleEn: "Unit 18 Lesson 4 — Switch Port Security Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 315,
      zones: [
        { label: "Authorized Workstation (Max = 2 MACs)", x: 25, y: 24, w: 465, h: 155, tone: "emerald" },
        { label: "Unauthorized Device (Violation Test)", x: 25, y: 196, w: 465, h: 100, tone: "rose" },
      ],
      nodes: [
        {
          id: "pc1",
          label: "PC1",
          kind: "pc",
          x: 115,
          y: 100,
          ip: "192.168.10.11/24",
          sublabel: "MAC: 0050.7966.6800",
          badge: "Allowed #1",
          badgeTone: "success",
        },
        {
          id: "phone1",
          label: "IP Phone",
          kind: "phone",
          x: 345,
          y: 100,
          ip: "Voice VLAN",
          sublabel: "MAC: 0050.7966.9500",
          badge: "Allowed #2",
          badgeTone: "success",
        },
        {
          id: "rogue",
          label: "Personal Laptop",
          kind: "attacker",
          x: 240,
          y: 246,
          ip: "Unauthorized",
          sublabel: "MAC: B.B.B.B",
          badge: "Triggers Violation",
          badgeTone: "danger",
        },
        {
          id: "sw1",
          label: "SW1",
          kind: "switch",
          x: 665,
          y: 165,
          ip: "e0/0: static access",
          sublabel: "max 2 • sticky • restrict/shut",
          badge: "Port Security ON",
          badgeTone: "accent",
        },
      ],
      links: [
        { from: "pc1", to: "phone1", fromIf: "NIC", toIf: "PC Port", label: "Daisy-chain", style: "trusted" },
        { from: "phone1", to: "sw1", fromIf: "SW Port", toIf: "e0/0", label: "2 MACs Allowed", style: "trusted" },
        { from: "rogue", to: "sw1", fromIf: "NIC", toIf: "e0/0 (if plugged)", label: "err-disabled / drop", style: "danger", curve: 18 },
      ],
      legendAr: [
        "الافتراضي عند تفعيل Port Security: Max MAC = 1 و Violation = Shutdown (err-disabled)",
        "Sticky MAC يُحفظ في running-config فقط — لازم write memory عشان ميتحذفش مع الريستارت",
      ],
    },
    addressingTable: [
      { device: "PC1", iface: "NIC", ipAddress: "192.168.10.11", subnetMask: "255.255.255.0", gatewayOrRole: "Authorized MAC: 0050.7966.6800" },
      { device: "IP Phone", iface: "SW Port", ipAddress: "Voice / DHCP", subnetMask: "255.255.255.0", gatewayOrRole: "Authorized MAC: 0050.7966.9500" },
      { device: "SW1", iface: "Ethernet0/0", ipAddress: "Layer 2 Access", subnetMask: "N/A", gatewayOrRole: "Port Security: max 2, sticky, violation restrict/shutdown" },
      { device: "Personal Laptop", iface: "NIC", ipAddress: "Unauthorized", subnetMask: "N/A", gatewayOrRole: "Rogue MAC: B.B.B.B (Blocked)" },
    ],
    steps: [
      {
        titleAr: "1) فحص وضع البورت وتحويله إلى Static Access + تفعيل Port Security و Sticky و Max 2",
        device: "SW1",
        explanationAr:
          "لو البورت على dynamic auto هيرفض Port Security؛ عشان كده نبدأ بـ switchport mode access، بعدين نفعّل Port Security ونسمح بـ 2 MAC (الكمبيوتر + التليفون) ونفعّل sticky ووضع المخالفة المطلوب، ونحفظ بـ write memory.",
        commands: `SW1# show interfaces e0/0 switchport
SW1# configure terminal
SW1(config)# interface e0/0
SW1(config-if)# switchport mode access
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# switchport port-security violation restrict
SW1(config-if)# end
SW1# write memory`,
        language: "cisco",
        lineNotes: [
          { cmd: "show interfaces e0/0 switchport", explainAr: "فحص وضع البورت الإداري قبل الإعداد للتأكد من حالته" },
          { cmd: "switchport mode access", explainAr: "تحويل البورت إلى Static Access (إجباري قبل Port Security)" },
          { cmd: "switchport port-security", explainAr: "تفعيل الحماية على البورت" },
          { cmd: "switchport port-security maximum 2", explainAr: "السماح بعنوانين MAC فقط (PC1 + IP Phone)" },
          { cmd: "switchport port-security mac-address sticky", explainAr: "تعلم عناوين MAC الشرعية تلقائياً وإضافتها لـ running-config" },
          { cmd: "switchport port-security violation restrict", explainAr: "رمي الترافيك المخالف + إرسال Syslog + زيادة العداد دون إغلاق البورت" },
          { cmd: "write memory", explainAr: "حفظ عناوين Sticky MAC في startup-config حتى لا تضيع عند الريستارت" },
        ],
        verifyCommands: `SW1# show port-security interface e0/0
SW1# show interface status
SW1# show running-config`,
        expectedOutput: `Port Security              : Enabled
Port Status                : Secure-up
Violation Mode             : Restrict
Maximum MAC Addresses      : 2
Total MAC Addresses        : 2
Sticky MAC Addresses       : 2
Security Violation Count   : 0`,
      },
      {
        titleAr: "2) استعادة بورت وقع في حالة err-disabled (يدوياً وتلقائياً بـ ErrDisable Recovery)",
        device: "SW1",
        explanationAr:
          "لو وضع المخالفة Shutdown والبورت اتقفل err-disabled: أولاً افصل الجهاز المخالف، بعدين يا إما تعمل shutdown ثم no shutdown على البورت، يا إما تفعّل ErrDisable Recovery من الـ Global Config.",
        commands: `! Manual recovery (بعد فصل الجهاز المخالف):
SW1(config)# interface e0/0
SW1(config-if)# shutdown
SW1(config-if)# no shutdown
SW1(config-if)# exit

! Automatic ErrDisable Recovery (Global Config — الافتراضي 300 ثانية):
SW1(config)# errdisable recovery cause psecure-violation
SW1(config)# errdisable recovery interval 180`,
        language: "cisco",
        lineNotes: [
          { cmd: "shutdown ثم no shutdown", explainAr: "الاستعادة اليدوية الفورية بعد إزالة الجهاز غير المصرح به" },
          { cmd: "errdisable recovery cause psecure-violation", explainAr: "تفعيل الاستعادة التلقائية للبورتات المغلقة بسبب Port Security" },
          { cmd: "errdisable recovery interval 180", explainAr: "تقليل وقت الانتظار إلى 180 ثانية بدلاً من الافتراضي 300 ثانية" },
        ],
        verifyCommands: `SW1# show errdisable recovery`,
        expectedOutput: `ErrDisable Reason            Timer Status
-----------------            --------------
psecure-violation            Enabled
Timer interval: 180 seconds`,
        warningAr: "أمر show errdisable recovery لا يعمل في Packet Tracer لكنه مطلوب جداً في الامتحان النظري والعملي على الأجهزة الحقيقية/GNS3.",
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "Command rejected: Ethernet0/0 is a dynamic port",
        causeAr: "البورت ما زال في الوضع الافتراضي dynamic auto أو dynamic desirable.",
        fixCommand: "SW1(config-if)# switchport mode access",
      },
      {
        problemAr: "رجّعت PC1 الأصلي بعد فصل اللابتوب المخالف وبرضو مفيش اتصال",
        causeAr: "البورت ما زال err-disabled ولن يرجع تلقائياً بدون recovery.",
        fixCommand: "SW1(config-if)# shutdown ثم no shutdown",
      },
      {
        problemAr: "عناوين Sticky MAC اختفت بعد ما السويتش عمل Reboot",
        causeAr: "Sticky MAC بتتسجل في running-config فقط ولم تُحفظ في startup-config.",
        fixCommand: "SW1# write memory",
      },
    ],
  },

  // =========================================================================
  // LAB 5 — Unit 18, Lesson 5: DHCP Server + DHCP Snooping + DAI
  // =========================================================================
  {
    id: "lab-u18-dhcp-dai",
    unitNumber: 18,
    term: 1,
    lessonIds: ["u18_l5"],
    titleAr: "إعداد سيرفر DHCP وحماية الشبكة بـ DHCP Snooping وفحص ARP الديناميكي (DAI)",
    titleEn: "DHCP Server, DHCP Snooping & Dynamic ARP Inspection (DAI)",
    summaryAr:
      "تطبيق توبولوجي الكتاب الكامل (R1 — SW2 — SW1 — PC1/PC2/PC3): تحويل R1 لسيرفر DHCP، تفعيل DHCP Snooping على SW1 و SW2 مع تحديد بورتات الـ Uplink كـ Trusted فقط، ثم تفعيل DAI لمنع هجمات ARP Spoofing و MITM اعتماداً على جدول الـ Binding.",
    pageRefs: "Unit 18 • ص 68–74",
    difficulty: "متقدم",
    durationMinutes: 25,
    toolsUsed: ["Cisco Packet Tracer / GNS3", "Cisco IOS Router & Switches"],
    prerequisitesAr: [
      "جميع منافذ السويتش تكون Untrusted افتراضياً بمجرد تفعيل DHCP Snooping أو DAI",
      "يجب تفعيل DHCP Snooping أولاً قبل DAI ليُبنى جدول DHCP Snooping Binding Table",
    ],
    skillsAr: [
      "إعداد DHCP Pool و Excluded Addresses على الراوتر R1",
      "تفعيل DHCP Snooping عالمياً وعلى VLAN 1 وتعطيل Option 82",
      "تحديد بورتات الـ Trust بدقة (e0/1 على SW2 و e0/0 على SW1)",
      "فحص جدول DHCP Snooping Binding Table",
      "تفعيل Dynamic ARP Inspection (DAI) وتوثيق بورتات الـ Uplink",
    ],
    topology: {
      titleAr: "توبولوجي DHCP Snooping و DAI الرسمي (Unit 18 — ص 68)",
      titleEn: "Unit 18 Lesson 5 — DHCP Snooping & DAI Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 330,
      zones: [
        { label: "Trusted Zone (DHCP Server)", x: 20, y: 70, w: 195, h: 190, tone: "emerald" },
        { label: "Protected Switches (DHCP Snooping + DAI)", x: 235, y: 70, w: 340, h: 190, tone: "blue" },
        { label: "Untrusted End Hosts (192.168.10.0/24)", x: 595, y: 20, w: 205, h: 290, tone: "amber" },
      ],
      nodes: [
        {
          id: "r1",
          label: "R1",
          kind: "router",
          x: 110,
          y: 165,
          ip: "G1/0: 192.168.10.1/24",
          sublabel: "Pool: weschools",
          badge: "DHCP Server",
          badgeTone: "success",
        },
        {
          id: "sw2",
          label: "SW2",
          kind: "switch",
          x: 315,
          y: 165,
          ip: "VLAN 1",
          sublabel: "e0/1 = TRUSTED",
          badge: "Snooping + DAI",
          badgeTone: "accent",
        },
        {
          id: "sw1",
          label: "SW1",
          kind: "switch",
          x: 495,
          y: 165,
          ip: "VLAN 1",
          sublabel: "e0/0 = TRUSTED",
          badge: "Snooping + DAI",
          badgeTone: "accent",
        },
        {
          id: "pc1",
          label: "PC1",
          kind: "pc",
          x: 700,
          y: 72,
          ip: "DHCP (.11)",
          sublabel: "Untrusted",
        },
        {
          id: "pc2",
          label: "PC2",
          kind: "pc",
          x: 700,
          y: 165,
          ip: "DHCP (.12)",
          sublabel: "Untrusted",
        },
        {
          id: "pc3",
          label: "PC3",
          kind: "pc",
          x: 700,
          y: 258,
          ip: "DHCP (.13)",
          sublabel: "Untrusted",
        },
      ],
      links: [
        { from: "r1", to: "sw2", fromIf: "G1/0 (.1)", toIf: "e0/1 [TRUST]", label: "Trusted", style: "trusted" },
        { from: "sw2", to: "sw1", fromIf: "e0/0 [UNTRUST]", toIf: "e0/0 [TRUST]", label: "Uplink", style: "trusted" },
        { from: "sw1", to: "pc1", fromIf: "e0/1", toIf: "NIC", style: "solid" },
        { from: "sw1", to: "pc2", fromIf: "e0/2", toIf: "NIC", style: "solid" },
        { from: "sw1", to: "pc3", fromIf: "e0/3", toIf: "NIC", style: "solid" },
      ],
      legendAr: [
        "البورت e0/0 على SW2 متجه نحو أجهزة المستخدمين لذا يظل Untrusted! فقط الـ Uplink المتجه لـ R1 هو Trusted",
        "يجب تفعيل DHCP Snooping قبل DAI دائماً حتى يُبنى جدول الـ Binding Table",
      ],
    },
    addressingTable: [
      { device: "R1", iface: "Gig1/0", ipAddress: "192.168.10.1", subnetMask: "255.255.255.0", gatewayOrRole: "DHCP Server (Excluded: .1–.10, DNS: 8.8.8.8)" },
      { device: "SW2", iface: "e0/1 (to R1)", ipAddress: "L2 Trusted", subnetMask: "N/A", gatewayOrRole: "DHCP Snooping Trust + DAI Trust" },
      { device: "SW2", iface: "e0/0 (to SW1)", ipAddress: "L2 Untrusted", subnetMask: "N/A", gatewayOrRole: "Faces end hosts -> remains Untrusted" },
      { device: "SW1", iface: "e0/0 (to SW2)", ipAddress: "L2 Trusted", subnetMask: "N/A", gatewayOrRole: "DHCP Snooping Trust + DAI Trust" },
      { device: "PC1 / PC2 / PC3", iface: "e0/1, e0/2, e0/3", ipAddress: "192.168.10.11–.13", subnetMask: "255.255.255.0", gatewayOrRole: "Dynamic via DHCP (Untrusted Ports)" },
    ],
    steps: [
      {
        titleAr: "1) إعداد R1 كسيرفر DHCP رسمي للشبكة",
        device: "R1",
        explanationAr:
          "استثنِ أول 10 عناوين IPs للراوترات والسيرفرات في Global Config، وبعدها أنشئ حوض weschools لشبكة 192.168.10.0/24.",
        commands: `R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.10
R1(config)# ip dhcp pool weschools
R1(dhcp-config)# network 192.168.10.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.10.1
R1(dhcp-config)# dns-server 8.8.8.8
R1(dhcp-config)# lease 1
R1(dhcp-config)# exit`,
        language: "cisco",
        lineNotes: [
          { cmd: "ip dhcp excluded-address 192.168.10.1 192.168.10.10", explainAr: "حجز أول 10 عناوين للراوتر والسويتشات (يُكتب في Global Config)" },
          { cmd: "ip dhcp pool weschools", explainAr: "إنشاء حوض DHCP باسم weschools" },
          { cmd: "network 192.168.10.0 255.255.255.0", explainAr: "تحديد الشبكة التي سيوزع منها السيرفر" },
          { cmd: "default-router 192.168.10.1", explainAr: "توزيع عنوان R1 كـ Default Gateway للأجهزة" },
          { cmd: "dns-server 8.8.8.8 & lease 1", explainAr: "توزيع DNS ومدة إيجار يوم واحد" },
        ],
      },
      {
        titleAr: "2) تفعيل DHCP Snooping و DAI على SW1 و SW2 وتوثيق بورتات الـ Uplink فقط",
        device: "SW1 & SW2",
        explanationAr:
          "فعّل DHCP Snooping عالمياً وعلى VLAN 1، عطّل Option 82، ثم اجعل بورت الـ Uplink فقط Trusted (على SW1 هو e0/0 وعلى SW2 هو e0/1)، وبعدها فعّل DAI على نفس الـ VLAN والبورتات الموثوقة.",
        commands: `! === على SW1 ===
SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 1
SW1(config)# no ip dhcp snooping information option
SW1(config)# interface e0/0
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# ip arp inspection trust
SW1(config-if)# exit
SW1(config)# ip arp inspection vlan 1

! === على SW2 ===
SW2(config)# ip dhcp snooping
SW2(config)# ip dhcp snooping vlan 1
SW2(config)# no ip dhcp snooping information option
SW2(config)# interface e0/1
SW2(config-if)# ip dhcp snooping trust
SW2(config-if)# ip arp inspection trust
SW2(config-if)# exit
SW2(config)# ip arp inspection vlan 1`,
        language: "cisco",
        lineNotes: [
          { cmd: "ip dhcp snooping", explainAr: "تفعيل عالمي إجباري (بدونه لن يعمل أمر الـ VLAN)" },
          { cmd: "ip dhcp snooping vlan 1", explainAr: "تفعيل الحماية على VLAN 1" },
          { cmd: "no ip dhcp snooping information option", explainAr: "تعطيل Option 82 حتى لا يرفض الراوتر طلبات نفس الـ LAN" },
          { cmd: "ip dhcp snooping trust", explainAr: "توثيق بورت الـ Uplink فقط (e0/0 على SW1 و e0/1 على SW2)" },
          { cmd: "ip arp inspection vlan 1 & trust", explainAr: "تفعيل DAI لمنع ARP Spoofing مع توثيق نفس بورتات الـ Uplink" },
        ],
        verifyCommands: `SW1# show ip dhcp snooping binding
SW1# show ip arp inspection interfaces`,
        expectedOutput: `MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
00:50:79:66:68:01   192.168.10.11    86340       dhcp-snooping  1     Ethernet0/1
00:50:79:66:68:02   192.168.10.12    86340       dhcp-snooping  1     Ethernet0/2`,
        warningAr: "بورت e0/0 على SW2 متجه نحو SW1 والمستخدمين — إوعى تعمله Trust عشان لو مهاجم وصل DHCP وهمي على SW1 السويتش SW2 يوقفه!",
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "الأجهزة مش بتاخد IP من سيرفر DHCP بعد تفعيل Snooping",
        causeAr: "نسيت تعطّل Option 82 (no ip dhcp snooping information option) أو نسيت تعمل trust لبورت الـ Uplink.",
        fixCommand: "no ip dhcp snooping information option + ip dhcp snooping trust",
      },
      {
        problemAr: "جهاز له Static IP رسائل الـ ARP بتاعته بتتعملها Block بسبب DAI",
        causeAr: "DAI بيتحقق من جدول الـ DHCP Binding فقط؛ والأجهزة ذات الـ Static IP مش موجودة فيه.",
        fixCommand: "أنشئ ARP ACL يدوي يربط IP و MAC الجهاز الـ Static وطبّقه على الـ VLAN.",
      },
    ],
  },

  // =========================================================================
  // LAB 6 — Unit 19, Lessons 1 & 2: Kali Linux Recon (DNSRecon / Dig / Whois / Nmap / Wireshark)
  // =========================================================================
  {
    id: "lab-u19-recon-aaa",
    unitNumber: 19,
    term: 1,
    lessonIds: ["u19_l1", "u19_l2"],
    titleAr: "الاستطلاع السلبي والنشط على Kali Linux (DNSRecon • Dig • Whois • Nmap • Wireshark)",
    titleEn: "Kali Linux Passive & Active Reconnaissance — DNS, Whois, Nmap & Wireshark",
    summaryAr:
      "تنفيذ جميع أوامر Kali Linux العملية في الوحدة 19 على الأهداف المصرح بها في الكتاب (h4cker.org و tesla.com و 10.6.6.0/24 و 172.17.0.2): الاستطلاع السلبي (dnsrecon, dig, dig mx, whois, nslookup) ثم الاستطلاع النشط بـ Nmap (-sn, -sT, sudo -sU, sudo -sS, -sV) وتحليل الحزم بـ Wireshark.",
    pageRefs: "Unit 19 • ص 11–25",
    difficulty: "متوسط",
    durationMinutes: 25,
    toolsUsed: ["Cisco Skills for All Kali Linux VM", "DNSRecon / Dig / Whois", "Nmap & Wireshark"],
    prerequisitesAr: [
      "التمييز بين Passive Recon (بدون تفاعل مباشر مع الهدف) و Active Recon (إرسال Probes)",
      "معرفة دلالات ردود Nmap SYN Scan: SYN/ACK = Open | RST = Closed | No Reply = Filtered",
    ],
    skillsAr: [
      "جمع سجلات DNS والـ MX Records بـ dnsrecon و dig و nslookup",
      "معرفة بيانات ملكية الدومين بـ whois",
      "تنفيذ فحوصات Nmap (-sn و -sT و sudo -sU و sudo -sS و -sV)",
      "تحليل استجابات SYN Scan (SYN/ACK, RST, No Reply)",
      "التقاط وتحليل حزم الشبكة باستخدام Wireshark للاستخدامات الشرعية",
    ],
    topology: {
      titleAr: "توبولوجي لاب Kali Linux Recon و Nmap و Wireshark (Unit 19 — ص 13–25)",
      titleEn: "Unit 19 Lessons 1 & 2 — Passive & Active Recon Lab Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 300,
      zones: [
        { label: "Penetration Testing Lab (Kali Linux VM)", x: 20, y: 24, w: 280, h: 252, tone: "rose" },
        { label: "Authorized Active Scan Targets", x: 325, y: 24, w: 230, h: 252, tone: "amber" },
        { label: "Public OSINT / DNS Targets", x: 580, y: 24, w: 220, h: 252, tone: "blue" },
      ],
      nodes: [
        {
          id: "kali",
          label: "Kali Linux VM",
          kind: "attacker",
          x: 160,
          y: 148,
          ip: "10.6.6.10/24",
          sublabel: "dnsrecon • dig • nmap • Wireshark",
          badge: "Pentester VM",
          badgeTone: "danger",
        },
        {
          id: "target_net",
          label: "Target Host",
          kind: "server",
          x: 440,
          y: 105,
          ip: "172.17.0.2",
          sublabel: "Ports: 21/tcp, 80/tcp, 53/udp",
          badge: "Nmap Target",
          badgeTone: "warn",
        },
        {
          id: "lan_sub",
          label: "Lab Subnet",
          kind: "switch",
          x: 440,
          y: 222,
          ip: "10.6.6.0/24",
          sublabel: "nmap -sn (ICMP Sweep)",
        },
        {
          id: "dns_web",
          label: "h4cker.org / tesla.com",
          kind: "cloud",
          x: 690,
          y: 148,
          ip: "185.199.108.153",
          sublabel: "DNS A / MX / NS / Whois",
          badge: "Passive OSINT",
          badgeTone: "accent",
        },
      ],
      links: [
        { from: "kali", to: "target_net", label: "nmap -sT / -sU / -sV", style: "danger" },
        { from: "kali", to: "lan_sub", label: "nmap -sn", style: "wan" },
        { from: "target_net", to: "dns_web", label: "dig / dnsrecon / whois", style: "dashed" },
      ],
      legendAr: [
        "الاستطلاع السلبي (DNS/Whois/OSINT) آمن تماماً ولا يرسل Probes مزعجة للهدف",
        "فحص UDP (-sU) و SYN (-sS) يتطلبان صلاحية sudo/root في Kali Linux",
      ],
    },
    addressingTable: [
      { device: "Kali Linux VM", iface: "eth0", ipAddress: "10.6.6.10", subnetMask: "255.255.255.0", gatewayOrRole: "Reconnaissance, Nmap & Wireshark Host" },
      { device: "Target Host", iface: "eth0", ipAddress: "172.17.0.2", subnetMask: "255.255.0.0", gatewayOrRole: "Active Scan Target (-sT, sudo -sU, -sV)" },
      { device: "Lab Subnet", iface: "LAN", ipAddress: "10.6.6.0/24", subnetMask: "255.255.255.0", gatewayOrRole: "Host Discovery Target (nmap -sn)" },
      { device: "h4cker.org", iface: "Public DNS", ipAddress: "185.199.108.153", subnetMask: "Public", gatewayOrRole: "Authorized Passive DNS & Whois Target" },
    ],
    steps: [
      {
        titleAr: "1) أوامر الاستطلاع السلبي (Passive Reconnaissance) — DNS و MX و Whois",
        device: "Kali Linux",
        explanationAr:
          "جمع معلومات عن الدومين والـ Subdomains وسيرفرات البريد والمالك بدون إرسال Probes مزعجة للهدف.",
        commands: `dnsrecon -d h4cker.org
dig h4cker.org
dig h4cker.org mx
whois h4cker.org
whois tesla.com
nslookup h4cker.org`,
        language: "bash",
        lineNotes: [
          { cmd: "dnsrecon -d h4cker.org", explainAr: "حصر سجلات NS و SOA و A و DNSSEC والـ Subdomains" },
          { cmd: "dig h4cker.org", explainAr: "جلب عناوين الـ IP وسجلات A الخاصة بالموقع" },
          { cmd: "dig h4cker.org mx", explainAr: "معرفة سيرفرات البريد الإلكتروني (Mail Exchanger) للدومين" },
          { cmd: "whois h4cker.org / tesla.com", explainAr: "معرفة شركة التسجيل والبيانات الإدارية والتقنية للدومين" },
          { cmd: "nslookup h4cker.org", explainAr: "استعلام DNS سريع (يعمل على ويندوز ولينكس)" },
        ],
        expectedOutput: `[*] Performing General Enumeration of Domain: h4cker.org
[+] A h4cker.org 185.199.108.153
;; ANSWER SECTION: h4cker.org. IN MX 10 mail.h4cker.org.`,
      },
      {
        titleAr: "2) أوامر الاستطلاع النشط وفحص المنافذ بـ Nmap (-sn, -sT, sudo -sU, -sS, -sV)",
        device: "Kali Linux",
        explanationAr:
          "اكتشف الأجهزة الشغالة أولاً بـ -sn، وبعدين افحص منافذ TCP بـ -sT (أو -sS النصف مفتوح)، ومنافذ UDP (مثل DNS/SNMP/DHCP) بـ sudo -sU، وحدّد إصدار الخدمة بـ -sV.",
        commands: `# 1. Host Discovery (ICMP Ping Sweep):
nmap -sn 10.6.6.0/24

# 2. Full TCP Connect Scan (No root privileges needed):
nmap -sT 172.17.0.2

# 3. Half-Open SYN Scan (Needs sudo/root):
sudo nmap -sS 172.17.0.2

# 4. UDP Port Scan (Requires root / sudo):
sudo nmap -sU 172.17.0.2

# 5. Service Version Detection on Port 80 (or 21):
nmap -sV -p 80 172.17.0.2`,
        language: "bash",
        lineNotes: [
          { cmd: "nmap -sn 10.6.6.0/24", explainAr: "اكتشاف الأجهزة النشطة (Host Discovery) بـ ICMP بدون فحص منافذ" },
          { cmd: "nmap -sT 172.17.0.2", explainAr: "فحص TCP Connect كامل (يكمّل 3-Way Handshake ولا يحتاج root)" },
          { cmd: "sudo nmap -sS 172.17.0.2", explainAr: "فحص SYN النصف مفتوح (SYN/ACK=Open, RST=Closed, No Reply=Filtered)" },
          { cmd: "sudo nmap -sU 172.17.0.2", explainAr: "فحص منافذ UDP (يحتاج sudo؛ ICMP unreachable = Closed)" },
          { cmd: "nmap -sV -p 80 172.17.0.2", explainAr: "تحديد اسم وإصدار الخدمة على بورت 80 (أو 21)" },
        ],
        expectedOutput: `PORT   STATE         SERVICE  VERSION
21/tcp open          ftp      vsftpd 2.3.4
80/tcp open          http     Apache httpd 2.4.x
53/udp open|filtered domain`,
        warningAr: "الفحص النشط العنيف (Aggressive Scan) ممكن يسبب Crash للأجهزة القديمة أو الضعيفة!",
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "أمر nmap -sU يرفض العمل برسالة تتعلق بالصلاحيات",
        causeAr: "فحص UDP يتطلب إرسال Raw Packets ولا يعمل إلا بصلاحية Root.",
        fixCommand: "sudo nmap -sU 172.17.0.2",
      },
      {
        problemAr: "بعض الأجهزة الشغالة لا تظهر في nmap -sn",
        causeAr: "الجدار الناري على تلك الأجهزة يمنع رسائل ICMP (Ping).",
        fixCommand: "استخدم فحص TCP/Version مثل nmap -sT أو nmap -sV على البورتات المفتوحة.",
      },
    ],
  },

  // =========================================================================
  // LAB 7 — Unit 19, Lessons 3, 4 & 5: Vulnerability Scanning, CVSS & 802.1x AAA Lab
  // =========================================================================
  {
    id: "lab-u19-vuln-aaa",
    unitNumber: 19,
    term: 1,
    lessonIds: ["u19_l3", "u19_l4", "u19_l5"],
    titleAr: "فحص الثغرات (OpenVAS / CVSS) ومعمارية المصادقة المركزية 802.1x و AAA (TACACS+ و RADIUS)",
    titleEn: "Vulnerability Assessment (CVE/CVSS Triage) & IEEE 802.1x AAA Architecture",
    summaryAr:
      "تطبيق عملي لمنهجية الوحدة 19 دروس 3 و 4 و 5: تنفيذ مراحل فحص الثغرات الأربع (OpenVAS/Nessus)، فرز النتائج (True/False Positive & Negative) وتقييم الخطورة بـ CVE/CWE/CVSS وتأكيد الاستغلال بـ Metasploit، ثم تتبع خطوات مصادقة IEEE 802.1x الستة ومقارنة TACACS+ (TCP 49) بـ RADIUS (UDP 1645/1812).",
    pageRefs: "Unit 19 • ص 29–50",
    difficulty: "متوسط",
    durationMinutes: 20,
    toolsUsed: ["OpenVAS / Nessus (Concept)", "CVE / CWE / CVSS v3", "IEEE 802.1x & Cisco Secure ACS"],
    prerequisitesAr: [
      "فهم الفرق بين Port Scanning (يكشف البورتات المفتوحة) و Vulnerability Scanning (يكشف الثغرات الحقيقية)",
      "معرفة أن False Negative أخطر نتيجة وأن True Negative أفضل نتيجة",
    ],
    skillsAr: [
      "تطبيق المراحل الـ 4 لفحص الثغرات: Discovery -> Data Collection -> Vulnerability Check -> Report",
      "تصنيف خطورة الثغرة بمعيار CVSS (0–10) وفهم Backporting لتقليل False Positives",
      "تتبع خطوات مصادقة IEEE 802.1x الستة (Supplicant -> Authenticator -> AAA Server)",
      "التمييز الدقيق بين TACACS+ (TCP 49 / تشفير كامل / فصل AAA) و RADIUS (UDP 1645,1812 / تشفير الباسوورد فقط)",
    ],
    topology: {
      titleAr: "توبولوجي فحص الثغرات ومعمارية 802.1x AAA المركزية (Unit 19 — ص 34 و 49–50)",
      titleEn: "Unit 19 Lessons 3–5 — Vulnerability Scanner & IEEE 802.1x AAA Flow",
      viewBoxWidth: 820,
      viewBoxHeight: 330,
      zones: [
        { label: "Vulnerability Assessment Flow (L3 & L4)", x: 20, y: 18, w: 780, h: 132, tone: "amber" },
        { label: "IEEE 802.1x Identity-Based Access Control — AAA (L5)", x: 20, y: 170, w: 780, h: 142, tone: "emerald" },
      ],
      nodes: [
        {
          id: "scanner",
          label: "OpenVAS / Nessus",
          kind: "attacker",
          x: 135,
          y: 84,
          ip: "Credentialed / Uncred",
          sublabel: "4 Stages + Metasploit Verify",
          badge: "Vuln Scanner",
          badgeTone: "warn",
        },
        {
          id: "app_srv",
          label: "Target Server",
          kind: "server",
          x: 415,
          y: 84,
          ip: "Old Apache / OS",
          sublabel: "Check Backporting",
        },
        {
          id: "cvss_db",
          label: "CVE / CWE / CVSS",
          kind: "cloud",
          x: 690,
          y: 84,
          ip: "Score: 0.0 – 10.0",
          sublabel: "Critical = 9.0–10.0",
          badge: "Prioritize Fixes",
          badgeTone: "danger",
        },
        {
          id: "supplicant",
          label: "PC (Supplicant)",
          kind: "pc",
          x: 135,
          y: 242,
          ip: "192.168.50.10/24",
          sublabel: "Requests Access",
        },
        {
          id: "auth_sw",
          label: "SW1 (Authenticator)",
          kind: "switch",
          x: 415,
          y: 242,
          ip: "802.1x Port Control",
          sublabel: "Forwards ONLY (No Validate)",
          badge: "Switch",
          badgeTone: "accent",
        },
        {
          id: "aaa_srv",
          label: "Cisco Secure ACS",
          kind: "server",
          x: 690,
          y: 242,
          ip: "192.168.50.250",
          sublabel: "TACACS+ TCP 49 | RADIUS UDP 1645/1812",
          badge: "AAA Server",
          badgeTone: "success",
        },
      ],
      links: [
        { from: "scanner", to: "app_srv", label: "Scan + Confirm Exploit", style: "wan" },
        { from: "app_srv", to: "cvss_db", label: "CVE-YEAR-NUM & Base Score", style: "dashed" },
        { from: "supplicant", to: "auth_sw", label: "1–3: EAP Credentials", style: "solid" },
        { from: "auth_sw", to: "aaa_srv", label: "4–5: TACACS+ / RADIUS ONLY!", style: "trusted" },
      ],
      legendAr: [
        "بروتوكولات RADIUS و TACACS+ تعمل فقط بين الـ Authenticator (السويتش) والـ AAA Server — أبداً مش بين الـ Client والسويتش",
        "TACACS+ = TCP 49 وتشفير الباكيت كامل + فصل Auth/Authz | RADIUS = UDP 1645/1812 وتشفير الباسوورد فقط + دمج Auth/Authz",
      ],
    },
    addressingTable: [
      { device: "OpenVAS / Nessus", iface: "Scanner Host", ipAddress: "10.6.6.10", subnetMask: "255.255.255.0", gatewayOrRole: "4 Stages: Discovery -> Data Collection -> Check -> Report" },
      { device: "PC (Supplicant)", iface: "NIC", ipAddress: "192.168.50.10", subnetMask: "255.255.255.0", gatewayOrRole: "End Client requesting network access via 802.1x" },
      { device: "SW1 (Authenticator)", iface: "Access Port", ipAddress: "192.168.50.2", subnetMask: "255.255.255.0", gatewayOrRole: "Forwards credentials to ACS (does NOT validate locally)" },
      { device: "Cisco Secure ACS", iface: "AAA Server", ipAddress: "192.168.50.250", subnetMask: "255.255.255.0", gatewayOrRole: "TACACS+ (TCP 49) / RADIUS (UDP 1645 & 1812)" },
    ],
    steps: [
      {
        titleAr: "1) منهجية فحص وتحليل وترتيب أولويات الثغرات (OpenVAS / CVSS / Metasploit)",
        device: "Pentest Workflow",
        explanationAr:
          "الفحص الآلي وحده لا يكفي (يكشف الثغرات المعروفة فقط وقد يعطي False Positives بسبب Backporting)؛ اتبع الخطوات الـ 4 القياسية:",
        commands: `Stage 1 (Discovery):        Find live hosts & open ports (e.g., Nmap)
Stage 2 (Data Collection):  Identify running services & exact versions
Stage 3 (Vuln Check):       Match against known CVE database (CVE-YEAR-NUMBER)
Stage 4 (Verify & Report):  Check Backporting -> Confirm exploitability (Metasploit) -> Rank by CVSS Base Score (9.0-10.0 Critical first)`,
        language: "steps",
        lineNotes: [
          { cmd: "Backporting Check", explainAr: "التأكد أن الإصدار القديم لم يُرقَّع أمنياً حتى لا تكتب False Positive" },
          { cmd: "CVSS Base Score", explainAr: "أهم مقياس وإجباري دائماً: Critical (9.0–10.0) ثم High (7.0–8.9) ثم Medium (4.0–6.9)" },
          { cmd: "Metasploit Verification", explainAr: "أفضل طريقة للتأكد أن الثغرة حقيقية هي اختبار استغلالها فعلياً" },
        ],
      },
      {
        titleAr: "2) تتبع خطوات مصادقة IEEE 802.1x الستة واختيار TACACS+ أم RADIUS",
        device: "802.1x & AAA Server",
        explanationAr:
          "في الشبكات السلكية المؤمّنة بـ 802.1x، لا يحصل أي جهاز على وصول للشبكة لمجرد توصيل الكابل؛ بل يمر بالـ 6 خطوات التالية:",
        commands: `Step 1: Client (Supplicant) sends access request -> Switch (Authenticator)
Step 2: Authenticator prompts Client for login credentials
Step 3: Client sends Username & Password -> Authenticator
Step 4: Authenticator forwards credentials -> AAA Server using TACACS+ (TCP 49) or RADIUS (UDP 1645/1812)
Step 5: AAA Server validates credentials & instructs Authenticator to ALLOW or DENY
Step 6: Authenticator opens the port for the Client (and Accounting logs all actions)`,
        language: "steps",
        lineNotes: [
          { cmd: "TACACS+ (TCP 49)", explainAr: "لإدارة أجهزة الشبكة (Cisco)، يشفّر الباكيت كامل، ويفصل Authentication عن Authorization" },
          { cmd: "RADIUS (UDP 1645/1812)", explainAr: "لإدارة دخول المستخدمين النهائيين، يشفّر الباسوورد فقط، ويدمج Auth + Authz" },
        ],
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "تقرير الفحص الآلي ذكر ثغرة خطيرة على Apache لكن السيرفر مؤمّن فعلياً",
        causeAr: "النظام مطبّق عليه Backporting (ترقيع أمني مع بقاء رقم الإصدار القديم) فنتج False Positive.",
        fixCommand: "تحقق يدوياً بالـ Direct Check وجرّب تأكيد القابلية للاستغلال (Exploitability) قبل تسليم التقرير.",
      },
      {
        problemAr: "حزم المصادقة بين السويتش وسيرفر TACACS+ لا تصل عبر الـ Firewall",
        causeAr: "الجدار الناري يحجب المنفذ الصحيح أو تم فتح UDP بدلاً من TCP.",
        fixCommand: "افتح TCP Port 49 لـ TACACS+ (أو UDP Ports 1645 و 1812 لـ RADIUS).",
      },
    ],
  },

  // =========================================================================
  // LAB 8 — Unit 20, Lessons 1 & 2: Static NAT, Dynamic NAT & PAT (Overload)
  // =========================================================================
  {
    id: "lab-u20-nat-pat",
    unitNumber: 20,
    term: 1,
    lessonIds: ["u20_l1", "u20_l2"],
    titleAr: "إعداد الـ NAT بجميع أنواعه: Static NAT و Dynamic NAT و PAT (Overload)",
    titleEn: "Cisco NAT Lab — Static NAT, Dynamic NAT Pool & PAT Overload",
    summaryAr:
      "تطبيق توبولوجي الكتاب الرسمي (PCs 192.168.1.3/.4 — NAT_Router — ISP — R2 — Google 8.8.8.8): تعريف واجهات inside/outside، إعداد Static NAT 1:1، إعداد Dynamic NAT بـ ACL وحوض WE (51 IP)، ثم تشغيل PAT Overload لمشاركة IP واحد.",
    pageRefs: "Unit 20 • ص 11–29",
    difficulty: "متوسط",
    durationMinutes: 25,
    toolsUsed: ["Cisco Packet Tracer / GNS3", "Cisco IOS NAT Router"],
    prerequisitesAr: [
      "وجود Default Route (S* 0.0.0.0/0) على NAT_Router متجه إلى ISP (200.1.1.253)",
      "التمييز بين Inside Local / Inside Global / Outside Local / Outside Global",
    ],
    skillsAr: [
      "تحديد ip nat inside و ip nat outside (الخطوة المشتركة في كل الأنواع)",
      "التمييز بين Inside Local / Inside Global / Outside Local / Outside Global",
      "إعداد Static NAT (1:1 دائم بدون ACL)",
      "إعداد Dynamic NAT (ACL + Pool + ربطهم)",
      "إعداد PAT باستخدام كلمة overload على الواجهة الخارجية",
      "فحص show ip nat translations و show ip nat statistics و clear ip nat translation *",
    ],
    topology: {
      titleAr: "توبولوجي لاب NAT الرسمي (Unit 20 — ص 12 و 23 و 28)",
      titleEn: "Unit 20 Lessons 1 & 2 — Static / Dynamic NAT & PAT Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 315,
      zones: [
        { label: "Inside Private LAN (192.168.1.0/24)", x: 18, y: 24, w: 300, h: 270, tone: "amber" },
        { label: "Outside / Public Internet (200.1.1.0/24 -> 203.0.113.0/24)", x: 338, y: 24, w: 464, h: 270, tone: "blue" },
      ],
      nodes: [
        {
          id: "pc1",
          label: "PC1",
          kind: "pc",
          x: 92,
          y: 100,
          ip: "192.168.1.3/24",
          sublabel: "Static -> 200.1.1.100",
        },
        {
          id: "pc2",
          label: "PC2",
          kind: "pc",
          x: 92,
          y: 225,
          ip: "192.168.1.4/24",
          sublabel: "Static -> 200.1.1.101",
        },
        {
          id: "sw1",
          label: "SW1",
          kind: "switch",
          x: 225,
          y: 162,
          ip: "LAN Switch",
        },
        {
          id: "nat_r",
          label: "NAT_Router",
          kind: "router",
          x: 375,
          y: 162,
          ip: "G0/0: 192.168.1.1",
          sublabel: "G0/1: 200.1.1.254",
          badge: "NAT Edge",
          badgeTone: "accent",
        },
        {
          id: "isp",
          label: "ISP",
          kind: "isp",
          x: 525,
          y: 162,
          ip: "G0/0: 200.1.1.253",
          sublabel: "G0/1: 203.0.113.1",
        },
        {
          id: "r2",
          label: "R2",
          kind: "router",
          x: 650,
          y: 162,
          ip: "G0/0: 203.0.113.2",
          sublabel: "G0/1: 8.8.8.1",
        },
        {
          id: "google",
          label: "google.com",
          kind: "server",
          x: 755,
          y: 162,
          ip: "8.8.8.8",
          sublabel: "External Server",
          badge: "Public",
          badgeTone: "success",
        },
      ],
      links: [
        { from: "pc1", to: "sw1", style: "solid" },
        { from: "pc2", to: "sw1", style: "solid" },
        { from: "sw1", to: "nat_r", toIf: "G0/0 [in]", style: "solid" },
        { from: "nat_r", to: "isp", fromIf: "G0/1 [out]", toIf: "G0/0", label: "200.1.1.0/24", style: "wan" },
        { from: "isp", to: "r2", fromIf: "G0/1", toIf: "G0/0", label: "203.0.113.0/24", style: "wan" },
        { from: "r2", to: "google", fromIf: "G0/1", label: "8.8.8.0/24", style: "solid" },
      ],
      legendAr: [
        "راوتر ISP و R2 لا يعرفان شيئاً عن شبكة 192.168.1.0/24 الخاصة — لذلك يفشل Ping قبل NAT وينجح بعده",
        "في PAT تشارك كل الأجهزة IP واحد (200.1.1.254) بأرقام بورتات مختلفة (+65,000 جلسة)",
      ],
    },
    addressingTable: [
      { device: "PC1", iface: "NIC", ipAddress: "192.168.1.3", subnetMask: "255.255.255.0", gatewayOrRole: "Inside Local -> Static Global: 200.1.1.100" },
      { device: "PC2", iface: "NIC", ipAddress: "192.168.1.4", subnetMask: "255.255.255.0", gatewayOrRole: "Inside Local -> Static Global: 200.1.1.101" },
      { device: "NAT_Router", iface: "Gig0/0", ipAddress: "192.168.1.1", subnetMask: "255.255.255.0", gatewayOrRole: "ip nat inside" },
      { device: "NAT_Router", iface: "Gig0/1", ipAddress: "200.1.1.254", subnetMask: "255.255.255.0", gatewayOrRole: "ip nat outside (Default Route via 200.1.1.253)" },
      { device: "ISP", iface: "Gig0/0 / Gig0/1", ipAddress: "200.1.1.253 / 203.0.113.1", subnetMask: "255.255.255.0", gatewayOrRole: "Public Transit Router" },
      { device: "Google Server", iface: "NIC", ipAddress: "8.8.8.8", subnetMask: "255.255.255.0", gatewayOrRole: "Outside Local / Outside Global" },
    ],
    steps: [
      {
        titleAr: "1) الخطوة الإجبارية في كل الأنواع: تعريف واجهتي Inside و Outside",
        device: "NAT_Router",
        explanationAr:
          "حدّد الواجهة المتجهة للـ LAN كـ ip nat inside والواجهة المتجهة للـ ISP كـ ip nat outside، وتأكد من وجود Default Route بـ show ip route.",
        commands: `NAT_Router(config)# interface GigabitEthernet 0/0
NAT_Router(config-if)# ip nat inside
NAT_Router(config-if)# exit
NAT_Router(config)# interface GigabitEthernet 0/1
NAT_Router(config-if)# ip nat outside
NAT_Router(config-if)# exit`,
        language: "cisco",
        lineNotes: [
          { cmd: "Gig0/0 -> ip nat inside", explainAr: "تحديد الواجهة المتجهة للشبكة الخاصة 192.168.1.0/24" },
          { cmd: "Gig0/1 -> ip nat outside", explainAr: "تحديد الواجهة المتجهة للـ ISP والإنترنت" },
        ],
        verifyCommands: `NAT_Router# show ip route`,
      },
      {
        titleAr: "2) تطبيق Static NAT (ربط دائم 1-to-1 بدون ACL)",
        device: "NAT_Router",
        explanationAr:
          "اربط كل IP خاص بـ IP عام ثابت (الخاص الأول Inside Local وبعده العام Inside Global).",
        commands: `NAT_Router(config)# ip nat inside source static 192.168.1.3 200.1.1.100
NAT_Router(config)# ip nat inside source static 192.168.1.4 200.1.1.101`,
        language: "cisco",
        lineNotes: [
          { cmd: "192.168.1.3 200.1.1.100", explainAr: "الترتيب إجباري: Inside Local أولاً ثم Inside Global ثانياً" },
        ],
        verifyCommands: `NAT_Router# show ip nat translations`,
        expectedOutput: `Pro  Inside global      Inside local       Outside local      Outside global
icmp 200.1.1.100:1      192.168.1.3:1      8.8.8.8:1          8.8.8.8:1
---  200.1.1.100        192.168.1.3        ---                ---
---  200.1.1.101        192.168.1.4        ---                ---`,
      },
      {
        titleAr: "3) أو تطبيق Dynamic NAT (ACL + حوض 51 IP عام اسمه WE)",
        device: "NAT_Router",
        explanationAr:
          "اعمل ACL 1 للشبكة الداخلية، وأنشئ حوض WE من .100 إلى .150، واربطهم ببعض (لو الجهاز رقم 52 طلب إنترنت الباكيت بتترمي لحد ما IP يفضى).",
        commands: `NAT_Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255
NAT_Router(config)# ip nat pool WE 200.1.1.100 200.1.1.150 netmask 255.255.255.0
NAT_Router(config)# ip nat inside source list 1 pool WE`,
        language: "cisco",
        lineNotes: [
          { cmd: "access-list 1 permit 192.168.1.0 0.0.0.255", explainAr: "تحديد الشبكة الداخلية المسموح لها بالترجمة (لا تُطبق على واجهة)" },
          { cmd: "ip nat pool WE 200.1.1.100 200.1.1.150 netmask 255.255.255.0", explainAr: "إنشاء حوض بـ 51 عنوان عام متاح للتوزيع المؤقت" },
          { cmd: "ip nat inside source list 1 pool WE", explainAr: "ربط الـ ACL بالحوض لتشغيل Dynamic NAT" },
        ],
      },
      {
        titleAr: "4) أو تطبيق PAT / NAT Overload (الأكثر شيوعاً — مشاركة IP الواجهة الخارجية)",
        device: "NAT_Router",
        explanationAr:
          "نفس الـ ACL لكن بدل الحوض نستخدم الواجهة الخارجية مع كلمة overload في النهاية عشان كل الأجهزة تشارك 200.1.1.254 بأرقام بورتات مختلفة.",
        commands: `NAT_Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255
NAT_Router(config)# ip nat inside source list 1 interface Gig0/1 overload`,
        language: "cisco",
        lineNotes: [
          { cmd: "interface Gig0/1 overload", explainAr: "مشاركة IP الواجهة الخارجية (200.1.1.254) عبر البورتات (+65,000 جلسة)" },
        ],
        verifyCommands: `NAT_Router# show ip nat translations
NAT_Router# show ip nat statistics
NAT_Router# clear ip nat translation *`,
        expectedOutput: `Pro  Inside global       Inside local       Outside local      Outside global
icmp 200.1.1.254:1024    192.168.1.3:1      8.8.8.8:1          8.8.8.8:1
icmp 200.1.1.254:1025    192.168.1.4:1      8.8.8.8:1          8.8.8.8:1`,
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "الـ Ping إلى 8.8.8.8 بيفشل وجدول show ip nat translations فاضي",
        causeAr: "نسيت تكتب ip nat inside أو ip nat outside على إحدى الواجهتين، أو رقم الـ ACL في أمر NAT مختلف عن الـ access-list.",
        fixCommand: "راجع الواجهتين بـ show ip nat statistics وتأكد إن list 1 يطابق access-list 1.",
      },
      {
        problemAr: "في Dynamic NAT، بعض الأجهزة بتفصل لما عدد المتصلين يكبر",
        causeAr: "العناوين في الـ Pool خلصت (Pool Exhaustion) فالمطلوب التبديل إلى PAT.",
        fixCommand: "أضف overload لآخر أمر ip nat inside source list 1 ...",
      },
    ],
  },

  // =========================================================================
  // LAB 9 — Unit 20, Lessons 3 & 4: Site-to-Site IPsec VPN & GRE over IPsec + OSPF
  // =========================================================================
  {
    id: "lab-u20-ipsec-gre",
    unitNumber: 20,
    term: 1,
    lessonIds: ["u20_l3", "u20_l4"],
    titleAr: "إعداد نفق Site-to-Site IPsec VPN (الخطوات الـ 5 على R1 و R2) و GRE over IPsec مع OSPF",
    titleEn: "Site-to-Site IPsec VPN (Both Peers) & GRE Tunnel over IPsec with OSPF",
    summaryAr:
      "أقوى لاب في الترم الأول على توبولوجي الكتاب الرسمي (Site A 192.168.1.0/24 — R1 — ISP — R2 — Site B 192.168.2.0/24): تفعيل securityk9، تنفيذ خطوات IPsec الخمسة كاملة على R1 و R2 المعكوسة (ISAKMP -> Transform-Set -> ACL 100 -> Crypto Map -> Apply)، ثم إنشاء GRE Tunnel (9.0.0.0/30) لتشغيل OSPF Multicast وتشفيره بـ IPsec.",
    pageRefs: "Unit 20 • ص 37–60",
    difficulty: "متقدم",
    durationMinutes: 35,
    toolsUsed: ["Cisco Packet Tracer / GNS3", "Cisco ISR 4331 / C1900 (securityk9)"],
    prerequisitesAr: [
      "توفر اتصال Public Ping ناجح بين 200.0.100.1 (R1) و 200.0.200.1 (R2) عبر ISP",
      "تطابق كامل لإعدادات IKE Phase 1 (ISAKMP + PSK) و Phase 2 (Transform-Set) بين الطرفين مع عكس الـ Peer والـ ACL",
    ],
    skillsAr: [
      "التحقق من حزمة securityk9 وتفعيلها على C1900 / C2900",
      "IKE Phase 1: ISAKMP Policy (AES 256, SHA, Pre-Share, DH Group 5) + Key",
      "IKE Phase 2: Transform-Set (esp-aes esp-sha-hmac) + Interesting Traffic ACL",
      "ربط الإعدادات في Crypto Map وتطبيقها على الواجهة الخارجية على R1 و R2",
      "إنشاء GRE Tunnel (9.0.0.0/30) وتشغيل OSPF + تشفير GRE بـ ACL 101",
    ],
    topology: {
      titleAr: "توبولوجي Site-to-Site IPsec VPN و GRE over IPsec الرسمي (Unit 20 — ص 45 و 58)",
      titleEn: "Unit 20 Lesson 4 — Site-to-Site IPsec & GRE over IPsec Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 375,
      zones: [
        { label: "Site A (192.168.1.0/24)", x: 14, y: 118, w: 220, h: 242, tone: "emerald" },
        { label: "Public ISP (Hidden Internal LANs)", x: 255, y: 14, w: 310, h: 122, tone: "amber" },
        { label: "Site B (192.168.2.0/24)", x: 586, y: 118, w: 220, h: 242, tone: "blue" },
      ],
      nodes: [
        {
          id: "pc1",
          label: "PC1",
          kind: "pc",
          x: 76,
          y: 192,
          ip: "192.168.1.2/24",
          sublabel: "GW: 192.168.1.1",
        },
        {
          id: "pc1b",
          label: "PC2",
          kind: "pc",
          x: 76,
          y: 295,
          ip: "192.168.1.3/24",
        },
        {
          id: "r1",
          label: "R1 (Site A)",
          kind: "router",
          x: 265,
          y: 238,
          ip: "G0/0/0: 200.0.100.1/30",
          sublabel: "Lo0: 1.1.1.1 • Tun0: 9.0.0.1",
          badge: "IPsec Peer 1",
          badgeTone: "success",
        },
        {
          id: "isp",
          label: "ISP",
          kind: "isp",
          x: 410,
          y: 66,
          ip: ".100.2 | .200.2",
          sublabel: "Public Routing Only",
        },
        {
          id: "r2",
          label: "R2 (Site B)",
          kind: "router",
          x: 555,
          y: 238,
          ip: "G0/0/0: 200.0.200.1/30",
          sublabel: "Lo0: 2.2.2.2 • Tun0: 9.0.0.2",
          badge: "IPsec Peer 2",
          badgeTone: "accent",
        },
        {
          id: "pc3",
          label: "PC3",
          kind: "pc",
          x: 744,
          y: 192,
          ip: "192.168.2.2/24",
          sublabel: "GW: 192.168.2.1",
        },
        {
          id: "pc4",
          label: "PC4",
          kind: "pc",
          x: 744,
          y: 295,
          ip: "192.168.2.3/24",
        },
      ],
      links: [
        { from: "pc1", to: "r1", style: "solid" },
        { from: "pc1b", to: "r1", style: "solid" },
        { from: "r1", to: "isp", label: "200.0.100.0/30", style: "wan", curve: -22 },
        { from: "isp", to: "r2", label: "200.0.200.0/30", style: "wan", curve: -22 },
        { from: "r1", to: "r2", label: "IPsec ESP + GRE (9.0.0.0/30)", style: "tunnel", curve: 26 },
        { from: "r2", to: "pc3", style: "solid" },
        { from: "r2", to: "pc4", style: "solid" },
      ],
      legendAr: [
        "راوتر الـ ISP لا يعرف شيئاً عن 192.168.1.0/24 ولا 192.168.2.0/24 — كل الترافيك يُغلف ويُشفر بـ ESP",
        "IPsec لوحده يدعم Unicast فقط؛ لذلك نستخدم GRE (أنبوب داخلي) لتمرير OSPF Multicast ثم IPsec (أنبوب خارجي) لتشفير GRE",
      ],
    },
    addressingTable: [
      { device: "R1", iface: "Gig0/0/1 (LAN)", ipAddress: "192.168.1.1", subnetMask: "255.255.255.0", gatewayOrRole: "Site A Gateway" },
      { device: "R1", iface: "Gig0/0/0 (WAN)", ipAddress: "200.0.100.1", subnetMask: "255.255.255.252", gatewayOrRole: "Crypto Map VPN + GRE Source" },
      { device: "R1", iface: "Tunnel0 / Lo0", ipAddress: "9.0.0.1 / 1.1.1.1", subnetMask: "/30 and /32", gatewayOrRole: "GRE Endpoint & OSPF Router" },
      { device: "ISP", iface: "G0/0/1 & G0/0/0", ipAddress: "200.0.100.2 / 200.0.200.2", subnetMask: "255.255.255.252", gatewayOrRole: "Public Transit Only" },
      { device: "R2", iface: "Gig0/0/0 (WAN)", ipAddress: "200.0.200.1", subnetMask: "255.255.255.252", gatewayOrRole: "Crypto Map VPN + GRE Source" },
      { device: "R2", iface: "Gig0/0/1 (LAN)", ipAddress: "192.168.2.1", subnetMask: "255.255.255.0", gatewayOrRole: "Site B Gateway" },
      { device: "R2", iface: "Tunnel0 / Lo0", ipAddress: "9.0.0.2 / 2.2.2.2", subnetMask: "/30 and /32", gatewayOrRole: "GRE Endpoint & OSPF Router" },
    ],
    steps: [
      {
        titleAr: "1) التحقق من حزمة securityk9 (وتفعيلها لو الراوتر C1900 / C2900)",
        device: "R1 & R2",
        explanationAr:
          "راوتر ISR 4331 يحتوي على securityk9 جاهزة، أما C1900 أو C2900 فلازم تفعّل الحزمة وتحفظ وتعمل reload قبل كتابة أوامر crypto.",
        commands: `R1# show version
! إذا لم تكن securityk9 مفعلة (C1900 / C2900):
R1(config)# license boot module c1900 technology-package securityk9
! اكتب y للموافقة ثم write memory ثم reload`,
        language: "cisco",
        lineNotes: [
          { cmd: "show version", explainAr: "فحص وجود securityk9 في جدول Technology Package" },
          { cmd: "license boot module c1900 technology-package securityk9", explainAr: "تفعيل حزمة الأمان (أو c2900 حسب الموديل) ثم الحفظ وإعادة التشغيل" },
        ],
      },
      {
        titleAr: "2) الخطوات الـ 5 لـ Site-to-Site IPsec VPN على R1 (Site A)",
        device: "R1",
        explanationAr:
          "الترتيب الذهبي: (1) ISAKMP Policy + Key -> (2) Transform-Set -> (3) ACL 100 -> (4) Crypto Map -> (5) Apply على G0/0/0.",
        commands: `! Step 1: IKE Phase 1 (ISAKMP Policy & Pre-Shared Key)
R1(config)# crypto isakmp policy 1
R1(config-isakmp)# encryption aes 256
R1(config-isakmp)# hash sha
R1(config-isakmp)# authentication pre-share
R1(config-isakmp)# group 5
R1(config-isakmp)# exit
R1(config)# crypto isakmp key WE address 200.0.200.1

! Step 2: IKE Phase 2 (IPsec Transform-Set)
R1(config)# crypto ipsec transform-set vpn esp-aes esp-sha-hmac

! Step 3: Define Interesting Traffic (ACL 100)
R1(config)# access-list 100 permit ip 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255

! Step 4: Crypto Map ("الصمغ" الذي يربط الكل)
R1(config)# crypto map VPN 1 ipsec-isakmp
R1(config-crypto-map)# set peer 200.0.200.1
R1(config-crypto-map)# set transform-set vpn
R1(config-crypto-map)# match address 100
R1(config-crypto-map)# exit

! Step 5: Apply Crypto Map to Outside Interface
R1(config)# interface gig0/0/0
R1(config-if)# crypto map VPN`,
        language: "cisco",
        lineNotes: [
          { cmd: "crypto isakmp policy 1 (AES 256 / SHA / pre-share / group 5)", explainAr: "تحديد معايير التشفير والمصادقة للمرحلة الأولى IKE Phase 1" },
          { cmd: "crypto isakmp key WE address 200.0.200.1", explainAr: "المفتاح السري المشترك WE مع الـ Public IP لـ R2" },
          { cmd: "crypto ipsec transform-set vpn esp-aes esp-sha-hmac", explainAr: "معايير تشفير وحماية البيانات الفعلية في Phase 2" },
          { cmd: "access-list 100 permit ip 192.168.1.0 ... 192.168.2.0 ...", explainAr: "تحديد الترافيك المراد تشفيره من Site A إلى Site B" },
          { cmd: "crypto map VPN 1 ipsec-isakmp -> interface gig0/0/0", explainAr: "تجميع كل المكونات وتفعيلها على الواجهة الخارجية" },
        ],
      },
      {
        titleAr: "3) الإعدادات المعكوسة (Mirror Config) على R2 (Site B) والتحقق من النفق",
        device: "R2",
        explanationAr:
          "لاحظ التغييرات الـ 3 فقط على R2: عنوان الـ Peer يصبح 200.0.100.1 (في key و set peer)، وعكس الشبكات في ACL 100 (من 192.168.2.0 إلى 192.168.1.0)، ثم اعمل Ping من PC1 إلى PC3 لتشغيل النفق!",
        commands: `R2(config)# crypto isakmp policy 1
R2(config-isakmp)# encryption aes 256
R2(config-isakmp)# hash sha
R2(config-isakmp)# authentication pre-share
R2(config-isakmp)# group 5
R2(config-isakmp)# exit
R2(config)# crypto isakmp key WE address 200.0.100.1
R2(config)# crypto ipsec transform-set vpn esp-aes esp-sha-hmac
R2(config)# access-list 100 permit ip 192.168.2.0 0.0.0.255 192.168.1.0 0.0.0.255
R2(config)# crypto map VPN 1 ipsec-isakmp
R2(config-crypto-map)# set peer 200.0.100.1
R2(config-crypto-map)# set transform-set vpn
R2(config-crypto-map)# match address 100
R2(config-crypto-map)# exit
R2(config)# interface gig0/0/0
R2(config-if)# crypto map VPN`,
        language: "cisco",
        verifyCommands: `R1# show crypto isakmp sa
R1# show crypto ipsec sa
R1# show crypto map`,
        expectedOutput: `dst             src             state          conn-id status
200.0.200.1     200.0.100.1     QM_IDLE        1001    ACTIVE
#pkts encaps: 4, #pkts encrypt: 4, #pkts decaps: 4, #pkts decrypt: 4`,
      },
      {
        titleAr: "4) إعداد GRE Tunnel + OSPF + GRE over IPsec ACL على R1 و R2",
        device: "R1 & R2",
        explanationAr:
          "أنشئ Loopback0 و Tunnel0 بوضع tunnel mode gre ip، شغّل OSPF Area 0 على شبكة النفق والـ Loopback، وحدد ترافيك GRE كـ Interesting Traffic (ACL 101) ليُشفّر بـ IPsec.",
        commands: `! === على R1 ===
R1(config)# interface loopback 0
R1(config-if)# ip address 1.1.1.1 255.255.255.255
R1(config)# interface tunnel 0
R1(config-if)# ip address 9.0.0.1 255.255.255.252
R1(config-if)# tunnel source gig0/0/0
R1(config-if)# tunnel destination 200.0.200.1
R1(config-if)# tunnel mode gre ip
R1(config)# router ospf 1
R1(config-router)# network 9.0.0.0 0.0.0.3 area 0
R1(config-router)# network 1.1.1.1 0.0.0.0 area 0
R1(config-router)# exit
! تشفير GRE باستخدام IPsec:
R1(config)# access-list 101 permit gre host 200.0.100.1 host 200.0.200.1

! === على R2 ===
R2(config)# interface loopback 0
R2(config-if)# ip address 2.2.2.2 255.255.255.255
R2(config)# interface tunnel 0
R2(config-if)# ip address 9.0.0.2 255.255.255.252
R2(config-if)# tunnel source gig0/0/0
R2(config-if)# tunnel destination 200.0.100.1
R2(config-if)# tunnel mode gre ip
R2(config)# router ospf 1
R2(config-router)# network 9.0.0.0 0.0.0.3 area 0
R2(config-router)# network 2.2.2.2 0.0.0.0 area 0
R2(config-router)# exit
R2(config)# access-list 101 permit gre host 200.0.200.1 host 200.0.100.1`,
        language: "cisco",
        lineNotes: [
          { cmd: "interface tunnel 0 + tunnel mode gre ip", explainAr: "إنشاء نفق GRE قادر على تمرير حزم OSPF Multicast" },
          { cmd: "router ospf 1 + network 9.0.0.0 0.0.0.3 area 0", explainAr: "تشغيل OSPF عبر النفق لإذاعة Loopback وشبكات الفروع" },
          { cmd: "access-list 101 permit gre host ...", explainAr: "تغليف وتشفير نفق GRE نفسه داخل نفق IPsec" },
        ],
        verifyCommands: `R1# show ip interface brief
R1# show ip ospf neighbor
R1# show ip route`,
        expectedOutput: `Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           0   FULL/  -        00:00:35    9.0.0.2         Tunnel0
O    2.2.2.2/32 [110/1001] via 9.0.0.2, 00:01:12, Tunnel0`,
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "نفق IPsec مش بيقوم رغم كتابة الـ 5 خطوات",
        causeAr: "عدم تطابق سياسة ISAKMP أو Pre-Shared Key بين R1 و R2، أو نسيت تعكس الـ Source/Dest في ACL 100 على R2، أو مفيش Interesting Traffic (اعمل ping من PC1 لـ PC3 لتشغيل النفق!).",
        fixCommand: "show crypto isakmp sa ثم show crypto ipsec sa بعد عمل ping من PC1 إلى 192.168.2.2.",
      },
      {
        problemAr: "جيرة OSPF عبر نفق GRE مش بتقوم (show ip ospf neighbor فاضي)",
        causeAr: "خطأ في tunnel destination أو نسيان شبكة 9.0.0.0 0.0.0.3 داخل router ospf 1 أو مفيش Routing أساسي بين 200.0.100.1 و 200.0.200.1.",
        fixCommand: "جرّب ping 200.0.200.1 أولاً ثم show ip interface brief للتأكد إن Tunnel0 حالتها up/up.",
      },
    ],
  },

  // =========================================================================
  // LAB 10 — Unit 20, Lesson 5: MikroTik RouterOS CLI & Winbox
  // =========================================================================
  {
    id: "lab-u20-mikrotik",
    unitNumber: 20,
    term: 1,
    lessonIds: ["u20_l5"],
    titleAr: "إعداد راوتر MikroTik عبر RouterOS CLI وأداة Winbox (TCP 8291)",
    titleEn: "MikroTik RouterOS CLI & Winbox Basic Configuration",
    summaryAr:
      "فحص الرخصة والحزم المثبتة، تأمين حساب admin (الافتراضي بدون باسوورد)، تغيير اسم الراوتر (Identity)، إضافة Static IP على ether1 بصيغتي CIDR و Netmask، والاتصال عبر Winbox على TCP Port 8291.",
    pageRefs: "Unit 20 • ص 64–69",
    difficulty: "أساسي",
    durationMinutes: 15,
    toolsUsed: ["GNS3 MikroTik RouterOS", "RouterOS CLI", "Winbox (Windows GUI — TCP 8291)"],
    prerequisitesAr: [
      "بيانات الدخول الافتراضية على MikroTik: المستخدم admin وكلمة المرور فارغة",
      "اختصارات المساعدة في RouterOS: مفتاح [TAB] للإكمال التلقائي و [?] للمساعدة",
    ],
    skillsAr: [
      "فهم هيكلة أوامر RouterOS التي تبدأ بـ / (مثل /ip و /system و /routing)",
      "فحص الحزم والرخص بـ /system package print و /system license print",
      "تغيير باسوورد admin الافتراضي وتحديد Identity",
      "إضافة IP ثابت بصيغة CIDR (/24) أو netmask",
      "إدارة الراوتر رسومياً عبر Winbox (TCP 8291)",
    ],
    topology: {
      titleAr: "توبولوجي إدارة وإعداد راوتر MikroTik (Unit 20 — ص 66–69)",
      titleEn: "Unit 20 Lesson 5 — MikroTik RouterOS & Winbox Lab",
      viewBoxWidth: 820,
      viewBoxHeight: 270,
      zones: [
        { label: "Management Network (10.10.1.0/24)", x: 35, y: 28, w: 750, h: 215, tone: "blue" },
      ],
      nodes: [
        {
          id: "admin_pc",
          label: "Admin Windows PC",
          kind: "pc",
          x: 190,
          y: 138,
          ip: "10.10.1.10/24",
          sublabel: "Winbox GUI (TCP 8291)",
          badge: "Winbox Client",
          badgeTone: "accent",
        },
        {
          id: "mt1",
          label: "WEschool (MikroTik)",
          kind: "mikrotik",
          x: 615,
          y: 138,
          ip: "ether1: 10.10.1.100/24",
          sublabel: "RouterOS (Linux Kernel) • admin",
          badge: "RouterOS",
          badgeTone: "success",
        },
      ],
      links: [
        { from: "admin_pc", to: "mt1", fromIf: "NIC (.10)", toIf: "ether1 (.100)", label: "10.10.1.0/24 • Winbox TCP 8291", style: "trusted" },
      ],
      legendAr: [
        "بيانات الدخول الافتراضية في MikroTik: المستخدم admin والباسوورد فارغ (No Password) — يجب تأمينه فوراً!",
        "مفتاح [TAB] لإكمال الأوامر تلقائياً ومفتاح [?] لعرض المساعدة",
      ],
    },
    addressingTable: [
      { device: "WEschool (MikroTik)", iface: "ether1", ipAddress: "10.10.1.100", subnetMask: "255.255.255.0 (/24)", gatewayOrRole: "RouterOS CLI + Winbox TCP 8291" },
      { device: "Admin Windows PC", iface: "Ethernet0", ipAddress: "10.10.1.10", subnetMask: "255.255.255.0 (/24)", gatewayOrRole: "Runs Winbox GUI to connect to .100" },
    ],
    steps: [
      {
        titleAr: "1) فحص الرخصة والحزم وتأمين حساب admin وتغيير الاسم",
        device: "MikroTik",
        explanationAr:
          "افحص الحزم المثبتة (حزمة system أساسية ولا يمكن إلغاؤها)، غيّر باسوورد admin، وعدّل اسم الراوتر إلى WEschool.",
        commands: `/system license print
/system package print
/user set admin password=year3class2025
/system identity set name=WEschool`,
        language: "routeros",
        lineNotes: [
          { cmd: "/system license print", explainAr: "عرض مستوى الرخصة (Level 0–6 — لا تنتهي صلاحيتها)" },
          { cmd: "/system package print", explainAr: "عرض الحزم المثبتة (system أساسية ولا تُحذف)" },
          { cmd: "/user set admin password=year3class2025", explainAr: "تأمين حساب admin الافتراضي بكلمة مرور قوية" },
          { cmd: "/system identity set name=WEschool", explainAr: "تغيير اسم الراوتر (يتغير الـ Prompt إلى [admin@WEschool] >)" },
        ],
      },
      {
        titleAr: "2) إضافة Static IP على ether1 والتحقق من الواجهات والاتصال بـ Winbox",
        device: "MikroTik",
        explanationAr:
          "أضف عنوان IP للواجهة ether1 بصيغة CIDR المختصرة أو باستخدام netmask، ثم اعرض حالة الواجهات والعناوين وتأكد من الاتصال بـ Winbox على بورت 8291.",
        commands: `/ip address add address=10.10.1.100/24 interface=ether1
! أو بالطريقة الطويلة (بدون CIDR):
/ip address add address=10.10.1.100 netmask=255.255.255.0 interface=ether1`,
        language: "routeros",
        lineNotes: [
          { cmd: "address=10.10.1.100/24 interface=ether1", explainAr: "إضافة Static IP بصيغة CIDR المختصرة على ether1" },
          { cmd: "netmask=255.255.255.0", explainAr: "البديل الكامل لكتابة قناع الشبكة بدون /24" },
        ],
        verifyCommands: `/interface print
/interface print detail
/ip address print`,
        expectedOutput: `Flags: X - disabled, I - invalid, D - dynamic
 #   ADDRESS            NETWORK         INTERFACE
 0   10.10.1.100/24     10.10.1.0       ether1`,
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "برنامج Winbox مش قادر يتصل براوتر MikroTik عبر IP",
        causeAr: "الـ PC مش في نفس شبكة 10.10.1.0/24 أو الجدار الناري حاجب TCP Port 8291.",
        fixCommand: "تأكد من /ip address print وتأكد إن Winbox يتصل على 10.10.1.100 بورت 8291.",
      },
    ],
  },

  // =========================================================================
  // LAB 11 — Unit 24, Lessons 1, 2 & 3: SDN Network Controller in Packet Tracer
  // =========================================================================
  {
    id: "lab-u24-controller",
    unitNumber: 24,
    term: 2,
    lessonIds: ["u24_l1", "u24_l2", "u24_l3"],
    titleAr: "إدارة الشبكة مركزياً عبر SDN Network Controller في Packet Tracer",
    titleEn: "Centralized SDN Network Controller — Discovery, Assurance & Push Policy",
    summaryAr:
      "تطبيق توبولوجي الكتاب الرسمي (Unit 24 — ص 28): تشغيل Network Controller (192.168.1.100) وتفعيل Real World (localhost:58000)، إدخال Credentials الموحدة (we/we/we)، اكتشاف R1 و R2 عبر Discovery، استعراض الأجهزة في Assurance، ودفع إعدادات Syslog/NTP/AAA لكل الأجهزة بضغطة PUSH CONFIG.",
    pageRefs: "Unit 24 • ص 28–35",
    difficulty: "متوسط",
    durationMinutes: 20,
    toolsUsed: ["Cisco Packet Tracer", "SDN Network Controller", "Web Browser (Port 58000)"],
    prerequisitesAr: [
      "توحيد الإعدادات (Standardized Configuration) على كل الأجهزة: username=we, password=we, enable=we + SSH مفعّل",
      "فهم دور SBI (بين الكنترولر والأجهزة) و NBI (بين الأدمن/التطبيقات والكنترولر عبر REST API)",
    ],
    skillsAr: [
      "توحيد بيانات الدخول (Standardized Config: user=we, pass=we, enable=we + SSH)",
      "تفعيل Real World Access على منفذ HTTP 58000",
      "إضافة Credentials في Provisioning ثم تشغيل Add Discovery",
      "فحص حالة الأجهزة والمضيفين من Dashboard و Assurance",
      "دفع سياسات AAA / DNS / NetFlow / NTP / Syslog بضغطة PUSH CONFIG",
    ],
    topology: {
      titleAr: "توبولوجي SDN Network Controller الرسمي (Unit 24 — ص 28)",
      titleEn: "Unit 24 Lesson 3 — Packet Tracer Network Controller Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 350,
      zones: [
        { label: "HQ LAN (192.168.1.0/24)", x: 18, y: 18, w: 285, h: 170, tone: "blue" },
        { label: "Branch LAN (9.0.0.0/24)", x: 170, y: 205, w: 265, h: 130, tone: "amber" },
        { label: "Services LAN (10.10.10.0/24)", x: 545, y: 18, w: 255, h: 315, tone: "emerald" },
      ],
      nodes: [
        {
          id: "ctrl",
          label: "Network-Controller",
          kind: "controller",
          x: 92,
          y: 72,
          ip: "192.168.1.100/24",
          sublabel: "localhost:58000",
          badge: "SDN Brain",
          badgeTone: "accent",
        },
        {
          id: "pc1",
          label: "PC-1",
          kind: "pc",
          x: 92,
          y: 152,
          ip: "192.168.1.3/24",
        },
        {
          id: "swmain",
          label: "SW-Main",
          kind: "switch",
          x: 225,
          y: 112,
          ip: "192.168.1.2/24",
        },
        {
          id: "r1",
          label: "R1",
          kind: "router",
          x: 355,
          y: 112,
          ip: "G1/0: .1.1 | G0/0: .100.1",
          sublabel: "G2/0: 9.0.0.1",
        },
        {
          id: "sw1",
          label: "SW1 (L3)",
          kind: "l3switch",
          x: 355,
          y: 268,
          ip: "9.0.0.2/24",
        },
        {
          id: "pc2",
          label: "PC-2",
          kind: "pc",
          x: 235,
          y: 268,
          ip: "9.0.0.3/24",
        },
        {
          id: "r2",
          label: "R2",
          kind: "router",
          x: 500,
          y: 112,
          ip: "G0/0: .100.2 | G1/0: 10.10.10.1",
        },
        {
          id: "sw2",
          label: "SW2",
          kind: "switch",
          x: 615,
          y: 112,
          ip: "10.10.10.2/24",
        },
        {
          id: "pc3",
          label: "PC-3",
          kind: "pc",
          x: 735,
          y: 80,
          ip: "10.10.10.3/24",
        },
        {
          id: "srv",
          label: "Syslog/NTP/AAA",
          kind: "server",
          x: 715,
          y: 235,
          ip: "10.10.10.4/24",
          sublabel: "Central Services",
          badge: "Policy Target",
          badgeTone: "success",
        },
      ],
      links: [
        { from: "ctrl", to: "swmain", style: "trusted" },
        { from: "pc1", to: "swmain", style: "solid" },
        { from: "swmain", to: "r1", toIf: "G1/0", style: "solid" },
        { from: "r1", to: "sw1", fromIf: "G2/0", label: "9.0.0.0/24", style: "solid" },
        { from: "sw1", to: "pc2", style: "solid" },
        { from: "r1", to: "r2", fromIf: "G0/0", toIf: "G0/0", label: "200.0.100.0/30", style: "wan" },
        { from: "r2", to: "sw2", fromIf: "G1/0", style: "solid" },
        { from: "sw2", to: "pc3", style: "solid" },
        { from: "sw2", to: "srv", style: "trusted" },
      ],
      legendAr: [
        "كل الأجهزة موحدة ببيانات دخول: Username = we | Password = we | Enable = we مع تفعيل SSH",
        "التسلسل في الكنترولر: Provisioning (Credentials -> Discovery) -> Assurance -> Policy (Network Settings -> PUSH CONFIG)",
      ],
    },
    addressingTable: [
      { device: "Network-Controller", iface: "Gig0", ipAddress: "192.168.1.100", subnetMask: "255.255.255.0", gatewayOrRole: "SDN Controller (Real World: localhost:58000)" },
      { device: "SW-Main / PC-1", iface: "SVI / NIC", ipAddress: "192.168.1.2 / 192.168.1.3", subnetMask: "255.255.255.0", gatewayOrRole: "HQ LAN (GW: 192.168.1.1)" },
      { device: "R1", iface: "G1/0 / G0/0 / G2/0", ipAddress: "192.168.1.1 / 200.0.100.1 / 9.0.0.1", subnetMask: "/24, /30, /24", gatewayOrRole: "Core Router (SSH enabled)" },
      { device: "R2", iface: "G0/0 / G1/0", ipAddress: "200.0.100.2 / 10.10.10.1", subnetMask: "/30, /24", gatewayOrRole: "Branch Router (SSH enabled)" },
      { device: "Syslog/NTP/AAA Server", iface: "NIC", ipAddress: "10.10.10.4", subnetMask: "255.255.255.0", gatewayOrRole: "Target Server pushed via Policy -> Network Settings" },
    ],
    steps: [
      {
        titleAr: "1) تشغيل Real World Access وفتح لوحة تحكم Network Controller",
        device: "Network-Controller",
        explanationAr:
          "فعّل External Access من Preferences -> Miscellaneous في Packet Tracer، ومن الكنترولر فعّل REAL WORLD -> Access Enabled (بورت 58000)، ثم افتح http://localhost:58000 (أو 192.168.1.100 من PC-1) واعمل حساب للكنترولر.",
        commands: `1. Packet Tracer: Options -> Preferences -> Miscellaneous -> Enable External Access for REST API
2. Network-Controller -> Config -> REAL WORLD -> Controller -> Access Enabled (Port 58000)
3. Browser: http://localhost:58000  (or from PC-1: http://192.168.1.100)`,
        language: "steps",
        lineNotes: [
          { cmd: "External Access for REST API", explainAr: "يسمح لمتصفح جهازك الحقيقي بالتواصل مع الكنترولر داخل Packet Tracer" },
          { cmd: "Port 58000", explainAr: "المنفذ الافتراضي لواجهة Real World HTTP للكنترولر" },
        ],
      },
      {
        titleAr: "2) تسجيل Credentials واكتشاف الأجهزة (Discovery) ودفع السياسات (PUSH CONFIG)",
        device: "Controller Dashboard",
        explanationAr:
          "سجل بيانات الأجهزة الموحدة (we/we/we) تحت Provisioning -> Credentials، وبعدها أضف R1 و R2 من Discovery، وتابع المضيفين في Assurance، وادفع إعدادات Syslog/NTP/AAA لكل الأجهزة مرة واحدة من Policy -> Network Settings.",
        commands: `1. Provisioning -> Credentials -> Add (Username: we, Password: we, Enable: we)
2. Provisioning -> Discovery -> Add Discovery -> R1 (192.168.1.1) -> Wait -> Repeat for R2 (200.0.100.2)
3. Assurance -> View all connected hosts & reachability
4. Policy -> Network Settings -> Set AAA / DNS / NetFlow / NTP / Syslog (10.10.10.4) -> Click PUSH CONFIG`,
        language: "steps",
        lineNotes: [
          { cmd: "Provisioning -> Credentials", explainAr: "إدخال بيانات الدخول الموحدة (يجب أن تطابق إعدادات الأجهزة حرفياً)" },
          { cmd: "Discovery -> Add Discovery", explainAr: "اكتشاف R1 أولاً والانتظار حتى يكتمل، ثم تكرار الخطوة لـ R2" },
          { cmd: "Assurance Tab", explainAr: "عرض جميع المضيفين المتصلين ونسبة Reachability الحية" },
          { cmd: "Policy -> PUSH CONFIG", explainAr: "تطبيق إعدادات Syslog/NTP/AAA/DNS/NetFlow على كل الأجهزة بضغطة واحدة" },
        ],
        expectedOutput: `Dashboard: Managed Devices = 100% Up | Reachable Hosts = 100% | Policy Status = Pushed Successfully`,
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "عملية Discovery فشلت في ربط R1 بالكنترولر",
        causeAr: "بيانات الدخول في Provisioning -> Credentials لا تطابق بيانات الـ SSH أو الـ Enable على الراوتر.",
        fixCommand: "تأكد إن username/password/enable في Credentials مطابقة تماماً للراوتر وإن SSH مفعّل.",
      },
    ],
  },

  // =========================================================================
  // LAB 12 — Unit 24, Lessons 4 & 5: Python Automation (Telnetlib & Netmiko)
  // =========================================================================
  {
    id: "lab-u24-python",
    unitNumber: 24,
    term: 2,
    lessonIds: ["u24_l4", "u24_l5"],
    titleAr: "أتمتة الشبكات بلغة Python: جميع سكربتات Telnetlib و Netmiko (Loopback • VLANs • Backup)",
    titleEn: "Python Network Automation — All 4 Textbook Scripts (Telnetlib & Netmiko)",
    summaryAr:
      "تطبيق توبولوجي الكتاب الرسمي (Kali 192.168.200.135 — SW-Main .250 — R1 .254 — R2 .253): كل سكربتات الكتاب الـ 4 كاملة مع شرح كل سطر — (1) telnet.py لعرض الواجهات + debug telnet، (2) telnet2.py لإنشاء Loopback0 على R1 و R2، (3) vlan.py لإنشاء VLAN 2,3,4 مع ميزة privilege 15 وتعليق #، و (4) ssh1.py و conf.py لسحب وحفظ running-config عبر Netmiko.",
    pageRefs: "Unit 24 • ص 39–53",
    difficulty: "متقدم",
    durationMinutes: 35,
    toolsUsed: ["GNS3 + Kali Linux VM", "Python 3 (telnetlib / getpass / netmiko)", "Cisco IOS Routers & Switches"],
    prerequisitesAr: [
      "توحيد بيانات الدخول على الأجهزة: username=we, password=we, enable=we + تفعيل Telnet و SSH",
      "في الامتحان العملي الكود بييجي معطى — المطلوب فهم كل سطر وتعديل HOST IP والأوامر حسب المطلوب!",
    ],
    skillsAr: [
      "فهم وتعديل سكربتات telnetlib (getpass, read_until, write, read_all)",
      "مراقبة جلسة السكربت على السويتش باستخدام debug telnet",
      "أتمتة إنشاء Loopback0 على R1 (1.1.1.1/32) و R2 (2.2.2.2/32)",
      "أتمتة إنشاء VLAN 2,3,4 على السويتش واستخدام privilege 15 مع تعليقات #",
      "الاتصال المشفّر بـ SSH عبر Netmiko وسحب وحفظ النسخ الاحتياطية (terminal length 0 -> config_R1.txt)",
    ],
    topology: {
      titleAr: "توبولوجي أتمتة Python في GNS3 الرسمي (Unit 24 — ص 39)",
      titleEn: "Unit 24 Lessons 4 & 5 — Kali Linux Python Automation Topology",
      viewBoxWidth: 820,
      viewBoxHeight: 310,
      zones: [
        { label: "Automation Control Host (Kali VM)", x: 24, y: 45, w: 235, h: 215, tone: "rose" },
        { label: "Managed Cisco Devices (192.168.200.0/24 — user: we / pass: we)", x: 285, y: 20, w: 515, h: 270, tone: "blue" },
      ],
      nodes: [
        {
          id: "kali",
          label: "Kali Linux VM",
          kind: "attacker",
          x: 140,
          y: 155,
          ip: "192.168.200.135/24",
          sublabel: "Python3 • Telnetlib • Netmiko",
          badge: "Automation PC",
          badgeTone: "accent",
        },
        {
          id: "swm",
          label: "SW-Main",
          kind: "switch",
          x: 425,
          y: 155,
          ip: "192.168.200.250/24",
          sublabel: "VLAN 2, 3, 4 Target",
          badge: "Telnet + SSH",
          badgeTone: "success",
        },
        {
          id: "r1",
          label: "R1",
          kind: "router",
          x: 675,
          y: 88,
          ip: "192.168.200.254/24",
          sublabel: "Lo0: 1.1.1.1/32",
          badge: "config_R1.txt",
          badgeTone: "success",
        },
        {
          id: "r2",
          label: "R2",
          kind: "router",
          x: 675,
          y: 222,
          ip: "192.168.200.253/24",
          sublabel: "Lo0: 2.2.2.2/32",
          badge: "priv 15 / Backup",
          badgeTone: "warn",
        },
      ],
      links: [
        { from: "kali", to: "swm", label: "Telnet (23) / SSH (22)", style: "trusted" },
        { from: "swm", to: "r1", label: "192.168.200.254", style: "solid" },
        { from: "swm", to: "r2", label: "192.168.200.253", style: "solid" },
      ],
      legendAr: [
        "في الامتحان العملي الكود بييجي معطى — المطلوب فهم كل سطر وتعديل الـ HOST IP والأوامر حسب المطلوب!",
        "Netmiko أسرع ويدعم +100 نظام عبر SSH؛ بينما NAPALM أبطأ لكنه يوفر API موحد لعدة شركات",
      ],
    },
    addressingTable: [
      { device: "Kali Linux VM", iface: "eth0", ipAddress: "192.168.200.135", subnetMask: "255.255.255.0", gatewayOrRole: "Runs telnet.py, telnet2.py, vlan.py, ssh1.py, conf.py" },
      { device: "SW-Main", iface: "Management SVI", ipAddress: "192.168.200.250", subnetMask: "255.255.255.0", gatewayOrRole: "user: we / pass: we / enable: we" },
      { device: "R1", iface: "LAN / Lo0", ipAddress: "192.168.200.254 / 1.1.1.1", subnetMask: "/24 and /32", gatewayOrRole: "Telnet + SSH enabled" },
      { device: "R2", iface: "LAN / Lo0", ipAddress: "192.168.200.253 / 2.2.2.2", subnetMask: "/24 and /32", gatewayOrRole: "username we privilege 15" },
    ],
    steps: [
      {
        titleAr: "1) سكربت telnet2.py — أتمتة إنشاء Loopback0 (1.1.1.1/32) على R1 عبر telnetlib",
        device: "Kali Linux -> R1",
        explanationAr:
          "لاحظ إزاي بنستخدم getpass.getpass() لإخفاء الباسوورد، ونبعت الأوامر بـ b\"...\\n\" — ولو عايز تنفذه على R2 غيّر HOST إلى 192.168.200.253 والـ IP إلى 2.2.2.2. وفعّل debug telnet على الجهاز لمراقبة التنفيذ.",
        commands: `import getpass, telnetlib
HOST = "192.168.200.254"
user = input("Username: ")
password = getpass.getpass()
tn = telnetlib.Telnet(HOST)
tn.read_until(b"Username: ")
tn.write(user.encode('ascii') + b"\\n")
if password:
    tn.read_until(b"Password: ")
    tn.write(password.encode('ascii') + b"\\n")
tn.write(b"enable\\n")
tn.write(b"we\\n")
tn.write(b"configure terminal\\n")
tn.write(b"interface loopback0\\n")
tn.write(b"ip address 1.1.1.1 255.255.255.255\\n")
tn.write(b"end\\n")
tn.write(b"exit\\n")
print(tn.read_all().decode('ascii'))`,
        language: "python",
        lineNotes: [
          { cmd: 'HOST = "192.168.200.254"', explainAr: "عنوان R1 (للتنفيذ على R2 غيّره إلى 192.168.200.253)" },
          { cmd: "getpass.getpass()", explainAr: "إدخال كلمة المرور بأمان دون إظهارها على الشاشة" },
          { cmd: 'tn.write(b"...\\n")', explainAr: "إرسال كل أمر بصيغة bytes (حرف b) مع \\n لمحاكاة Enter" },
          { cmd: "print(tn.read_all().decode('ascii'))", explainAr: "قراءة كل مخرجات الراوتر وتحويلها لنص مقروء" },
        ],
        verifyCommands: `nano telnet2.py
python3 telnet2.py
! على الراوتر: R1# show ip interface brief`,
      },
      {
        titleAr: "2) سكربت vlan.py — أتمتة إنشاء VLAN 2 و 3 و 4 مع ميزة privilege 15 وتعليق #",
        device: "Kali Linux -> SW-Main / R2",
        explanationAr:
          "على جهاز متعرّف عليه username we privilege 15، بيدخل السكربت مباشرة في وضع # فبنحط # قدام سطري enable و we لتحويلهم إلى تعليقات (Comments) لا تُنفَّذ!",
        commands: `import telnetlib
host = "192.168.200.253"
user = "we"
password = "we"
tn = telnetlib.Telnet(host)
tn.read_until(b"Username: ")
tn.write(user.encode('ascii') + b"\\n")
if password:
    tn.read_until(b"Password: ")
    tn.write(password.encode('ascii') + b"\\n")
# tn.write(b"enable\\n")
# tn.write(b"we\\n")
tn.write(b"conf t\\n")
tn.write(b"vlan 2\\n")
tn.write(b"exit\\n")
tn.write(b"vlan 3\\n")
tn.write(b"exit\\n")
tn.write(b"vlan 4\\n")
tn.write(b"exit\\n")
tn.write(b"end\\n")
tn.write(b"exit\\n")
print(tn.read_all().decode('ascii'))`,
        language: "python",
        lineNotes: [
          { cmd: "# tn.write(b\"enable\\n\")", explainAr: "رمز # في بداية السطر يحوّله لتعليق بسبب تفعيل username we privilege 15" },
          { cmd: 'tn.write(b"vlan 2\\n") ... vlan 4', explainAr: "إنشاء VLAN 2 و 3 و 4 تلقائياً على السويتش دفعة واحدة" },
        ],
        verifyCommands: `python3 vlan.py
! على السويتش: SW-Main# show vlan brief`,
      },
      {
        titleAr: "3) سكربت conf.py — سحب وحفظ Running-Config عبر SSH الآمن باستخدام Netmiko",
        device: "Kali Linux -> R1 & R2",
        explanationAr:
          "Netmiko بتتصل بـ SSH الآمن، بتبعت terminal length 0 عشان تمنع التقطيع (--More--)، بتعرف اسم الجهاز بـ find_prompt().strip('#')، وتسحب show running-config وتحفظه في ملف config_<hostname>.txt.",
        commands: `from netmiko import ConnectHandler

devices = [
    {"device_type": "cisco_ios", "host": "192.168.200.254", "username": "we", "password": "we", "secret": "we"},
    {"device_type": "cisco_ios", "host": "192.168.200.253", "username": "we", "password": "we", "secret": "we"},
]

for device in devices:
    try:
        net_connect = ConnectHandler(**device)
        net_connect.enable()
        net_connect.send_command("terminal length 0")
        hostname = net_connect.find_prompt().strip("#")
        config = net_connect.send_command("show running-config")
        with open(f"config_{hostname}.txt", "w") as f:
            f.write(config)
        print(f"Configuration saved for {hostname} in config_{hostname}.txt")
        net_connect.disconnect()
    except Exception as e:
        print(f"Error on {device['host']}: {e}")`,
        language: "python",
        lineNotes: [
          { cmd: "ConnectHandler(**device)", explainAr: "فتح جلسة SSH مشفرة مع كل جهاز في القائمة" },
          { cmd: "net_connect.enable()", explainAr: "الدخول لوضع # باستخدام قيمة secret في القاموس" },
          { cmd: 'send_command("terminal length 0")', explainAr: "إلغاء توقف --More-- حتى لا يُقطع ملف الإعدادات" },
          { cmd: 'find_prompt().strip("#")', explainAr: "استخراج اسم الجهاز تلقائياً لتسمية ملف الـ Backup" },
          { cmd: 'with open(f"config_{hostname}.txt", "w")', explainAr: "حفظ show running-config داخل ملف نصي لكل جهاز" },
        ],
        verifyCommands: `python3 conf.py
ls -l config_*.txt`,
        expectedOutput: `Configuration saved for R1 in config_R1.txt
Configuration saved for IOU1 in config_IOU1.txt`,
      },
    ],
    troubleshootingAr: [
      {
        problemAr: "ملف الـ Backup مقطوع ومش كامل وفيه كلمة --More--",
        causeAr: "نسيت تبعت terminal length 0 قبل show running-config.",
        fixCommand: 'net_connect.send_command("terminal length 0")',
      },
      {
        problemAr: "السكربت مش محتاج سطور enable وباسوورد الـ enable على جهاز معين",
        causeAr: "لأن المستخدم على الجهاز متعرّف بصلاحية privilege 15، فنعمل Comment بالرمز # أمام سطري enable.",
        fixCommand: '# tn.write(b"enable\\n")  مع  username we privilege 15 على الجهاز',
      },
    ],
  },
];

export function getPracticalLabsForUnit(unitNumber: number): PracticalLab[] {
  return NETWORKS_PRACTICAL_LABS.filter((l) => l.unitNumber === unitNumber);
}
