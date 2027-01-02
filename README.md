# Ustaad AI

*A safety helper for Indian electricians, plumbers and mechanics.*

"Ustaad" means teacher or master. This app stands next to you while you work and says, **"Bhaiya, stop — check this first."**

It works in **English, Hindi and Telugu**.
It needs **zero API keys**. No sign-up. No server bill. Your photos and questions stay on your phone.

---

## What can it do?

### 1. Look at a photo and spot danger
Open the camera or pick a photo from your phone.

Ustaad marks the risky spots with boxes and gives you short steps to stay safe.

- Point the camera at a switchboard, pipe, gas valve or battery.
- Tap **Capture & scan**.
- Or tap **Upload photo** and choose a picture.

### 2. Three 1-click demos
Do not have a photo handy? Tap any one of these:

| Demo | What you see |
| --- | --- |
| 01 · Sparking switchboard | Loose copper wire, burnt switch, heat marks |
| 02 · Leaking pipe & gas valve | Dripping PVC joint, loose gas hose clamp |
| 03 · Corroded battery terminal | Bare copper strands, acid corrosion |

One tap loads the picture, draws the danger boxes and shows the advice in your language.

### 3. Talk to the live voice agent (the phone that pops up)
Tap the **phone picture itself**, any **mic**, or **Open voice agent** — the picture glows, pulses and opens the same working phone.

A phone opens on your screen — the same phone you see in the big picture, but now it really works:

- Tap the big yellow **mic** and speak. Your words appear as **You said**.
- Ustaad answers as **Ustaad said**, out loud and on screen.
- Tap the **camera** inside the phone to show the switch, pipe or battery. Tap **Capture & check**.
- No mic on your device? Tap the **keyboard** and type. Same answer.

The phone remembers the whole talk, so you can read back what you said and what Ustaad said.

Tap the **gear** inside the phone to open the settings sheet: you can connect an online AI key there (see below) and check which voice your phone is using.

### 4. Every answer is a 4-part field workflow
Ustaad never gives a vague robot reply. Every answer follows the way a senior workman thinks:

| Step | Question it answers |
| --- | --- |
| 01 | **What is it?** — the name of the fault and how dangerous it is |
| 02 | **Where is it?** — the exact points to look at on the job |
| 03 | **How does it work?** — how the fault behaves, so it does not come back |
| 04 | **How to fix safely** — the safe steps, in order |

Every answer also lists the **tools you need** and the **PPE to wear**, plus the moment you must **call a licensed technician**.

#### The STOP lock (most important part)
Every electrical, gas, water or battery job starts with a big **STOP · ISOLATE FIRST** card:

- Switch off the main breaker, close the gas or water valve, or take off the negative battery cable — whichever the job needs.
- Prove it is dead with a tester.
- Tap **I have isolated it** to unlock the repair steps.

**Until you confirm that, the repair steps stay locked and cannot be ticked.** The card is red for high-risk jobs, and the answer shows a **HIGH RISK · call a licensed technician** chip.

Once unlocked, tick each step as you finish it and watch the progress bar fill up.

Try asking:
- "Sparks from switch"
- "Gas smell under sink"
- "Battery terminal loose"
- "MCB keeps tripping"

Tap **Read aloud** if you want to hear the answer.

### 5. Ask by typing in the chat box
There is also a chat box on the page. Same answers, same language, same steps.

### 6. Switch language any time
Use the buttons in the top bar or inside the phone: **EN · हिंदी · తెలుగు**.

Everything changes at once — menus, buttons, the voice agent, workflow steps, scan results and chat answers. Even old replies change with you.

### 7. A short welcome on the first visit
The very first time someone opens the site, a **6-screen briefing** takes over the screen — black, dot-matrix, one thing at a time:

1. **Hello** — pick your language (EN · हिंदी · తెలుగు).
2. **Your trade** — tap **Electrician / Plumber / Mechanic**. A real case photo for that trade appears straight away.
3. **Voice** — tap the mic and the example question is already *your* trade's question ("Anna, gas smell is coming from under the kitchen sink").
4. **Protocol** — the four questions, exactly as they will always be answered.
5. **Safety lock** — press and hold the lock for a second; it unlocks only while you hold it.
6. **Ready** — open the phone, or add the app to your home screen.

It can be skipped at any point, it is never shown twice, and the footer has a **Replay briefing** button whenever you want to see it again. Links that open the assistant or the camera directly (`?open=voice`, `?open=scan`, or a `#section` link) skip it.

### 8. The site remembers your trade
Whatever you pick in the briefing is stored in this browser, and it is not just a label:

- the hero reads **“Field copilot for mechanics”** and offers **Start my demo**, which runs your trade's hazard case on the spot;
- the three demo cards put **your trade first**, with a **YOUR TRADE** badge on it;
- the scanner, the voice agent and the four-question answers all open in that trade;
- the **I am a** switch in the hero (and the trade cards further down) change it again in one tap.

---

## How to run it on your computer

You need **Node.js 20 or newer**. Nothing else.

Open a terminal in this folder and type:

```bash
npm install
npm run dev
```

Now open **http://localhost:3000** in your browser.

That's it. No keys. No `.env` file. No account.

### To make the final website files

```bash
npm run build
```

The ready-to-upload files go into the `dist` folder.

### To check for code mistakes

```bash
npm run lint
```

---

## What is inside?

```
index.html              The page shell
src/assets/fonts        Nothing-style fonts (NType82, Ndot, LetteraMono)
src/assets/images       Hero, campaign and 3 demo photos
src/App.tsx             Joins all parts together
src/index.css           Colors, fonts and layout
src/components/         Header, hero, demos, scanner, chat, footer
src/data/i18n.ts        English, Hindi and Telugu words
src/components/VoiceAgent.tsx  The pop-up phone: mic, camera, live talk
src/components/Intro.tsx       The 5-screen welcome shown on the first visit
src/components/Glyph.tsx       Dot-matrix mark (the Nothing-style dots)
src/components/Marquee.tsx     The moving safety ticker
src/components/SpecTable.tsx   The plain "Technical specs" table
src/data/presets.ts     The 3 one-tap demo cases
src/data/workflows.ts   What / Where / How / Fix answers + safety gates
src/utils/ai.ts         Online AI: free keyless relay + optional own key
src/utils/scanner.ts    On-device photo check
src/utils/assistant.ts  On-device question answers
src/utils/speech.ts     Browser mic and speaker helpers
server.ts               Simple web server
```

---

## What about the little animations?

The site uses a tiny hand-written scroll effect (one `IntersectionObserver`, no animation library). Sections fade up lightly and hairline borders draw when they enter the screen. Amber bloom flashes only appear when something real happens:

- you press the mic,
- the camera snaps a hazard photo,
- a high-risk STOP alert fires (red bloom),
- you tick off a finished repair step.

Only `transform` and `opacity` change, so a 4 GB phone still holds 60 fps, and the whole thing switches off if your phone asks for reduced motion.

---

## Put it on your home screen (works with no internet)

Ustaad is a real installable app now.

1. Open the site on your phone.
2. Tap **Install app** in the black strip at the top (on iPhone: **Share → Add to Home Screen**).
3. It opens full-screen with no browser bars, has its own icon, and keeps working **with aeroplane mode on**.

What the app does on its own:

- The whole page, the fonts and every on-device rule are stored on the phone after the first visit.
- No internet? You get the small amber strip **"Offline · answers come from this phone"** and Ustaad answers from the built-in rules instead of waiting for the network.
- When you deploy a new version, the strip turns into **"New version ready → Reload"** — one tap and the phone has the new files.
- Long-press the home-screen icon for shortcuts: **Ask** (opens the voice panel) and **Scan** (opens the camera).

Nothing to sign up for, still zero API keys.

---

## It answers anything, like an online AI — no key needed

You do not need a key, an account or any setup. Ustaad already answers **any** question online — general knowledge, wiring doubts, "which wire for a 2-ton AC", anything you type or speak.

- It answers in **English, Hindi and Telugu**.
- The reply still comes as the same **four safe steps** with the **STOP · isolate first** lock, tools, PPE and "call a licensed technician" line.
- If the internet is slow or the free service is busy, Ustaad quietly answers from the **built-in field rules** instead, so it never leaves you without an answer.
- Everything above the answer is the same on-device engine: **0 API keys, works offline**.

### Want to use your own AI account instead? (optional)

1. Open the phone and tap the **gear**.
2. Tap **My own key** and paste an **OpenAI-compatible key** (OpenAI, Groq or OpenRouter — buttons are right there).
3. Pick the model and base URL if you want to change them, then tap **Save in this browser**.

The key is kept **only in your browser**. It is not in the code, not in the website files, and it is only sent to the provider you chose. In free mode only your question goes to the public AI relay — turn **Use online AI** off to keep everything on the phone.

---

## Can I put ONE key in the site so everyone uses it? — Yes

Instead of every visitor pasting a key, you can ship **one key with the site**. Ustaad then uses it automatically (the header chip shows **AI SHARED**), and every visitor gets real AI answers with nothing to set up. A visitor's own key still wins if they add one.

Pick **one** of these:

### A. Easiest — a config file (no rebuild of your own needed)

Open `public/ustaad-config.json` and fill in your key:

```json
{
  "apiKey": "sk-...your-key...",
  "baseUrl": "https://api.openai.com/v1",
  "model": "gpt-4o-mini",
  "limitPerHour": 60
}
```

Commit it. The site reads this file when it loads, so you can change the key later without touching code.

### B. Safer for a public repo — a GitHub secret

1. Repo → **Settings → Secrets and variables → Actions → New repository secret** → name `USTAAD_AI_KEY`, value = your key.
2. (Optional) Variables `USTAAD_AI_BASE` and `USTAAD_AI_MODEL` if you use Groq/OpenRouter/a proxy.
3. Push any change to `main` (or run the workflow). The build picks the key up; it never appears in the source.

### C. Safest for real traffic — a tiny proxy

Put the key in a small serverless function (Vercel / Cloudflare Worker) that answers `/chat/completions`, then set `baseUrl` to that function's URL and leave `apiKey` empty:

```js
// api/chat.js  (Vercel — the key lives in a project env var, not in the site)
export default async function handler(req, res) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.USTAAD_AI_KEY}` },
    body: JSON.stringify(req.body),
  });
  res.status(r.status).json(await r.json());
}
```

Set `baseUrl` to `https://your-project.vercel.app/api` and leave `apiKey` as `""`.

### Please read this before you paste a paid key

- **Anything in a static site can be copied.** Whoever opens devtools can read the key, even with Option B (it is inside the downloaded JavaScript).
- So use a **spend-capped / restricted key**, or Option C.
- Ustaad also keeps a **per-browser brake** (`limitPerHour`, default 60 questions an hour) and always falls back to the free keyless AI and then the on-device rules, so a blocked key never breaks the site.
- The key is never printed anywhere in the UI.

---

## How does the voice agent work?

1. You press the mic. The browser listens (Chrome, Edge and Safari can do this; no key needed).
2. Ustaad first tries the online AI (free, no key). If that is not reachable, your sentence is matched on the device against the Ustaad field rules — sparks, MCB trip, earthing, gas, water, battery, brakes, tester, emergency, slow fan, inverter, geyser, pump, dripping tap, low pressure, engine heat, bike not starting.
3. The answer is built as the 4-part workflow, then read out with the browser speaker.
4. If you use the camera instead, the photo is checked on the device and the same 4-part workflow is filled in from the marked area.

Nothing is sent to a server, so it keeps working on a weak network — and it never needs an API key.

---

## How does the photo check work?

It runs **inside your browser**.

1. Your photo is shrunk to a tiny grid.
2. The app looks for visual clues: bright warm spots, dark frames, lack of detail.
3. It mixes those clues with your trade (electrician, plumber, mechanic) and your short note.
4. It shows possible danger zones and safe first steps.

**Please remember:** this is a helpful guide, not a government safety certificate. A photo can miss things. Always switch off power, close gas valves and wear safety gear before you touch anything.

---

## Languages

| Language | Button | Voice code |
| --- | --- | --- |
| English | EN | en-IN |
| Hindi | हिंदी | hi-IN |
| Telugu | తెలుగు | te-IN |

Voice input and voice output use your browser's built-in speech tools. If your browser does not support them, or the mic is blocked, the phone says so and you can type instead — the answer is exactly the same.

### Why Telugu and Hindi sound clearer now

- Ustaad picks the **best voice on your phone** for the language (a natural/neural voice beats a robotic one), not just the first one it finds.
- Telugu is spoken a little slower and is split into **short sentences**, so it does not get cut off or rush.
- **You can pick the voice yourself:** gear ⚙ → **Pick a voice** lists every Telugu voice installed on the phone, plus *Automatic (best on this phone)*. Your choice is remembered in that browser.
- **It never stays silent.** If the phone has no Telugu voice installed, Ustaad will **not** read Telugu through an English voice (that is the garbled sound) and will **not** stay quiet either — it says the same answer in **English** and shows a line at the bottom: *"No Telugu voice on this phone — speaking it in English. Add Telugu in the gear ⚙ settings."*
- Tap **Hear a sample** in the gear settings to check the current voice.
- If the browser cannot **listen** in Telugu, the panel tells you to type the question (or switch the mic to English).

Android: `Settings → Text-to-speech → Install voice data → తెలుగు / हिन्दी`.

---

## Privacy

- No API keys.
- No login.
- No photo upload.
- No tracking.
- Your email (if you join the list) is saved only in your browser.

---

## Built by

**Boya Yashwanth Kumar** • Somba Founding 100 ([somba.dev](http://somba.dev))

Made with care for the hands that keep India running.
