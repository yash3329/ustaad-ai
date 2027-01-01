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

### 3. Ask by voice or by typing
Tap the **mic** button and speak. Or type your question.

Try asking:
- "Sparks from switch"
- "Gas smell under sink"
- "Battery terminal loose"
- "MCB keeps tripping"

Ustaad answers in short, safe steps. Tap **Read aloud** to hear the answer.

### 4. Switch language any time
Use the buttons in the top bar: **EN · हिंदी · తెలుగు**.

Everything changes at once — menus, buttons, scan results and chat answers. Even old chat replies change with you.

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
public/fonts            Nothing-style fonts (NType82, Ndot, LetteraMono)
public/images           Hero, campaign and 3 demo photos
src/App.tsx             Joins all parts together
src/index.css           Colors, fonts and layout
src/components/         Header, hero, demos, scanner, chat, footer
src/data/i18n.ts        English, Hindi and Telugu words
src/data/presets.ts     The 3 one-tap demo cases
src/utils/scanner.ts    On-device photo check
src/utils/assistant.ts  On-device question answers
src/utils/speech.ts     Browser mic and speaker helpers
server.ts               Simple web server
```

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

Voice input and voice output use your browser's built-in speech tools. If your browser does not support them, typing still works perfectly.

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
