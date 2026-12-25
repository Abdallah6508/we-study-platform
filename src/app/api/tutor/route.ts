import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildOfflineAnswer, searchCurriculum } from "@/lib/rag";

const STRICT_SYSTEM_INSTRUCTION = `أنت مساعد مذاكرة ذكي لطلاب مدارس WE للتكنولوجيا التطبيقية.
قواعد صارمة لازم تلتزم بيها 100%:
1. جاوب فقط وحصرياً من "نصوص الكتاب المرفقة" تحت. ممنوع تماماً تجيب أي معلومة من برا الكتاب أو تألّف تفاصيل مش موجودة في النصوص.
2. اشرح الإجابة باللهجة المصرية البسيطة والهادية والواضحة جداً للطالب، مع الحفاظ على كل المصطلحات التقنية والأوامر بالإنجليزي زي ما هي في الكتاب.
3. نظّم الإجابة في نقاط واضحة وقصيرة، واذكر رقم الوحدة ورقم الصفحة لكل معلومة (مثلاً: Unit 18 - صفحة 12).
4. لو سؤال الطالب مش موجود في نصوص الكتاب المرفقة، قول بوضوح وأمانة: "النقطة دي مش موجودة في كتب المنهج المتاحة حالياً" وماتألفش إجابة.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = String(body?.question || "").trim();
    const subjectId = body?.subjectId ? String(body.subjectId) : undefined;
    const rawTrack = body?.track ? String(body.track) : undefined;
    const track =
      rawTrack === "networks" || rawTrack === "programming" || rawTrack === "telecom"
        ? rawTrack
        : undefined;
    const clientApiKey = body?.apiKey ? String(body.apiKey).trim() : "";

    if (!question) {
      return NextResponse.json(
        { error: "من فضلك اكتب سؤالك الأول." },
        { status: 400 }
      );
    }

    const sources = searchCurriculum(question, subjectId, 6, track);
    const apiKey = clientApiKey || process.env.GEMINI_API_KEY || "";

    // If no Gemini key is configured, immediately return the 100% free offline RAG answer
    if (!apiKey) {
      return NextResponse.json({
        mode: "offline",
        answer: buildOfflineAnswer(question, sources),
        sources: sources.map((s) => ({
          id: s.id,
          subjectId: s.subjectId,
          unitNumber: s.unitNumber,
          unitId: s.unitId,
          unitTitleAr: s.unitTitleAr,
          lessonId: s.lessonId,
          lessonTitleAr: s.lessonTitleAr,
          page: s.page,
          title: s.title,
          sourceType: s.sourceType,
        })),
      });
    }

    if (sources.length === 0) {
      return NextResponse.json({
        mode: "gemini",
        answer:
          "النقطة دي مش لاقيها في كتب المنهج المتاحة حالياً. جرّب تكتب المصطلح بالإنجليزي زي ما هو في الكتاب أو تحدد اسم الوحدة أو الدرس.",
        sources: [],
      });
    }

    const contextBlock = sources
      .map((s, idx) => {
        const parts = [
          `[المصدر ${idx + 1} | Unit ${s.unitNumber} (${s.unitTitleEn})${s.page ? ` | صفحة ${s.page}` : ""} | ${s.title}]`,
        ];
        if (s.excerptAr) parts.push(`الشرح العربي من الكتاب:\n${s.excerptAr}`);
        if (s.excerptEn) parts.push(`النص الإنجليزي من الكتاب:\n${s.excerptEn}`);
        return parts.join("\n");
      })
      .join("\n\n---\n\n");

    const prompt = `سؤال الطالب: ${question}\n\nنصوص الكتاب المرفقة (المرجع الوحيد المسموح به):\n${contextBlock}`;

    try {
      const ai = new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: STRICT_SYSTEM_INSTRUCTION,
        input: prompt,
        store: false,
      });

      const answer =
        interaction.output_text?.trim() || buildOfflineAnswer(question, sources);

      return NextResponse.json({
        mode: "gemini",
        answer,
        sources: sources.map((s) => ({
          id: s.id,
          subjectId: s.subjectId,
          unitNumber: s.unitNumber,
          unitId: s.unitId,
          unitTitleAr: s.unitTitleAr,
          lessonId: s.lessonId,
          lessonTitleAr: s.lessonTitleAr,
          page: s.page,
          title: s.title,
          sourceType: s.sourceType,
        })),
      });
    } catch (geminiErr) {
      const errMsg =
        geminiErr instanceof Error ? geminiErr.message : "Gemini error";
      return NextResponse.json({
        mode: "offline_fallback",
        warning: `مفتاح Gemini API رجّع خطأ (${errMsg.slice(0, 90)})، فعرضنالك الإجابة مباشرة من محرك البحث المجاني الأوفلاين في الكتب.`,
        answer: buildOfflineAnswer(question, sources),
        sources: sources.map((s) => ({
          id: s.id,
          subjectId: s.subjectId,
          unitNumber: s.unitNumber,
          unitId: s.unitId,
          unitTitleAr: s.unitTitleAr,
          lessonId: s.lessonId,
          lessonTitleAr: s.lessonTitleAr,
          page: s.page,
          title: s.title,
          sourceType: s.sourceType,
        })),
      });
    }
  } catch {
    return NextResponse.json(
      { error: "حصل خطأ غير متوقع أثناء البحث في المنهج." },
      { status: 500 }
    );
  }
}
