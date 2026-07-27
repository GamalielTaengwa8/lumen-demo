# LUMEN — Biomedical Carousel Demo

Upload or photograph a medical file → OpenAI reads it → an animated, plain-language
carousel appears. Each slide can generate a **conceptual** illustration on demand.

Educational only. Not a medical device, not a diagnosis.

---

## What you need
- Node.js 18+ (`node -v` to check)
- An OpenAI API key
- A free Vercel account (for the public URL)

---

## Platform 1 — OpenAI (get the key + turn on images)
1. Go to **platform.openai.com/api-keys** → **Create new secret key** → copy it.
2. Add a little credit under **Settings → Billing** (a demo costs cents).
3. **Turn on image generation:** Settings → **Organization → General → Verify Organization**.
   Image slides use `gpt-image-2`, which needs this one-time verification. (The rest of the
   app works without it — you just won't get illustrations.)
4. *(Recommended)* Set a hard cap under **Settings → Limits → Monthly budget**, e.g. $10,
   so a public link can't run up a surprise bill.

## Run it locally (2 minutes)
```bash
cd lumen-demo
npm install
cp .env.local.example .env.local     # then paste your key into .env.local
npm run dev
```
Open http://localhost:3000 and upload a sample lab report or scan.

## Platform 2 — Vercel (get the public demo URL)
1. Push this folder to a new GitHub repo.
2. Go to **vercel.com → Add New → Project → Import** your repo.
3. Under **Environment Variables**, add:  `OPENAI_API_KEY = your-key`
4. **Deploy.** You get a public `https://…vercel.app` link — camera and all
   (HTTPS is what lets the live camera work).

---

## Where things live (if you want to tweak)
- `app/page.js` — the whole UI. Colors are in the `C` object near the top.
- `app/api/analyze/route.js` — reads the file with `gpt-5`; the medical prompt/quality lives here.
- `app/api/illustrate/route.js` — makes the conceptual image with `gpt-image-2`.
  The safety wrapper (`STYLE`) forces educational diagrams, never realistic renders of a real person.

## Cost, roughly
- One analysis (`gpt-5` vision): a few cents.
- One illustration (`gpt-image-2`, quality "low"): about 1–2 cents. Raise `quality`
  to "medium"/"high" in the illustrate route for sharper images (and higher cost).

## Notes
- Images (PNG/JPG/live capture) are the most reliable input. PDFs are passed as file
  input to `gpt-5`; if your account rejects that, upload an image of the page instead.
- Keep the "not a diagnosis" line visible if you show this to real people.
