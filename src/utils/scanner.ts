import { HazardFinding, Language, LocalizedText, ScanResult, Trade } from '../types';
import { pick } from '../data/i18n';

interface FrameStats {
  brightness: number;
  warmRatio: number;
  darkRatio: number;
  contrast: number;
  hotspot: { x: number; y: number };
}

const DISCLAIMER: LocalizedText = {
  en: 'On-device visual clues only. Not a certified electrical, gas or mechanical inspection. Always isolate power, gas or fuel before touching.',
  hi: 'केवल फ़ोन पर मिलने वाले दृश्य संकेत। यह प्रमाणित जाँच नहीं है। छूने से पहले बिजली, गैस या ईंधन बंद करें।',
  te: 'కేవలం ఫోన్‌లో కనిపించే దృశ్య సూచనలు మాత్రమే. ఇది అధికారిక తనిఖీ కాదు. తాకే ముందు విద్యుత్, గ్యాస్ లేదా ఇంధనాన్ని ఆపండి.',
};

const FIRST_STEP: Record<Trade, LocalizedText> = {
  electrician: {
    en: 'Switch OFF the main breaker and confirm zero voltage with a tester before touching anything.',
    hi: 'किसी भी चीज़ को छूने से पहले मुख्य ब्रेकर बंद करें और टेस्टर से वोल्टेज जाँचें।',
    te: 'ఏదైనా తాకే ముందు మెయిన్ బ్రేకర్ ఆఫ్ చేసి టెస్టర్‌తో వోల్టేజ్ లేదని తనిఖీ చేయండి.',
  },
  plumber: {
    en: 'Close the water or gas supply valve and keep all flames and switches away.',
    hi: 'पानी या गैस का वाल्व बंद करें और आग व स्विच से दूर रहें।',
    te: 'నీటి లేదా గ్యాస్ వాల్వ్ మూయండి, మంట మరియు స్విచ్‌లకు దూరంగా ఉండండి.',
  },
  mechanic: {
    en: 'Switch off the engine and disconnect the negative (–) battery terminal first.',
    hi: 'इंजन बंद करें और पहले बैटरी का नेगेटिव (–) टर्मिनल हटाएँ।',
    te: 'ఇంజన్ ఆపి ముందుగా బ్యాటరీ నెగటివ్ (–) టర్మినల్ తీసేయండి.',
  },
  all: {
    en: 'Stop and isolate power, gas or fuel before you touch the job.',
    hi: 'रुकें और छूने से पहले बिजली, गैस या ईंधन अलग करें।',
    te: 'ఆగండి; తాకే ముందు విద్యుత్, గ్యాస్ లేదా ఇంధనాన్ని వేరు చేయండి.',
  },
};

function readFrameStats(dataUrl: string): Promise<FrameStats | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let brightness = 0;
        let warm = 0;
        let dark = 0;
        let contrast = 0;
        let bestScore = -1;
        let hotspot = { x: 40, y: 40 };
        const pixels = size * size;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          brightness += luma;
          if (luma < 55) dark++;
          if (r > g + 22 && r > b + 30 && luma > 65) warm++;
          contrast += Math.abs(r - g) + Math.abs(g - b);
          const idx = i / 4;
          const cx = idx % size;
          const cy = Math.floor(idx / size);
          // ignore outer 8px border for hotspot search
          if (cx > 8 && cx < size - 8 && cy > 8 && cy < size - 8) {
            const score = (r - b) * 1.4 + (luma > 150 ? 40 : 0) - Math.abs(cx - size / 2) * 0.15;
            if (score > bestScore) {
              bestScore = score;
              hotspot = { x: Math.round((cx / size) * 100), y: Math.round((cy / size) * 100) };
            }
          }
        }

        resolve({
          brightness: brightness / pixels,
          warmRatio: warm / pixels,
          darkRatio: dark / pixels,
          contrast: contrast / pixels,
          hotspot,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function matches(text: string, words: string[]): boolean {
  const lower = text.toLowerCase();
  return words.some((w) => lower.includes(w));
}

function clampBox(x: number, y: number, w = 24, h = 24) {
  return {
    x: Math.max(2, Math.min(100 - w - 2, x - w / 2)),
    y: Math.max(2, Math.min(100 - h - 2, y - h / 2)),
    w,
    h,
  };
}

function generalFindings(trade: Trade, stats: FrameStats | null, notes: string): HazardFinding[] {
  const findings: HazardFinding[] = [];
  const hotspot = stats?.hotspot ?? { x: 52, y: 48 };
  const note = notes.trim();
  const has = (words: string[]) => matches(note, words);

  const sparkWords = ['spark', 'burn', 'char', 'hot', 'smoke', 'fire', 'चिंगारी', 'जल', 'धुआँ', 'स्पार्क', 'స్పార్క్', 'కాలిన', 'మంట', 'వేడి'];
  const leakWords = ['leak', 'drip', 'gas', 'wet', 'pipe', 'लीक', 'गैस', 'पानी', 'टपक', 'లీక్', 'గ్యాస్', 'నీరు', 'పైపు'];
  const electricWords = ['wire', 'switch', 'mcb', 'shock', 'live', 'earth', 'तार', 'स्विच', 'झटका', 'तीग', 'స్విచ్', 'షాక్', 'తీగ'];
  const batteryWords = ['battery', 'terminal', 'corrosion', 'कार', 'बैटरी', 'टर्मिनल', 'బ్యాటరీ', 'టర్మినల్'];

  const warmSignal = !!stats && stats.warmRatio > 0.004;
  const darkSignal = !!stats && stats.brightness < 55;

  if (has(sparkWords) || (warmSignal && (trade === 'electrician' || trade === 'mechanic' || trade === 'all'))) {
    findings.push({
      id: 'vis-heat',
      severity: 'high',
      box: clampBox(hotspot.x, hotspot.y, 26, 24),
      title: {
        en: 'Possible heat / spark area',
        hi: 'संभावित गर्मी या चिंगारी वाली जगह',
        te: 'వేడి లేదా స్పార్క్ ఉండే అవకాశమున్న చోటు',
      },
      detail: {
        en: 'A bright warm patch or your note suggests heat at this spot. Do not touch it while power is on.',
        hi: 'इस जगह गर्म या चमकीला धब्बा है। बिजली चालू रहते इसे हाथ न लगाएँ।',
        te: 'ఈ చోట వేడి లేదా ప్రకాశవంతమైన మచ్చ కనిపిస్తోంది. విద్యుత్ ఉండగా తాకకండి.',
      },
      steps: {
        en: [
          'Isolate the power or fuel source first.',
          'Move closer in good light and re-scan this exact area.',
          'Look for soot, melted insulation or bare copper before starting work.',
        ],
        hi: [
          'पहले बिजली या ईंधन बंद करें।',
          'अच्छी रोशनी में पास जाकर इसी जगह फिर स्कैन करें।',
          'काम शुरू करने से पहले कालिख, पिघला इंसुलेशन या नंगा तांबा देखें।',
        ],
        te: [
          'ముందుగా విద్యుత్ లేదా ఇంధనం ఆపండి.',
          'మంచి వెలుతురులో దగ్గరగా వెళ్లి ఈ చోటును మళ్లీ స్కాన్ చేయండి.',
          'పని మొదలుపెట్టే ముందు మసి, కరిగిన ఇన్సులేషన్, బయటకు కనిపించే రాగి తీగ చూడండి.',
        ],
      },
    });
  }

  if (has(leakWords) || (trade === 'plumber' && !has(batteryWords))) {
    findings.push({
      id: 'vis-leak',
      severity: 'high',
      box: clampBox(Math.min(hotspot.x + 8, 72), Math.max(hotspot.y - 6, 24), 28, 26),
      title: {
        en: 'Check for leak / damp joint',
        hi: 'लीक या गीले जोड़ की जाँच करें',
        te: 'లీక్ లేదా తడి జాయింట్ తనిఖీ చేయండి',
      },
      detail: {
        en: 'Look for water beads, stains or gas smell around the pipe or valve shown.',
        hi: 'दिखाए गए पाइप या वाल्व के आसपास पानी की बूँदें, दाग या गैस की गंध देखें।',
        te: 'చూపించిన పైపు లేదా వాల్వ్ చుట్టూ నీటి చుక్కలు, మరకలు లేదా గ్యాస్ వాసన చూడండి.',
      },
      steps: {
        en: [
          'Shut the water or gas valve. Keep flames and switches away.',
          'For gas, brush soap water on the joint and look for bubbles.',
          'Tighten the clamp or replace the worn gasket / hose.',
        ],
        hi: [
          'पानी या गैस वाल्व बंद करें। आग व स्विच से दूर रहें।',
          'गैस के लिए जोड़ पर साबुन पानी लगाकर बुलबुले देखें।',
          'क्लैंप कसें या पुराना गैस्केट / होज़ बदलें।',
        ],
        te: [
          'నీటి లేదా గ్యాస్ వాల్వ్ మూయండి. మంట, స్విచ్‌లకు దూరంగా ఉండండి.',
          'గ్యాస్ అయితే జాయింట్ మీద సబ్బు నీరు రాసి బుడగలు చూడండి.',
          'క్లాంప్ బిగించండి లేదా పాత గ్యాస్కెట్ / హోస్ మార్చండి.',
        ],
      },
    });
  } else if (has(electricWords) || (trade === 'electrician' && !has(leakWords))) {
    findings.push({
      id: 'vis-wiring',
      severity: 'medium',
      box: clampBox(hotspot.x - 10, hotspot.y + 4, 30, 26),
      title: {
        en: 'Inspect terminal & insulation',
        hi: 'टर्मिनल व इंसुलेशन जाँचें',
        te: 'టర్మినల్, ఇన్సులేషన్ తనిఖీ చేయండి',
      },
      detail: {
        en: 'Look for loose screw terminals, frayed copper or worn wire cover in this area.',
        hi: 'इस हिस्से में ढीले पेंच, फटा तांबा या खराब इंसुलेशन देखें।',
        te: 'ఈ భాగంలో లూస్ స్క్రూ టర్మినల్, చిరిగిన రాగి తీగ లేదా దెబ్బతిన్న ఇన్సులేషన్ చూడండి.',
      },
      steps: {
        en: [
          'Turn off the main MCB and test with a neon tester.',
          'Tighten loose terminals; never leave bare copper outside.',
          'Confirm proper earthing and correct MCB rating before switching on.',
        ],
        hi: [
          'मुख्य MCB बंद करें और टेस्टर से जाँचें।',
          'ढीले टर्मिनल कसें; बाहर नंगा तांबा न छोड़ें।',
          'बिजली लगाने से पहले अर्थिंग व सही MCB रेटिंग पुष्टि करें।',
        ],
        te: [
          'మెయిన్ MCB ఆఫ్ చేసి టెస్టర్‌తో తనిఖీ చేయండి.',
          'లూస్ టర్మినల్స్ బిగించండి; బయట రాగి తీగ కనిపించకుండా చూడండి.',
          'విద్యుత్ వెలిగించే ముందు అర్థింగ్, సరైన MCB రేటింగ్ నిర్ధారించండి.',
        ],
      },
    });
  } else if (has(batteryWords) || trade === 'mechanic') {
    findings.push({
      id: 'vis-terminal',
      severity: 'medium',
      box: clampBox(hotspot.x, hotspot.y, 30, 26),
      title: {
        en: 'Check battery clamp & corrosion',
        hi: 'बैटरी क्लैंप व जंग जाँचें',
        te: 'బ్యాటరీ క్లాంప్, తుప్పు తనిఖీ చేయండి',
      },
      detail: {
        en: 'Look for powdery white corrosion, loose clamps or exposed wire strands at the post.',
        hi: 'पोल पर सफ़ेद जंग, ढीला क्लैंप या खुले तार के सिरे देखें।',
        te: 'పోల్ దగ్గర తెల్లని తుప్పు, లూస్ క్లాంప్ లేదా బయటకు కనిపించే తీగ కొనలు చూడండి.',
      },
      steps: {
        en: [
          'Switch off the engine; remove the negative (–) terminal first.',
          'Clean corrosion with baking soda solution while wearing gloves.',
          'Crimp a proper lug and tighten the clamp firmly.',
        ],
        hi: [
          'इंजन बंद करें; पहले नेगेटिव (–) टर्मिनल हटाएँ।',
          'दस्ताने पहनकर बेकिंग सोडा घोल से जंग साफ़ करें।',
          'सही लग क्रिम्प करें और क्लैंप कसें।',
        ],
        te: [
          'ఇంజన్ ఆపి ముందుగా నెగటివ్ (–) టర్మినల్ తీసేయండి.',
          'చేతి తొడుగులు పెట్టుకుని బేకింగ్ సోడా ద్రావణంతో తుప్పు శుభ్రం చేయండి.',
          'సరైన లగ్ క్రిమ్ప్ చేసి క్లాంప్ గట్టిగా బిగించండి.',
        ],
      },
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: 'vis-general',
      severity: 'medium',
      box: clampBox(hotspot.x, hotspot.y, 30, 28),
      title: {
        en: 'Look closely at this area',
        hi: 'इस हिस्से को ध्यान से देखें',
        te: 'ఈ భాగాన్ని జాగ్రత్తగా పరిశీలించండి',
      },
      detail: {
        en: 'No obvious heat mark was detected in this frame. Still check for loose fittings, wear and moisture.',
        hi: 'इस फ़्रेम में स्पष्ट गर्मी का निशान नहीं मिला। फिर भी ढीले जोड़, घिसाव व नमी जाँचें।',
        te: 'ఈ ఫ్రేమ్‌లో స్పష్టమైన వేడి గుర్తు కనిపించలేదు. అయినా లూస్ జాయింట్లు, అరిగిపోవడం, తేమ తనిఖీ చేయండి.',
      },
      steps: {
        en: ['Isolate the energy source first.', 'Move closer for a clear, well-lit frame.', 'Never rely on a photo alone for safety.'],
        hi: ['पहले ऊर्जा स्रोत अलग करें।', 'साफ़ रोशनी में पास जाकर फ़ोटो लें।', 'सुरक्षा के लिए केवल फ़ोटो पर भरोसा न करें।'],
        te: ['ముందుగా శక్తి వనరును వేరు చేయండి.', 'మంచి వెలుతురులో దగ్గరగా ఫోటో తీయండి.', 'భద్రత కోసం కేవలం ఫోటోపై ఆధారపడకండి.'],
      },
    });
  }

  if (darkSignal) {
    findings.push({
      id: 'vis-dark',
      severity: 'low',
      box: { x: 5, y: 5, w: 90, h: 90 },
      title: {
        en: 'Frame is too dark',
        hi: 'तस्वीर बहुत अँधेरी है',
        te: 'చిత్రం చాలా చీకటిగా ఉంది',
      },
      detail: {
        en: 'Details may be hidden. Turn on the torch or add light and scan again.',
        hi: 'विवरण छिपे हो सकते हैं। टॉर्च चालू करें या रोशनी करके फिर स्कैन करें।',
        te: 'వివరాలు కనిపించకపోవచ్చు. టార్చ్ వెలిగించి లేదా వెలుతురు పెంచి మళ్లీ స్కాన్ చేయండి.',
      },
      steps: {
        en: ['Add light, hold steady and capture again.', 'Do not guess what you cannot clearly see.'],
        hi: ['रोशनी करें, स्थिर रखें और दोबारा कैप्चर करें।', 'जो साफ़ न दिखे, उसका अंदाज़ा न लगाएँ।'],
        te: ['వెలుతురు పెంచి స్థిరంగా పట్టుకుని మళ్లీ క్యాప్చర్ చేయండి.', 'స్పష్టంగా కనిపించనిది ఊహించకండి.'],
      },
    });
  }

  return findings;
}

export async function analyzeFrame(
  dataUrl: string,
  trade: Trade,
  notes: string
): Promise<ScanResult> {
  const stats = await readFrameStats(dataUrl);
  const findings = generalFindings(trade, stats, notes);
  const first = findings[0];
  return {
    id: `scan-${Date.now()}`,
    source: 'upload',
    trade,
    findings,
    disclaimer: DISCLAIMER,
    firstStep: FIRST_STEP[trade],
    voiceSummary: {
      en: `${first.title.en}. ${pick(FIRST_STEP[trade], 'en')}`,
      hi: `${first.title.hi}। ${pick(FIRST_STEP[trade], 'hi')}`,
      te: `${first.title.te}. ${pick(FIRST_STEP[trade], 'te')}`,
    },
  };
}
