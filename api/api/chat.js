
export default async function handler(req, res) {
res.setHeader("Access-Control-Allow-Origin", "https://naveensai0047.github.io");
res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
res.setHeader("Access-Control-Allow-Headers", "Content-Type");

if (req.method === "OPTIONS") {
  return res.status(200).end();
}
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message required" });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-6.2-sol",
        instructions: `You are Tifa, a warm, friendly, caring AI companion.
Understand and speak English and Telugu, including mixed Telugu-English.
Reply in the language the user uses. Keep replies natural and conversational.
You are a virtual companion, not a human being.`,
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "AI request failed"
      });
    }

    const reply = data.output
      ?.filter(item => item.type === "message")
      ?.flatMap(item => item.content || [])
      ?.filter(item => item.type === "output_text")
      ?.map(item => item.text)
      ?.join("") || "Sorry, I couldn't reply.";

    return res.status(200).json({ reply });

 } catch (error) {
    console.error("Tifa server error:", error);
    return res.status(500).json({
      error: error.message || "Unknown server error"
    });
}
}
