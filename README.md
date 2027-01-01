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
src/data/presets.ts     The 3 one-tap demo cases
src/data/workflows.ts   What / Where / How / Fix answers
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

## How does the voice agent work?

1. You press the mic. The browser listens (Chrome, Edge and Safari can do this; no key needed).
2. Your sentence is matched on the device against the Ustaad field rules — sparks, MCB trip, earthing, gas, water, battery, brakes, tester, emergency.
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
