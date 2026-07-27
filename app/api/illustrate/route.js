export const runtime = "nodejs";
export const maxDuration = 60;

// Hard style + safety wrapper. Keeps output to educational diagrams and blocks
// realistic renders of a real person's body, scan, or pathology.
const STYLE =
  "Educational conceptual medical illustration in a clean flat vector style, clearly a labeled diagram and NOT a photograph, NOT a realistic scan, and NOT a depiction of any real person's actual body or pathology. Soft teal and coral palette on a light background, minimal and modern. Subject: ";

export async function POST(req) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({ error: "Server is missing OPENAI_API_KEY." }, { status: 500 });
    }
    const { prompt } = await req.json();
    if (!prompt) return Response.json({ error: "No illustration prompt." }, { status: 400 });

    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-image-2",
        prompt: STYLE + String(prompt).slice(0, 600),
        size: "1024x1024",
        quality: "low", // cheapest tier; raise to "medium"/"high" for sharper output
        n: 1,
      }),
    });

    const data = await r.json();
    if (data.error) {
      return Response.json({ error: data.error.message || "Image error" }, { status: r.status || 502 });
    }
    const item = data?.data?.[0] || {};
    const b64 = item.b64_json || null;
    const url = item.url || null;
    if (!b64 && !url) return Response.json({ error: "No image returned." }, { status: 502 });
    return Response.json({ image: b64, url });
  } catch (err) {
    return Response.json({ error: String(err?.message || err) }, { status: 500 });
  }
}
