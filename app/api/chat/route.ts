import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a helpful AI assistant for CollabCanvas. Keep answers concise, helpful, and friendly." },
        ...messages
      ],
      // THIS IS THE LINE WE CHANGED 👇
      model: "llama-3.3-70b-versatile", 
      temperature: 0.7,
      max_tokens: 1024,
    });

    const reply = chatCompletion.choices[0]?.message?.content;

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("❌ GROQ CRASH:", error); 
    return NextResponse.json({ error: "Failed to fetch response" }, { status: 500 });
  }
}