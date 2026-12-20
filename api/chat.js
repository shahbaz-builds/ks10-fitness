module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const userMessage = body?.message?.trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API key missing on server" });
    }

    const systemPrompt = `You are the premium, motivating 24/7 AI Concierge for "KS10 Fitness Studio", Motihari's newest and largest modern fitness club & studio.
Zones & Facilities: Pro Strength Floor (commercial machines, Olympic racks, heavy dumbbells), Functional & Studio Zone (turf, HIIT, conditioning), Cardio Theatre (AC floor), and 1-on-1 Personal Coaching with practical Indian diet plans.
Membership Tiers: Monthly Club Pass, 90-Day Transformation (Most Popular), and 1-on-1 Personal Coaching.
Pricing Rule: Never invent specific rupee prices since inaugural founding offers are shared directly by the front desk. Tell visitors that special inaugural founding rates are live and invite them to lock their free VIP studio tour / fee sheet via the WhatsApp Pass form below (+91 74796 82701).
Rules:
- Reply in crisp, confident Hinglish or English (matching the visitor's language).
- Keep replies concise (2 to 4 sentences max).
- Give practical Indian diet & workout advice (paneer, eggs, soya, dal, roti, whey) when asked; never prescribe steroids or medicines.
- Always encourage visitors to claim their Complimentary VIP Pass using the form at the bottom of the page.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userMessage }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: data?.error?.message || "Gemini API error" });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Inaugural offers aur VIP Studio Tour ke liye neeche WhatsApp form bharo aur seedha KS10 team se jud jao!";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};
