import {
  buildChatSystemPrompt,
  getGeminiClient,
  GEMINI_MODEL,
  type AppContext,
} from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const {
    messages,
    context,
  }: {
    messages: Array<{ role: "user" | "assistant"; content: string }>;
    context: AppContext;
  } = await req.json();

  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction: buildChatSystemPrompt(context),
  });

  // Gemini expects alternating user/model roles. Map and drop the final user msg
  // so we can send it via sendMessageStream.
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const lastMessage = messages[messages.length - 1]?.content ?? "";

  const chat = model.startChat({ history });

  const result = await chat.sendMessageStream(lastMessage);

  const readableStream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err) {
        console.error("Gemini streaming error:", err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readableStream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
