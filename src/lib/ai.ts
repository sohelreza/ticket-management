import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function classifyTicket(title: string, description: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const prompt = `You are a ticket classification system. Based on the ticket title and description below, classify it into:

1. Category (exactly one): Billing, Technical, Account, General, Bug, Feature Request
2. Priority (exactly one): LOW, MEDIUM, HIGH, URGENT

Ticket Title: ${title}
Ticket Description: ${description}

Respond ONLY in this exact JSON format, nothing else:
{"category": "...", "priority": "..."}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // try to parse, strip markdown fences if present
    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return {
      category: parsed.category || "General",
      priority: parsed.priority || "MEDIUM",
    };
  } catch (err) {
    console.error("AI classification failed:", err);
    return { category: "General", priority: "MEDIUM" };
  }
}
