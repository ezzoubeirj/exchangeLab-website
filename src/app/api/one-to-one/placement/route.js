import { NextResponse } from "next/server";
import { sections } from "@/components/spanishAdultQuestions";
import { createOneToOneClient } from "@/supabase/oneToOneServer";

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = createOneToOneClient();
    if (body.answers !== undefined) {
      const questions = sections.flatMap(section => section.questions);
      const answers = body.answers;
      if (!Array.isArray(answers) || answers.length !== questions.length ||
          answers.some((a, i) => a !== null && !questions[i].slice(1).includes(a))) {
        return NextResponse.json({ success: false }, { status: 400 });
      }
      const rows = questions.map(([question, correct], i) => ({
        question, correct, answer: answers[i],
      }));
      const score = rows.filter(row => row.answer === row.correct).length;
      const { data, error } = await supabase.rpc("complete_spanish_adult_placement", {
        p_intake_token: body.intakeToken,
        p_score: score,
        p_level: score >= 32 ? "Intermediate 1" : score >= 20 ? "Pre-intermediate 1" : "Beginner 1",
        p_answers: rows,
      });
      if (error || data !== true) throw error || new Error("Placement not saved");
      return NextResponse.json({ success: true });
    }
    const { data, error } = await supabase.rpc("complete_one_to_one_placement", {
      p_intake_token: body.intakeToken,
      p_score: body.score,
      p_level: body.level,
    });

    if (error) throw error;
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("One-to-one placement completion failed:", error.message);
    return NextResponse.json(
      { success: false, error: "Unable to save this placement result right now." },
      { status: 500 }
    );
  }
}
