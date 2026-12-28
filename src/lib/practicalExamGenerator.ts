import type {
  AddressingRow,
  PracticalExam,
  PracticalExamScope,
  PracticalExamTask,
  TopologySpec,
} from "@/types/practical";
import { gradePracticalTaskSubmission } from "@/lib/lessonCommands";

interface ScenarioProfile {
  variantTag: string;
  orgAr: string;
  domain: string;
  user: string;
  pass: string;
  enableSec: string;
  mgmtVlan: number;
  mgmtVlanName: string;
  lanNet: string; // e.g. 192.168.10
  lan2Net: string; // e.g. 192.168.20
  mgmtNet: string; // e.g. 192.168.99
  wanPubA: string; // e.g. 200.10.1
  wanPubB: string; // e.g. 200.20.1
  tunNet: string; // e.g. 10.255.1
  mtNet: string; // e.g. 10.50.1
  autoNet: string; // e.g. 192.168.200
  r1Name: string;
  r2Name: string;
  sw1Name: string;
  sw2Name: string;
  mtName: string;
  dhcpPool: string;
  natPool: string;
  ipsecKey: string;
  violationMode: "restrict" | "protect" | "shutdown";
  maxMacs: number;
  errInterval: number;
  execMin: number;
  targetDomain: string;
  scanSubnet: string;
  scanTargetIp: string;
  lo1Ip: string;
  lo2Ip: string;
  autoVlans: [number, number, number];
}

const SCENARIO_PROFILES: ScenarioProfile[] = [
  // Variant 0: Official Platform Built-in Exam Profile
  {
    variantTag: "النموذج الأساسي بالمنصة",
    orgAr: "فرع مدارس WE الذكي — القاهرة",
    domain: "weschools.com",
    user: "westd",
    pass: "year3",
    enableSec: "WE-ATS",
    mgmtVlan: 99,
    mgmtVlanName: "MGMT_VLAN",
    lanNet: "192.168.10",
    lan2Net: "192.168.20",
    mgmtNet: "192.168.99",
    wanPubA: "200.1.10",
    wanPubB: "200.1.20",
    tunNet: "9.0.0",
    mtNet: "10.10.1",
    autoNet: "192.168.200",
    r1Name: "HQ_R1",
    r2Name: "BR_R2",
    sw1Name: "SW1",
    sw2Name: "SW2",
    mtName: "WEschool",
    dhcpPool: "WE_LAN_POOL",
    natPool: "WE_PUB_POOL",
    ipsecKey: "WE_VPN_2026",
    violationMode: "restrict",
    maxMacs: 2,
    errInterval: 180,
    execMin: 5,
    targetDomain: "h4cker.org",
    scanSubnet: "10.6.6.0/24",
    scanTargetIp: "172.17.0.2",
    lo1Ip: "1.1.1.1",
    lo2Ip: "2.2.2.2",
    autoVlans: [10, 20, 30],
  },
  // Variant 1: Fresh Bot / Regenerated Exam #1
  {
    variantTag: "نموذج عملي جديد #1 (Alexandria Hub)",
    orgAr: "مركز الإسكندرية للتكنولوجيا (AlexTech)",
    domain: "alextech.eg",
    user: "netadmin",
    pass: "Alex@2026",
    enableSec: "AlexSec#9",
    mgmtVlan: 88,
    mgmtVlanName: "ADMIN_NET",
    lanNet: "10.20.10",
    lan2Net: "10.20.20",
    mgmtNet: "10.20.88",
    wanPubA: "198.51.100",
    wanPubB: "203.0.113",
    tunNet: "172.31.1",
    mtNet: "10.40.1",
    autoNet: "10.99.50",
    r1Name: "ALEX_GW",
    r2Name: "CAIRO_BR",
    sw1Name: "ACC_SW1",
    sw2Name: "DIST_SW2",
    mtName: "AlexMikroTik",
    dhcpPool: "ALEX_DHCP",
    natPool: "ALEX_NAT",
    ipsecKey: "AlexVPN#88",
    violationMode: "protect",
    maxMacs: 3,
    errInterval: 120,
    execMin: 4,
    targetDomain: "hackthissite.org",
    scanSubnet: "172.16.40.0/24",
    scanTargetIp: "172.16.40.15",
    lo1Ip: "11.11.11.11",
    lo2Ip: "22.22.22.22",
    autoVlans: [15, 25, 35],
  },
  // Variant 2: Fresh Bot / Regenerated Exam #2
  {
    variantTag: "نموذج عملي جديد #2 (Smart Village)",
    orgAr: "مقر القرية الذكية للاتصالات (SmartNet)",
    domain: "smartnet.edu.eg",
    user: "cyberops",
    pass: "Smart#303",
    enableSec: "SV-Enable99",
    mgmtVlan: 50,
    mgmtVlanName: "IT_MGMT",
    lanNet: "172.16.10",
    lan2Net: "172.16.30",
    mgmtNet: "172.16.50",
    wanPubA: "209.165.200",
    wanPubB: "209.165.202",
    tunNet: "10.250.0",
    mtNet: "192.168.77",
    autoNet: "172.20.100",
    r1Name: "SV_CORE",
    r2Name: "GIZA_EDGE",
    sw1Name: "FLOOR1_SW",
    sw2Name: "CORE_SW",
    mtName: "SmartMT",
    dhcpPool: "SMART_USERS",
    natPool: "SMART_ISP",
    ipsecKey: "SmartKey77",
    violationMode: "shutdown",
    maxMacs: 2,
    errInterval: 240,
    execMin: 3,
    targetDomain: "tesla.com",
    scanSubnet: "192.168.44.0/24",
    scanTargetIp: "192.168.44.20",
    lo1Ip: "3.3.3.3",
    lo2Ip: "4.4.4.4",
    autoVlans: [40, 50, 60],
  },
  // Variant 3: Fresh Bot / Regenerated Exam #3
  {
    variantTag: "نموذج عملي جديد #3 (Delta Enterprise)",
    orgAr: "شركة الدلتا للأنظمة والشبكات (DeltaSys)",
    domain: "deltasys.net",
    user: "seceng",
    pass: "Delta@77",
    enableSec: "DeltaRoot1",
    mgmtVlan: 60,
    mgmtVlanName: "SEC_MGMT",
    lanNet: "192.168.55",
    lan2Net: "192.168.65",
    mgmtNet: "192.168.60",
    wanPubA: "195.20.10",
    wanPubB: "195.20.20",
    tunNet: "10.100.1",
    mtNet: "10.80.1",
    autoNet: "10.120.200",
    r1Name: "DELTA_R1",
    r2Name: "MANS_R2",
    sw1Name: "SW_ACCESS",
    sw2Name: "SW_CORE",
    mtName: "DeltaRouter",
    dhcpPool: "DELTA_POOL",
    natPool: "DELTA_PUB",
    ipsecKey: "DeltaTunnel9",
    violationMode: "restrict",
    maxMacs: 2,
    errInterval: 150,
    execMin: 6,
    targetDomain: "h4cker.org",
    scanSubnet: "10.33.0.0/24",
    scanTargetIp: "10.33.0.50",
    lo1Ip: "5.5.5.5",
    lo2Ip: "6.6.6.6",
    autoVlans: [100, 110, 120],
  },
  // Variant 4: Fresh Bot / Regenerated Exam #4
  {
    variantTag: "نموذج عملي جديد #4 (Nile Cloud Campus)",
    orgAr: "حرم النيل للأمن السيبراني (NileCyber)",
    domain: "nilecyber.org",
    user: "weadmin",
    pass: "Nile$2027",
    enableSec: "NilePriv15",
    mgmtVlan: 70,
    mgmtVlanName: "NET_ADMIN",
    lanNet: "10.70.1",
    lan2Net: "10.70.2",
    mgmtNet: "10.70.70",
    wanPubA: "200.50.10",
    wanPubB: "200.50.20",
    tunNet: "172.16.254",
    mtNet: "172.18.1",
    autoNet: "192.168.150",
    r1Name: "NILE_HQ",
    r2Name: "SUEZ_BR",
    sw1Name: "LAB_SW1",
    sw2Name: "AGG_SW2",
    mtName: "NileMT",
    dhcpPool: "NILE_CLIENTS",
    natPool: "NILE_OUT",
    ipsecKey: "NileSec2027",
    violationMode: "restrict",
    maxMacs: 3,
    errInterval: 200,
    execMin: 5,
    targetDomain: "hackthissite.org",
    scanSubnet: "172.18.90.0/24",
    scanTargetIp: "172.18.90.8",
    lo1Ip: "7.7.7.7",
    lo2Ip: "8.8.8.1",
    autoVlans: [12, 24, 36],
  },
];

function pickProfile(variantIndex: number): ScenarioProfile {
  const idx = ((variantIndex % SCENARIO_PROFILES.length) + SCENARIO_PROFILES.length) % SCENARIO_PROFILES.length;
  return SCENARIO_PROFILES[idx];
}

// =========================================================================
// BUILDER 1: UNIT 18 PRACTICAL EXAM (SSH, Console, SVI, Port-Security, DHCP Snooping, DAI)
// =========================================================================
function buildUnit18Exam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const topology: TopologySpec = {
    titleAr: `توبولوجي امتحان عملي الوحدة 18 — ${p.orgAr}`,
    titleEn: `Unit 18 Practical Exam — Campus LAN Hardening (${p.domain})`,
    viewBoxWidth: 820,
    viewBoxHeight: 345,
    zones: [
      { label: `Gateway & DHCP Server (${p.lanNet}.0/24)`, x: 18, y: 20, w: 205, h: 300, tone: "emerald" },
      { label: `Secured L2 Switches (VLAN ${p.mgmtVlan}: ${p.mgmtNet}.0/24)`, x: 242, y: 20, w: 335, h: 300, tone: "blue" },
      { label: "End Hosts & Rogue Test", x: 595, y: 20, w: 207, h: 300, tone: "amber" },
    ],
    nodes: [
      {
        id: "r1",
        label: p.r1Name,
        kind: "router",
        x: 118,
        y: 120,
        ip: `G0/0: ${p.lanNet}.1/24`,
        sublabel: `G0/1: ${p.mgmtNet}.1/24 • SSHv2`,
        badge: "DHCP + SSH",
        badgeTone: "success",
      },
      {
        id: "admin",
        label: "Admin PC",
        kind: "pc",
        x: 118,
        y: 255,
        ip: `${p.mgmtNet}.10/24`,
        sublabel: `GW: ${p.mgmtNet}.1`,
        badge: "SSH Client",
        badgeTone: "accent",
      },
      {
        id: "sw2",
        label: p.sw2Name,
        kind: "switch",
        x: 325,
        y: 165,
        ip: `VLAN ${p.mgmtVlan}: ${p.mgmtNet}.3/24`,
        sublabel: "e0/1 = TRUSTED",
        badge: "Snooping + DAI",
        badgeTone: "accent",
      },
      {
        id: "sw1",
        label: p.sw1Name,
        kind: "switch",
        x: 495,
        y: 165,
        ip: `VLAN ${p.mgmtVlan}: ${p.mgmtNet}.2/24`,
        sublabel: "e0/0 = TRUST • e0/1 = Port-Sec",
        badge: "Hardened L2",
        badgeTone: "success",
      },
      {
        id: "pc1",
        label: "PC1 + IP Phone",
        kind: "phone",
        x: 700,
        y: 78,
        ip: `${p.lanNet}.11 (DHCP)`,
        sublabel: `Max ${p.maxMacs} MACs (Sticky)`,
        badge: "Port-Sec",
        badgeTone: "success",
      },
      {
        id: "pc2",
        label: "PC2",
        kind: "pc",
        x: 700,
        y: 175,
        ip: `${p.lanNet}.12 (DHCP)`,
        sublabel: "Untrusted Port",
      },
      {
        id: "rogue",
        label: "Rogue Laptop",
        kind: "attacker",
        x: 700,
        y: 272,
        ip: "ARP/DHCP Attack",
        sublabel: "Blocked by DAI/Snooping",
        badge: "Attacker",
        badgeTone: "danger",
      },
    ],
    links: [
      { from: "r1", to: "sw2", fromIf: "G0/0 (.1)", toIf: "e0/1 [TRUST]", label: "Trusted Uplink", style: "trusted" },
      { from: "admin", to: "r1", fromIf: "NIC", toIf: "G0/1", label: `VLAN ${p.mgmtVlan}`, style: "dashed" },
      { from: "sw2", to: "sw1", fromIf: "e0/0", toIf: "e0/0 [TRUST]", label: "Uplink", style: "trusted" },
      { from: "sw1", to: "pc1", fromIf: "e0/1", style: "solid" },
      { from: "sw1", to: "pc2", fromIf: "e0/2", style: "solid" },
      { from: "sw1", to: "rogue", fromIf: "e0/3", style: "danger" },
    ],
    legendAr: [
      `الدومين: ${p.domain} | المستخدم: ${p.user} | الباسوورد: ${p.pass} | Enable: ${p.enableSec}`,
      `شبكة المستخدمين: ${p.lanNet}.0/24 | شبكة الإدارة VLAN ${p.mgmtVlan}: ${p.mgmtNet}.0/24`,
    ],
  };

  const addressingTable: AddressingRow[] = [
    { device: p.r1Name, iface: "Gig0/0", ipAddress: `${p.lanNet}.1`, subnetMask: "255.255.255.0", gatewayOrRole: `DHCP Server (Pool: ${p.dhcpPool}, Excluded: .1–.10)` },
    { device: p.r1Name, iface: "Gig0/1", ipAddress: `${p.mgmtNet}.1`, subnetMask: "255.255.255.0", gatewayOrRole: `Gateway for VLAN ${p.mgmtVlan} + SSHv2 Server` },
    { device: p.sw1Name, iface: `Interface VLAN ${p.mgmtVlan}`, ipAddress: `${p.mgmtNet}.2`, subnetMask: "255.255.255.0", gatewayOrRole: `GW: ${p.mgmtNet}.1 (Port-Sec on e0/1, Trust on e0/0)` },
    { device: p.sw2Name, iface: `Interface VLAN ${p.mgmtVlan}`, ipAddress: `${p.mgmtNet}.3`, subnetMask: "255.255.255.0", gatewayOrRole: `GW: ${p.mgmtNet}.1 (Trust on e0/1 only)` },
    { device: "Admin PC", iface: "NIC", ipAddress: `${p.mgmtNet}.10`, subnetMask: "255.255.255.0", gatewayOrRole: `GW: ${p.mgmtNet}.1 (SSH Client)` },
    { device: "PC1 / PC2", iface: "NIC (e0/1, e0/2)", ipAddress: `${p.lanNet}.11–.12`, subnetMask: "255.255.255.0", gatewayOrRole: "Dynamic IP via DHCP (Untrusted Ports)" },
  ];

  const tasks: PracticalExamTask[] = [
    {
      id: `u18_t1_${variantIdx}`,
      number: 1,
      points: 25,
      device: p.r1Name,
      unitNumber: 18,
      titleAr: "إعداد الوصول الآمن بـ SSHv2 وتأمين الـ Console على الراوتر",
      promptAr: `على الراوتر ${p.r1Name}: اضبط الـ Hostname، الدومين ${p.domain}، ولّد مفاتيح RSA (2048 bit)، اعمل enable secret (${p.enableSec}) ومستخدم محلي (${p.user} / ${p.pass}) بصلاحية 15، شغّل service password-encryption، أمّن line con 0 و line vty 0 15 بـ login local و exec-timeout ${p.execMin} دقائق، واقصر الدخول عن بُعد على SSH فقط.`,
      hintAr: "تذكّر الـ 4 خطوات الذهبية لـ SSH: hostname + ip domain-name + crypto key generate rsa + line vty (login local + transport input ssh).",
      requiredChecks: [
        { labelAr: `ضبط الدومين (${p.domain})`, patterns: [`ip domain-name ${p.domain}`] },
        { labelAr: "توليد مفاتيح RSA", patterns: ["crypto key generate rsa"] },
        { labelAr: "إعداد enable secret", patterns: ["enable secret"] },
        { labelAr: "إنشاء مستخدم محلي وتشفير الباسووردات", patterns: [`username ${p.user}`, "service password-encryption"] },
        { labelAr: "تأمين VTY بـ login local و transport input ssh", patterns: ["transport input ssh"] },
        { labelAr: "تأمين Console و exec-timeout", patterns: ["line console 0", "exec-timeout"] },
      ],
      solutionCode: `${p.r1Name}(config)# hostname ${p.r1Name}
${p.r1Name}(config)# ip domain-name ${p.domain}
${p.r1Name}(config)# crypto key generate rsa
! Modulus: 2048
${p.r1Name}(config)# enable secret ${p.enableSec}
${p.r1Name}(config)# username ${p.user} privilege 15 secret ${p.pass}
${p.r1Name}(config)# service password-encryption
${p.r1Name}(config)# line con 0
${p.r1Name}(config-line)# login local
${p.r1Name}(config-line)# exec-timeout ${p.execMin} 0
${p.r1Name}(config-line)# exit
${p.r1Name}(config)# line vty 0 15
${p.r1Name}(config-line)# login local
${p.r1Name}(config-line)# exec-timeout ${p.execMin} 0
${p.r1Name}(config-line)# transport input ssh`,
      solutionLanguage: "cisco",
      explanationAr:
        "بدون hostname غير افتراضي و ip domain-name لن تتولّد مفاتيح RSA (لازم 2048 bit لـ SSHv2)، وأمر transport input ssh يقفل Telnet نهائياً ويقتصر على TCP Port 22 المشفّر.",
    },
    {
      id: `u18_t2_${variantIdx}`,
      number: 2,
      points: 20,
      device: p.sw1Name,
      unitNumber: 18,
      titleAr: `إعداد Management SVI على VLAN ${p.mgmtVlan} وتجنّب VLAN 1`,
      promptAr: `على السويتش ${p.sw1Name}: أنشئ واجهة إدارة SVI لـ VLAN ${p.mgmtVlan} باسم ${p.mgmtVlanName} وأعطها العنوان ${p.mgmtNet}.2/24 مع تفعيلها، ثم اضبط الـ Default Gateway على ${p.mgmtNet}.1.`,
      hintAr: "انتبه: أمر ip default-gateway يُكتب في Global Config Mode بعد الخروج من interface vlan!",
      requiredChecks: [
        { labelAr: `الدخول على interface vlan ${p.mgmtVlan}`, patterns: [`interface vlan ${p.mgmtVlan}`] },
        { labelAr: `إعطاء IP العنوان ${p.mgmtNet}.2`, patterns: [`ip address ${p.mgmtNet}.2 255.255.255.0`] },
        { labelAr: "تفعيل الواجهة بـ no shutdown", patterns: ["no shutdown"] },
        { labelAr: `ضبط ip default-gateway ${p.mgmtNet}.1`, patterns: [`ip default-gateway ${p.mgmtNet}.1`] },
      ],
      solutionCode: `${p.sw1Name}(config)# vlan ${p.mgmtVlan}
${p.sw1Name}(config-vlan)# name ${p.mgmtVlanName}
${p.sw1Name}(config-vlan)# exit
${p.sw1Name}(config)# interface vlan ${p.mgmtVlan}
${p.sw1Name}(config-if)# description ${p.mgmtVlanName}
${p.sw1Name}(config-if)# ip address ${p.mgmtNet}.2 255.255.255.0
${p.sw1Name}(config-if)# no shutdown
${p.sw1Name}(config-if)# exit
${p.sw1Name}(config)# ip default-gateway ${p.mgmtNet}.1`,
      solutionLanguage: "cisco",
      explanationAr:
        "نتجنب VLAN 1 لأنها الافتراضية لكل البورتات وهي أول هدف للمهاجمين. وسويتش Layer 2 يحتاج SVI + ip default-gateway ليقبل اتصالات SSH من الشبكات الأخرى.",
    },
    {
      id: `u18_t3_${variantIdx}`,
      number: 3,
      points: 25,
      device: p.sw1Name,
      unitNumber: 18,
      titleAr: `تطبيق Switch Port Security + Sticky MAC + ErrDisable Recovery على e0/1`,
      promptAr: `على السويتش ${p.sw1Name} بورت e0/1 (المتصل بـ PC1 و IP Phone): حوّله إلى Static Access، فعّل Port Security، اجعل الحد الأقصى ${p.maxMacs} MAC addresses، فعّل Sticky MAC، اضبط وضع المخالفة على ${p.violationMode}، فعّل الاستعادة التلقائية ErrDisable لمخالفات Port Security كل ${p.errInterval} ثانية، واحفظ الإعدادات لضمان عدم ضياع الـ Sticky MACs.`,
      hintAr: "لا تنسَ switchport mode access قبل port-security، وأمر write memory في الآخر لحفظ الـ Sticky MAC!",
      requiredChecks: [
        { labelAr: "تحويل البورت إلى switchport mode access", patterns: ["switchport mode access"] },
        { labelAr: "تفعيل switchport port-security", patterns: ["switchport port-security"] },
        { labelAr: `تحديد maximum ${p.maxMacs}`, patterns: [`switchport port-security maximum ${p.maxMacs}`] },
        { labelAr: "تفعيل Sticky MAC", patterns: ["switchport port-security mac-address sticky"] },
        { labelAr: `ضبط وضع المخالفة ${p.violationMode}`, patterns: [`switchport port-security violation ${p.violationMode}`] },
        { labelAr: `تفعيل ErrDisable Recovery (${p.errInterval}s) + حفظ الإعدادات`, patterns: ["errdisable recovery cause psecure-violation", `errdisable recovery interval ${p.errInterval}`, "write memory", "copy running-config startup-config"] },
      ],
      solutionCode: `${p.sw1Name}(config)# interface e0/1
${p.sw1Name}(config-if)# switchport mode access
${p.sw1Name}(config-if)# switchport port-security
${p.sw1Name}(config-if)# switchport port-security maximum ${p.maxMacs}
${p.sw1Name}(config-if)# switchport port-security mac-address sticky
${p.sw1Name}(config-if)# switchport port-security violation ${p.violationMode}
${p.sw1Name}(config-if)# exit
${p.sw1Name}(config)# errdisable recovery cause psecure-violation
${p.sw1Name}(config)# errdisable recovery interval ${p.errInterval}
${p.sw1Name}(config)# end
${p.sw1Name}# write memory`,
      solutionLanguage: "cisco",
      explanationAr:
        "بورتات السويتش بتكون dynamic auto افتراضياً فلازم switchport mode access أولاً. والـ Sticky MAC بتتحفظ في running-config بس فلازم write memory، و ErrDisable Recovery بتتكتب في Global Config Mode.",
    },
    {
      id: `u18_t4_${variantIdx}`,
      number: 4,
      points: 30,
      device: `${p.r1Name} & ${p.sw1Name}`,
      unitNumber: 18,
      titleAr: "إعداد DHCP Server على الراوتر + DHCP Snooping و DAI على السويتش",
      promptAr: `1) على ${p.r1Name}: استثنِ العناوين ${p.lanNet}.1 إلى ${p.lanNet}.10 وأنشئ حوض DHCP باسم ${p.dhcpPool} للشبكة ${p.lanNet}.0/24 مع البوابة ${p.lanNet}.1 و DNS 8.8.8.8.\n2) على ${p.sw1Name}: فعّل DHCP Snooping عالمياً وعلى VLAN 1، عطّل Option 82، حدّد بورت الـ Uplink e0/0 كـ Trusted لكل من DHCP Snooping و DAI، وفعّل Dynamic ARP Inspection على VLAN 1.`,
      hintAr: "أمر تعطيل Option 82 هو no ip dhcp snooping information option، ويجب تفعيل DHCP Snooping قبل DAI.",
      requiredChecks: [
        { labelAr: "استثناء العناوين ip dhcp excluded-address", patterns: [`ip dhcp excluded-address ${p.lanNet}.1 ${p.lanNet}.10`] },
        { labelAr: `إنشاء DHCP Pool (${p.dhcpPool}) + network + default-router`, patterns: [`ip dhcp pool ${p.dhcpPool}`, `network ${p.lanNet}.0 255.255.255.0`] },
        { labelAr: "تفعيل ip dhcp snooping عالمياً وعلى VLAN 1", patterns: ["ip dhcp snooping", "ip dhcp snooping vlan 1"] },
        { labelAr: "تعطيل Option 82", patterns: ["no ip dhcp snooping information option"] },
        { labelAr: "توثيق Uplink e0/0 لـ Snooping و DAI", patterns: ["ip dhcp snooping trust", "ip arp inspection trust"] },
        { labelAr: "تفعيل ip arp inspection vlan 1", patterns: ["ip arp inspection vlan 1"] },
      ],
      solutionCode: `! === على ${p.r1Name} ===
${p.r1Name}(config)# ip dhcp excluded-address ${p.lanNet}.1 ${p.lanNet}.10
${p.r1Name}(config)# ip dhcp pool ${p.dhcpPool}
${p.r1Name}(dhcp-config)# network ${p.lanNet}.0 255.255.255.0
${p.r1Name}(dhcp-config)# default-router ${p.lanNet}.1
${p.r1Name}(dhcp-config)# dns-server 8.8.8.8
${p.r1Name}(dhcp-config)# lease 1
${p.r1Name}(dhcp-config)# exit

! === على ${p.sw1Name} ===
${p.sw1Name}(config)# ip dhcp snooping
${p.sw1Name}(config)# ip dhcp snooping vlan 1
${p.sw1Name}(config)# no ip dhcp snooping information option
${p.sw1Name}(config)# interface e0/0
${p.sw1Name}(config-if)# ip dhcp snooping trust
${p.sw1Name}(config-if)# ip arp inspection trust
${p.sw1Name}(config-if)# exit
${p.sw1Name}(config)# ip arp inspection vlan 1`,
      solutionLanguage: "cisco",
      explanationAr:
        "DHCP Snooping يحمي من DHCP Poisoning و Starvation ويبني جدول Binding Table (عرضه بـ show ip dhcp snooping binding)، ثم يعتمد عليه DAI لرفض أي رسالة ARP مزوّرة (MITM) على البورتات الـ Untrusted.",
    },
  ];

  return {
    id: variantIdx === 0 ? "exam-unit-18" : `exam-unit-18-v${variantIdx}`,
    scope: "unit-18",
    term: 1,
    unitNumbers: [18],
    titleAr: `امتحان عملي الوحدة 18 — تأمين شبكات سيسكو (${p.variantTag})`,
    titleEn: `Unit 18 Practical Exam — Advanced Cybersecurity 1`,
    scenarioAr: `أنت مهندس الأمن السيبراني في ${p.orgAr}. المطلوب تأمين الراوتر ${p.r1Name} والسويتش ${p.sw1Name} بالكامل ضد الدخول غير المصرح به وهجمات Layer 2 (MAC Flooding و DHCP Poisoning و ARP Spoofing) بناءً على التوبولوجي وجدول العناوين المرفقين.`,
    durationMinutes: 45,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology,
    addressingTable,
    tasks,
  };
}

// =========================================================================
// BUILDER 2: UNIT 19 PRACTICAL EXAM (Kali Recon, Nmap, CVSS/Triage, 802.1x AAA)
// =========================================================================
function buildUnit19Exam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const topology: TopologySpec = {
    titleAr: `توبولوجي امتحان عملي الوحدة 19 — ${p.orgAr}`,
    titleEn: `Unit 19 Practical Exam — Recon, Vulnerability Analysis & 802.1x AAA`,
    viewBoxWidth: 820,
    viewBoxHeight: 330,
    zones: [
      { label: `Kali Penetration Test Lab (${p.scanSubnet})`, x: 18, y: 18, w: 380, h: 145, tone: "rose" },
      { label: "Target DMZ & Public DNS", x: 422, y: 18, w: 380, h: 145, tone: "amber" },
      { label: `Corporate 802.1x & AAA (${p.lanNet}.0/24)`, x: 18, y: 182, w: 784, h: 132, tone: "emerald" },
    ],
    nodes: [
      {
        id: "kali",
        label: "Kali Linux VM",
        kind: "attacker",
        x: 135,
        y: 92,
        ip: p.scanSubnet.replace(".0/24", ".10/24"),
        sublabel: "dnsrecon • dig • whois • nmap",
        badge: "Authorized Tester",
        badgeTone: "danger",
      },
      {
        id: "target",
        label: "Target Server",
        kind: "server",
        x: 525,
        y: 92,
        ip: p.scanTargetIp,
        sublabel: "TCP 80/21 • UDP 53/161",
        badge: "Scan Target",
        badgeTone: "warn",
      },
      {
        id: "ext_dns",
        label: p.targetDomain,
        kind: "cloud",
        x: 710,
        y: 92,
        ip: "Public DNS / MX",
        sublabel: "Passive OSINT",
      },
      {
        id: "supp",
        label: "Client PC",
        kind: "pc",
        x: 130,
        y: 250,
        ip: `${p.lanNet}.25/24`,
        sublabel: "Supplicant",
      },
      {
        id: "sw_auth",
        label: p.sw1Name,
        kind: "switch",
        x: 415,
        y: 250,
        ip: `${p.lanNet}.2/24`,
        sublabel: "Authenticator (802.1x)",
        badge: "Forwards Only",
        badgeTone: "accent",
      },
      {
        id: "acs",
        label: "Cisco ACS (AAA)",
        kind: "server",
        x: 700,
        y: 250,
        ip: `${p.lanNet}.250/24`,
        sublabel: "TACACS+ TCP 49 | RADIUS UDP 1645/1812",
        badge: "Auth Server",
        badgeTone: "success",
      },
    ],
    links: [
      { from: "kali", to: "target", label: "Nmap Active Scans", style: "danger" },
      { from: "target", to: "ext_dns", label: "DNS / Whois", style: "dashed" },
      { from: "supp", to: "sw_auth", label: "1-3: Credentials", style: "solid" },
      { from: "sw_auth", to: "acs", label: "4-5: RADIUS / TACACS+", style: "trusted" },
    ],
  };

  const addressingTable: AddressingRow[] = [
    { device: "Kali Linux VM", iface: "eth0", ipAddress: p.scanSubnet.replace(".0/24", ".10"), subnetMask: "255.255.255.0", gatewayOrRole: "Pentester / Recon Host" },
    { device: "Target Server", iface: "eth0", ipAddress: p.scanTargetIp, subnetMask: "255.255.255.0", gatewayOrRole: "HTTP (80), FTP (21), DNS/SNMP (UDP)" },
    { device: p.targetDomain, iface: "Public", ipAddress: "DNS Resolved", subnetMask: "Public", gatewayOrRole: "Authorized Passive Recon Target" },
    { device: "Cisco ACS (AAA)", iface: "NIC", ipAddress: `${p.lanNet}.250`, subnetMask: "255.255.255.0", gatewayOrRole: "TACACS+ (TCP 49) / RADIUS (UDP 1645, 1812)" },
  ];

  const tasks: PracticalExamTask[] = [
    {
      id: `u19_t1_${variantIdx}`,
      number: 1,
      points: 25,
      device: "Kali Linux",
      unitNumber: 19,
      titleAr: `تنفيذ الاستطلاع السلبي (Passive Recon) على الدومين ${p.targetDomain}`,
      promptAr: `من جهاز Kali Linux، اكتب أوامر الاستطلاع السلبي لـ: (1) جمع سجلات DNS بأداة DNSRecon، (2) استخراج سيرفرات الإيميل (MX Records) بأداة dig، (3) معرفة بيانات ملكية الدومين بـ Whois للدومين ${p.targetDomain}.`,
      hintAr: "تذكّر أمر استخراج الإيميلات هو dig <domain> mx.",
      requiredChecks: [
        { labelAr: "جمع سجلات DNS بـ dnsrecon", patterns: [`dnsrecon -d ${p.targetDomain}`] },
        { labelAr: "استخراج سجلات MX بـ dig", patterns: [`dig ${p.targetDomain} mx`] },
        { labelAr: "فحص المالك بـ whois", patterns: [`whois ${p.targetDomain}`] },
      ],
      solutionCode: `dnsrecon -d ${p.targetDomain}
dig ${p.targetDomain}
dig ${p.targetDomain} mx
whois ${p.targetDomain}`,
      solutionLanguage: "bash",
      explanationAr:
        "الاستطلاع السلبي لا يرسل Probes مباشرة للهدف فلا ينبّهه ولا يسبّب Crash للأجهزة الضعيفة، وهو المفضّل للشبكات الحية (Live Networks).",
    },
    {
      id: `u19_t2_${variantIdx}`,
      number: 2,
      points: 35,
      device: "Kali Linux",
      unitNumber: 19,
      titleAr: "تنفيذ فحوصات Nmap النشطة (Host Discovery, TCP Connect, UDP, Version)",
      promptAr: `اكتب أوامر Nmap المطلوبة لـ:\n1) اكتشاف الأجهزة الشغالة في الشبكة ${p.scanSubnet} بدون فحص كامل للمنافذ.\n2) تنفيذ TCP Connect Scan على الخادم ${p.scanTargetIp}.\n3) تنفيذ UDP Scan (بصلاحيات root) لفحص DNS/SNMP على ${p.scanTargetIp}.\n4) معرفة إصدار خدمة الويب على منفذ 80 في ${p.scanTargetIp}.`,
      hintAr: "تذكّر: -sn للاكتشاف، -sT لـ TCP Connect، و sudo nmap -sU لـ UDP، و -sV -p 80 للإصدار.",
      requiredChecks: [
        { labelAr: `Host Discovery (-sn ${p.scanSubnet})`, patterns: [`nmap -sn ${p.scanSubnet}`] },
        { labelAr: `TCP Connect Scan (-sT ${p.scanTargetIp})`, patterns: [`nmap -sT ${p.scanTargetIp}`] },
        { labelAr: `UDP Scan مع sudo (-sU ${p.scanTargetIp})`, patterns: [`sudo nmap -sU ${p.scanTargetIp}`] },
        { labelAr: `Version Detection على بورت 80 (-sV -p 80)`, patterns: [`nmap -sV -p 80 ${p.scanTargetIp}`, `nmap -p 80 -sV ${p.scanTargetIp}`] },
      ],
      solutionCode: `nmap -sn ${p.scanSubnet}
nmap -sT ${p.scanTargetIp}
sudo nmap -sU ${p.scanTargetIp}
nmap -sV -p 80 ${p.scanTargetIp}`,
      solutionLanguage: "bash",
      explanationAr:
        "أمر -sn يعتمد على ICMP، و -sT يكمل الـ 3-Way Handshake، و -sU يحتاج root (sudo) لإرسال Raw Packets، و -sV يحدد إصدار السيرفر لمطابقته بقاعدة CVE.",
    },
    {
      id: `u19_t3_${variantIdx}`,
      number: 3,
      points: 20,
      device: "Security Analyst",
      unitNumber: 19,
      titleAr: "تحليل نتائج فحص الثغرات (CVE / CWE / CVSS) ونتائج SYN Scan",
      promptAr: `أجب عملياً في سطور واضحة:\n1) في SYN Scan: ماذا تعني استجابة SYN/ACK واستجابة RST وعدم وجود رد؟\n2) ما أخطر نتيجة في فحص الثغرات (False Positive أم False Negative)؟ وما تصنيف CVSS لدرجة 9.4؟\n3) ما أول خطوة تفعلها بعد اكتشاف ثغرة ذات درجة CVSS عالية؟`,
      hintAr: "SYN/ACK = Open، RST = Closed، No Reply = Filtered؛ وأخطر نتيجة False Negative؛ و CVSS 9.0–10.0 = Critical.",
      requiredChecks: [
        { labelAr: "تحديد حالات SYN Scan (Open / Closed / Filtered)", patterns: ["open", "closed", "filtered"] },
        { labelAr: "تحديد False Negative كالأخطر + تصنيف Critical", patterns: ["false negative", "critical"] },
        { labelAr: "تأكيد القابلية للاستغلال (Confirm / Exploit / Metasploit)", patterns: ["exploit", "confirm", "verify", "metasploit", "تأكد", "استغلال"] },
      ],
      solutionCode: `1. SYN/ACK = Open | RST = Closed | No Reply = Filtered
2. Most dangerous = False Negative (real threat missed); CVSS 9.4 = Critical (9.0 - 10.0)
3. Next step = Manually confirm if the vulnerability is truly exploitable (e.g., verify version/backporting or test with Metasploit) before reporting.`,
      solutionLanguage: "steps",
      explanationAr:
        "الـ False Negative أخطر لأن الثغرة حقيقية والماسح فشل في اكتشافها؛ وعند وجود CVSS عالٍ (Critical 9.0–10.0) نتحقق يدوياً من قابلية الاستغلال لتجنب False Positives مثل الـ Backporting.",
    },
    {
      id: `u19_t4_${variantIdx}`,
      number: 4,
      points: 20,
      device: "802.1x & AAA",
      unitNumber: 19,
      titleAr: "تصميم مصادقة 802.1x والاختيار بين TACACS+ و RADIUS",
      promptAr: `بناءً على التوبولوجي (${p.sw1Name} و Cisco ACS ${p.lanNet}.250):\n1) حدد دور كل عنصر في 802.1x (Client, Switch, Server) وأين يعمل RADIUS/TACACS+ بالضبط؟\n2) اختر البروتوكول الأنسب لإدارة أجهزة سيسكو (مع ذكر رقم البورت والبروتوكول TCP/UDP ونطاق التشفير) والأنسب لمصادقة المستخدمين.`,
      hintAr: "TACACS+ = TCP 49 وتشفير كامل الباكيت لأجهزة سيسكو؛ RADIUS = UDP 1645/1812 وتشفير الباسوورد فقط للمستخدمين.",
      requiredChecks: [
        { labelAr: "تحديد عناصر 802.1x (Supplicant / Authenticator / Authentication Server)", patterns: ["supplicant", "authenticator"] },
        { labelAr: "TACACS+ (TCP 49 + full packet encryption)", patterns: ["tacacs", "49", "tcp"] },
        { labelAr: "RADIUS (UDP 1645 / 1812 + password only)", patterns: ["radius", "1645", "1812", "udp"] },
      ],
      solutionCode: `1. 802.1x Roles:
   - PC = Client (Supplicant) | ${p.sw1Name} = Authenticator (forwards only) | Cisco ACS = Authentication Server
   - RADIUS / TACACS+ operate ONLY between Authenticator (${p.sw1Name}) and Authentication Server (${p.lanNet}.250).
2. Protocol Choice:
   - Network Device Management (Cisco): TACACS+ -> TCP Port 49, encrypts ENTIRE packet, separates Auth & Authz.
   - End-User Network Access: RADIUS -> UDP Ports 1645 & 1812, faster, encrypts password ONLY, merges Auth & Authz.`,
      solutionLanguage: "steps",
      explanationAr:
        "في 802.1x السويتش (Authenticator) لا يقرأ ولا يتحقق من الباسوورد بنفسه، بل ينقله للسيرفر عبر RADIUS أو TACACS+ فقط.",
    },
  ];

  return {
    id: variantIdx === 0 ? "exam-unit-19" : `exam-unit-19-v${variantIdx}`,
    scope: "unit-19",
    term: 1,
    unitNumbers: [19],
    titleAr: `امتحان عملي الوحدة 19 — الاستطلاع وفحص الثغرات و AAA (${p.variantTag})`,
    titleEn: `Unit 19 Practical Exam — Advanced Cybersecurity 2`,
    scenarioAr: `تم تكليفك في ${p.orgAr} بتنفيذ اختبار اختراق مصرح به (استطلاع سلبي ونشط من Kali Linux) وتحليل نتائج الفحص ثم تصميم سياسة التحكم في الوصول بـ 802.1x و AAA.`,
    durationMinutes: 40,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology,
    addressingTable,
    tasks,
  };
}

// =========================================================================
// BUILDER 3: UNIT 20 PRACTICAL EXAM (Static/Dynamic NAT, PAT, IPsec, GRE, MikroTik)
// =========================================================================
function buildUnit20Exam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const topology: TopologySpec = {
    titleAr: `توبولوجي امتحان عملي الوحدة 20 — ${p.orgAr}`,
    titleEn: `Unit 20 Practical Exam — NAT/PAT, Site-to-Site IPsec, GRE & MikroTik`,
    viewBoxWidth: 820,
    viewBoxHeight: 350,
    zones: [
      { label: `Site A — HQ (${p.lanNet}.0/24)`, x: 16, y: 112, w: 215, h: 220, tone: "emerald" },
      { label: "Public ISP & MikroTik Edge", x: 252, y: 14, w: 316, h: 122, tone: "amber" },
      { label: `Site B — Branch (${p.lan2Net}.0/24)`, x: 588, y: 112, w: 216, h: 220, tone: "blue" },
    ],
    nodes: [
      {
        id: "srv_a",
        label: "Web Server",
        kind: "server",
        x: 78,
        y: 185,
        ip: `${p.lanNet}.3/24`,
        sublabel: `Static -> ${p.wanPubA}.100`,
      },
      {
        id: "pc_a",
        label: "PC-HQ",
        kind: "pc",
        x: 78,
        y: 280,
        ip: `${p.lanNet}.10/24`,
        sublabel: "PAT Overload",
      },
      {
        id: "r1",
        label: p.r1Name,
        kind: "router",
        x: 265,
        y: 230,
        ip: `G0/0: ${p.wanPubA}.1/30`,
        sublabel: `G0/1: ${p.lanNet}.1 • Tun0: ${p.tunNet}.1/30`,
        badge: "NAT + IPsec",
        badgeTone: "success",
      },
      {
        id: "isp",
        label: "ISP",
        kind: "isp",
        x: 365,
        y: 74,
        ip: `${p.wanPubA}.2 | ${p.wanPubB}.2`,
        sublabel: "Public Routing Only",
      },
      {
        id: "mt",
        label: p.mtName,
        kind: "mikrotik",
        x: 505,
        y: 74,
        ip: `ether1: ${p.mtNet}.100/24`,
        sublabel: "Winbox TCP 8291",
        badge: "RouterOS",
        badgeTone: "warn",
      },
      {
        id: "r2",
        label: p.r2Name,
        kind: "router",
        x: 555,
        y: 230,
        ip: `G0/0: ${p.wanPubB}.1/30`,
        sublabel: `G0/1: ${p.lan2Net}.1 • Tun0: ${p.tunNet}.2/30`,
        badge: "VPN Peer 2",
        badgeTone: "accent",
      },
      {
        id: "pc_b",
        label: "PC-Branch",
        kind: "pc",
        x: 735,
        y: 230,
        ip: `${p.lan2Net}.10/24`,
        sublabel: `GW: ${p.lan2Net}.1`,
      },
    ],
    links: [
      { from: "srv_a", to: "r1", toIf: "G0/1 [in]", style: "solid" },
      { from: "pc_a", to: "r1", style: "solid" },
      { from: "r1", to: "isp", fromIf: "G0/0 [out]", label: `${p.wanPubA}.0/30`, style: "wan" },
      { from: "isp", to: "r2", toIf: "G0/0", label: `${p.wanPubB}.0/30`, style: "wan" },
      { from: "isp", to: "mt", fromIf: "eth", toIf: "ether1", style: "dashed" },
      { from: "r1", to: "r2", fromIf: "Tun0 (.1)", toIf: "Tun0 (.2)", label: `IPsec + GRE (${p.tunNet}.0/30)`, style: "tunnel", curve: 28 },
      { from: "r2", to: "pc_b", fromIf: "G0/1 (.1)", style: "solid" },
    ],
    legendAr: [
      `Site A: ${p.lanNet}.0/24 (Lo0: ${p.lo1Ip}/32) <-> Site B: ${p.lan2Net}.0/24 (Lo0: ${p.lo2Ip}/32)`,
      `Pre-Shared Key: ${p.ipsecKey} | GRE Tunnel: ${p.tunNet}.0/30 | MikroTik: ${p.mtName} (${p.mtNet}.100/24)`,
    ],
  };

  const addressingTable: AddressingRow[] = [
    { device: p.r1Name, iface: "Gig0/1 (LAN)", ipAddress: `${p.lanNet}.1`, subnetMask: "255.255.255.0", gatewayOrRole: "ip nat inside (Site A GW)" },
    { device: p.r1Name, iface: "Gig0/0 (WAN)", ipAddress: `${p.wanPubA}.1`, subnetMask: "255.255.255.252", gatewayOrRole: "ip nat outside + Crypto Map VPN" },
    { device: p.r1Name, iface: "Tunnel0 / Lo0", ipAddress: `${p.tunNet}.1 / ${p.lo1Ip}`, subnetMask: "/30 and /32", gatewayOrRole: "GRE over IPsec + OSPF Area 0" },
    { device: "Web Server (HQ)", iface: "NIC", ipAddress: `${p.lanNet}.3`, subnetMask: "255.255.255.0", gatewayOrRole: `Static NAT -> ${p.wanPubA}.100` },
    { device: p.r2Name, iface: "Gig0/0 (WAN)", ipAddress: `${p.wanPubB}.1`, subnetMask: "255.255.255.252", gatewayOrRole: "IPsec Peer + GRE Destination" },
    { device: p.r2Name, iface: "Gig0/1 / Tun0", ipAddress: `${p.lan2Net}.1 / ${p.tunNet}.2`, subnetMask: "/24 and /30", gatewayOrRole: "Site B GW & GRE Endpoint" },
    { device: p.mtName, iface: "ether1", ipAddress: `${p.mtNet}.100`, subnetMask: "255.255.255.0", gatewayOrRole: "MikroTik RouterOS (Winbox TCP 8291)" },
  ];

  const tasks: PracticalExamTask[] = [
    {
      id: `u20_t1_${variantIdx}`,
      number: 1,
      points: 25,
      device: p.r1Name,
      unitNumber: 20,
      titleAr: "إعداد Static NAT للخادم + PAT (NAT Overload) لشبكة الفرع الرئيسي",
      promptAr: `على ${p.r1Name}:\n1) عرّف Gig0/1 كـ inside و Gig0/0 كـ outside.\n2) اربط خادم الويب الداخلي ${p.lanNet}.3 بعنوان عام ثابت ${p.wanPubA}.100 (Static NAT).\n3) فعّل PAT (NAT Overload) عبر ACL 1 للسماح لباقي شبكة ${p.lanNet}.0/24 بالخروج للإنترنت باستخدام IP الواجهة Gig0/0.`,
      hintAr: "لا تنسَ ip nat inside و ip nat outside، وكلمة overload في آخر أمر الـ PAT!",
      requiredChecks: [
        { labelAr: "تعريف ip nat inside و ip nat outside", patterns: ["ip nat inside", "ip nat outside"] },
        { labelAr: `Static NAT (${p.lanNet}.3 -> ${p.wanPubA}.100)`, patterns: [`ip nat inside source static ${p.lanNet}.3 ${p.wanPubA}.100`] },
        { labelAr: `ACL 1 لشبكة ${p.lanNet}.0/24`, patterns: [`access-list 1 permit ${p.lanNet}.0 0.0.0.255`] },
        { labelAr: "PAT Overload على الواجهة Gig0/0", patterns: ["ip nat inside source list 1 interface gig0/0 overload", "re:ip nat inside source list 1 interface .*0/0 overload"] },
      ],
      solutionCode: `${p.r1Name}(config)# interface gig0/1
${p.r1Name}(config-if)# ip nat inside
${p.r1Name}(config-if)# exit
${p.r1Name}(config)# interface gig0/0
${p.r1Name}(config-if)# ip nat outside
${p.r1Name}(config-if)# exit
${p.r1Name}(config)# ip nat inside source static ${p.lanNet}.3 ${p.wanPubA}.100
${p.r1Name}(config)# access-list 1 permit ${p.lanNet}.0 0.0.0.255
${p.r1Name}(config)# ip nat inside source list 1 interface gig0/0 overload`,
      solutionLanguage: "cisco",
      explanationAr:
        "الـ Static NAT يضمن عنوان عام ثابت لخادم الويب (1:1)، بينما PAT Overload يسمح لكل الموظفين بمشاركة IP الواجهة الخارجية باستخدام أرقام البورتات.",
    },
    {
      id: `u20_t2_${variantIdx}`,
      number: 2,
      points: 35,
      device: p.r1Name,
      unitNumber: 20,
      titleAr: "إعداد Site-to-Site IPsec VPN (الخطوات الـ 5 كاملة على HQ)",
      promptAr: `على ${p.r1Name}: أنشئ Site-to-Site IPsec VPN مع ${p.r2Name} (${p.wanPubB}.1) بالإعدادات التالية:\n- Phase 1: Policy 1 (AES 256, SHA, Pre-Share, Group 5) + مفتاح ${p.ipsecKey}\n- Phase 2: Transform-Set باسم vpn (esp-aes esp-sha-hmac)\n- Interesting Traffic: ACL 100 بين ${p.lanNet}.0/24 و ${p.lan2Net}.0/24\n- Crypto Map باسم VPN وطبّقها على Gig0/0.`,
      hintAr: "الترتيب: ISAKMP Policy & Key -> Transform-Set -> ACL 100 -> Crypto Map -> interface gig0/0 (crypto map VPN).",
      requiredChecks: [
        { labelAr: "ISAKMP Policy (aes 256, sha, pre-share, group 5)", patterns: ["crypto isakmp policy", "encryption aes", "authentication pre-share", "group 5"] },
        { labelAr: `ISAKMP Pre-Shared Key مع ${p.wanPubB}.1`, patterns: [`crypto isakmp key ${p.ipsecKey} address ${p.wanPubB}.1`] },
        { labelAr: "IPsec Transform-Set (esp-aes esp-sha-hmac)", patterns: ["crypto ipsec transform-set", "esp-aes", "esp-sha-hmac"] },
        { labelAr: "ACL 100 للـ Interesting Traffic", patterns: [`access-list 100 permit ip ${p.lanNet}.0 0.0.0.255 ${p.lan2Net}.0 0.0.0.255`] },
        { labelAr: "Crypto Map + تطبيقها على Gig0/0", patterns: ["crypto map vpn", `set peer ${p.wanPubB}.1`, "match address 100"] },
      ],
      solutionCode: `! Step 1: IKE Phase 1
${p.r1Name}(config)# crypto isakmp policy 1
${p.r1Name}(config-isakmp)# encryption aes 256
${p.r1Name}(config-isakmp)# hash sha
${p.r1Name}(config-isakmp)# authentication pre-share
${p.r1Name}(config-isakmp)# group 5
${p.r1Name}(config-isakmp)# exit
${p.r1Name}(config)# crypto isakmp key ${p.ipsecKey} address ${p.wanPubB}.1

! Step 2: IKE Phase 2
${p.r1Name}(config)# crypto ipsec transform-set vpn esp-aes esp-sha-hmac

! Step 3: Interesting Traffic
${p.r1Name}(config)# access-list 100 permit ip ${p.lanNet}.0 0.0.0.255 ${p.lan2Net}.0 0.0.0.255

! Step 4: Crypto Map
${p.r1Name}(config)# crypto map VPN 1 ipsec-isakmp
${p.r1Name}(config-crypto-map)# set peer ${p.wanPubB}.1
${p.r1Name}(config-crypto-map)# set transform-set vpn
${p.r1Name}(config-crypto-map)# match address 100
${p.r1Name}(config-crypto-map)# exit

! Step 5: Apply to Outside Interface
${p.r1Name}(config)# interface gig0/0
${p.r1Name}(config-if)# crypto map VPN`,
      solutionLanguage: "cisco",
      explanationAr:
        "للتحقق بعد عمل Ping من Site A إلى Site B نستخدم show crypto isakmp sa و show crypto ipsec sa و show crypto map (ولا تنسَ تفعيل securityk9 لو الراوتر C1900/C2900).",
    },
    {
      id: `u20_t3_${variantIdx}`,
      number: 3,
      points: 20,
      device: p.r1Name,
      unitNumber: 20,
      titleAr: "إنشاء GRE Tunnel + OSPF + ACL لتشفير GRE over IPsec",
      promptAr: `لتشغيل بروتوكول OSPF Multicast بين الفرعين عبر ${p.r1Name}: أنشئ Loopback0 (${p.lo1Ip}/32) و Tunnel0 بعنوان ${p.tunNet}.1/30 (مصدرها gig0/0 والوجهة ${p.wanPubB}.1 ووضعها gre ip)، شغّل OSPF 1 (area 0) على شبكة النفق والـ Loopback، واكتب ACL 101 لتعريف ترافيك GRE بين ${p.wanPubA}.1 و ${p.wanPubB}.1 للتشفير بـ IPsec.`,
      hintAr: "تذكّر أمر tunnel mode gre ip و access-list 101 permit gre host ... host ...",
      requiredChecks: [
        { labelAr: `Tunnel0 (${p.tunNet}.1/30) + source + destination`, patterns: ["interface tunnel0", `ip address ${p.tunNet}.1 255.255.255.252`, `tunnel destination ${p.wanPubB}.1`] },
        { labelAr: "ضبط tunnel mode gre ip", patterns: ["tunnel mode gre ip"] },
        { labelAr: "تشغيل OSPF على شبكة النفق", patterns: ["router ospf 1", `network ${p.tunNet}.0 0.0.0.3 area 0`] },
        { labelAr: "ACL 101 لحماية GRE بـ IPsec", patterns: [`access-list 101 permit gre host ${p.wanPubA}.1 host ${p.wanPubB}.1`] },
      ],
      solutionCode: `${p.r1Name}(config)# interface loopback 0
${p.r1Name}(config-if)# ip address ${p.lo1Ip} 255.255.255.255
${p.r1Name}(config)# interface tunnel 0
${p.r1Name}(config-if)# ip address ${p.tunNet}.1 255.255.255.252
${p.r1Name}(config-if)# tunnel source gig0/0
${p.r1Name}(config-if)# tunnel destination ${p.wanPubB}.1
${p.r1Name}(config-if)# tunnel mode gre ip
${p.r1Name}(config)# router ospf 1
${p.r1Name}(config-router)# network ${p.tunNet}.0 0.0.0.3 area 0
${p.r1Name}(config-router)# network ${p.lo1Ip} 0.0.0.0 area 0
${p.r1Name}(config-router)# exit
${p.r1Name}(config)# access-list 101 permit gre host ${p.wanPubA}.1 host ${p.wanPubB}.1`,
      solutionLanguage: "cisco",
      explanationAr:
        "IPsec لوحده يدعم Unicast فقط، لذا نغلف حزم OSPF Multicast داخل GRE (الأنبوب الداخلي) ونشفّر الـ GRE باستخدام IPsec (الأنبوب الخارجي).",
    },
    {
      id: `u20_t4_${variantIdx}`,
      number: 4,
      points: 20,
      device: p.mtName,
      unitNumber: 20,
      titleAr: `الإعداد الأساسي لراوتر MikroTik عبر RouterOS CLI`,
      promptAr: `على راوتر MikroTik:\n1) اعرض الحزم المثبتة.\n2) غيّر باسوورد admin إلى ${p.pass}.\n3) غيّر اسم الراوتر (Identity) إلى ${p.mtName}.\n4) أضف العنوان ${p.mtNet}.100/24 على الواجهة ether1 ثم اعرض جدول عناوين الـ IP.`,
      hintAr: "كل أوامر RouterOS تبدأ بشرطة مائلة / مثل /system و /user و /ip.",
      requiredChecks: [
        { labelAr: "عرض الحزم /system package print", patterns: ["/system package print"] },
        { labelAr: `تغيير باسوورد admin إلى ${p.pass}`, patterns: [`/user set admin password=${p.pass}`] },
        { labelAr: `تغيير اسم الراوتر إلى ${p.mtName}`, patterns: [`/system identity set name=${p.mtName}`] },
        { labelAr: `إضافة IP ${p.mtNet}.100/24 على ether1`, patterns: [`/ip address add address=${p.mtNet}.100/24 interface=ether1`, `/ip address add address=${p.mtNet}.100 netmask=255.255.255.0 interface=ether1`] },
        { labelAr: "التحقق بـ /ip address print", patterns: ["/ip address print"] },
      ],
      solutionCode: `/system package print
/user set admin password=${p.pass}
/system identity set name=${p.mtName}
/ip address add address=${p.mtNet}.100/24 interface=ether1
/ip address print`,
      solutionLanguage: "routeros",
      explanationAr:
        "بعد إضافة العنوان وتأمين admin يمكنك فتح الراوتر رسومياً من ويندوز عبر أداة Winbox على المنفذ الافتراضي TCP 8291.",
    },
  ];

  return {
    id: variantIdx === 0 ? "exam-unit-20" : `exam-unit-20-v${variantIdx}`,
    scope: "unit-20",
    term: 1,
    unitNumbers: [20],
    titleAr: `امتحان عملي الوحدة 20 — NAT و VPN IPsec/GRE و MikroTik (${p.variantTag})`,
    titleEn: `Unit 20 Practical Exam — NAT, IPsec VPN, GRE & MikroTik`,
    scenarioAr: `تحتاج ${p.orgAr} إلى ربط الفرع الرئيسي (${p.lanNet}.0/24) بالإنترنت عبر Static NAT و PAT، وإنشاء نفق Site-to-Site IPsec VPN + GRE over IPsec مع الفرع التاني (${p.lan2Net}.0/24)، بالإضافة لتجهيز راوتر MikroTik جديد.`,
    durationMinutes: 50,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology,
    addressingTable,
    tasks,
  };
}

// =========================================================================
// BUILDER 4: TERM 1 COMPREHENSIVE PRACTICAL EXAM (Units 17–20 ALL TOGETHER!)
// =========================================================================
function buildTerm1Exam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const topology: TopologySpec = {
    titleAr: `توبولوجي الامتحان العملي الشامل للترم الأول (Units 17–20) — ${p.orgAr}`,
    titleEn: `Term 1 Comprehensive Practical Exam — Units 17–20 (${p.domain})`,
    viewBoxWidth: 820,
    viewBoxHeight: 378,
    zones: [
      { label: `HQ Campus (${p.lanNet}.0/24 • VLAN ${p.mgmtVlan})`, x: 12, y: 14, w: 312, h: 348, tone: "emerald" },
      { label: "Public WAN / ISP & MikroTik", x: 336, y: 14, w: 224, h: 348, tone: "amber" },
      { label: `Branch (${p.lan2Net}.0/24) & Kali`, x: 572, y: 14, w: 236, h: 348, tone: "blue" },
    ],
    nodes: [
      {
        id: "pc1",
        label: "PC1 + Phone",
        kind: "phone",
        x: 74,
        y: 84,
        ip: `${p.lanNet}.11`,
        sublabel: `Max ${p.maxMacs} • Sticky`,
      },
      {
        id: "srv1",
        label: "Web Server",
        kind: "server",
        x: 74,
        y: 196,
        ip: `${p.lanNet}.3/24`,
        sublabel: `Static -> .100`,
      },
      {
        id: "sw1",
        label: p.sw1Name,
        kind: "switch",
        x: 222,
        y: 122,
        ip: `VLAN ${p.mgmtVlan}: ${p.mgmtNet}.2`,
        sublabel: "Port-Sec • Snooping • DAI",
        badge: "L2 Hardened",
        badgeTone: "success",
      },
      {
        id: "r1",
        label: p.r1Name,
        kind: "router",
        x: 218,
        y: 282,
        ip: `G0/0: ${p.wanPubA}.1/30`,
        sublabel: `G0/1: ${p.lanNet}.1 • NAT/VPN`,
        badge: "HQ Edge",
        badgeTone: "accent",
      },
      {
        id: "isp",
        label: "ISP",
        kind: "isp",
        x: 448,
        y: 92,
        ip: `${p.wanPubA}.2 | ${p.wanPubB}.2`,
        sublabel: "Public Internet",
      },
      {
        id: "mt",
        label: p.mtName,
        kind: "mikrotik",
        x: 448,
        y: 282,
        ip: `ether1: ${p.mtNet}.100/24`,
        sublabel: "Winbox TCP 8291",
      },
      {
        id: "r2",
        label: p.r2Name,
        kind: "router",
        x: 640,
        y: 144,
        ip: `G0/0: ${p.wanPubB}.1/30`,
        sublabel: `G0/1: ${p.lan2Net}.1`,
        badge: "Branch VPN",
        badgeTone: "accent",
      },
      {
        id: "pc_br",
        label: "Branch PC",
        kind: "pc",
        x: 756,
        y: 144,
        ip: `${p.lan2Net}.10`,
      },
      {
        id: "kali",
        label: "Kali Linux",
        kind: "attacker",
        x: 695,
        y: 286,
        ip: p.scanTargetIp,
        sublabel: `Nmap • dig ${p.targetDomain}`,
        badge: "Unit 19 Lab",
        badgeTone: "danger",
      },
    ],
    links: [
      { from: "pc1", to: "sw1", style: "solid" },
      { from: "srv1", to: "sw1", style: "solid" },
      { from: "sw1", to: "r1", label: "e0/0 [TRUST]", style: "trusted" },
      { from: "r1", to: "isp", label: `${p.wanPubA}.0/30`, style: "wan", curve: -18 },
      { from: "isp", to: "r2", label: `${p.wanPubB}.0/30`, style: "wan", curve: -14 },
      { from: "r1", to: "r2", label: `IPsec + GRE (${p.tunNet}.0/30)`, style: "tunnel", curve: 18 },
      { from: "isp", to: "mt", style: "dashed" },
      { from: "r2", to: "pc_br", style: "solid" },
      { from: "r2", to: "kali", style: "danger" },
    ],
    legendAr: [
      `الوحدة 18: SSHv2 (${p.domain}) + SVI VLAN ${p.mgmtVlan} + Port Security + DHCP Snooping & DAI`,
      `الوحدة 19: Passive/Active Recon (dig / Nmap) | الوحدة 20: Static NAT + PAT + IPsec VPN + MikroTik`,
    ],
  };

  const addressingTable: AddressingRow[] = [
    { device: p.r1Name, iface: "Gig0/1 (Inside)", ipAddress: `${p.lanNet}.1`, subnetMask: "255.255.255.0", gatewayOrRole: `DHCP Server + ip nat inside + SSHv2` },
    { device: p.r1Name, iface: "Gig0/0 (Outside)", ipAddress: `${p.wanPubA}.1`, subnetMask: "255.255.255.252", gatewayOrRole: "ip nat outside + Crypto Map VPN" },
    { device: p.sw1Name, iface: `SVI VLAN ${p.mgmtVlan}`, ipAddress: `${p.mgmtNet}.2`, subnetMask: "255.255.255.0", gatewayOrRole: `GW: ${p.mgmtNet}.1 (e0/0 TRUST, e0/1 Port-Sec)` },
    { device: "Web Server", iface: "NIC", ipAddress: `${p.lanNet}.3`, subnetMask: "255.255.255.0", gatewayOrRole: `Static NAT -> ${p.wanPubA}.100` },
    { device: p.r2Name, iface: "Gig0/0 / Gig0/1", ipAddress: `${p.wanPubB}.1 / ${p.lan2Net}.1`, subnetMask: "/30 and /24", gatewayOrRole: "Branch VPN Gateway" },
    { device: p.mtName, iface: "ether1", ipAddress: `${p.mtNet}.100`, subnetMask: "255.255.255.0", gatewayOrRole: "MikroTik RouterOS (Winbox TCP 8291)" },
    { device: "Kali Target", iface: "eth0", ipAddress: p.scanTargetIp, subnetMask: "255.255.255.0", gatewayOrRole: `Recon Target & Domain ${p.targetDomain}` },
  ];

  const tasks: PracticalExamTask[] = [
    {
      id: `t1_task1_${variantIdx}`,
      number: 1,
      points: 20,
      device: p.r1Name,
      unitNumber: 18,
      titleAr: "[Unit 18] تأمين الراوتر بـ SSHv2 و Console وتشفير الباسووردات",
      promptAr: `على ${p.r1Name}: اضبط الدومين ${p.domain}، ولّد مفاتيح RSA (2048 bit)، أنشئ enable secret (${p.enableSec}) ومستخدم (${p.user} / ${p.pass})، شغّل service password-encryption، وأمّن VTY 0 15 بـ login local و exec-timeout ${p.execMin} 0 و transport input ssh فقط.`,
      hintAr: "hostname + ip domain-name + crypto key generate rsa + username + line vty (login local + transport input ssh).",
      requiredChecks: [
        { labelAr: "ضبط الدومين وتوليد RSA", patterns: [`ip domain-name ${p.domain}`, "crypto key generate rsa"] },
        { labelAr: "enable secret + username + password-encryption", patterns: ["enable secret", `username ${p.user}`, "service password-encryption"] },
        { labelAr: "تأمين VTY بـ login local و transport input ssh", patterns: ["login local", "transport input ssh"] },
      ],
      solutionCode: `${p.r1Name}(config)# hostname ${p.r1Name}
${p.r1Name}(config)# ip domain-name ${p.domain}
${p.r1Name}(config)# crypto key generate rsa
! 2048 bits
${p.r1Name}(config)# enable secret ${p.enableSec}
${p.r1Name}(config)# username ${p.user} secret ${p.pass}
${p.r1Name}(config)# service password-encryption
${p.r1Name}(config)# line vty 0 15
${p.r1Name}(config-line)# login local
${p.r1Name}(config-line)# exec-timeout ${p.execMin} 0
${p.r1Name}(config-line)# transport input ssh`,
      solutionLanguage: "cisco",
      explanationAr: "تأمين الإدارة عن بُعد بـ SSHv2 يمنع التنصت على الباسووردات (عكس Telnet الذي يرسلها Plain Text).",
    },
    {
      id: `t1_task2_${variantIdx}`,
      number: 2,
      points: 25,
      device: p.sw1Name,
      unitNumber: 18,
      titleAr: `[Unit 18] Management SVI (VLAN ${p.mgmtVlan}) + Port Security + DHCP Snooping & DAI`,
      promptAr: `على ${p.sw1Name}:\n1) أنشئ SVI على VLAN ${p.mgmtVlan} بعنوان ${p.mgmtNet}.2/24 وبوابة ${p.mgmtNet}.1.\n2) على بورت e0/1: فعّل Static Access + Port Security (maximum ${p.maxMacs}, sticky, violation ${p.violationMode}) واحفظ بـ write memory.\n3) فعّل DHCP Snooping (عالمياً + VLAN 1 + تعطيل Option 82) + DAI على VLAN 1، واجعل e0/0 بورت Trusted.`,
      hintAr: "تذكّر: ip default-gateway في Global Config، و no ip dhcp snooping information option لتعطيل Option 82.",
      requiredChecks: [
        { labelAr: `SVI VLAN ${p.mgmtVlan} + ip default-gateway`, patterns: [`interface vlan ${p.mgmtVlan}`, `ip default-gateway ${p.mgmtNet}.1`] },
        { labelAr: "Port Security (access + max + sticky + violation)", patterns: ["switchport mode access", `switchport port-security maximum ${p.maxMacs}`, "switchport port-security mac-address sticky", `switchport port-security violation ${p.violationMode}`] },
        { labelAr: "DHCP Snooping + no option 82 + Trust", patterns: ["ip dhcp snooping", "no ip dhcp snooping information option", "ip dhcp snooping trust"] },
        { labelAr: "DAI + Trust + write memory", patterns: ["ip arp inspection vlan 1", "ip arp inspection trust", "write memory"] },
      ],
      solutionCode: `${p.sw1Name}(config)# interface vlan ${p.mgmtVlan}
${p.sw1Name}(config-if)# ip address ${p.mgmtNet}.2 255.255.255.0
${p.sw1Name}(config-if)# no shutdown
${p.sw1Name}(config-if)# exit
${p.sw1Name}(config)# ip default-gateway ${p.mgmtNet}.1
${p.sw1Name}(config)# interface e0/1
${p.sw1Name}(config-if)# switchport mode access
${p.sw1Name}(config-if)# switchport port-security
${p.sw1Name}(config-if)# switchport port-security maximum ${p.maxMacs}
${p.sw1Name}(config-if)# switchport port-security mac-address sticky
${p.sw1Name}(config-if)# switchport port-security violation ${p.violationMode}
${p.sw1Name}(config-if)# exit
${p.sw1Name}(config)# ip dhcp snooping
${p.sw1Name}(config)# ip dhcp snooping vlan 1
${p.sw1Name}(config)# no ip dhcp snooping information option
${p.sw1Name}(config)# ip arp inspection vlan 1
${p.sw1Name}(config)# interface e0/0
${p.sw1Name}(config-if)# ip dhcp snooping trust
${p.sw1Name}(config-if)# ip arp inspection trust
${p.sw1Name}(config-if)# end
${p.sw1Name}# write memory`,
      solutionLanguage: "cisco",
      explanationAr: "هذا يغطي كامل حماية Layer 2 المطلوبة في الوحدة 18: إدارة معزولة عن VLAN 1، حماية MAC، وحماية DHCP و ARP.",
    },
    {
      id: `t1_task3_${variantIdx}`,
      number: 3,
      points: 15,
      device: "Kali Linux",
      unitNumber: 19,
      titleAr: "[Unit 19] أوامر الاستطلاع السلبي والنشط (dig / whois / Nmap)",
      promptAr: `من Kali Linux اكتب أوامر: (1) استخراج سيرفرات الإيميل (MX) للدومين ${p.targetDomain}، (2) فحص ملكية الدومين بـ whois، (3) اكتشاف الأجهزة النشطة في ${p.scanSubnet}، (4) فحص منافذ UDP بصلاحية root على ${p.scanTargetIp}.`,
      hintAr: "dig <domain> mx + whois + nmap -sn + sudo nmap -sU.",
      requiredChecks: [
        { labelAr: "dig MX + whois", patterns: [`dig ${p.targetDomain} mx`, `whois ${p.targetDomain}`] },
        { labelAr: "nmap -sn للاكتشاف", patterns: [`nmap -sn ${p.scanSubnet}`] },
        { labelAr: "sudo nmap -sU لفحص UDP", patterns: [`sudo nmap -sU ${p.scanTargetIp}`] },
      ],
      solutionCode: `dig ${p.targetDomain} mx
whois ${p.targetDomain}
nmap -sn ${p.scanSubnet}
sudo nmap -sU ${p.scanTargetIp}`,
      solutionLanguage: "bash",
      explanationAr: "يجمع بين Passive Recon (dig/whois) و Active Recon (nmap -sn / -sU) وفق دروس الوحدة 19.",
    },
    {
      id: `t1_task4_${variantIdx}`,
      number: 4,
      points: 20,
      device: p.r1Name,
      unitNumber: 20,
      titleAr: "[Unit 20] إعداد Static NAT للويب سيرفر + PAT Overload للشبكة",
      promptAr: `على ${p.r1Name}: عرّف Gig0/1 كـ inside و Gig0/0 كـ outside، اربط الويب سيرفر ${p.lanNet}.3 بالعنوان العام ${p.wanPubA}.100 (Static NAT)، وفعّل PAT Overload لشبكة ${p.lanNet}.0/24 على الواجهة Gig0/0 باستخدام ACL 1.`,
      hintAr: "ip nat inside / outside + static + access-list 1 + overload.",
      requiredChecks: [
        { labelAr: "ip nat inside و ip nat outside", patterns: ["ip nat inside", "ip nat outside"] },
        { labelAr: "Static NAT Mapping", patterns: [`ip nat inside source static ${p.lanNet}.3 ${p.wanPubA}.100`] },
        { labelAr: "ACL 1 + PAT Overload", patterns: [`access-list 1 permit ${p.lanNet}.0 0.0.0.255`, "overload"] },
      ],
      solutionCode: `${p.r1Name}(config)# interface gig0/1
${p.r1Name}(config-if)# ip nat inside
${p.r1Name}(config-if)# exit
${p.r1Name}(config)# interface gig0/0
${p.r1Name}(config-if)# ip nat outside
${p.r1Name}(config-if)# exit
${p.r1Name}(config)# ip nat inside source static ${p.lanNet}.3 ${p.wanPubA}.100
${p.r1Name}(config)# access-list 1 permit ${p.lanNet}.0 0.0.0.255
${p.r1Name}(config)# ip nat inside source list 1 interface gig0/0 overload`,
      solutionLanguage: "cisco",
      explanationAr: "تحقّق بعد ذلك بأمري show ip nat translations و show ip nat statistics.",
    },
    {
      id: `t1_task5_${variantIdx}`,
      number: 5,
      points: 20,
      device: `${p.r1Name} & ${p.mtName}`,
      unitNumber: 20,
      titleAr: "[Unit 20] نفق Site-to-Site IPsec VPN + إعداد راوتر MikroTik",
      promptAr: `1) على ${p.r1Name}: أكمل خطوات Site-to-Site IPsec مع ${p.wanPubB}.1 (ISAKMP AES 256 / SHA / Pre-Share / Group 5 + مفتاح ${p.ipsecKey}، Transform-Set esp-aes esp-sha-hmac، ACL 100 بين ${p.lanNet}.0/24 و ${p.lan2Net}.0/24، Crypto Map VPN على Gig0/0).\n2) على MikroTik: غيّر الاسم إلى ${p.mtName} وأضف ${p.mtNet}.100/24 على ether1.`,
      hintAr: "5 خطوات IPsec على R1 + أمري /system identity و /ip address add على MikroTik.",
      requiredChecks: [
        { labelAr: "ISAKMP Policy + Key", patterns: ["crypto isakmp policy", `crypto isakmp key ${p.ipsecKey} address ${p.wanPubB}.1`] },
        { labelAr: "Transform-Set + ACL 100", patterns: ["crypto ipsec transform-set", `access-list 100 permit ip ${p.lanNet}.0 0.0.0.255 ${p.lan2Net}.0 0.0.0.255`] },
        { labelAr: "Crypto Map على الواجهة", patterns: ["crypto map vpn", `set peer ${p.wanPubB}.1`] },
        { labelAr: "أوامر MikroTik (identity + IP)", patterns: [`/system identity set name=${p.mtName}`, `/ip address add address=${p.mtNet}.100/24 interface=ether1`] },
      ],
      solutionCode: `! === IPsec على ${p.r1Name} ===
${p.r1Name}(config)# crypto isakmp policy 1
${p.r1Name}(config-isakmp)# encryption aes 256
${p.r1Name}(config-isakmp)# hash sha
${p.r1Name}(config-isakmp)# authentication pre-share
${p.r1Name}(config-isakmp)# group 5
${p.r1Name}(config-isakmp)# exit
${p.r1Name}(config)# crypto isakmp key ${p.ipsecKey} address ${p.wanPubB}.1
${p.r1Name}(config)# crypto ipsec transform-set vpn esp-aes esp-sha-hmac
${p.r1Name}(config)# access-list 100 permit ip ${p.lanNet}.0 0.0.0.255 ${p.lan2Net}.0 0.0.0.255
${p.r1Name}(config)# crypto map VPN 1 ipsec-isakmp
${p.r1Name}(config-crypto-map)# set peer ${p.wanPubB}.1
${p.r1Name}(config-crypto-map)# set transform-set vpn
${p.r1Name}(config-crypto-map)# match address 100
${p.r1Name}(config-crypto-map)# exit
${p.r1Name}(config)# interface gig0/0
${p.r1Name}(config-if)# crypto map VPN

! === على MikroTik ===
/system identity set name=${p.mtName}
/ip address add address=${p.mtNet}.100/24 interface=ether1`,
      solutionLanguage: "cisco",
      explanationAr: "اختبار شامل لكل مهارات الترم الأول العملية في سيسكو و Kali و MikroTik.",
    },
  ];

  return {
    id: variantIdx === 0 ? "exam-term-1" : `exam-term-1-v${variantIdx}`,
    scope: "term1",
    term: 1,
    unitNumbers: [17, 18, 19, 20],
    titleAr: `امتحان عملي شامل — الترم الأول (Units 17–20) — ${p.variantTag}`,
    titleEn: `Term 1 Comprehensive Practical Exam (Units 17–20)`,
    scenarioAr: `امتحان عملي كامل بمواصفات مدارس WE للترم الأول في ${p.orgAr}: يجمع تأمين الراوتر والسويتش (الوحدة 18)، الاستطلاع بـ Kali و Nmap (الوحدة 19)، وإعداد NAT/PAT و Site-to-Site IPsec VPN و MikroTik (الوحدة 20) على توبولوجي واحدة متكاملة.`,
    durationMinutes: 60,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology,
    addressingTable,
    tasks,
  };
}

// =========================================================================
// BUILDER 5: UNIT 24 PRACTICAL EXAM (SDN Network Controller + Python Automation)
// =========================================================================
function buildUnit24Exam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const [v1, v2, v3] = p.autoVlans;
  const topology: TopologySpec = {
    titleAr: `توبولوجي امتحان عملي الوحدة 24 — أتمتة الشبكات (${p.orgAr})`,
    titleEn: `Unit 24 Practical Exam — SDN Network Controller & Python Automation`,
    viewBoxWidth: 820,
    viewBoxHeight: 325,
    zones: [
      { label: `Automation & SDN Control (${p.autoNet}.0/24)`, x: 18, y: 20, w: 280, h: 285, tone: "rose" },
      { label: `Managed Cisco Devices (user: ${p.user} / pass: ${p.pass})`, x: 318, y: 20, w: 484, h: 285, tone: "blue" },
    ],
    nodes: [
      {
        id: "kali",
        label: "Kali Linux VM",
        kind: "attacker",
        x: 155,
        y: 95,
        ip: `${p.autoNet}.135/24`,
        sublabel: "Python3 • Telnetlib • Netmiko",
        badge: "Scripts Host",
        badgeTone: "danger",
      },
      {
        id: "ctrl",
        label: "Network-Controller",
        kind: "controller",
        x: 155,
        y: 235,
        ip: `${p.autoNet}.100/24`,
        sublabel: "Real World: localhost:58000",
        badge: "SDN Controller",
        badgeTone: "accent",
      },
      {
        id: "swm",
        label: p.sw1Name,
        kind: "switch",
        x: 455,
        y: 165,
        ip: `${p.autoNet}.250/24`,
        sublabel: `Target VLANs: ${v1}, ${v2}, ${v3}`,
        badge: "Telnet + SSH",
        badgeTone: "success",
      },
      {
        id: "r1",
        label: p.r1Name,
        kind: "router",
        x: 690,
        y: 95,
        ip: `${p.autoNet}.254/24`,
        sublabel: `Lo0: ${p.lo1Ip}/32`,
        badge: `config_${p.r1Name}.txt`,
        badgeTone: "success",
      },
      {
        id: "r2",
        label: p.r2Name,
        kind: "router",
        x: 690,
        y: 235,
        ip: `${p.autoNet}.253/24`,
        sublabel: `Lo0: ${p.lo2Ip}/32 • priv 15`,
        badge: `config_${p.r2Name}.txt`,
        badgeTone: "warn",
      },
    ],
    links: [
      { from: "kali", to: "swm", label: "Telnet / SSH", style: "trusted" },
      { from: "ctrl", to: "swm", label: "SBI (Discovery/Push)", style: "dashed" },
      { from: "swm", to: "r1", label: ".254", style: "solid" },
      { from: "swm", to: "r2", label: ".253", style: "solid" },
    ],
  };

  const addressingTable: AddressingRow[] = [
    { device: "Kali Linux VM", iface: "eth0", ipAddress: `${p.autoNet}.135`, subnetMask: "255.255.255.0", gatewayOrRole: "Python Automation Host" },
    { device: "Network-Controller", iface: "Gig0", ipAddress: `${p.autoNet}.100`, subnetMask: "255.255.255.0", gatewayOrRole: "Real World Port 58000 (Packet Tracer)" },
    { device: p.sw1Name, iface: "SVI", ipAddress: `${p.autoNet}.250`, subnetMask: "255.255.255.0", gatewayOrRole: `VLANs ${v1}, ${v2}, ${v3} + privilege 15` },
    { device: p.r1Name, iface: "LAN / Lo0", ipAddress: `${p.autoNet}.254 / ${p.lo1Ip}`, subnetMask: "/24 and /32", gatewayOrRole: `user: ${p.user}, pass: ${p.pass}, secret: ${p.pass}` },
    { device: p.r2Name, iface: "LAN / Lo0", ipAddress: `${p.autoNet}.253 / ${p.lo2Ip}`, subnetMask: "/24 and /32", gatewayOrRole: "Netmiko Backup Target" },
  ];

  const tasks: PracticalExamTask[] = [
    {
      id: `u24_t1_${variantIdx}`,
      number: 1,
      points: 20,
      device: "Network-Controller",
      unitNumber: 24,
      titleAr: "خطوات ربط الأجهزة ودفع السياسات عبر SDN Network Controller",
      promptAr: `اذكر الخطوات العملية المرتبة لـ: (1) فتح الكنترولر من متصفح جهازك (Real World وبورته)، (2) تسجيل بيانات الأجهزة واكتشاف ${p.r1Name} و ${p.r2Name}، (3) عرض كل الأجهزة المتصلة، (4) دفع إعدادات Syslog و NTP و AAA لكل الأجهزة دفعة واحدة.`,
      hintAr: "Real World (58000) -> Provisioning (Credentials -> Discovery) -> Assurance -> Policy (Network Settings -> PUSH CONFIG).",
      requiredChecks: [
        { labelAr: "تفعيل Real World / 58000", patterns: ["real world", "58000"] },
        { labelAr: "Provisioning -> Credentials و Discovery", patterns: ["provisioning", "credentials", "discovery"] },
        { labelAr: "Assurance و Policy -> Network Settings -> PUSH CONFIG", patterns: ["assurance", "policy", "push"] },
      ],
      solutionCode: `1. Enable Real World Access in Packet Tracer (Preferences -> Miscellaneous + Controller -> Access Enabled) -> Open http://localhost:58000
2. Provisioning -> Credentials -> Add matching credentials (${p.user} / ${p.pass})
3. Provisioning -> Discovery -> Add Discovery for ${p.r1Name} (${p.autoNet}.254) and ${p.r2Name} (${p.autoNet}.253)
4. Assurance -> List all connected hosts & health status
5. Policy -> Network Settings -> Configure AAA/DNS/NetFlow/NTP/Syslog -> Click PUSH CONFIG`,
      solutionLanguage: "steps",
      explanationAr: "الـ Network Controller يوفر إدارة مركزية تقلل الأخطاء البشرية وتدفع الإعدادات الموحدة لكل الأجهزة في لحظة واحدة.",
    },
    {
      id: `u24_t2_${variantIdx}`,
      number: 2,
      points: 25,
      device: `Kali -> ${p.r1Name}`,
      unitNumber: 24,
      titleAr: `أتمتة إنشاء Loopback0 (${p.lo1Ip}/32) على ${p.r1Name} باستخدام telnetlib`,
      promptAr: `عدّل/اكتب سكربت Python باستخدام telnetlib للاتصال بـ ${p.r1Name} (${p.autoNet}.254)، استخدام getpass.getpass() للباسوورد، الدخول للـ enable ثم configure terminal، وإنشاء interface loopback0 بالعنوان ${p.lo1Ip} 255.255.255.255.`,
      hintAr: "لا تنسَ import getpass, telnetlib، وإرسال الأوامر كـ bytes مثل tn.write(b\"interface loopback0\\n\").",
      requiredChecks: [
        { labelAr: "import telnetlib + getpass + HOST الصحيح", patterns: ["telnetlib", "getpass", `${p.autoNet}.254`] },
        { labelAr: "إنشاء interface loopback0 بالعنوان الصحيح", patterns: ["interface loopback0", `${p.lo1Ip} 255.255.255.255`] },
        { labelAr: "قراءة وطباعة الناتج (read_all)", patterns: ["read_all"] },
      ],
      solutionCode: `import getpass
import telnetlib

HOST = "${p.autoNet}.254"
user = input("Username: ")
password = getpass.getpass()
tn = telnetlib.Telnet(HOST)
tn.read_until(b"Username: ")
tn.write(user.encode('ascii') + b"\\n")
if password:
    tn.read_until(b"Password: ")
    tn.write(password.encode('ascii') + b"\\n")
tn.write(b"enable\\n")
tn.write(b"${p.pass}\\n")
tn.write(b"configure terminal\\n")
tn.write(b"interface loopback0\\n")
tn.write(b"ip address ${p.lo1Ip} 255.255.255.255\\n")
tn.write(b"end\\n")
tn.write(b"exit\\n")
print(tn.read_all().decode('ascii'))`,
      solutionLanguage: "python",
      explanationAr: "getpass.getpass() يخفي الباسوورد أثناء الكتابة، ويمكن متابعة الجلسة على الجهاز بأمر debug telnet.",
    },
    {
      id: `u24_t3_${variantIdx}`,
      number: 3,
      points: 25,
      device: `Kali -> ${p.sw1Name}`,
      unitNumber: 24,
      titleAr: `أتمتة إنشاء VLANs (${v1}, ${v2}, ${v3}) وتجاوز أمر enable بـ Privilege 15`,
      promptAr: `1) ما الأمر الذي نكتبه على السويتش ${p.sw1Name} حتى يدخل المستخدم ${p.user} مباشرة لوضع Privileged EXEC بدون الحاجة لـ enable في السكربت؟\n2) اكتب سطور بايثون بـ telnetlib لإنشاء VLAN ${v1} و ${v2} و ${v3} على ${p.autoNet}.250 مع تعليق سطري enable بالرمز #.`,
      hintAr: `الأمر على السويتش: username ${p.user} privilege 15، وفي بايثون الرمز # يعمل comment للسطر.`,
      requiredChecks: [
        { labelAr: `أمر السويتش username ${p.user} privilege 15`, patterns: [`username ${p.user} privilege 15`, "privilege 15"] },
        { labelAr: "تعليق سطور enable بـ #", patterns: ["#"] },
        { labelAr: `إنشاء VLAN ${v1}, ${v2}, ${v3}`, patterns: [`vlan ${v1}`, `vlan ${v2}`, `vlan ${v3}`] },
      ],
      solutionCode: `! 1. على السويتش ${p.sw1Name}:
${p.sw1Name}(config)# username ${p.user} privilege 15 secret ${p.pass}

# 2. سكربت vlan.py على Kali:
import telnetlib
host = "${p.autoNet}.250"
tn = telnetlib.Telnet(host)
tn.read_until(b"Username: ")
tn.write(b"${p.user}\\n")
tn.read_until(b"Password: ")
tn.write(b"${p.pass}\\n")
# tn.write(b"enable\\n")
# tn.write(b"${p.pass}\\n")
tn.write(b"conf t\\n")
tn.write(b"vlan ${v1}\\n")
tn.write(b"exit\\n")
tn.write(b"vlan ${v2}\\n")
tn.write(b"exit\\n")
tn.write(b"vlan ${v3}\\n")
tn.write(b"exit\\n")
tn.write(b"end\\n")
tn.write(b"exit\\n")
print(tn.read_all().decode('ascii'))`,
      solutionLanguage: "python",
      explanationAr: "صلاحية privilege 15 تختصر خطوات السكربت، والرمز # في بايثون يمنع تنفيذ السطر (Comment).",
    },
    {
      id: `u24_t4_${variantIdx}`,
      number: 4,
      points: 30,
      device: `Kali -> ${p.r1Name} & ${p.r2Name}`,
      unitNumber: 24,
      titleAr: "سحب وحفظ النسخ الاحتياطية عبر SSH باستخدام Netmiko (conf.py)",
      promptAr: `اكتب سكربت Python باستخدام Netmiko (ConnectHandler) للاتصال المشفّر بـ SSH مع ${p.r1Name} (${p.autoNet}.254) و ${p.r2Name} (${p.autoNet}.253) باستخدام device_type="cisco_ios"، ثم: (1) الدخول بـ enable()، (2) تعطيل التقطيع بـ terminal length 0، (3) استخراج الـ hostname بـ find_prompt().strip('#')، (4) سحب show running-config وحفظه في ملف config_<hostname>.txt، (5) إغلاق الجلسة بـ disconnect().`,
      hintAr: "from netmiko import ConnectHandler -> enable() -> terminal length 0 -> find_prompt() -> show running-config -> disconnect().",
      requiredChecks: [
        { labelAr: "from netmiko import ConnectHandler + cisco_ios", patterns: ["netmiko", "connecthandler", "cisco_ios"] },
        { labelAr: "net_connect.enable() + terminal length 0", patterns: ["enable()", "terminal length 0"] },
        { labelAr: "find_prompt + show running-config", patterns: ["find_prompt", "show running-config"] },
        { labelAr: "حفظ الملف (open) + disconnect()", patterns: ["open(", "disconnect()"] },
      ],
      solutionCode: `from netmiko import ConnectHandler

devices = [
    {"device_type": "cisco_ios", "host": "${p.autoNet}.254", "username": "${p.user}", "password": "${p.pass}", "secret": "${p.pass}"},
    {"device_type": "cisco_ios", "host": "${p.autoNet}.253", "username": "${p.user}", "password": "${p.pass}", "secret": "${p.pass}"},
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
        net_connect.disconnect()
    except Exception as e:
        print(f"Error: {e}")`,
      solutionLanguage: "python",
      explanationAr: "Netmiko أسرع من NAPALM ومثالية لأوامر الـ CLI عبر SSH الآمن، و terminal length 0 ضرورية لمنع توقف العرض عند --More--.",
    },
  ];

  return {
    id: variantIdx === 0 ? "exam-unit-24" : `exam-unit-24-v${variantIdx}`,
    scope: "unit-24",
    term: 2,
    unitNumbers: [24],
    titleAr: `امتحان عملي الوحدة 24 — أتمتة الشبكات و Cisco DevNet (${p.variantTag})`,
    titleEn: `Unit 24 Practical Exam — SDN & Python Network Automation`,
    scenarioAr: `تنتقل ${p.orgAr} من الإدارة اليدوية إلى أتمتة الشبكات (Unit 24). المطلوب إدارة الشبكة عبر SDN Network Controller وكتابة/تعديل سكربتات Python بمكتبتي Telnetlib و Netmiko.`,
    durationMinutes: 45,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology,
    addressingTable,
    tasks,
  };
}

// =========================================================================
// BUILDER 6: TERM 2 COMPREHENSIVE PRACTICAL EXAM (Units 21–24: Cloud/Azure + DevNet)
// =========================================================================
function buildTerm2Exam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const u24 = buildUnit24Exam(p, variantIdx);
  const topology: TopologySpec = {
    titleAr: `توبولوجي الامتحان العملي الشامل للترم الثاني (Cloud/Azure + DevNet) — ${p.orgAr}`,
    titleEn: `Term 2 Practical Exam — Azure Hybrid Cloud & Python Automation`,
    viewBoxWidth: 820,
    viewBoxHeight: 345,
    zones: [
      { label: `On-Premises Automated LAN (${p.autoNet}.0/24)`, x: 18, y: 20, w: 385, h: 305, tone: "blue" },
      { label: "Microsoft Azure Cloud (VNet + HA + Storage + Entra ID)", x: 425, y: 20, w: 377, h: 305, tone: "emerald" },
    ],
    nodes: [
      {
        id: "kali",
        label: "Kali Automation",
        kind: "attacker",
        x: 105,
        y: 95,
        ip: `${p.autoNet}.135/24`,
        sublabel: "Netmiko / Telnetlib",
        badge: "Python3",
        badgeTone: "accent",
      },
      {
        id: "ctrl",
        label: "SDN Controller",
        kind: "controller",
        x: 105,
        y: 245,
        ip: `${p.autoNet}.100/24`,
        sublabel: "localhost:58000",
      },
      {
        id: "r1",
        label: p.r1Name,
        kind: "router",
        x: 305,
        y: 170,
        ip: `${p.autoNet}.254/24`,
        sublabel: `Lo0: ${p.lo1Ip}/32`,
        badge: "On-Prem Edge",
        badgeTone: "warn",
      },
      {
        id: "vpngw",
        label: "Azure VPN GW",
        kind: "cloud",
        x: 515,
        y: 170,
        ip: "VNet 10.50.0.0/16",
        sublabel: "Hybrid Cloud Link",
        badge: "Site-to-Site",
        badgeTone: "accent",
      },
      {
        id: "vms",
        label: "Azure VMs + LB",
        kind: "server",
        x: 705,
        y: 95,
        ip: "10.50.1.0/24",
        sublabel: "Scale Set • L4 LB • ZRS/GRS",
        badge: "High Availability",
        badgeTone: "success",
      },
      {
        id: "entra",
        label: "Entra ID + ARM",
        kind: "firewall",
        x: 705,
        y: 245,
        ip: "RBAC • SSO • MFA",
        sublabel: "Azure CLI / Cloud Shell",
        badge: "Governance",
        badgeTone: "success",
      },
    ],
    links: [
      { from: "kali", to: "r1", label: "SSH / Netmiko", style: "trusted" },
      { from: "ctrl", to: "r1", label: "SBI / OpenFlow", style: "dashed" },
      { from: "r1", to: "vpngw", label: "Azure VPN Gateway", style: "tunnel" },
      { from: "vpngw", to: "vms", style: "solid" },
      { from: "vpngw", to: "entra", style: "trusted" },
    ],
  };

  const addressingTable: AddressingRow[] = [
    ...u24.addressingTable.slice(0, 4),
    { device: "Azure VNet & VMs", iface: "Subnet 10.50.1.0/24", ipAddress: "10.50.1.4–.10", subnetMask: "255.255.255.0", gatewayOrRole: "Behind Layer 4 Azure Load Balancer" },
    { device: "Azure VPN Gateway", iface: "GatewaySubnet", ipAddress: "Public IP", subnetMask: "/27", gatewayOrRole: "Connects On-Premises to Azure VNet" },
  ];

  const tasks: PracticalExamTask[] = [
    {
      id: `t2_task1_${variantIdx}`,
      number: 1,
      points: 25,
      device: "Azure Cloud Architect",
      unitNumber: 22,
      titleAr: "[Units 21–22] تصميم معمارية Azure (Hypervisor, Compute, Storage Redundancy, Entra ID)",
      promptAr: `بناءً على سيناريو ${p.orgAr} الهجين:\n1) ما نوع الـ Hypervisor الأنسب لمركز بيانات إنتاجي (Type 1 أم Type 2)؟ ولماذا؟\n2) ما الخدمة المناسبة لتوزيع الترافيك (Layer 4) على عدة VMs؟ وما خيار التخزين الذي يكرر البيانات عبر 3 Availability Zones؟\n3) ما أداة ربط Active Directory المحلي مع Microsoft Entra ID لتفعيل SSO؟`,
      hintAr: "Type 1 (Bare-Metal) + Azure Load Balancer (Layer 4) + ZRS (12 nines) + Azure AD Connect.",
      requiredChecks: [
        { labelAr: "اختيار Type 1 Hypervisor (Bare-Metal)", patterns: ["type 1", "bare-metal", "bare metal"] },
        { labelAr: "Azure Load Balancer + ZRS", patterns: ["load balancer", "zrs"] },
        { labelAr: "Azure AD Connect لربط AD المحلي بـ Entra ID", patterns: ["azure ad connect", "ad connect"] },
      ],
      solutionCode: `1. Type 1 (Bare-Metal) Hypervisor — runs directly on physical hardware for maximum performance & enterprise data centers.
2. Azure Load Balancer (Layer 4 TCP/UDP) for traffic distribution across VMs; Zone-Redundant Storage (ZRS — 12 nines durability across 3 Availability Zones in primary region).
3. Azure AD Connect syncs on-premises Windows AD with Microsoft Entra ID to enable seamless SSO and MFA.`,
      solutionLanguage: "steps",
      explanationAr: "يختبر الربط العملي بين المحاكاة الافتراضية (Unit 21) وخدمات الحوسبة والتخزين والهوية في Azure (Unit 22).",
    },
    {
      id: `t2_task2_${variantIdx}`,
      number: 2,
      points: 20,
      device: "Azure Management",
      unitNumber: 23,
      titleAr: "[Unit 23] إدارة الموارد والتكاليف في Azure (CLI vs PowerShell vs Cloud Shell vs ARM)",
      promptAr: `أجب عملياً:\n1) ما الأداة الأنسب لمهندس Linux لتشغيل أوامر Bash لإدارة Azure بدون تثبيت محلي؟\n2) ما الأداة التي تستخدم cmdlets عبر Azure REST API؟\n3) لو أوقفنا VM (Shut down)، هل تتوقف كل الفواتير أم يستمر الدفع على شيء معيّن؟ وما اسم خدمة إدارة ونشر الموارد (بحد أقصى 980 Resource Group لكل اشتراك)؟`,
      hintAr: "Azure Cloud Shell (Azure CLI = Bash) + Azure PowerShell (cmdlets) + Storage costs persist + ARM.",
      requiredChecks: [
        { labelAr: "Azure CLI داخل Azure Cloud Shell", patterns: ["azure cli", "cloud shell"] },
        { labelAr: "Azure PowerShell (cmdlets)", patterns: ["powershell", "cmdlet"] },
        { labelAr: "استمرار Storage costs + Azure Resource Manager (ARM)", patterns: ["storage", "arm", "resource manager"] },
      ],
      solutionCode: `1. Azure CLI running inside Azure Cloud Shell (browser-based, pre-authenticated, Bash syntax, no local install).
2. Azure PowerShell (uses cmdlets over Azure REST API).
3. Shutting down a VM stops compute charges ONLY — storage (disk) costs persist. The deployment service is Azure Resource Manager (ARM).`,
      solutionLanguage: "steps",
      explanationAr: "ملخص عملي دقيق لأهم نقاط Unit 23 في الامتحان.",
    },
    { ...u24.tasks[1], id: `t2_task3_${variantIdx}`, number: 3, points: 25, titleAr: `[Unit 24] ${u24.tasks[1].titleAr}` },
    { ...u24.tasks[3], id: `t2_task4_${variantIdx}`, number: 4, points: 30, titleAr: `[Unit 24] ${u24.tasks[3].titleAr}` },
  ];

  return {
    id: variantIdx === 0 ? "exam-term-2" : `exam-term-2-v${variantIdx}`,
    scope: "term2",
    term: 2,
    unitNumbers: [21, 22, 23, 24],
    titleAr: `امتحان عملي شامل — الترم الثاني (Units 21–24) — ${p.variantTag}`,
    titleEn: `Term 2 Comprehensive Practical Exam (Cloud, Azure & DevNet)`,
    scenarioAr: `امتحان عملي متكامل للترم الثاني في ${p.orgAr}: تصميم البنية السحابية على Microsoft Azure (Units 21–23) ثم أتمتة أجهزة الشبكة بـ Python (Telnetlib & Netmiko) في Unit 24.`,
    durationMinutes: 55,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology,
    addressingTable,
    tasks,
  };
}

// =========================================================================
// BUILDER 7: FULL-YEAR CAPSTONE PRACTICAL EXAM (Units 17–24)
// =========================================================================
function buildFullYearExam(p: ScenarioProfile, variantIdx: number): PracticalExam {
  const t1 = buildTerm1Exam(p, variantIdx);
  const u24 = buildUnit24Exam(p, variantIdx);
  const tasks: PracticalExamTask[] = [
    { ...t1.tasks[0], id: `all_t1_${variantIdx}`, number: 1, points: 20 },
    { ...t1.tasks[1], id: `all_t2_${variantIdx}`, number: 2, points: 20 },
    { ...t1.tasks[2], id: `all_t3_${variantIdx}`, number: 3, points: 15 },
    { ...t1.tasks[3], id: `all_t4_${variantIdx}`, number: 4, points: 20 },
    { ...u24.tasks[3], id: `all_t5_${variantIdx}`, number: 5, points: 25, titleAr: `[Unit 24] ${u24.tasks[3].titleAr}` },
  ];

  return {
    id: variantIdx === 0 ? "exam-full-year" : `exam-full-year-v${variantIdx}`,
    scope: "all",
    term: "all",
    unitNumbers: [17, 18, 19, 20, 21, 22, 23, 24],
    titleAr: `امتحان عملي شامل للمنهج كله (Units 17–24) — ${p.variantTag}`,
    titleEn: `Full-Year Capstone Practical Exam (Units 17–24)`,
    scenarioAr: `الاختبار العملي النهائي الشامل لمنهج الصف الثالث (شبكات وأمن معلومات) في ${p.orgAr}: يدمج تأمين أجهزة سيسكو (Unit 18)، الاستطلاع بـ Kali (Unit 19)، إعداد NAT/PAT (Unit 20)، وسحب النسخ الاحتياطية بـ Python Netmiko (Unit 24).`,
    durationMinutes: 75,
    totalPoints: 100,
    isGenerated: variantIdx > 0,
    variantLabel: p.variantTag,
    topology: {
      ...t1.topology,
      titleAr: `توبولوجي الامتحان العملي الشامل (Units 17–24) — ${p.orgAr}`,
    },
    addressingTable: t1.addressingTable,
    tasks,
  };
}

/**
 * Generate a Practical Exam for any curriculum scope.
 * variantIndex = 0 -> Official Built-in Platform Exam.
 * variantIndex >= 1 -> Brand-new distinct scenario, IPs, hostnames, VLANs, and keys!
 */
export function generatePracticalExam(
  scope: PracticalExamScope,
  variantIndex = 0
): PracticalExam {
  const profile = pickProfile(variantIndex);
  switch (scope) {
    case "unit-18":
      return buildUnit18Exam(profile, variantIndex);
    case "unit-19":
      return buildUnit19Exam(profile, variantIndex);
    case "unit-20":
      return buildUnit20Exam(profile, variantIndex);
    case "unit-24":
      return buildUnit24Exam(profile, variantIndex);
    case "term1":
      return buildTerm1Exam(profile, variantIndex);
    case "term2":
      return buildTerm2Exam(profile, variantIndex);
    case "all":
    default:
      return buildFullYearExam(profile, variantIndex);
  }
}

export const BUILTIN_PRACTICAL_EXAMS: PracticalExam[] = [
  generatePracticalExam("term1", 0),
  generatePracticalExam("unit-18", 0),
  generatePracticalExam("unit-19", 0),
  generatePracticalExam("unit-20", 0),
  generatePracticalExam("unit-24", 0),
  generatePracticalExam("term2", 0),
  generatePracticalExam("all", 0),
];

export function formatExamForTutorChat(exam: PracticalExam): string {
  const lines: string[] = [];
  lines.push(`🧪 **${exam.titleAr}**`);
  lines.push(
    `> ⏱️ المدة المقترحة: **${exam.durationMinutes} دقيقة** • الدرجة الكلية: **${exam.totalPoints} درجة** • الوحدات: **Unit ${exam.unitNumbers.join(", ")}**`
  );
  if (exam.isGenerated) {
    lines.push(
      `✨ *نموذج عملي جديد مختلف تماماً عن الامتحان الثابت بالمنصة (IPs وأسماء أجهزة و VLANs جديدة — 100% من منهجك فقط!)*`
    );
  }
  lines.push("");
  lines.push(`📋 **السيناريو:** ${exam.scenarioAr}`);
  lines.push("");
  lines.push("📝 **المطلوب تنفيذه عملياً (بناءً على رسمة التوبولوجي وجدول الـ IPs أسفل الرسالة):**");
  lines.push("");
  for (const t of exam.tasks) {
    lines.push(`**التاسك ${t.number} (${t.points} درجة — على ${t.device}):** ${t.titleAr}`);
    lines.push(t.promptAr);
    lines.push(`• 💡 *تلميح:* ${t.hintAr}`);
    lines.push("");
  }
  lines.push(
    "👉 تقدر تكتبلي **أوامر الحل بتاعتك هنا** وأنا أصححها لك فوراً، أو تضغط على **«اديني الحل النموذجي والشرح»** أو تطلب **«اعمل لي امتحان تاني جديد»**!"
  );
  return lines.join("\n").trim();
}

export function formatExamSolutionForTutorChat(exam: PracticalExam): string {
  const lines: string[] = [];
  lines.push(`✅ **الحل النموذجي الكامل والشرح — ${exam.titleAr}**`);
  lines.push("");
  for (const t of exam.tasks) {
    lines.push(`**التاسك ${t.number} (${t.device} — ${t.points} درجة): ${t.titleAr}**`);
    for (const codeLine of t.solutionCode.split("\n")) {
      const trimmed = codeLine.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("!") || trimmed.startsWith("#")) {
        lines.push(`*${trimmed}*`);
      } else {
        lines.push(`\`${trimmed}\``);
      }
    }
    lines.push(`• 💡 **ليه الأوامر دي كده؟** ${t.explanationAr}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}

export function gradeChatAnswerAgainstExam(
  userText: string,
  exam: PracticalExam
): string {
  let totalEarned = 0;
  let totalMax = 0;
  const lines: string[] = [];
  lines.push(`📊 **تصحيح أوامرك على «${exam.titleAr}»:**`);
  lines.push("");

  // Check if the user answered specific tasks or the whole exam
  const matchedTasks = exam.tasks.map((t) => {
    const res = gradePracticalTaskSubmission(userText, t.requiredChecks, t.points);
    return { task: t, res };
  });

  const activeTasks = matchedTasks.some((x) => x.res.earnedPoints > 0)
    ? matchedTasks.filter((x) => x.res.earnedPoints > 0 || matchedTasks.length <= 2)
    : matchedTasks;

  for (const { task, res } of activeTasks) {
    totalEarned += res.earnedPoints;
    totalMax += res.totalPoints;
    lines.push(
      `**التاسك ${task.number} (${task.device}): ${res.earnedPoints} / ${res.totalPoints} درجة** ${
        res.passed ? "✅" : "⚠️"
      }`
    );
    for (const ch of res.checks) {
      lines.push(`• ${ch.ok ? "✅" : "❌"} ${ch.labelAr}`);
    }
    lines.push("");
  }

  lines.push(
    `🎯 **إجمالي تقييم ما كتبته:** **${totalEarned} / ${totalMax}** — اكتب **«اديني الحل النموذجي»** لو عايز تراجع كل الأوامر الكاملة.`
  );
  return lines.join("\n").trim();
}
