import { AssistantReply, Language, Trade } from '../types';
import { pick, TRADE_LABEL } from '../data/i18n';

interface Rule {
  key: string;
  words: string[];
  urgent?: boolean;
  reply: AssistantReply['text'];
  steps?: AssistantReply['steps'];
  trades?: Trade[];
}

const RULES: Rule[] = [
  {
    key: 'emergency',
    urgent: true,
    words: [
      'fire', 'smoke', 'burning', 'shock', 'electrocuted', 'explosion', 'gas smell', 'strong gas',
      'आग', 'धुआँ', 'जल रहा', 'झटका', 'बिजली लग', 'गैस की गंध', 'धमाका',
      'మంట', 'పొగ', 'కాలుతోంది', 'షాక్', 'కరెంట్ తగిలింది', 'గ్యాస్ వాసన', 'పేలుడు',
    ],
    reply: {
      en: 'STOP NOW. Move away from the area. Do not touch any wire, switch, flame or metal pipe.',
      hi: 'अभी रुकें। वहाँ से दूर जाएँ। किसी तार, स्विच, आग या धातु के पाइप को न छूएँ।',
      te: 'ఇప్పుడే ఆగండి! ఆ చోటు నుంచి దూరంగా వెళ్లండి. ఏ తీగ, స్విచ్, మంట లేదా లోహ పైపునూ తాకకండి.',
    },
    steps: {
      en: [
        'Cut power at the main switch only if it is safe to reach. For gas, close the valve and open windows.',
        'Do not use a phone, fan or switch near a gas leak.',
        'Call emergency help (112 in India) and a senior technician.',
      ],
      hi: [
        'सुरक्षित दूरी से हो तो मुख्य स्विच बंद करें। गैस में वाल्व बंद करें व खिड़कियाँ खोलें।',
        'गैस लीक के पास फ़ोन, पंखा या स्विच न चलाएँ।',
        'भारत में 112 पर आपातकालीन मदद और वरिष्ठ कारीगर को बुलाएँ।',
      ],
      te: [
        'సురక్షితంగా చేరగలిగితే మాత్రమే మెయిన్ స్విచ్ ఆఫ్ చేయండి. గ్యాస్ అయితే వాల్వ్ మూసి కిటికీలు తెరవండి.',
        'గ్యాస్ లీక్ దగ్గర ఫోన్, ఫ్యాన్ లేదా స్విచ్ వాడకండి.',
        'భారత్‌లో 112కు అత్యవసర సహాయం, సీనియర్ టెక్నీషియన్‌ను పిలవండి.',
      ],
    },
  },
  {
    key: 'spark',
    words: [
      'spark', 'sparking', 'loose wire', 'shorted', 'charred', 'burnt switch', 'bare copper',
      'चिंगारी', 'ढीला तार', 'जला स्विच', 'नंगा तांबा', 'शॉर्ट',
      'స్పార్క్', 'లూస్ వైర్', 'కాలిన స్విచ్', 'బయట రాగి తీగ', 'షార్ట్',
    ],
    urgent: true,
    reply: {
      en: 'Anna, sparks mean a loose or hot connection. Do not press that switch again.',
      hi: 'भैया, चिंगारी का मतलब ढीला या गर्म कनेक्शन है। उस स्विच को फिर न दबाएँ।',
      te: 'అన్నా, స్పార్కులంటే లూస్ లేదా వేడి కనెక్షన్. ఆ స్విచ్‌ను మళ్లీ నొక్కకండి.',
    },
    steps: {
      en: [
        'Turn OFF the main MCB and confirm zero voltage with a tester.',
        'Open the module, cut back frayed copper and re-terminate tightly.',
        'Replace a burnt switch or socket with an ISI marked part of the same rating.',
      ],
      hi: [
        'मुख्य MCB बंद करें और टेस्टर से वोल्टेज जाँचें।',
        'मॉड्यूल खोलें, फटे तांबे के सिरे काटकर कससे लगाएँ।',
        'जला स्विच या सॉकेट उसी रेटिंग के ISI पार्ट से बदलें।',
      ],
      te: [
        'మెయిన్ MCB ఆఫ్ చేసి టెస్టర్‌తో వోల్టేజ్ లేదని తనిఖీ చేయండి.',
        'మాడ్యూల్ తెరచి చిరిగిన రాగి కొనలు కత్తిరించి గట్టిగా బిగించండి.',
        'కాలిన స్విచ్ లేదా సాకెట్‌ను అదే రేటింగ్ ఉన్న ISI భాగంతో మార్చండి.',
      ],
    },
  },
  {
    key: 'mcb',
    words: [
      'mcb', 'tripping', 'trip', 'breaker', 'rccb', 'fuse', 'overload', 'load',
      'ट्रिप', 'ब्रेकर', 'फ़्यूज़', 'ओवरलोड', 'ट्रिपिंग',
      'ట్రిప్', 'బ్రేకర్', 'ఫ్యూజ్', 'ఓవర్‌లోడ్', 'ఎంసీబీ',
    ],
    reply: {
      en: 'A tripping MCB is protecting the circuit. Never bypass it with a thick wire.',
      hi: 'MCB ट्रिप होना सर्किट की सुरक्षा है। इसे कभी मोटे तार से बायपास न करें।',
      te: 'MCB ట్రిప్ అవ్వడం సర్కిట్ రక్షణ కోసమే. దాన్ని ఎప్పుడూ మందపాటి తీగతో బైపాస్ చేయకండి.',
    },
    steps: {
      en: [
        'Switch OFF all appliances on that circuit, then reset the MCB once.',
        'If it trips again, unplug heavy loads (geyser, heater, motor) and check for shared neutral.',
        'Check MCB rating matches wire size — 1.5 sq mm usually uses 6A or 10A, not 32A.',
      ],
      hi: [
        'उस सर्किट के सभी उपकरण बंद करें, फिर MCB एक बार रीसेट करें।',
        'फिर ट्रिप हो तो भारी लोड (गीज़र, हीटर, मोटर) हटाएँ व शेयर्ड न्यूट्रल जाँचें।',
        'MCB रेटिंग तार के आकार से मेल खाती है या नहीं देखें — 1.5 वर्ग मिमी पर 32A नहीं लगाना।',
      ],
      te: [
        'ఆ సర్కిట్‌లోని అన్ని పరికరాలు ఆఫ్ చేసి, MCB ఒక్కసారి రీసెట్ చేయండి.',
        'మళ్లీ ట్రిప్ అయితే హెవీ లోడ్ (గీజర్, హీటర్, మోటార్) తీసేసి షేర్డ్ న్యూట్రల్ చూడండి.',
        'తీగ మందానికి MCB రేటింగ్ సరిపోతుందా చూడండి — 1.5 sq mm కి 32A పెట్టకండి.',
      ],
    },
  },
  {
    key: 'earthing',
    words: [
      'earth', 'earthing', 'ground', 'grounding', 'neutral', 'voltage', 'shock',
      'अर्थिंग', 'ग्राउंड', 'न्यूट्रल', 'वोल्टेज',
      'అర్థింగ్', 'గ్రౌండ్', 'న్యూట్రల్', 'వోల్టేజ్',
    ],
    reply: {
      en: 'Never join neutral and earth together inside a socket. That can cause a shock.',
      hi: 'सॉकेट के अंदर न्यूट्रल और अर्थ को कभी एक साथ न जोड़ें। इससे झटका लग सकता है।',
      te: 'సాకెట్ లోపల న్యూట్రల్, అర్థ్ ఒకదానికొకటి కలపకండి. దీనివల్ల షాక్ వచ్చే అవకాశం ఉంది.',
    },
    steps: {
      en: [
        'Isolate power and check the earth continuity with a multimeter.',
        'Check Neutral-to-Earth voltage: more than ~5V AC indicates a fault.',
        'Use a proper 3-pin socket with separate neutral and earth paths, and a working 30mA RCCB.',
      ],
      hi: [
        'बिजली काटें और मल्टीमीटर से अर्थ कनेक्शन जाँचें।',
        'न्यूट्रल-अर्थ वोल्टेज मापें: ~5V AC से ज़्यादा हो तो फ़ॉल्ट है।',
        'अलग न्यूट्रल व अर्थ वाला 3-पिन सॉकेट और 30mA RCCB लगाएँ।',
      ],
      te: [
        'విద్యుత్ ఆపి మల్టీమీటర్‌తో అర్థ్ కనెక్షన్ తనిఖీ చేయండి.',
        'న్యూట్రల్–అర్థ్ వోల్టేజ్ చూడండి: ~5V AC కంటే ఎక్కువ ఉంటే లోపం ఉంది.',
        'విడిగా న్యూట్రల్, అర్థ్ ఉన్న 3-పిన్ సాకెట్, 30mA RCCB వాడండి.',
      ],
    },
  },
  {
    key: 'gas',
    words: [
      'gas', 'cylinder', 'stove', 'lpg', 'hose', 'valve', 'soap water',
      'गैस', 'सिलेंडर', 'चूल्हा', 'होज़', 'वाल्व',
      'గ్యాస్', 'సిలిండర్', 'స్టౌ', 'హోస్', 'వాల్వ్',
    ],
    urgent: true,
    reply: {
      en: 'Gas smell is serious. No flame, no match, no light switch in that room.',
      hi: 'गैस की गंध गंभीर बात है। उस कमरे में आग, माचिस या लाइट का स्विच बिल्कुल न चलाएँ।',
      te: 'గ్యాస్ వాసన తీవ్రమైనది. ఆ గదిలో మంట, అగ్గిపుల్ల, లైట్ స్విచ్ ఏదీ తాకకండి.',
    },
    steps: {
      en: [
        'Close the cylinder or mains gas valve and open windows to ventilate.',
        'Brush soap water on the hose and joints — bubbles mean a leak.',
        'Replace old rubber hose and tighten the clamp. If smell persists, call the gas company.',
      ],
      hi: [
        'सिलेंडर या मुख्य गैस वाल्व बंद करें व खिड़कियाँ खोलें।',
        'होज़ व जोड़ों पर साबुन पानी लगाएँ — बुलबुले मतलब लीक।',
        'पुरानी रबर होज़ बदलें व क्लैंप कसें। गंध रहे तो गैस कंपनी को बुलाएँ।',
      ],
      te: [
        'సిలిండర్ లేదా మెయిన్ వాల్వ్ మూసి కిటికీలు తెరవండి.',
        'హోస్, జాయింట్ల మీద సబ్బు నీరు రాయండి — బుడగలు వస్తే లీక్.',
        'పాత రబ్బర్ హోస్ మార్చి క్లాంప్ బిగించండి. వాసన తగ్గకపోతే గ్యాస్ కంపెనీకి చెప్పండి.',
      ],
    },
  },
  {
    key: 'water',
    words: [
      'water', 'pipe', 'leak', 'drip', 'tap', 'pvc', 'sink', 'joint', 'drain',
      'पानी', 'पाइप', 'लीक', 'टपक', 'नल', 'सिंक', 'जोड़',
      'నీరు', 'పైపు', 'లీక్', 'చుక్కలు', 'ట్యాప్', 'సింక్', 'జాయింట్',
    ],
    reply: {
      en: 'Shut the water supply first. Keep nearby electrical sockets dry.',
      hi: 'पहले पानी की आपूर्ति बंद करें। पास के बिजली के सॉकेट सूखे रखें।',
      te: 'ముందుగా నీటి సరఫరా ఆపండి. దగ్గరి ఎలక్ట్రిక్ సాకెట్లను పొడిగా ఉంచండి.',
    },
    steps: {
      en: [
        'Close the local shut-off valve and drain the line.',
        'Dry the joint, inspect the gasket or thread and apply fresh PTFE tape.',
        'Tighten evenly without overtightening; check again after 10 minutes.',
      ],
      hi: [
        'स्थानीय वाल्व बंद करें और पानी निकाल दें।',
        'जोड़ सूखा करें, गैस्केट या धागा देखें व नया PTFE टेप लगाएँ।',
        'समान रूप से कसें, ज़्यादा न कसें; 10 मिनट बाद फिर जाँचें।',
      ],
      te: [
        'స్థానిక వాల్వ్ మూసి పైపులోని నీరు ఖాళీ చేయండి.',
        'జాయింట్ ఆరబెట్టి గ్యాస్కెట్ లేదా థ్రెడ్ చూసి కొత్త PTFE టేప్ వేయండి.',
        'సమానంగా బిగించండి, అతిగా కాదు; 10 నిమిషాల తర్వాత మళ్లీ చూడండి.',
      ],
    },
  },
  {
    key: 'battery',
    words: [
      'battery', 'terminal', 'corrosion', 'car', 'bike', 'scooter', 'jump start', 'alternator',
      'बैटरी', 'टर्मिनल', 'जंग', 'कार', 'बाइक', 'स्टार्ट',
      'బ్యాటరీ', 'టర్మినల్', 'తుప్పు', 'కారు', 'బైక్', 'స్టార్ట్',
    ],
    reply: {
      en: 'Always remove the NEGATIVE (–) battery cable first. Never short the two posts with a tool.',
      hi: 'हमेशा पहले बैटरी का नेगेटिव (–) कपल हटाएँ। औज़ार से दोनों पोल को कभी शॉर्ट न करें।',
      te: 'ఎల్లప్పుడూ ముందుగా నెగటివ్ (–) కేబుల్ తీసేయండి. సాధనంతో రెండు పోల్స్‌ను ఎప్పుడూ షార్ట్ చేయకండి.',
    },
    steps: {
      en: [
        'Switch off the engine and remove the negative (–) terminal first.',
        'Clean white corrosion with baking soda solution; wear gloves and eye protection.',
        'Crimp a proper lug, tighten the clamp and coat lightly with petroleum jelly.',
      ],
      hi: [
        'इंजन बंद करें और पहले नेगेटिव (–) टर्मिनल हटाएँ।',
        'दस्ताने व चश्मा पहनकर बेकिंग सोडा घोल से सफ़ेद जंग साफ़ करें।',
        'सही लग क्रिम्प करें, क्लैंप कसें व हल्की पेट्रोलियम जेली लगाएँ।',
      ],
      te: [
        'ఇంజన్ ఆపి ముందుగా నెగటివ్ (–) టర్మినల్ తీసేయండి.',
        'చేతి తొడుగులు, కళ్లద్దాలు ధరించి బేకింగ్ సోడా ద్రావణంతో తెల్ల తుప్పు శుభ్రం చేయండి.',
        'సరైన లగ్ క్రిమ్ప్ చేసి క్లాంప్ బిగించి, తేలికగా పెట్రోలియం జెల్లీ రాయండి.',
      ],
    },
  },
  {
    key: 'brake',
    words: [
      'brake', 'engine', 'oil', 'tyre', 'tire', 'clutch', 'wheel', 'overheat',
      'ब्रेक', 'इंजन', 'तेल', 'टायर', 'क्लच', 'गरम',
      'బ్రేక్', 'ఇంజన్', 'నూనె', 'టైర్', 'క్లచ్', 'వేడి',
    ],
    reply: {
      en: 'Let hot parts cool before opening anything. Support the vehicle securely on a stand.',
      hi: 'गरम हिस्सों को खोलने से पहले ठंडा होने दें। वाहन को स्टैंड पर मज़बूती से रखें।',
      te: 'వేడి భాగాలను తెరవడానికి ముందు చల్లారనివ్వండి. వాహనాన్ని స్టాండ్ మీద గట్టిగా నిలబెట్టండి.',
    },
    steps: {
      en: [
        'Switch off the engine and chock the wheels.',
        'Never open a hot radiator or press a hot brake line.',
        'Use the correct grade of fluid/oil and torque bolts to the service manual value.',
      ],
      hi: [
        'इंजन बंद करें और पहियों को चॉक करें।',
        'गरम रेडिएटर न खोलें और गरम ब्रेक लाइन न दबाएँ।',
        'सही ग्रेड का तेल/द्रव इस्तेमाल करें व बोल्ट मैनुअल के अनुसार कसें।',
      ],
      te: [
        'ఇంజన్ ఆపి చక్రాలను బ్లాక్ చేయండి.',
        'వేడి రేడియేటర్ తెరవకండి, వేడి బ్రేక్ లైన్ నొక్కకండి.',
        'సరైన గ్రేడ్ నూనె/ద్రవం వాడి బోల్ట్లను మాన్యువల్ ప్రకారం బిగించండి.',
      ],
    },
  },
  {
    key: 'tester',
    words: [
      'tester', 'multimeter', 'measure', 'voltage', 'live', 'check',
      'टेस्टर', 'मल्टीमीटर', 'माप', 'वोल्टेज', 'जाँच',
      'టెస్టర్', 'మల్టీమీటర్', 'కొలవడం', 'వోల్టేజ్', 'తనిఖీ',
    ],
    reply: {
      en: 'Test on a known live point first, then test your work, then test the live point again.',
      hi: 'पहले पक्के लाइव बिंदु पर टेस्टर जाँचें, फिर काम की जगह, फिर दोबारा लाइव बिंदु पर।',
      te: 'ముందుగా తప్పక వోల్టేజ్ ఉన్న చోట టెస్టర్ పరీక్షించండి, తర్వాత పని చోటు, మళ్లీ ఆ లైవ్ పాయింట్‌ను పరీక్షించండి.',
    },
    steps: {
      en: [
        'Wear dry gloves and stand on a dry, insulated surface.',
        'Prove the tester on a known live socket before and after checking.',
        'Treat every wire as live until the tester proves it dead.',
      ],
      hi: [
        'सूखे दस्ताने पहनें व सूखी, इंसुलेटेड जगह पर खड़े हों।',
        'जाँच से पहले व बाद में टेस्टर को पक्के लाइव सॉकेट पर परखें।',
        'जब तक टेस्टर डेड न बताए, हर तार को लाइव मानें।',
      ],
      te: [
        'పొడి చేతి తొడుగులు ధరించి పొడి, ఇన్సులేటెడ్ చోట నిలబడండి.',
        'తనిఖీకి ముందు, తర్వాత టెస్టర్‌ను లైవ్ ఉన్న సాకెట్ వద్ద పరీక్షించండి.',
        'టెస్టర్ డెడ్ అని చెప్పేదాకా ప్రతీ తీగను లైవ్‌గానే భావించండి.',
      ],
    },
  },
  {
    key: 'greeting',
    words: ['hello', 'hi ', 'hey', 'namaste', 'anna', 'help', 'नमस्ते', 'भैया', 'मदद', 'నమస్కారం', 'అన్నా', 'సహాయం'],
    reply: {
      en: 'Namaste Anna! I am Ustaad, your safety copilot. Tell me the job or scan a photo.',
      hi: 'नमस्ते भैया! मैं Ustaad हूँ, आपका सुरक्षा साथी। काम बताइए या फ़ोटो स्कैन करें।',
      te: 'నమస్కారం అన్నా! నేను ఉస్తాద్, మీ భద్రతా సహాయకుడు. పని చెప్పండి లేదా ఫోటో స్కాన్ చేయండి.',
    },
    steps: {
      en: ['Pick your trade above.', 'Ask a question in English, Hindi or Telugu.', 'Always isolate the energy source first.'],
      hi: ['ऊपर अपना काम चुनें।', 'अंग्रेज़ी, हिंदी या तेलुगु में पूछें।', 'पहले ऊर्जा स्रोत अलग करें।'],
      te: ['పైన మీ పని ఎంచుకోండి.', 'ఇంగ్లీష్, హిందీ లేదా తెలుగులో అడగండి.', 'ముందుగా శక్తి వనరును వేరు చేయండి.'],
    },
  },
];

export function getAssistantReply(query: string, trade: Trade, language: Language): AssistantReply {
  const q = query.toLowerCase();
  // Score rules by number of matching keywords
  let best: Rule | null = null;
  let bestScore = 0;
  for (const rule of RULES) {
    if (rule.trades && !rule.trades.includes(trade)) continue;
    const score = rule.words.reduce((acc, word) => acc + (q.includes(word.toLowerCase()) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = rule;
    }
  }

  if (best) {
    return {
      key: best.key,
      text: best.reply,
      steps: best.steps,
      urgent: best.urgent,
    };
  }

  const tradeName = pick(TRADE_LABEL[trade], language);
  return {
    key: 'fallback',
    urgent: false,
    text: {
      en: `For ${tradeName} work, tell me what you see — sparks, a leak, a tripping MCB or a loose terminal — and I will give safe steps.`,
      hi: `${tradeName} के काम में बताइए आपको क्या दिख रहा है — चिंगारी, लीक, ट्रिप होते MCB या ढीला टर्मिनल — मैं सुरक्षित कदम बताऊँगा।`,
      te: `${tradeName} పనిలో మీకు ఏమి కనిపిస్తోందో చెప్పండి — స్పార్కులు, లీక్, ట్రిప్ అయ్యే MCB లేదా లూస్ టర్మినల్ — నేను సురక్షిత అడుగులు చెబుతాను.`,
    },
    steps: {
      en: ['Stop and isolate power, gas or fuel.', 'Describe the problem in one sentence.', 'Scan a photo for visual clues.'],
      hi: ['रुकें और बिजली, गैस या ईंधन अलग करें।', 'समस्या एक वाक्य में बताएँ।', 'दृश्य संकेतों के लिए फ़ोटो स्कैन करें।'],
      te: ['ఆగి విద్యుత్, గ్యాస్ లేదా ఇంధనం వేరు చేయండి.', 'సమస్యను ఒక వాక్యంలో చెప్పండి.', 'దృశ్య సూచనల కోసం ఫోటో స్కాన్ చేయండి.'],
    },
  };
}
