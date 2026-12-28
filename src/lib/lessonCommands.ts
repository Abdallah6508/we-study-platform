import type { LessonCommandItem } from "@/types/practical";

/**
 * Exhaustive, 100% textbook-verified catalog of EVERY CLI / Bash / RouterOS / Python command
 * appearing in WE Applied Technology Schools Grade 3 — Networks & Cybersecurity (Units 17–24).
 */
export const NETWORKS_LESSON_COMMANDS: LessonCommandItem[] = [
  // =========================================================================
  // UNIT 18 — LESSON 1: Telnet & SSH Remote Access (pp. 8–15)
  // =========================================================================
  {
    id: "u18_l1_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "enable secret",
    syntax: "Router(config)# enable secret <password>",
    mode: "Global Config",
    example: "R1(config)# enable secret WE-ATS",
    explanationAr: "بيعمل باسوورد مشفّر للدخول على وضع الـ Privileged EXEC Mode، ومهم جداً عشان تقدر تدخل تعدّل إعدادات الراوتر لما تتصل عن بُعد بـ Telnet أو SSH.",
    examTipAr: "لو نسيت تعمل enable secret مش هتقدر تدخل وضع # عن بُعد بعد ما تسجل دخول.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "username <user> secret <password>",
    syntax: "Router(config)# username <username> secret <password>",
    mode: "Global Config",
    example: "R1(config)# username westd secret year3",
    explanationAr: "بينشئ حساب مستخدم محلي (Username + Password مشفّر بـ secret) عشان الجهاز يطلبهم وقت الدخول عن بُعد.",
    examTipAr: "لازم تستخدم معاه أمر login local جوه line vty عشان الجهاز يفعّل الحسابات المحلية.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "line vty 0 15",
    syntax: "Router(config)# line vty <first> <last>",
    mode: "Global Config",
    example: "R1(config)# line vty 0 15",
    explanationAr: "بيدخل على إعدادات الخطوط الافتراضية (VTY Lines) اللي هي «الأبواب» للاتصال عن بُعد بالراوتر أو السويتش عبر Telnet أو SSH (معظم أجهزة سيسكو فيها 5 خطوط افتراضياً 0–4 وبعضها 16 خط 0–15).",
    examTipAr: "لو كتبت line vty 0 بس يبقى مسموح بجلسة واحدة فقط في نفس الوقت.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "login local",
    syntax: "Router(config-line)# login local",
    mode: "Line Config",
    example: "R1(config-line)# login local",
    explanationAr: "بيجبر الجهاز يتحقق من اسم المستخدم والباسوورد المتسجلين محلياً (اللي اتعملوا بأمر username) قبل ما يسمح بالاتصال.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "exec-timeout",
    syntax: "Router(config-line)# exec-timeout <minutes> [seconds]",
    mode: "Line Config",
    example: "R1(config-line)# exec-timeout 5 0",
    explanationAr: "بيحدد مدة الخمول اللي بعدها الجهاز يفصل الجلسة تلقائياً لو محدش استخدمها (5 0 يعني 5 دقايق و0 ثانية).",
    examTipAr: "بييجي كتير في سؤال الـ show running-config: exec-timeout 2 0 يعني فصل بعد دقيقتين.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "transport input telnet",
    syntax: "Router(config-line)# transport input telnet",
    mode: "Line Config",
    example: "R1(config-line)# transport input telnet",
    explanationAr: "بيسمح ببروتوكول Telnet (منفذ TCP 23 — غير مشفّر) للدخول على خطوط الـ VTY.",
    examTipAr: "Telnet بيبعت البيانات Plain Text عشان كده غير آمن واستُبدل بـ SSH.",
    pageRef: 9,
  },
  {
    id: "u18_l1_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "ping",
    syntax: "C:\\> ping <target-ip>",
    mode: "Client / CMD",
    example: "C:\\> ping 192.168.1.1",
    explanationAr: "أول خطوة في اختبار الاتصال وحل الأعطال — بتتأكد إن فيه IP Connectivity بين جهاز الأدمن والراوتر قبل فتح Telnet أو SSH.",
    pageRef: 10,
  },
  {
    id: "u18_l1_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "telnet",
    syntax: "C:\\> telnet <target-ip>",
    mode: "Client / CMD",
    example: "C:\\> telnet 192.168.1.1",
    explanationAr: "بيفتح جلسة تحكم عن بُعد ببروتوكول Telnet من جهاز الكمبيوتر للراوتر أو السويتش على منفذ TCP 23.",
    pageRef: 10,
  },
  {
    id: "u18_l1_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "show users",
    syntax: "Router> show users",
    mode: "Privileged EXEC",
    example: "R1> show users",
    explanationAr: "بيعرض كل جلسات الدخول النشطة حالياً على الجهاز (مين متصل وعلى أنهي خط VTY ورقم الـ IP بتاعه).",
    pageRef: 11,
  },
  {
    id: "u18_l1_cmd_10",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "show ip ssh",
    syntax: "Router# show ip ssh",
    mode: "Privileged EXEC",
    example: "R1# show ip ssh",
    explanationAr: "بيفحص هل بروتوكول SSH شغال ومُفعّل على الجهاز ولا لأ، وبيعرض رقم الإصدار (1.99 يعني يدعم SSHv1 و SSHv2 معاً).",
    pageRef: 12,
  },
  {
    id: "u18_l1_cmd_11",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "show version",
    syntax: "Router# show version",
    mode: "Privileged EXEC",
    example: "R1# show version",
    explanationAr: "بيعرض اسم نسخة الـ IOS؛ لو اسم النسخة فيه K9 يبقى الجهاز بيدعم التشفير وبروتوكول SSH.",
    examTipAr: "علامة دعم SSH في اسم نسخة IOS هي الحرفين K9.",
    pageRef: 12,
  },
  {
    id: "u18_l1_cmd_12",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "hostname",
    syntax: "Router(config)# hostname <name>",
    mode: "Global Config",
    example: "Router(config)# hostname R1",
    explanationAr: "بيغيّر اسم الجهاز من الاسم الافتراضي Router؛ شرط أساسي قبل توليد مفاتيح RSA عشان تكوين الـ FQDN.",
    examTipAr: "توليد مفاتيح RSA بيفشل لو سبت الاسم الافتراضي Router من غير تغيير!",
    pageRef: 13,
  },
  {
    id: "u18_l1_cmd_13",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "ip domain-name",
    syntax: "Router(config)# ip domain-name <domain>",
    mode: "Global Config",
    example: "R1(config)# ip domain-name weschools.com",
    explanationAr: "بيحدد اسم الدومين للجهاز عشان يكوّن مع الـ hostname اسم FQDN فريد (مثل R1.weschools.com) يُستخدم لتسمية مفاتيح RSA.",
    examTipAr: "بدون ip domain-name مش هتقدر تعمل crypto key generate rsa.",
    pageRef: 12,
  },
  {
    id: "u18_l1_cmd_14",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "crypto key generate rsa",
    syntax: "Router(config)# crypto key generate rsa",
    mode: "Global Config",
    example: "R1(config)# crypto key generate rsa\n! Modulus: 2048",
    explanationAr: "بيولّد مفاتيح التشفير RSA ويفعّل SSH تلقائياً. اختار 2048 bit لأمان عالي (الحد الأدنى لتشغيل SSHv2 هو 768 bit).",
    examTipAr: "أقل من 768 bit بيشغّل SSHv1 بس؛ 2048 bit هو الموصى به في الكتاب.",
    pageRef: 13,
  },
  {
    id: "u18_l1_cmd_15",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "transport input ssh",
    syntax: "Router(config-line)# transport input ssh",
    mode: "Line Config",
    example: "R1(config-line)# transport input ssh",
    explanationAr: "بيقصر الدخول عن بُعد على خطوط الـ VTY ببروتوكول SSH المشفّر فقط (TCP 22) ويقفل Telnet تماماً.",
    pageRef: 13,
  },
  {
    id: "u18_l1_cmd_16",
    unitNumber: 18,
    lessonId: "u18_l1",
    command: "ssh -l <user> <ip>",
    syntax: "C:\\> ssh -l <username> <target-ip>",
    mode: "Client / CMD",
    example: "C:\\> ssh -l westd 192.168.1.1",
    explanationAr: "بيفتح جلسة SSH مشفّرة من موجه الأوامر على الكمبيوتر نحو الجهاز المحدد باستخدام اسم المستخدم بعد -l.",
    pageRef: 15,
  },

  // =========================================================================
  // UNIT 18 — LESSON 2: Securing Console Port & L2 Switch Management SVI (pp. 22–25)
  // =========================================================================
  {
    id: "u18_l2_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "line con 0",
    syntax: "Router(config)# line console 0",
    mode: "Global Config",
    example: "R1(config)# line con 0",
    explanationAr: "بيدخل على إعدادات منفذ الـ Console (الكابل المحلي) لتأمينه لأن الـ Console افتراضياً بيفتح بدون باسوورد.",
    pageRef: 22,
  },
  {
    id: "u18_l2_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "password <pw> & login",
    syntax: "Router(config-line)# password <pw>\nRouter(config-line)# login",
    mode: "Line Config",
    example: "R1(config-line)# password weschool\nR1(config-line)# login",
    explanationAr: "الطريقة الأساسية لتأمين الـ Console بباسوورد فقط؛ أمر login هو اللي بيفعّل طلب الباسوورد عند الدخول.",
    pageRef: 22,
  },
  {
    id: "u18_l2_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "username <user> privilege 15",
    syntax: "Router(config)# username <user> privilege <0-15> secret <pw>",
    mode: "Global Config",
    example: "R1(config)# username westd privilege 15",
    explanationAr: "بيدي للمستخدم أعلى مستوى صلاحيات في سيسكو (Level 15 = Privileged EXEC Mode) من أصل مستويات 0 إلى 15.",
    examTipAr: "Level 0 أقل مستوى، Level 1 هو User EXEC، Level 15 هو أعلى مستوى صلاحيات كاملة.",
    pageRef: 23,
  },
  {
    id: "u18_l2_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "service password-encryption",
    syntax: "Router(config)# service password-encryption",
    mode: "Global Config",
    example: "R1(config)# service password-encryption",
    explanationAr: "بيشفّر كل الباسووردات النصية المخزّنة في ملف الإعدادات (running-config) عشان محدش يقراها بـ show running-config.",
    pageRef: 23,
  },
  {
    id: "u18_l2_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "interface vlan <id>",
    syntax: "Switch(config)# interface vlan <VLAN_ID>",
    mode: "Global Config",
    example: "SW1(config)# interface vlan 99",
    explanationAr: "بينشئ واجهة افتراضية SVI (Switch Virtual Interface) على سويتش Layer 2 عشان نديله Management IP للتحكم فيه عن بُعد.",
    examTipAr: "ابعد عن VLAN 1 الافتراضية دايماً واستخدم Management VLAN مخصصة زي VLAN 99!",
    pageRef: 24,
  },
  {
    id: "u18_l2_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "description",
    syntax: "Switch(config-if)# description <text>",
    mode: "Interface Config",
    example: "SW1(config-if)# description management_VLAN",
    explanationAr: "بيكتب وصف توضيحي على الواجهة (الـ SVI أو البورت) لتنظيم الإدارة وتسهيل استكشاف الأعطال.",
    pageRef: 25,
  },
  {
    id: "u18_l2_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "ip address",
    syntax: "Switch(config-if)# ip address <ip> <subnet-mask>",
    mode: "Interface Config",
    example: "SW1(config-if)# ip address 192.168.3.2 255.255.255.0",
    explanationAr: "بيدي عنوان IP وقناع شبكة لواجهة الإدارة (SVI) على السويتش أو لواجهة الراوتر (وما تنساش no shutdown لو مطفية).",
    pageRef: 25,
  },
  {
    id: "u18_l2_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l2",
    command: "ip default-gateway",
    syntax: "Switch(config)# ip default-gateway <router-ip>",
    mode: "Global Config",
    example: "SW1(config)# ip default-gateway 192.168.3.1",
    explanationAr: "بيحدد البوابة الافتراضية لسويتش Layer 2 (في وضع Global Config) عشان يقدر يرد على أجهزة الإدارة في شبكات تانية عبر الراوتر.",
    examTipAr: "مهم جداً: بيتكتب في Global Config Mode مش جوه الـ interface!",
    pageRef: 25,
  },

  // =========================================================================
  // UNIT 18 — LESSON 4: Switch Port Security (pp. 44–54)
  // =========================================================================
  {
    id: "u18_l4_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "show interfaces <if> switchport",
    syntax: "Switch# show interfaces <interface> switchport",
    mode: "Privileged EXEC",
    example: "SW1# show interfaces e0/0 switchport",
    explanationAr: "بيكشف وضع البورت الحالي (هل هو dynamic auto/desirable ولا static access) — مهم لما يظهر خطأ إن البورت ديناميكي.",
    pageRef: 45,
  },
  {
    id: "u18_l4_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "switchport mode access",
    syntax: "Switch(config-if)# switchport mode access",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport mode access",
    explanationAr: "بيحوّل البورت لوضع Static Access إجبارياً؛ لأن Port Security بيرفض يشتغل على بورت في وضع dynamic auto أو dynamic desirable.",
    examTipAr: "أول أمر إجباري قبل switchport port-security وإلا هيرفض الأمر!",
    pageRef: 46,
  },
  {
    id: "u18_l4_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "switchport port-security",
    syntax: "Switch(config-if)# switchport port-security",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security",
    explanationAr: "بيفعّل ميزة Port Security على البورت بالإعدادات الافتراضية (أقصى عدد MAC = 1، ووضع المخالفة = Shutdown).",
    pageRef: 46,
  },
  {
    id: "u18_l4_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "switchport port-security maximum",
    syntax: "Switch(config-if)# switchport port-security maximum <count>",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security maximum 2",
    explanationAr: "بيحدد أقصى عدد عناوين MAC مسموح بيها على البورت الواحد (مثلاً 2 لو فيه PC متوصل عبر IP Phone) لمنع MAC Flooding و DHCP Starvation.",
    pageRef: 54,
  },
  {
    id: "u18_l4_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "switchport port-security mac-address sticky",
    syntax: "Switch(config-if)# switchport port-security mac-address sticky",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security mac-address sticky",
    explanationAr: "بيخلّي السويتش يتعلم عناوين الـ MAC الآمنة تلقائياً من أول Frame ويكتبها في الـ running-config من غير ما تكتبها بإيدك.",
    examTipAr: "العناوين الـ Sticky بتتحفظ في running-config بس — لازم تعمل write memory عشان متضيعش بعد الريستارت!",
    pageRef: 53,
  },
  {
    id: "u18_l4_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "switchport port-security violation",
    syntax: "Switch(config-if)# switchport port-security violation {shutdown | restrict | protect}",
    mode: "Interface Config",
    example: "SW1(config-if)# switchport port-security violation restrict",
    explanationAr: "بيحدد تصرف السويتش عند حدوث مخالفة: shutdown (افتراضي: يقفل البورت err-disabled)، restrict (يرمي المخالف ويبعت Log ويزود العداد والبورت شغال)، protect (يرمي المخالف بصمت بدون Log أو عداد).",
    examTipAr: "restrict هو الأفضل للـ Troubleshooting لأنه بيعدّ المخالفات ويبعت Syslog من غير ما يفصل البورت.",
    pageRef: 53,
  },
  {
    id: "u18_l4_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "show port-security interface",
    syntax: "Switch# show port-security interface <interface>",
    mode: "Privileged EXEC",
    example: "SW1# show port-security interface e0/0",
    explanationAr: "أهم أمر للفحص — بيعرض حالة البورت (secure-up أو secure-shutdown)، وضع المخالفة، أقصى عدد MACs، العداد، وآخر MAC اتعلمه البورت.",
    pageRef: 46,
  },
  {
    id: "u18_l4_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "show interface status",
    syntax: "Switch# show interface status",
    mode: "Privileged EXEC",
    example: "SW1# show interface status",
    explanationAr: "بيكشف بسرعة لو البورت وقع في حالة err-disabled نتيجة مخالفة Port Security.",
    pageRef: 48,
  },
  {
    id: "u18_l4_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "shutdown / no shutdown",
    syntax: "Switch(config-if)# shutdown\nSwitch(config-if)# no shutdown",
    mode: "Interface Config",
    example: "SW1(config-if)# shutdown\nSW1(config-if)# no shutdown",
    explanationAr: "الاستعادة اليدوية لبورت وقع في حالة err-disabled — لازم الأول تفصل الجهاز المخالف وبعدين تقفل البورت وتفتحه تاني.",
    pageRef: 49,
  },
  {
    id: "u18_l4_cmd_10",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "errdisable recovery cause psecure-violation",
    syntax: "Switch(config)# errdisable recovery cause psecure-violation",
    mode: "Global Config",
    example: "SW1(config)# errdisable recovery cause psecure-violation",
    explanationAr: "بيفعّل الاستعادة التلقائية للبورتات اللي وقعت بسبب مخالفة Port Security (الوقت الافتراضي 300 ثانية = 5 دقائق).",
    pageRef: 51,
  },
  {
    id: "u18_l4_cmd_11",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "errdisable recovery interval",
    syntax: "Switch(config)# errdisable recovery interval <seconds>",
    mode: "Global Config",
    example: "SW1(config)# errdisable recovery interval 180",
    explanationAr: "بيغيّر مدة الانتظار قبل ما البورت يرجع يشتغل تلقائياً (مثلاً 180 ثانية بدل الافتراضي 300 ثانية).",
    pageRef: 51,
  },
  {
    id: "u18_l4_cmd_12",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "show errdisable recovery",
    syntax: "Switch# show errdisable recovery",
    mode: "Privileged EXEC",
    example: "SW1# show errdisable recovery",
    explanationAr: "بيعرض كل أسباب الـ err-disabled وهل الاستعادة التلقائية مفعّلة ولا لأ ومقدار التايمر (ملاحظة: لا يعمل في Packet Tracer).",
    pageRef: 50,
  },
  {
    id: "u18_l4_cmd_13",
    unitNumber: 18,
    lessonId: "u18_l4",
    command: "write memory",
    syntax: "Switch# write memory   (أو copy running-config startup-config)",
    mode: "Privileged EXEC",
    example: "SW1# write memory",
    explanationAr: "بيحفظ الإعدادات (وخصوصاً عناوين Sticky MAC) من الـ running-config إلى الـ startup-config عشان متتمسحش لما السويتش يعيد التشغيل.",
    pageRef: 53,
  },

  // =========================================================================
  // UNIT 18 — LESSON 5: DHCP Snooping & Dynamic ARP Inspection (DAI) (pp. 68–74)
  // =========================================================================
  {
    id: "u18_l5_cmd_01",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip dhcp snooping",
    syntax: "Switch(config)# ip dhcp snooping",
    mode: "Global Config",
    example: "SW1(config)# ip dhcp snooping",
    explanationAr: "أمر إجباري بيفعّل DHCP Snooping بشكل عام على السويتش كله لمنع DHCP Poisoning و DHCP Starvation.",
    examTipAr: "الأمر ده إجباري مش اختياري — بدون تفعيله عالمياً أمر الـ VLAN لوحده مش هيشتغل!",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_02",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip dhcp snooping vlan",
    syntax: "Switch(config)# ip dhcp snooping vlan <vlan-id>",
    mode: "Global Config",
    example: "SW1(config)# ip dhcp snooping vlan 1",
    explanationAr: "بيفعّل DHCP Snooping على VLAN معيّنة (أو قائمة VLANs) بعد تفعيله عالمياً.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_03",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "no ip dhcp snooping information option",
    syntax: "Switch(config)# no ip dhcp snooping information option",
    mode: "Global Config",
    example: "SW1(config)# no ip dhcp snooping information option",
    explanationAr: "بيوقف إضافة Option 82 لرسائل DHCP لما يكون السيرفر والعملاء في نفس الشبكة (لو سيبته شغال أحياناً الراوتر بيرفض الطلبات).",
    examTipAr: "خدعة امتحان: الأمر ده بيـ Disable Option 82 مش بيعمله Enable!",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_04",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip dhcp snooping trust",
    syntax: "Switch(config-if)# ip dhcp snooping trust",
    mode: "Interface Config",
    example: "SW1(config-if)# ip dhcp snooping trust",
    explanationAr: "بيخلي بورت الـ Uplink المتوصل بالـ DHCP Server الشرعي أو بالـ Relay Agent موثوق (Trusted)؛ لأن كل البورتات بتكون Untrusted افتراضياً.",
    examTipAr: "أي بورت متوصل بـ PCs يفضل Untrusted — والـ Trust بس للبورت المتجه لسيرفر الـ DHCP الحقيقي.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_05",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip dhcp snooping limit rate",
    syntax: "Switch(config-if)# ip dhcp snooping limit rate <pps>",
    mode: "Interface Config",
    example: "SW1(config-if)# ip dhcp snooping limit rate 15",
    explanationAr: "أمر اختياري على البورتات الـ Untrusted بيحدد أقصى عدد رسائل DHCP في الثانية الواحدة للحد من هجوم DHCP Starvation.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_06",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip dhcp pool",
    syntax: "Router(config)# ip dhcp pool <pool-name>\n  network <net> <mask>\n  default-router <gw-ip>\n  dns-server <dns-ip>\n  lease <days>",
    mode: "DHCP Config",
    example: "R1(config)# ip dhcp pool weschools\nR1(dhcp-config)# network 192.168.10.0 255.255.255.0\nR1(dhcp-config)# default-router 192.168.10.1\nR1(dhcp-config)# dns-server 8.8.8.8\nR1(dhcp-config)# lease 1",
    explanationAr: "بيحوّل الراوتر لسيرفر DHCP بيوزع IPs و Default Gateway و DNS ومدة إيجار (Lease) تلقائياً على أجهزة الشبكة.",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_07",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip dhcp excluded-address",
    syntax: "Router(config)# ip dhcp excluded-address <low-ip> [high-ip]",
    mode: "Global Config",
    example: "R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.10",
    explanationAr: "بيستثني نطاق IPs محجوزة للراوترات والسويتشات والسيرفرات عشان سيرفر الـ DHCP ما يوزعهاش للأجهزة.",
    examTipAr: "بيتكتب في Global Config Mode مش جوه الـ dhcp-config!",
    pageRef: 69,
  },
  {
    id: "u18_l5_cmd_08",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "show ip dhcp snooping binding",
    syntax: "Switch# show ip dhcp snooping binding",
    mode: "Privileged EXEC",
    example: "SW1# show ip dhcp snooping binding",
    explanationAr: "بيعرض جدول الـ DHCP Snooping Binding Table اللي فيه كل MAC مع الـ IP اللي خده والبورت والـ VLAN — وهو الجدول اللي بيعتمد عليه DAI.",
    pageRef: 70,
  },
  {
    id: "u18_l5_cmd_09",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip arp inspection vlan",
    syntax: "Switch(config)# ip arp inspection vlan <vlan-id>",
    mode: "Global Config",
    example: "SW1(config)# ip arp inspection vlan 1",
    explanationAr: "بيفعّل Dynamic ARP Inspection (DAI) على الـ VLAN لمنع ARP Spoofing وهجمات Man-in-the-Middle بمقارنة رسائل ARP بجدول DHCP Snooping.",
    examTipAr: "لازم تفعل DHCP Snooping الأول وإلا DAI مش هيبقى عنده Binding Table يتحقق منه!",
    pageRef: 74,
  },
  {
    id: "u18_l5_cmd_10",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "ip arp inspection trust",
    syntax: "Switch(config-if)# ip arp inspection trust",
    mode: "Interface Config",
    example: "SW1(config-if)# ip arp inspection trust",
    explanationAr: "بيخلي بورتات الـ Uplink المتصلة بالراوترات أو السويتشات الموثوقة Trusted في الـ DAI عشان تمرر ARP بدون فحص.",
    pageRef: 74,
  },
  {
    id: "u18_l5_cmd_11",
    unitNumber: 18,
    lessonId: "u18_l5",
    command: "show ip arp inspection interfaces",
    syntax: "Switch# show ip arp inspection interfaces",
    mode: "Privileged EXEC",
    example: "SW1# show ip arp inspection interfaces",
    explanationAr: "بيعرض كل بورتات السويتش ومين فيهم Trusted ومين Untrusted في إعدادات الـ DAI.",
    pageRef: 74,
  },

  // =========================================================================
  // UNIT 19 — LESSON 1: Passive Reconnaissance & DNS/Whois (pp. 13–16)
  // =========================================================================
  {
    id: "u19_l1_cmd_01",
    unitNumber: 19,
    lessonId: "u19_l1",
    command: "dnsrecon -d <domain>",
    syntax: "dnsrecon -d <domain>",
    mode: "Kali Linux",
    example: "dnsrecon -d h4cker.org",
    explanationAr: "أداة في Kali Linux لجمع سجلات الـ DNS (مثل A و NS و SOA و DNSSEC) والـ Subdomains وعناوين الـ IP الخاصة بالدومين.",
    pageRef: 13,
  },
  {
    id: "u19_l1_cmd_02",
    unitNumber: 19,
    lessonId: "u19_l1",
    command: "dig <domain>",
    syntax: "dig <domain>",
    mode: "Kali Linux",
    example: "dig h4cker.org",
    explanationAr: "بيستعلم عن تفاصيل DNS للدومين ويوضح إزاي الموقع بيحوّل اسم الدومين لعنوان IP.",
    pageRef: 14,
  },
  {
    id: "u19_l1_cmd_03",
    unitNumber: 19,
    lessonId: "u19_l1",
    command: "dig <domain> mx",
    syntax: "dig <domain> mx",
    mode: "Kali Linux",
    example: "dig h4cker.org mx",
    explanationAr: "بيجيب سجلات Mail Exchanger (MX) يعني سيرفرات الإيميل المسؤولة عن الدومين.",
    examTipAr: "سؤال متكرر في البنك: إيه الأمر اللي يجيب سيرفرات الإيميل؟ الإجابة: dig <domain> mx.",
    pageRef: 14,
  },
  {
    id: "u19_l1_cmd_04",
    unitNumber: 19,
    lessonId: "u19_l1",
    command: "whois <domain>",
    syntax: "whois <domain>",
    mode: "Kali Linux",
    example: "whois h4cker.org\nwhois tesla.com",
    explanationAr: "بيكشف بيانات ملكية الدومين والتفاصيل الإدارية والفنية (أو بيانات شركة التسجيل Registrar لو المالك مفعّل إخفاء الخصوصية).",
    pageRef: 14,
  },
  {
    id: "u19_l1_cmd_05",
    unitNumber: 19,
    lessonId: "u19_l1",
    command: "nslookup / host",
    syntax: "nslookup <domain>   |   host <domain>",
    mode: "Kali Linux",
    example: "nslookup h4cker.org",
    explanationAr: "أدوات DNS أساسية للاستعلام عن عناوين الـ IP وسجلات الدومينات (تعمل على ويندوز ولينكس).",
    pageRef: 13,
  },

  // =========================================================================
  // UNIT 19 — LESSON 2: Active Reconnaissance & Nmap Scanning (pp. 21–25)
  // =========================================================================
  {
    id: "u19_l2_cmd_01",
    unitNumber: 19,
    lessonId: "u19_l2",
    command: "nmap -sn <subnet>",
    syntax: "nmap -sn <network/cidr>",
    mode: "Kali Linux",
    example: "nmap -sn 10.6.6.0/24",
    explanationAr: "Host Discovery Scan (فحص اكتشاف الأجهزة النشطة) — بيبعت ICMP لمعرفة الأجهزة الشغالة على الشبكة بسرعة بدون فحص كامل للمنافذ.",
    examTipAr: "لو جهاز شغال ومظهرش في -sn فغالباً الجدار الناري بتاعه مانع رسائل ICMP.",
    pageRef: 23,
  },
  {
    id: "u19_l2_cmd_02",
    unitNumber: 19,
    lessonId: "u19_l2",
    command: "nmap -sT <target>",
    syntax: "nmap -sT <target-ip>",
    mode: "Kali Linux",
    example: "nmap -sT 172.17.0.2",
    explanationAr: "TCP Connect Scan — بيكمّل الـ TCP 3-Way Handshake بالكامل؛ الافتراضي لما متكونش عندك صلاحية إرسال Raw Packets، بس بيزود الترافيك وسهل الـ IDS يكشفه.",
    pageRef: 24,
  },
  {
    id: "u19_l2_cmd_03",
    unitNumber: 19,
    lessonId: "u19_l2",
    command: "sudo nmap -sU <target>",
    syntax: "sudo nmap -sU <target-ip>",
    mode: "Kali Linux",
    example: "sudo nmap -sU 172.17.0.2",
    explanationAr: "UDP Scan — لفحص خدمات UDP زي DNS و SNMP و DHCP. يتطلب صلاحيات Root (sudo)؛ لو رد ICMP Port Unreachable يبقى Closed، ولو مفيش رد يبقى open|filtered.",
    examTipAr: "تذكّر دايماً: -sU محتاج sudo/root، والرد ICMP port unreachable معناه المنفذ مقفول.",
    pageRef: 24,
  },
  {
    id: "u19_l2_cmd_04",
    unitNumber: 19,
    lessonId: "u19_l2",
    command: "nmap -sS <target>",
    syntax: "sudo nmap -sS <target-ip>",
    mode: "Kali Linux",
    example: "sudo nmap -sS 172.17.0.2",
    explanationAr: "SYN Scan (Half-Open Scanning) — بيبعت SYN بس بدون إكمال الـ Handshake: لو رد SYN/ACK يبقى Open، لو RST يبقى Closed، لو مفيش رد يبقى Filtered.",
    pageRef: 21,
  },
  {
    id: "u19_l2_cmd_05",
    unitNumber: 19,
    lessonId: "u19_l2",
    command: "nmap -sV -p <port> <target>",
    syntax: "nmap -sV -p <port> <target-ip>",
    mode: "Kali Linux",
    example: "nmap -sV -p 80 172.17.0.2",
    explanationAr: "Version Detection Scan — بيكتشف اسم وإصدار الخدمة الشغالة على منفذ معيّن (مثلاً بورت 80 للويب أو 21 للـ FTP).",
    pageRef: 23,
  },

  // =========================================================================
  // UNIT 20 — LESSON 1: Static NAT Configuration & Verification (pp. 11–16)
  // =========================================================================
  {
    id: "u20_l1_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l1",
    command: "ip nat inside",
    syntax: "Router(config-if)# ip nat inside",
    mode: "Interface Config",
    example: "NAT_Router(config)# interface GigabitEthernet 0/0\nNAT_Router(config-if)# ip nat inside",
    explanationAr: "بيحدّد الواجهة المتصلة بالشبكة الداخلية الخاصة (LAN) — أول خطوة إجبارية في كل أنواع الـ NAT.",
    pageRef: 11,
  },
  {
    id: "u20_l1_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l1",
    command: "ip nat outside",
    syntax: "Router(config-if)# ip nat outside",
    mode: "Interface Config",
    example: "NAT_Router(config)# interface GigabitEthernet 0/1\nNAT_Router(config-if)# ip nat outside",
    explanationAr: "بيحدّد الواجهة المواجهة للإنترنت أو الشبكة الخارجية العامة (WAN/ISP).",
    examTipAr: "نسيان ip nat outside على واجهة الـ WAN من أشهر أعطال الامتحان!",
    pageRef: 11,
  },
  {
    id: "u20_l1_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l1",
    command: "ip nat inside source static",
    syntax: "Router(config)# ip nat inside source static <inside-local> <inside-global>",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat inside source static 192.168.1.3 200.1.1.100",
    explanationAr: "بيعمل ربط دائم 1-to-1 بين عنوان IP خاص (Inside Local أولاً) وعنوان IP عام (Inside Global ثانياً) بدون الحاجة لـ ACL.",
    examTipAr: "الترتيب مهم جداً: الـ Private IP الأول وبعدين الـ Public IP!",
    pageRef: 11,
  },
  {
    id: "u20_l1_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l1",
    command: "show ip nat translations",
    syntax: "Router# show ip nat translations",
    mode: "Privileged EXEC",
    example: "NAT_Router# show ip nat translations",
    explanationAr: "بيعرض جدول ترجمة الـ NAT الحالي (Inside Global و Inside Local و Outside Local و Outside Global).",
    pageRef: 15,
  },
  {
    id: "u20_l1_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l1",
    command: "show ip nat statistics",
    syntax: "Router# show ip nat statistics",
    mode: "Privileged EXEC",
    example: "NAT_Router# show ip nat statistics",
    explanationAr: "بيعرض إحصائيات الـ NAT: عدد الترجمات النشطة، الواجهات الـ inside والـ outside، وعدّاد الـ Hits (عدد الباكيتات المترجمة).",
    pageRef: 16,
  },
  {
    id: "u20_l1_cmd_06",
    unitNumber: 20,
    lessonId: "u20_l1",
    command: "show ip route",
    syntax: "Router# show ip route",
    mode: "Privileged EXEC",
    example: "NAT_Router# show ip route",
    explanationAr: "بيعرض جدول التوجيه للتأكد إن فيه Default Route (S* 0.0.0.0/0) للـ ISP وإن الاتصال سليم قبل وبعد الـ NAT.",
    pageRef: 13,
  },

  // =========================================================================
  // UNIT 20 — LESSON 2: Dynamic NAT & PAT (NAT Overload) (pp. 21–29)
  // =========================================================================
  {
    id: "u20_l2_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l2",
    command: "access-list <num> permit <net> <wildcard>",
    syntax: "Router(config)# access-list <1-99> permit <network> <wildcard-mask>",
    mode: "Global Config",
    example: "NAT_Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255",
    explanationAr: "بيحدّد أنهي عناوين IP داخلية مسموح لها تترجم في Dynamic NAT أو PAT (لا تُطبَّق على واجهة، بتتربط بأمر NAT فقط).",
    examTipAr: "لـ /24 الـ Wildcard Mask بيكون 0.0.0.255 (عكس الـ Subnet Mask).",
    pageRef: 22,
  },
  {
    id: "u20_l2_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l2",
    command: "ip nat pool",
    syntax: "Router(config)# ip nat pool <name> <first-ip> <last-ip> netmask <mask>",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat pool WE 200.1.1.100 200.1.1.150 netmask 255.255.255.0",
    explanationAr: "بينشئ حوض (Pool) من عناوين الـ Public IPs اللي الراوتر هيوزع منها تلقائياً في الـ Dynamic NAT.",
    pageRef: 22,
  },
  {
    id: "u20_l2_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l2",
    command: "ip nat inside source list <acl> pool <name>",
    syntax: "Router(config)# ip nat inside source list <acl-num> pool <pool-name>",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat inside source list 1 pool WE",
    explanationAr: "بيربط قائمة الـ ACL بحوض العناوين العامة لتشغيل Dynamic NAT (تأكد إن رقم الـ ACL مطابق تماماً!).",
    pageRef: 22,
  },
  {
    id: "u20_l2_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l2",
    command: "ip nat inside source list <acl> interface <if> overload",
    syntax: "Router(config)# ip nat inside source list <acl-num> interface <outside-if> overload",
    mode: "Global Config",
    example: "NAT_Router(config)# ip nat inside source list 1 interface Gig0/1 overload",
    explanationAr: "بيشغّل الـ PAT (NAT Overload) عشان آلاف الأجهزة الداخلية (+65,000 جلسة) تشارك IP عام واحد (IP الواجهة الخارجية) باستخدام أرقام البورتات.",
    examTipAr: "كلمة overload في آخر الأمر هي اللي بتحول Dynamic NAT إلى PAT!",
    pageRef: 28,
  },
  {
    id: "u20_l2_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l2",
    command: "clear ip nat translation *",
    syntax: "Router# clear ip nat translation *",
    mode: "Privileged EXEC",
    example: "NAT_Router# clear ip nat translation *",
    explanationAr: "بيمسح كل الترجمات الديناميكية المؤقتة من جدول الـ NAT يدوياً فوراً (الترجمات الـ Static مش بتتمسح).",
    pageRef: 21,
  },

  // =========================================================================
  // UNIT 20 — LESSON 4: IPsec Site-to-Site VPN & GRE over IPsec (pp. 45–60)
  // =========================================================================
  {
    id: "u20_l4_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "license boot module ... securityk9",
    syntax: "Router(config)# license boot module <c1900|c2900> technology-package securityk9",
    mode: "Global Config",
    example: "Router(config)# license boot module c1900 technology-package securityk9",
    explanationAr: "بيفعّل حزمة الأمان securityk9 على راوترات C1900 و C2900 (بعدها توافق y وتحفظ write وتعمل reload) لأن IPsec مش بيشتغل بدونها (ISR 4331 فيها الحزمة جاهزة).",
    pageRef: 46,
  },
  {
    id: "u20_l4_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "crypto isakmp policy <priority>",
    syntax: "Router(config)# crypto isakmp policy <num>\n  encryption aes 256\n  hash sha\n  authentication pre-share\n  group 5",
    mode: "ISAKMP / Crypto",
    example: "R1(config)# crypto isakmp policy 1\nR1(config-isakmp)# encryption aes 256\nR1(config-isakmp)# hash sha\nR1(config-isakmp)# authentication pre-share\nR1(config-isakmp)# group 5",
    explanationAr: "الخطوة 1 في IPsec (IKE Phase 1): تحديد سياسة التفاوض وتبادل المفاتيح (التشفير AES 256، الهاش SHA، المصادقة Pre-Share، ومجموعة Diffie-Hellman رقم 5).",
    examTipAr: "لازم إعدادات الـ ISAKMP Policy تتطابق في الراوترين R1 و R2!",
    pageRef: 48,
  },
  {
    id: "u20_l4_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "crypto isakmp key <key> address <peer-ip>",
    syntax: "Router(config)# crypto isakmp key <secret> address <remote-public-ip>",
    mode: "Global Config",
    example: "R1(config)# crypto isakmp key WE address 200.0.200.1",
    explanationAr: "بيحدد المفتاح المشترك (Pre-Shared Key) للتحقق من هوية الراوتر المقابل باستخدام عنوان الـ Public IP بتاعه.",
    pageRef: 48,
  },
  {
    id: "u20_l4_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "crypto ipsec transform-set",
    syntax: "Router(config)# crypto ipsec transform-set <name> esp-aes esp-sha-hmac",
    mode: "Global Config",
    example: "R1(config)# crypto ipsec transform-set vpn esp-aes esp-sha-hmac",
    explanationAr: "الخطوة 2 في IPsec (IKE Phase 2): بيحدد إزاي البيانات نفسها هتتشفّر وتتحمى جوه النفق باستخدام ESP.",
    examTipAr: "تذكّر: الـ Transform-Set تبع IKE Phase 2 مش Phase 1!",
    pageRef: 50,
  },
  {
    id: "u20_l4_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "access-list 100 permit ip (Interesting Traffic)",
    syntax: "Router(config)# access-list <100-199> permit ip <local-net> <wc> <remote-net> <wc>",
    mode: "Global Config",
    example: "R1(config)# access-list 100 permit ip 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255",
    explanationAr: "الخطوة 3 في IPsec: تعريف الـ Interesting Traffic (الترافيك بين الشبكتين الداخليتين اللي المفروض يتشفّر جوه نفق الـ VPN).",
    examTipAr: "على الراوتر التاني R2 اعكس الـ Source والـ Destination!",
    pageRef: 51,
  },
  {
    id: "u20_l4_cmd_06",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "crypto map <name> <seq> ipsec-isakmp",
    syntax: "Router(config)# crypto map <name> <seq> ipsec-isakmp\n  set peer <peer-ip>\n  set transform-set <ts-name>\n  match address <acl-num>",
    mode: "ISAKMP / Crypto",
    example: "R1(config)# crypto map VPN 1 ipsec-isakmp\nR1(config-crypto-map)# set peer 200.0.200.1\nR1(config-crypto-map)# set transform-set vpn\nR1(config-crypto-map)# match address 100",
    explanationAr: "الخطوة 4 في IPsec: الـ Crypto Map هي «الصمغ» اللي بيجمع الـ Peer والـ Transform-Set وقائمة الـ Interesting Traffic مع بعض.",
    pageRef: 51,
  },
  {
    id: "u20_l4_cmd_07",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "crypto map <name> (on Outside Interface)",
    syntax: "Router(config-if)# crypto map <name>",
    mode: "Interface Config",
    example: "R1(config)# interface gig0/0/0\nR1(config-if)# crypto map VPN",
    explanationAr: "الخطوة 5 في IPsec: تطبيق الـ Crypto Map على الواجهة الخارجية المتصلة بالـ ISP عشان النفق يبدأ يشتغل.",
    pageRef: 52,
  },
  {
    id: "u20_l4_cmd_08",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "show crypto ipsec sa / isakmp sa / map",
    syntax: "Router# show crypto ipsec sa\nRouter# show crypto isakmp sa\nRouter# show crypto map",
    mode: "Privileged EXEC",
    example: "R1# show crypto ipsec sa\nR1# show crypto isakmp sa\nR1# show crypto map",
    explanationAr: "أوامر التحقق من الـ VPN: show crypto ipsec sa يفحص عدّاد التشفير Phase 2، show crypto isakmp sa يفحص Phase 1، و show crypto map يعرض تفاصيل الـ Crypto Map.",
    pageRef: 55,
  },
  {
    id: "u20_l4_cmd_09",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "interface tunnel 0 + tunnel mode gre ip",
    syntax: "Router(config)# interface tunnel <num>\n  ip address <tun-ip> <mask>\n  tunnel source <outside-if>\n  tunnel destination <remote-public-ip>\n  tunnel mode gre ip",
    mode: "Interface Config",
    example: "R1(config)# interface tunnel 0\nR1(config-if)# ip address 9.0.0.1 255.255.255.252\nR1(config-if)# tunnel source gig0/0/0\nR1(config-if)# tunnel destination 200.0.200.1\nR1(config-if)# tunnel mode gre ip",
    explanationAr: "بينشئ نفق GRE افتراضي لتغليف حزم الـ Multicast (زي OSPF) اللي IPsec لوحده مش بيقدر ينقلها.",
    pageRef: 58,
  },
  {
    id: "u20_l4_cmd_10",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "router ospf 1 + network ... area 0",
    syntax: "Router(config)# router ospf <process-id>\nRouter(config-router)# network <net> <wildcard> area 0",
    mode: "Router Config",
    example: "R1(config)# router ospf 1\nR1(config-router)# network 9.0.0.0 0.0.0.3 area 0\nR1(config-router)# network 1.1.1.1 0.0.0.0 area 0",
    explanationAr: "بيشغّل التوجيه الديناميكي OSPF عبر نفق الـ GRE عشان يذيع شبكات الفروع والـ Loopbacks تلقائياً.",
    pageRef: 59,
  },
  {
    id: "u20_l4_cmd_11",
    unitNumber: 20,
    lessonId: "u20_l4",
    command: "access-list 101 permit gre host ... host ...",
    syntax: "Router(config)# access-list 101 permit gre host <local-pub-ip> host <remote-pub-ip>",
    mode: "Global Config",
    example: "R1(config)# access-list 101 permit gre host 200.0.100.1 host 200.0.200.1",
    explanationAr: "في GRE over IPsec: بيحدّد ترافيك نفق الـ GRE نفسه كـ Interesting Traffic عشان IPsec يشفره ويحميه.",
    pageRef: 60,
  },

  // =========================================================================
  // UNIT 20 — LESSON 5: MikroTik RouterOS CLI (pp. 66–69)
  // =========================================================================
  {
    id: "u20_l5_cmd_01",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/system package print",
    syntax: "/system package print",
    mode: "MikroTik RouterOS",
    example: "/system package print",
    explanationAr: "بيعرض كل الحزم (Packages) المثبتة على راوتر MikroTik وإصدارها وحالتها (حزمة system أساسية ولا يمكن إلغاؤها).",
    pageRef: 66,
  },
  {
    id: "u20_l5_cmd_02",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/system license print",
    syntax: "/system license print",
    mode: "MikroTik RouterOS",
    example: "/system license print",
    explanationAr: "بيعرض مستوى رخصة RouterOS (من Level 0 حتى Level 6) — رخصة RouterBOARD مدمجة وغير قابلة للنقل.",
    pageRef: 66,
  },
  {
    id: "u20_l5_cmd_03",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/user set admin password=<pw>",
    syntax: "/user set admin password=<strong-password>",
    mode: "MikroTik RouterOS",
    example: "/user set admin password=year3class2025",
    explanationAr: "بيغيّر باسوورد حساب admin الافتراضي (اللي بيكون فاضي أول ما تشغّل MikroTik!) لحماية الراوتر.",
    pageRef: 67,
  },
  {
    id: "u20_l5_cmd_04",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/system identity set name=<name>",
    syntax: "/system identity set name=<hostname>",
    mode: "MikroTik RouterOS",
    example: "/system identity set name=WEschool",
    explanationAr: "بيغيّر اسم (Hostname) راوتر MikroTik زي أمر hostname في سيسكو.",
    pageRef: 67,
  },
  {
    id: "u20_l5_cmd_05",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/ip address add (CIDR)",
    syntax: "/ip address add address=<ip>/<cidr> interface=<iface>",
    mode: "MikroTik RouterOS",
    example: "/ip address add address=10.10.1.100/24 interface=ether1",
    explanationAr: "بيدي عنوان Static IP لواجهة في راوتر MikroTik باستخدام صيغة CIDR المختصرة (مثل /24).",
    pageRef: 68,
  },
  {
    id: "u20_l5_cmd_06",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/ip address add (Netmask)",
    syntax: "/ip address add address=<ip> netmask=<mask> interface=<iface>",
    mode: "MikroTik RouterOS",
    example: "/ip address add address=10.10.1.100 netmask=255.255.255.0 interface=ether1",
    explanationAr: "الطريقة البديلة لإضافة Static IP باستخدام الـ Subnet Mask الكامل بدل CIDR.",
    pageRef: 68,
  },
  {
    id: "u20_l5_cmd_07",
    unitNumber: 20,
    lessonId: "u20_l5",
    command: "/interface print & /ip address print",
    syntax: "/interface print\n/interface print detail\n/ip address print",
    mode: "MikroTik RouterOS",
    example: "/interface print\n/ip address print",
    explanationAr: "أوامر العرض والتحقق في RouterOS: الأول يعرض كل الواجهات وحالتها، والتاني يعرض عناوين الـ IP المسجّلة على كل واجهة.",
    examTipAr: "واجهة Winbox الرسومية بتتصل بـ MikroTik على TCP Port 8291.",
    pageRef: 69,
  },

  // =========================================================================
  // UNIT 24 — LESSON 3: SDN Network Controller in Packet Tracer (pp. 28–35)
  // =========================================================================
  {
    id: "u24_l3_cmd_01",
    unitNumber: 24,
    lessonId: "u24_l3",
    command: "Real World Access (localhost:58000)",
    syntax: "Preferences -> Miscellaneous -> External Access for Network Controller REST API\nController -> REAL WORLD -> Access Enabled (Port 58000)",
    mode: "Packet Tracer GUI",
    example: "http://localhost:58000  (or http://192.168.1.100 from PC-1)",
    explanationAr: "بيفتح واجهة الـ Network Controller من المتصفح الحقيقي على جهازك عبر بورت HTTP 58000.",
    pageRef: 29,
  },
  {
    id: "u24_l3_cmd_02",
    unitNumber: 24,
    lessonId: "u24_l3",
    command: "Provisioning -> Credentials & Discovery",
    syntax: "Provisioning -> Credentials (add matching user/pass/enable)\nProvisioning -> Discovery -> Add Discovery (hostname, IP, credentials)",
    mode: "Packet Tracer GUI",
    example: "Device: R1 | IP: 192.168.1.1 | Credentials: we / we / we",
    explanationAr: "بيسجل بيانات الدخول الموحدة للأجهزة وبعدها يكتشف الأجهزة ويربطها بالكنترولر تلقائياً (لازم البيانات تطابق إعدادات الأجهزة).",
    pageRef: 32,
  },
  {
    id: "u24_l3_cmd_03",
    unitNumber: 24,
    lessonId: "u24_l3",
    command: "Policy -> Network Settings -> PUSH CONFIG",
    syntax: "Policy -> Network Settings -> Configure AAA/DNS/NetFlow/NTP/Syslog -> PUSH CONFIG",
    mode: "Packet Tracer GUI",
    example: "Push Syslog / NTP / AAA Server 10.10.10.4 to all managed devices",
    explanationAr: "بيدفع الإعدادات الموحدة (AAA, DNS, NetFlow, NTP, Syslog) لكل أجهزة الشبكة في ضغطة واحدة من مكان مركزي.",
    pageRef: 34,
  },

  // =========================================================================
  // UNIT 24 — LESSON 4: Python Telnetlib & Netmiko Scripts (pp. 39–46)
  // =========================================================================
  {
    id: "u24_l4_cmd_01",
    unitNumber: 24,
    lessonId: "u24_l4",
    command: "nano & python3",
    syntax: "nano <script.py>   (Ctrl+X -> Y -> Enter)\npython3 <script.py>",
    mode: "Kali Linux",
    example: "nano telnet.py\npython3 telnet.py",
    explanationAr: "لإنشاء وتعديل ملف سكربت بايثون على Kali Linux وحفظه ثم تشغيله.",
    pageRef: 41,
  },
  {
    id: "u24_l4_cmd_02",
    unitNumber: 24,
    lessonId: "u24_l4",
    command: "debug telnet",
    syntax: "Switch# debug telnet",
    mode: "Privileged EXEC",
    example: "SW-Main# debug telnet",
    explanationAr: "بيتفعّل على السويتش قبل تشغيل السكربت عشان تراقب اتصال Telnet لحظة بلحظة وتكتشف أي خطأ.",
    pageRef: 42,
  },
  {
    id: "u24_l4_cmd_03",
    unitNumber: 24,
    lessonId: "u24_l4",
    command: "getpass.getpass()",
    syntax: "import getpass\npassword = getpass.getpass()",
    mode: "Python Automation",
    example: "password = getpass.getpass()",
    explanationAr: "بيطلب من المستخدم يكتب الباسوورد بأمان من غير ما يظهر على الشاشة.",
    pageRef: 41,
  },
  {
    id: "u24_l4_cmd_04",
    unitNumber: 24,
    lessonId: "u24_l4",
    command: "telnetlib.Telnet(HOST) + read_until / write / read_all",
    syntax: 'tn = telnetlib.Telnet(HOST)\ntn.read_until(b"Username: ")\ntn.write(user.encode(\'ascii\') + b"\\n")\nprint(tn.read_all().decode(\'ascii\'))',
    mode: "Python Automation",
    example: 'tn = telnetlib.Telnet("192.168.200.254")\ntn.write(b"interface loopback0\\n")\ntn.write(b"ip address 1.1.1.1 255.255.255.255\\n")',
    explanationAr: "بيفتح اتصال Telnet للراوتر أو السويتش ويبعت الأوامر كـ bytes (لازم حرف b قبل النص و \\n في آخره) وبعدين يقرأ ويطبع كل النتيجة.",
    examTipAr: "Telnetlib للأجهزة القديمة اللي شغالة Telnet فقط — ولا يدعم SSH!",
    pageRef: 41,
  },
  {
    id: "u24_l4_cmd_05",
    unitNumber: 24,
    lessonId: "u24_l4",
    command: "ConnectHandler(**device)",
    syntax: "from netmiko import ConnectHandler\nnet_connect = ConnectHandler(**device_dict)",
    mode: "Python Automation",
    example: 'R1 = {"device_type": "cisco_ios", "host": "192.168.200.254", "username": "we", "password": "we", "secret": "we"}\nnet_connect = ConnectHandler(**R1)',
    explanationAr: "بيفتح اتصال SSH آمن ومشفّر مع جهاز سيسكو باستخدام مكتبة Netmiko؛ ومفتاح secret بيخزن باسوورد الـ enable.",
    pageRef: 45,
  },
  {
    id: "u24_l4_cmd_06",
    unitNumber: 24,
    lessonId: "u24_l4",
    command: "net_connect.enable() / send_command() / disconnect()",
    syntax: 'net_connect.enable()\noutput = net_connect.send_command("show ip interface brief")\nnet_connect.disconnect()',
    mode: "Python Automation",
    example: 'net_connect.enable()\nprint(net_connect.send_command("show version"))\nnet_connect.disconnect()',
    explanationAr: "enable() يدخل وضع #، و send_command() ينفّذ الأمر ويرجّع نتيجته، و disconnect() يقفل الجلسة بأمان.",
    pageRef: 45,
  },

  // =========================================================================
  // UNIT 24 — LESSON 5: Automating VLANs & Pulling Config Backups (pp. 48–52)
  // =========================================================================
  {
    id: "u24_l5_cmd_01",
    unitNumber: 24,
    lessonId: "u24_l5",
    command: "username we privilege 15",
    syntax: "Switch(config)# username <user> privilege 15 secret <pw>",
    mode: "Global Config",
    example: "SW-Main(config)# username we privilege 15",
    explanationAr: "بيدي للمستخدم صلاحية كاملة فور تسجيل الدخول؛ فبيخلّي سكربت بايثون يستغنى عن سطرين enable وباسوورد الـ enable (نقدر نعملهم comment بـ #).",
    examTipAr: "علامة # في بداية السطر في بايثون بتحوّله لتعليق (Comment) لا يتم تنفيذه.",
    pageRef: 48,
  },
  {
    id: "u24_l5_cmd_02",
    unitNumber: 24,
    lessonId: "u24_l5",
    command: 'tn.write(b"vlan 2\\n")',
    syntax: 'tn.write(b"conf t\\n")\ntn.write(b"vlan <id>\\n")\ntn.write(b"exit\\n")',
    mode: "Python Automation",
    example: 'tn.write(b"conf t\\n")\ntn.write(b"vlan 2\\n")\ntn.write(b"exit\\n")\ntn.write(b"vlan 3\\n")\ntn.write(b"exit\\n")',
    explanationAr: "بيأتمت إنشاء عدة VLANs على السويتش دفعة واحدة عبر سكربت بايثون.",
    pageRef: 48,
  },
  {
    id: "u24_l5_cmd_03",
    unitNumber: 24,
    lessonId: "u24_l5",
    command: 'send_command("terminal length 0")',
    syntax: 'net_connect.send_command("terminal length 0")',
    mode: "Python Automation",
    example: 'net_connect.send_command("terminal length 0")',
    explanationAr: "بيوقف التوقف التلقائي (--More--) عشان show running-config يتسحب كامل مرة واحدة من غير تقطيع.",
    pageRef: 52,
  },
  {
    id: "u24_l5_cmd_04",
    unitNumber: 24,
    lessonId: "u24_l5",
    command: 'find_prompt().strip("#") & show running-config',
    syntax: 'hostname = net_connect.find_prompt().strip("#")\nconfig = net_connect.send_command("show running-config")\nwith open(f"config_{hostname}.txt", "w") as f:\n    f.write(config)',
    mode: "Python Automation",
    example: 'hostname = net_connect.find_prompt().strip("#")\nconfig = net_connect.send_command("show running-config")\nfilename = f"config_{hostname}.txt"',
    explanationAr: "بيجيب اسم الجهاز تلقائياً من الـ prompt ويسحب إعداداته الكاملة ويحفظها في ملف نسخة احتياطية باسمه (مثل config_R1.txt).",
    pageRef: 52,
  },
];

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

/**
 * Smart Cisco / Bash / RouterOS / Python command normalizer & grader for command drills & practical exams.
 * Strips device prompts (e.g. R1(config-if)#, SW1#, C:\>, $), expands common Cisco IOS abbreviations,
 * and checks required command tokens cleanly.
 */
export function normalizeCliLine(line: string): string {
  return line
    .trim()
    .replace(/^(?:[A-Za-z0-9_-]+(?:\([a-zA-Z0-9_-]+\))?[#>]|C:\\>|[$])\s*/i, "")
    .replace(/\s+/g, " ")
    .toLowerCase()
    // Expand common Cisco IOS abbreviations cleanly
    .replace(/^conf\s+t\b/, "configure terminal")
    .replace(/^int\s+/, "interface ")
    .replace(/^sh\s+/, "show ")
    .replace(/\bsw\s+mo\s+ac\b/, "switchport mode access")
    .replace(/\bsw\s+port-sec(?:urity)?\b/, "switchport port-security")
    .replace(/^sw\s+/, "switchport ")
    .replace(/\bport-sec\b/, "port-security")
    .replace(/^no\s+sh\b/, "no shutdown")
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
        (cleanedUser.length >= 5 && coreTarget.includes(cleanedUser) && cleanedUser.split(" ").length >= Math.max(1, coreTarget.split(" ").length - 1)))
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
    return { correct: true, feedbackAr: "ممتاز! write memory أو copy running-config startup-config الاتنين صح ✅" };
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
    return { correct: true, feedbackAr: "صح جداً! كتبت الصيغة الأساسية للأمر بشكل سليم ✅" };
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
