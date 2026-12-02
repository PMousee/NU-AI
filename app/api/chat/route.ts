
import { ApiError, GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key belum dikonfigurasi." },
        { status: 500 }
      );
    }

    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages tidak valid." },
        { status: 400 }
      );
    }

    const conversation = messages
      .filter(
        (m: { role: string; content: string }) =>
          ["user", "assistant"].includes(m.role) &&
          typeof m.content === "string"
      )
      .slice(-12)
      .map((m: { role: string; content: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content.slice(0, 4000) }],
      }));

    const ai = new GoogleGenAI({
      apiKey,
    });

    const stream = await ai.models.generateContentStream({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      contents: conversation,
      config: {
        systemInstruction:
          "You are AI Nexus, a helpful AI assistant. Answer clearly and concisely. Use the same language as the user.",
        maxOutputTokens: 600,
      },
    });

    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.text;

            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }

          controller.close();
        } catch (error) {
          console.error("STREAM ERROR:", error);

          controller.enqueue(
            encoder.encode("\n\n[AI response interrupted]")
          );

          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });

    } catch (error) {
        console.error("GEMINI API ERROR:", error);

        if (error instanceof ApiError && error.status === 503) {
            return NextResponse.json(
                {
                    error:
                        "Layanan Gemini sedang sibuk. Silakan coba lagi beberapa saat.",
                },
                {
                    status: 503,
                    headers: {
                        "Retry-After": "5",
                    },
                }
            );
        }

        const message =
            error instanceof Error
            ? error.message
            : "Unknown server error";

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}
