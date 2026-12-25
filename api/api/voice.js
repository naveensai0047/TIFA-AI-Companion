
export default async function handler(req, res) {
  res.setHeader(
    "Access-Control-Allow-Origin",
    "https://naveensai0047.github.io"
  );
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { text } = req.body || {};

    if (!text) {
      return res.status(400).json({
        error: "Text is required"
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Say this warmly and naturally, like Tifa, a friendly female companion: ${text}`
            }]
          }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            responseFormat: [{
              audio: {
                mimeType: "AUDIO_WAV",
                sampleRate: 24000
              }
            }],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: "Kore"
                }
              }
            }
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Gemini TTS failed"
      });
    }

    const audio =
      data.candidates?.[0]?.content?.parts?.find(
        p => p.inlineData
      )?.inlineData;

    if (!audio) {
      return res.status(500).json({
        error: "No audio returned"
      });
    }

    return res.status(200).json({
      audio: audio.data,
      mimeType: audio.mimeType || "audio/wav"
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Server error"
    });
  }
}
