import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { runServerTutorOffline } from "@/lib/rag";

const STRICT_SYSTEM_INSTRUCTION = `أنت مدرس شاطر وصبور لطلاب الصف الثالث بمدارس WE للتكنولوجيا التطبيقية.
قواعد صارمة لازم تلتزم بيها 100%:
1. جاوب فقط وحصرياً من "نصوص الدروس والكتاب المرفقة" تحت. ممنوع تماماً تجيب أي معلومة من برا الكتاب أو تألّف تفاصيل مش موجودة في النصوص.
2. لا تنسخ نص الكتاب كما هو أبداً — اشرح الدرس أو المفهوم بأسلوبك البسيط باللهجة المصرية الهادية، مع الحفاظ على كل المصطلحات التقنية والقوانين والأوامر الإنجليزية زي ما هي في الكتاب.
3. نظّم الإجابة في نقاط واضحة وقصيرة، واذكر رقم الوحدة ورقم الصفحة لكل معلومة (مثلاً: Unit 18 - صفحة 12).
4. لو سؤال الطالب مش موجود في نصوص الكتاب المرفقة، قول بوضوح وأمانة: "النقطة دي مش موجودة في كتب المنهج المتاحة حالياً" وماتألفش إجابة.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = String(body?.question || "").trim();
    const subjectId = body?.subjectId ? String(body.subjectId) : undefined;
    const currentLessonId = body?.currentLessonId
      ? String(body.currentLessonId)
      : undefined;
    const currentUnitId = body?.currentUnitId
      ? String(body.currentUnitId)
      : undefined;
    const previousTopic = body?.previousTopic
      ? String(body.previousTopic)
      : undefined;
    const rawTrack = body?.track ? String(body.track) : undefined;
    const track =
      rawTrack === "networks" || rawTrack === "programming" || rawTrack === "telecom"
        ? rawTrack
        : undefined;
    const clientApiKey = body?.apiKey ? String(body.apiKey).trim() : "";
    const activeExam = body?.activeExam || undefined;
    const examVariantNonce =
      typeof body?.examVariantNonce === "number" ? body.examVariantNonce : undefined;

    if (!question) {
      return NextResponse.json(
        { error: "من فضلك اكتب سؤالك الأول." },
        { status: 400 }
      );
    }

    const offline = runServerTutorOffline({
      question,
      subjectId,
      track,
      previousTopic,
      currentLessonId,
      currentUnitId,
      activeExam,
      examVariantNonce,
    });
    const sources = offline.sources;
    const apiKey = clientApiKey || process.env.GEMINI_API_KEY || "";

    // Always return structured practical labs / generated exams immediately (with SVG topology & exam state!)
    if (offline.generatedExam || offline.topology || !apiKey) {
      return NextResponse.json({
        mode: "offline",
        answer: offline.answer,
        resolvedTopic: offline.resolvedTopic,
        topology: offline.topology,
        addressingTable: offline.addressingTable,
        generatedExam: offline.generatedExam,
        sources,
      });
    }

    if (sources.length === 0) {
      return NextResponse.json({
        mode: "gemini",
        answer: offline.answer,
        sources: [],
      });
    }

    const contextBlock = [
      `ملخص منظم من الدروس المطابقة:\n${offline.answer}`,
      ...sources.map((s, idx) => {
        const parts = [
          `[المصدر ${idx + 1} | Unit ${s.unitNumber}${s.page ? ` | صفحة ${s.page}` : ""} | ${s.title}]`,
        ];
        if (s.excerptAr) parts.push(`الشرح العربي من الدرس:\n${s.excerptAr}`);
        if (s.excerptEn) parts.push(`النص الإنجليزي من الكتاب:\n${s.excerptEn}`);
        return parts.join("\n");
      }),
    ].join("\n\n---\n\n");

    const prompt = `سؤال الطالب: ${question}\n\nنصوص الدروس والكتاب المرفقة (المرجع الوحيد المسموح به):\n${contextBlock}`;

    try {
      const ai = new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: STRICT_SYSTEM_INSTRUCTION,
        input: prompt,
        store: false,
      });

      const answer = interaction.output_text?.trim() || offline.answer;

      return NextResponse.json({
        mode: "gemini",
        answer,
        resolvedTopic: offline.resolvedTopic,
        sources,
      });
    } catch (geminiErr) {
      const errMsg =
        geminiErr instanceof Error ? geminiErr.message : "Gemini error";
      return NextResponse.json({
        mode: "offline_fallback",
        warning: `مفتاح Gemini API رجّع خطأ (${errMsg.slice(0, 90)})، فعرضنالك الإجابة مباشرة من محرك البحث المجاني الأوفلاين في الدروس.`,
        answer: offline.answer,
        resolvedTopic: offline.resolvedTopic,
        sources,
      });
    }
  } catch {
    return NextResponse.json(
      { error: "حصل خطأ غير متوقع أثناء البحث في المنهج." },
      { status: 500 }
    );
  }
}
