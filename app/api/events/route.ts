import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from "@/lib/supabase";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const SYSTEM_PROMPT = `You are an expert corporate event planner. Respond ONLY with a valid JSON object, no markdown, no explanation.

{
  "venue_name": "Specific venue name",
  "location": "City, State/Country",
  "estimated_cost": "$X,XXX - $X,XXX",
  "why_it_fits": "2-3 sentence explanation",
  "headcount": <number or null>,
  "duration": "X days or null",
  "budget": "$X,XXX or null",
  "highlights": ["feature 1", "feature 2", "feature 3"],
  "venue_type": "Mountain Lodge / Beach Resort / City Hotel / etc"
}`;

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();

    if (!query || typeof query !== "string" || query.trim().length < 5) {
      return NextResponse.json(
        { error: "Please provide a valid event description." },
        { status: 400 },
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(
      `${SYSTEM_PROMPT}\n\nEvent request: "${query.trim()}"`,
    );
    const rawText = result.response.text().trim();
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "AI returned unexpected format. Please try again." },
        { status: 500 },
      );
    }

    const { data, error } = await supabase
      .from("event_searches")
      .insert({
        user_query: query.trim(),
        venue_name: parsed.venue_name,
        location: parsed.location,
        estimated_cost: parsed.estimated_cost,
        why_it_fits: parsed.why_it_fits,
        headcount: parsed.headcount ?? null,
        duration: parsed.duration ?? null,
        budget: parsed.budget ?? null,
        highlights: parsed.highlights ?? [],
        venue_type: parsed.venue_type ?? null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({
        ...parsed,
        id: null,
        created_at: new Date().toISOString(),
        user_query: query,
      });
    }

    return NextResponse.json({ ...parsed, ...data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
