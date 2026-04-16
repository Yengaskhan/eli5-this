import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { text, level } = await request.json();

    if (!text || !level) {
      return NextResponse.json(
        { error: "Missing text or level" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === "your-api-key-here") {
      return NextResponse.json(
        { error: "Anthropic API key not configured" },
        { status: 500 }
      );
    }

    const levelMap: Record<string, string> = {
      "5": "Like I am 5",
      "12": "Like I am 12",
      dog: "Like I am a Golden Retriever",
    };

    const levelLabel = levelMap[level] || "Like I am 5";

    const systemPrompt = `Rewrite this text at the selected comprehension level. If "Like I am 5": use simple words, short sentences, and fun analogies a kindergartner would understand. Compare things to toys, animals, snacks, and playground dynamics. If "Like I am 12": explain clearly but allow some complexity, use pop culture references and school analogies. If "Like I am a Golden Retriever": rewrite everything in terms of walks, treats, squirrels, belly rubs, and naps. This option should be hilarious. Keep the same information just change the delivery.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Rewrite this "${levelLabel}":\n\n${text}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Anthropic API error:", errorData);
      return NextResponse.json(
        { error: "Failed to simplify text. Please try again." },
        { status: response.status }
      );
    }

    const data = await response.json();
    const simplified =
      data.content?.[0]?.text || "Could not simplify the text.";

    return NextResponse.json({ simplified });
  } catch (error) {
    console.error("Simplify error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
