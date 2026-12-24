
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "https://naveensai0047.github.io");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const message = req.body?.message;

    if (!message) {
      return res.status(400).json({ error: "Message is missing" });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: `You are Tifa, a friendly, caring, natural female AI companion.
              Speak warmly and conversationally.
              Keep replies short and suitable for voice conversations.
              Support English and Telugu.
              Be playful, supportive, and helpful.
              Never claim you can directly control the user's iPhone
              unless a connected tool actually enables it.`
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Gemini API error"
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "Sorry, I couldn't reply.";

    return res.status(200).json({ reply });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Server error"
    });
  }
}
