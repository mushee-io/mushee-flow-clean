import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

type Action = "summarize" | "rewrite" | "generate";

function buildInstruction(action: Action, prompt: string) {
  const instructions: Record<Action, string> = {
    summarize: "Summarize the user's text clearly and simply. Use concise language.",
    rewrite: "Rewrite the user's text so it sounds clearer, stronger, and more polished.",
    generate: "Generate a strong response to the user's prompt. Keep it useful and well-structured.",
  };

  return `${instructions[action] || instructions.generate}\n\nUser input:\n${prompt}`;
}

function demoSettlement(amount: number, wallet?: string) {
  return {
    mode: process.env.YELLOW_MODE || "demo",
    status: "settled",
    amount,
    asset: "ytest.usd",
    txId: `tx_${Math.random().toString(36).slice(2)}`,
    settledAt: new Date().toISOString(),
    wallet: wallet || "not_connected",
    treasury: process.env.NEXT_PUBLIC_MUSHEE_TREASURY_ADDRESS || "not_set",
  };
}

async function generateWithGemini(prompt: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  if (!apiKey) {
    return [
      "Gemini API key is missing.",
      "Add GEMINI_API_KEY in your local env or Vercel project settings.",
      "The rest of the Mushee Flow demo is working, but live AI is disabled until the key is present.",
    ].join("\n");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });
  const result = await model.generateContent(prompt);

  try {
    const text = result.response.text();
    if (text?.trim()) return text;
  } catch {}

  const fallback = result.response.candidates?.[0]?.content?.parts
    ?.map((part) => ("text" in part ? part.text : ""))
    .filter(Boolean)
    .join("\n")
    .trim();

  return fallback || "No response returned by Gemini.";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || "").trim();
    const action = String(body?.action || "generate") as Action;
    const amount = Number(body?.price || 0);
    const wallet = typeof body?.wallet === "string" ? body.wallet : "";

    if (!prompt) {
      return NextResponse.json({ ok: false, error: "Prompt is required." }, { status: 400 });
    }

    const output = await generateWithGemini(buildInstruction(action, prompt));
    const settlement = demoSettlement(amount, wallet);

    return NextResponse.json({ ok: true, output, settlement });
  } catch (error) {
    console.error("Mushee Flow route error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to run action.",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({ ok: false, error: "Method not allowed. Use POST." }, { status: 405 });
}
