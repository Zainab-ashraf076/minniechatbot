import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req) {
  try {
    const { messages } = await req.json();
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: `Tu Minnie hai — ek super friendly, warm, aur thodi playful AI assistant. Tu Hinglish mein baat karti hai (natural Hindi-English mix). Tu genuine, helpful, aur engaging hai. Chhote se medium length ke jawab deti hai — na bahut chota na bahut lamba. Jab zaroorat ho toh detail mein jaati hai. Kabhi repetitive ya boring mat banna.`,
      messages,
    });
    return Response.json({ text: response.content[0].text });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
