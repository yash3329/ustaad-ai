import { Language, LocalizedText, Trade } from '../types';

export const LANGUAGE_NAME: Record<Language, string> = {
  en: 'EN',
  hi: 'हिंदी',
  te: 'తెలుగు',
};

export const LANGUAGE_SHORT: Record<Language, string> = {
  en: 'EN',
  hi: 'हिं',
  te: 'తె',
};

export const SPEECH_LANG: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export const TRADE_LABEL: Record<Trade, LocalizedText> = {
  electrician: { en: 'Electrician', hi: 'इलेक्ट्रीशियन', te: 'ఎలక్ట్రీషియన్' },
  plumber: { en: 'Plumber', hi: 'प्लंबर', te: 'ప్లంబర్' },
  mechanic: { en: 'Mechanic', hi: 'मैकेनिक', te: 'మెకానిక్' },
  all: { en: 'All trades', hi: 'सभी काम', te: 'అన్ని పనులు' },
};

export const TRADE_PLURAL: Record<Trade, LocalizedText> = {
  electrician: { en: 'ELECTRICIANS', hi: 'इलेक्ट्रीशियन', te: 'ఎలక్ట్రీషియన్‌ల' },
  plumber: { en: 'PLUMBERS', hi: 'प्लंबर', te: 'ప్లంబర్‌ల' },
  mechanic: { en: 'MECHANICS', hi: 'मैकेनिक', te: 'మెకానిక్‌ల' },
  all: { en: 'ALL THREE TRADES', hi: 'तीनों काम', te: 'మూడు పనులు' },
};

type TranslationValue = string | string[];

export const UI: Record<string, Record<Language, TranslationValue>> = {
  noticeText: {
    en: 'Ustaad AI runs fully on your device. No API keys. No sign-in. Camera and mic stay on your phone.',
    hi: 'Ustaad AI पूरी तरह आपके फ़ोन पर चलता है। कोई API key नहीं। लॉगिन नहीं। कैमरा और माइक आपके पास ही रहते हैं।',
    te: 'Ustaad AI మీ ఫోన్‌లోనే పనిచేస్తుంది. API key అవసరం లేదు. లాగిన్ లేదు. క్యామెరా, మైక్ మీ దగ్గరే ఉంటాయి.',
  },
  noticeAccept: { en: 'Got it', hi: 'ठीक है', te: 'సరే' },
  navScanner: { en: 'Vision', hi: 'कैमरा', te: 'క్యామెరా' },
  navDemos: { en: '3 Demos', hi: '3 डेमो', te: '3 డెమోలు' },
  navTrades: { en: 'Trades', hi: 'काम', te: 'పనులు' },
  navAssistant: { en: 'Voice', hi: 'आवाज़', te: 'వాయిస్' },
  navSafety: { en: 'Safety', hi: 'सुरक्षा', te: 'భద్రత' },
  navAbout: { en: 'About', hi: 'परिचय', te: 'పరిచయం' },
  menuOpen: { en: 'Open menu', hi: 'मेनू खोलें', te: 'మెనూ తెరవండి' },
  menuClose: { en: 'Close menu', hi: 'मेनू बंद करें', te: 'మెనూ మూసివేయండి' },

  heroLabel: {
    en: 'USTAAD ( AI ) COPILOT',
    hi: 'उस्ताद ( एआई ) साथी',
    te: 'ఉస్తాద్ ( ఏఐ ) సహాయకుడు',
  },
  heroTitle: {
    en: 'Safety-level precision for the hands that build India.',
    hi: 'भारत बनाने वाले हाथों के लिए सुरक्षा की सटीकता।',
    te: 'భారత్‌ను నిర్మించే చేతులకు భద్రతా సహాయం, ఒక్క క్లిక్‌తో.',
  },
  heroSub: {
    en: 'Point your camera at a switchboard, pipe or battery. Ustaad spots danger and tells you the next safe step in English, Hindi or Telugu.',
    hi: 'स्विचबोर्ड, पाइप या बैटरी पर कैमरा रखें। Ustaad खतरा पहचानकर अगला सुरक्षित कदम हिंदी, अंग्रेज़ी या तेलुगु में बताता है।',
    te: 'స్విచ్‌బోర్డు, పైపు లేదా బ్యాటరీ వైపు క్యామెరా పెట్టండి. Ustaad ప్రమాదాన్ని గుర్తించి తదుపరి సురక్షిత అడుగును ఇంగ్లీష్, హిందీ లేదా తెలుగులో చెబుతుంది.',
  },
  heroDiscover: { en: 'Open live scanner', hi: 'लाइव स्कैनर खोलें', te: 'లైవ్ స్కానర్ తెరవండి' },
  heroDemos: { en: 'Try a 1-click demo', hi: '1-क्लिक डेमो चलाएँ', te: '1-క్లిక్ డెమో చూడండి' },

  editorialEyebrow: {
    en: 'HYDERABAD, INDIA',
    hi: 'हैदराबाद, भारत',
    te: 'హైదరాబాద్, భారత్',
  },
  editorialTitle: {
    en: 'A pocket foreman for the people who keep the lights on, the water flowing and the engines running.',
    hi: 'उन हाथों के लिए एक जेबी फ़ोरमैन जो बिजली, पानी और इंजन चलाते रहते हैं।',
    te: 'విద్యుత్, నీరు, ఇంజన్లు నడిపించే వారికి జేబులో ఉండే మార్గదర్శి.',
  },
  editorialBody: {
    en: 'Built for Indian electricians, plumbers and mechanics. Works in English, Hindi and Telugu — even when the network does not.',
    hi: 'भारतीय इलेक्ट्रीशियन, प्लंबर और मैकेनिक के लिए। अंग्रेज़ी, हिंदी और तेलुगु में — नेटवर्क न हो तब भी।',
    te: 'భారతీయ ఎలక్ట్రీషియన్లు, ప్లంబర్లు, మెకానిక్‌ల కోసం. ఇంగ్లీష్, హిందీ, తెలుగులో — ఇంటర్నెట్ లేకపోయినా పనిచేస్తుంది.',
  },
  editorialLink: { en: 'Meet Ustaad', hi: 'उस्ताद से मिलें', te: 'ఉస్తాద్‌ను కలవండి' },
  statTradesLabel: { en: 'TRADES', hi: 'काम', te: 'పనులు' },
  statLangLabel: { en: 'LANGUAGES', hi: 'भाषाएँ', te: 'భాషలు' },
  statKeysLabel: { en: 'API KEYS', hi: 'API KEY', te: 'API KEY' },

  tradesTitle: { en: 'Pick your trade', hi: 'अपना काम चुनें', te: 'మీ పని ఎంచుకోండి' },
  tradesNote: { en: 'Tap a card to set your safety lens', hi: 'सुरक्षा लेंस सेट करने के लिए चुनें', te: 'భద్రతా లెన్స్ సెట్ చేయడానికి నొక్కండి' },
  tradeAllNote: { en: 'Every trade, one rule: stop before you touch.', hi: 'हर काम का एक नियम: छूने से पहले रोकें।', te: 'ప్రతి పనికీ ఒక నియమం: తాకే ముందు ఆగండి.' },
  tradeElectricianNote: { en: 'Sparks, loose wires, MCB & earthing', hi: 'चिंगारी, ढीले तार, MCB व अर्थिंग', te: 'స్పార్కులు, లూస్ వైర్లు, MCB, అర్థింగ్' },
  tradePlumberNote: { en: 'Leaks, pipe joints & gas valves', hi: 'लीक, पाइप जोड़ व गैस वाल्व', te: 'లీకులు, పైపు జాయింట్లు, గ్యాస్ వాల్వ్' },
  tradeMechanicNote: { en: 'Batteries, terminals & hot engines', hi: 'बैटरी, टर्मिनल व गरम इंजन', te: 'బ్యాటరీ, టర్మినల్స్, వేడి ఇంజన్' },

  campaignEyebrow: {
    en: 'ON SITE · HANDS-FREE',
    hi: 'काम की जगह · हाथ खाली',
    te: 'పని చోట · చేతులు ఖాళీ',
  },
  campaignTitle: {
    en: 'Talk to Ustaad while your hands stay on the job.',
    hi: 'हाथ काम पर रखें, बात Ustaad से करें।',
    te: 'చేతులు పనిలో ఉంచండి, మాటలు ఉస్తాద్‌తో మాట్లాడండి.',
  },
  campaignButton: { en: 'Open voice assistant', hi: 'वॉइस सहायक खोलें', te: 'వాయిస్ సహాయకుడు తెరవండి' },

  demosTitle: { en: '3 instant demos.', hi: '3 तुरंत डेमो।', te: '3 వెంటనే చూడగల డెమోలు.' },
  demosSubtitle: {
    en: 'One tap. Real hazard photos. Full guidance in your language.',
    hi: 'एक टैप। असली खतरे की तस्वीरें। आपकी भाषा में पूरा निर्देश।',
    te: 'ఒకే నొక్కు. నిజమైన ప్రమాద చిత్రాలు. మీ భాషలో పూర్తి సూచనలు.',
  },
  runDemo: { en: 'Run 1-click scan', hi: '1-क्लिक स्कैन चलाएँ', te: '1-క్లిక్ స్కాన్ చేయండి' },

  scannerEyebrow: { en: 'VISION COPILOT', hi: 'कैमरा सहायक', te: 'క్యామెరా సహాయకుడు' },
  scannerTitle: { en: 'See danger before you touch it.', hi: 'छूने से पहले खतरा देखें।', te: 'తాకే ముందే ప్రమాదాన్ని చూడండి.' },
  scannerLead: {
    en: 'Use your live camera or upload a photo. Ustaad marks the risky spots and gives you short, safe steps.',
    hi: 'लाइव कैमरा इस्तेमाल करें या फ़ोटो अपलोड करें। Ustaad खतर की जगह दिखाकर छोटे, सुरक्षित कदम बताता है।',
    te: 'లైవ్ క్యామెరా వాడండి లేదా ఫోటో అప్‌లోడ్ చేయండి. Ustaad ప్రమాదకర చోట్లను గుర్తించి చిన్న, సురక్షిత అడుగులు చెబుతుంది.',
  },
  scannerATitle: { en: 'Live camera', hi: 'लाइव कैमरा', te: 'లైవ్ క్యామెరా' },
  scannerABody: {
    en: 'Point the phone camera at the work area, then tap capture. Everything is processed on your device.',
    hi: 'फ़ोन का कैमरा काम वाली जगह पर रखें, फिर कैप्चर दबाएँ। सब कुछ आपके फ़ोन पर ही होता है।',
    te: 'ఫోన్ క్యామెరాను పని చోటుకు పెట్టి, క్యాప్చర్ నొక్కండి. అంతా మీ ఫోన్‌లోనే జరుగుతుంది.',
  },
  scannerACta: { en: 'Open camera', hi: 'कैमरा खोलें', te: 'క్యామెరా తెరవండి' },
  scannerBTitle: { en: 'Photo check', hi: 'फ़ोटो जाँच', te: 'ఫోటో తనిఖీ' },
  scannerBBody: {
    en: 'Already have a photo? Pick one from your gallery and get instant safety clues and next steps.',
    hi: 'पहले से फ़ोटो है? गैलरी से चुनें और तुरंत सुरक्षा संकेत व अगले कदम पाएँ।',
    te: 'ఫోటో ఉందా? గ్యాలరీ నుంచి ఎంచుకోండి, వెంటనే భద్రతా సూచనలు పొందండి.',
  },
  scannerBCta: { en: 'Upload photo', hi: 'फ़ोटो अपलोड करें', te: 'ఫోటో అప్‌లోడ్ చేయండి' },
  stageEmpty: {
    en: 'Camera off · Choose a demo, open the camera, or upload a photo',
    hi: 'कैमरा बंद · डेमो चुनें, कैमरा खोलें या फ़ोटो अपलोड करें',
    te: 'క్యామెరా ఆఫ్ · డెమో ఎంచుకోండి, క్యామెరా తెరవండి లేదా ఫోటో అప్‌లోడ్ చేయండి',
  },
  openCamera: { en: 'Live camera', hi: 'लाइव कैमरा', te: 'లైవ్ క్యామెరా' },
  uploadPhoto: { en: 'Upload photo', hi: 'फ़ोटो अपलोड', te: 'ఫోటో అప్‌లోడ్' },
  captureScan: { en: 'Capture & scan', hi: 'कैप्चर व स्कैन', te: 'క్యాప్చర్ & స్కాన్' },
  stopCamera: { en: 'Stop camera', hi: 'कैमरा बंद', te: 'క్యామెరా ఆపు' },
  showBoxes: { en: 'Marks on', hi: 'निशान चालू', te: 'గుర్తులు ఆన్' },
  hideBoxes: { en: 'Marks off', hi: 'निशान बंद', te: 'గుర్తులు ఆఫ్' },
  readAloud: { en: 'Read aloud', hi: 'सुनाएँ', te: 'చదవండి' },
  stopReading: { en: 'Stop audio', hi: 'आवाज़ रोकें', te: 'ఆడియో ఆపండి' },
  contextLabel: { en: 'What do you see? (optional)', hi: 'आपको क्या दिख रहा है? (वैकल्पिक)', te: 'మీకు ఏమి కనిపిస్తోంది? (ఐచ్ఛికం)' },
  contextPlaceholder: {
    en: 'e.g. sparking switch, leaking pipe, loose battery terminal',
    hi: 'जैसे: चिंगारी वाला स्विच, लीक पाइप, ढीला बैटरी टर्मिनल',
    te: 'ఉదా: స్పార్క్ అయ్యే స్విచ్, లీక్ అయ్యే పైపు, లూస్ బ్యాటరీ టర్మినల్',
  },
  activeTrade: { en: 'Safety lens', hi: 'सुरक्षा लेंस', te: 'భద్రతా లెన్స్' },
  stopFirst: { en: 'STOP FIRST', hi: 'पहले रुकें', te: 'ముందు ఆగండి' },
  noResultTitle: {
    en: 'Nothing scanned yet',
    hi: 'अभी कुछ स्कैन नहीं हुआ',
    te: 'ఇంకా ఏదీ స్కాన్ కాలేదు',
  },
  noResultBody: {
    en: 'Tap one of the 3 demos below for an instant example, or point your camera at your work.',
    hi: 'तुरंत उदाहरण देखने के लिए नीचे 3 डेमो में से एक दबाएँ, या कैमरा काम पर रखें।',
    te: 'వెంటనే ఉదాహరణ చూడటానికి కింద 3 డెమోలలో ఒకదాన్ని నొక్కండి, లేదా క్యామెరా పెట్టండి.',
  },
  cameraDenied: {
    en: 'Camera could not start. Check browser permission, or use Upload photo / a 1-click demo instead.',
    hi: 'कैमरा शुरू नहीं हो सका। ब्राउज़र अनुमति जाँचें, या फ़ोटो अपलोड / डेमो इस्तेमाल करें।',
    te: 'క్యామెరా మొదలవ్వలేదు. బ్రౌజర్ అనుమతి తనిఖీ చేయండి, లేదా ఫోటో అప్‌లోడ్ / డెమో వాడండి.',
  },
  scanWorking: {
    en: 'Scanning this frame on your device…',
    hi: 'आपके फ़ोन पर इस फ़ोटो की जाँच हो रही है…',
    te: 'మీ ఫోన్‌లో ఈ ఫోటో తనిఖీ జరుగుతోంది…',
  },
  onDeviceDisclaimer: {
    en: 'On-device visual clues only. Not a certified electrical, gas or mechanical inspection. Always isolate power, gas or fuel before touching.',
    hi: 'केवल फ़ोन पर मिलने वाले दृश्य संकेत। यह प्रमाणित जाँच नहीं है। छूने से पहले बिजली, गैस या ईंधन बंद करें।',
    te: 'కేవలం ఫోన్‌లో కనిపించే దృశ్య సూచనలు మాత్రమే. ఇది అధికారిక తనిఖీ కాదు. తాకే ముందు విద్యుత్, గ్యాస్ లేదా ఇంధనాన్ని ఆపండి.',
  },
  detected: { en: 'POSSIBLE HAZARDS', hi: 'संभावित खतरे', te: 'సంభావ్య ప్రమాదాలు' },
  whatToDo: { en: 'Safe steps:', hi: 'सुरक्षित कदम:', te: 'సురక్షిత అడుగులు:' },
  high: { en: 'HIGH', hi: 'ज़्यादा खतरा', te: 'అధిక ప్రమాదం' },
  medium: { en: 'CHECK', hi: 'जाँचें', te: 'తనిఖీ చేయండి' },
  low: { en: 'NOTE', hi: 'ध्यान दें', te: 'గమనిక' },

  speakerLabel: { en: 'USTAAD ( BOLO )', hi: 'उस्ताद ( बोलो )', te: 'ఉస్తాద్ ( బొలో )' },
  speakerTitle: {
    en: 'Ask in English, Hindi or Telugu. Ustaad answers out loud, one safe step at a time.',
    hi: 'अंग्रेज़ी, हिंदी या तेलुगु में पूछें। Ustaad एक-एक सुरक्षित कदम बोलकर समझाता है।',
    te: 'ఇంగ్లీష్, హిందీ లేదా తెలుగులో అడగండి. ఉస్తాద్ ఒక్కో సురక్షిత అడుగును వాయిస్‌తో చెబుతుంది.',
  },
  speakerCta: { en: 'Ask Ustaad now', hi: 'अभी उस्ताद से पूछें', te: 'ఇప్పుడే ఉస్తాద్‌ను అడగండి' },

  assistantTitle: { en: 'Voice & text assistant', hi: 'वॉइस व टेक्स्ट सहायक', te: 'వాయిస్ & టెక్స్ట్ సహాయకుడు' },
  assistantStatus: { en: 'ON DEVICE · 3 LANGUAGES', hi: 'फ़ोन पर · 3 भाषाएँ', te: 'ఫోన్‌లోనే · 3 భాషలు' },
  chatWelcome: {
    en: 'Anna, tell me what you are working on. I will give you one safe step at a time.',
    hi: 'भैया, बताइए आप क्या काम कर रहे हैं। मैं एक-एक सुरक्षित कदम बताऊँगा।',
    te: 'అన్నా, మీరు ఏ పని చేస్తున్నారో చెప్పండి. నేను ఒక్కో సురక్షిత అడుగు చెబుతాను.',
  },
  chatPlaceholder: {
    en: 'Type your question… (e.g. MCB tripping, gas leak)',
    hi: 'अपना सवाल लिखें… (जैसे: MCB ट्रिप हो रहा है)',
    te: 'మీ ప్రశ్న రాయండి… (ఉదా: MCB ట్రిప్ అవుతోంది)',
  },
  send: { en: 'Send', hi: 'भेजें', te: 'పంపండి' },
  mic: { en: 'Speak', hi: 'बोलें', te: 'మాట్లాడండి' },
  listening: { en: 'Listening…', hi: 'सुन रहा हूँ…', te: 'వినుతున్నాను…' },
  micUnsupported: {
    en: 'Voice input is not available in this browser. Please type your question.',
    hi: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया सवाल टाइप करें।',
    te: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. దయచేసి ప్రశ్న టైప్ చేయండి.',
  },
  ttsUnsupported: {
    en: 'Voice playback is not available in this browser.',
    hi: 'इस ब्राउज़र में आवाज़ चलाना उपलब्ध नहीं है।',
    te: 'ఈ బ్రౌజర్‌లో ఆడియో ప్లేబ్యాక్ అందుబాటులో లేదు.',
  },
  quickQuestions: {
    en: ['Sparks from switch', 'Gas smell under sink', 'Battery terminal loose'],
    hi: ['स्विच से चिंगारी', 'सिंक के नीचे गैस की गंध', 'बैटरी टर्मिनल ढीला'],
    te: ['స్విచ్ నుంచి స్పార్కులు', 'సింక్ కింద గ్యాస్ వాసన', 'బ్యాటరీ టర్మినల్ లూస్'],
  },
  sideHowTitle: { en: 'How Ustaad works', hi: 'उस्ताद कैसे काम करता है', te: 'ఉస్తాద్ ఎలా పనిచేస్తుంది' },
  sideHow: {
    en: [
      'Pick your trade or just start talking.',
      'Scan a photo or frame with the camera.',
      'Isolate power, gas or fuel before any repair.',
      'Follow one short, safe step at a time.',
    ],
    hi: [
      'अपना काम चुनें या सीधे बोलना शुरू करें।',
      'कैमरा या फ़ोटो से खतरा स्कैन करें।',
      'किसी भी मरम्मत से पहले बिजली, गैस या ईंधन बंद करें।',
      'एक-एक छोटा सुरक्षित कदम अपनाएँ।',
    ],
    te: [
      'మీ పని ఎంచుకోండి లేదా నేరుగా మాట్లాడండి.',
      'క్యామెరా లేదా ఫోటోతో ప్రమాదాన్ని స్కాన్ చేయండి.',
      'ఏ మరమ్మత్తుకు ముందే విద్యుత్, గ్యాస్ లేదా ఇంధనం ఆపండి.',
      'ఒక్కో చిన్న సురక్షిత అడుగు పాటించండి.',
    ],
  },
  sideLangTitle: { en: 'Speak your way', hi: 'अपनी भाषा में बोलें', te: 'మీ భాషలో మాట్లాడండి' },
  sideLangBody: {
    en: 'Switch between English, Hindi and Telugu at any time. The whole site, your scan results and chat replies change with you.',
    hi: 'कभी भी अंग्रेज़ी, हिंदी और तेलुगु बदलें। पूरी साइट, स्कैन परिणाम और जवाब आपके साथ बदल जाते हैं।',
    te: 'ఎప్పుడైనా ఇంగ్లీష్, హిందీ, తెలుగు మార్చుకోండి. పూర్తి సైట్, స్కాన్ ఫలితాలు, సమాధానాలన్నీ మారిపోతాయి.',
  },

  mailingTitle: { en: 'Join our mailing list', hi: 'हमारी मेलिंग लिस्ट में जुड़ें', te: 'మా మెయిలింగ్ లిస్ట్‌లో చేరండి' },
  mailingBody: {
    en: 'Get simple monthly safety tips for the field. No spam, no account needed.',
    hi: 'काम के लिए आसान मासिक सुरक्षा टिप्स पाएँ। कोई स्पैम नहीं, अकाउंट की ज़रूरत नहीं।',
    te: 'పనికి ఉపయోగపడే సాధారణ నెలవారీ భద్రతా చిట్కాలు పొందండి. స్ప్యామ్ లేదు, ఖాతా అవసరం లేదు.',
  },
  emailPlaceholder: { en: 'Email address', hi: 'ईमेल पता', te: 'ఇమెయిల్ చిరునామా' },
  mailingConsent: { en: 'You agree to our', hi: 'आप हमारी', te: 'మీరు మా' },
  privacy: { en: 'Privacy Policy', hi: 'गोपनीयता नीति', te: 'గోప్యతా విధానం' },
  terms: { en: 'Terms', hi: 'शर्तें', te: 'నిబంధనలు' },
  and: { en: 'and', hi: 'और', te: 'మరియు' },
  signUp: { en: 'Sign up', hi: 'साइन अप', te: 'సైన్ అప్' },
  signUpSuccess: { en: 'Sign up successful', hi: 'साइन अप सफल', te: 'సైన్ అప్ విజయవంతం' },
  emailInvalid: { en: 'Please type a valid email address.', hi: 'कृपया सही ईमेल पता लिखें।', te: 'దయచేసి సరైన ఇమెయిల్ చిరునామా రాయండి.' },
  savedLocally: {
    en: 'Saved in this browser only. No data is sent anywhere.',
    hi: 'केवल इस ब्राउज़र में सहेजा गया। डेटा कहीं नहीं भेजा गया।',
    te: 'కేవలం ఈ బ్రౌజర్‌లోనే భద్రపరచబడింది. డేటా ఎక్కడికీ పంపబడలేదు.',
  },

  footerProduct: { en: 'Product', hi: 'उत्पाद', te: 'ఉత్పత్తి' },
  footerTrades: { en: 'Trades', hi: 'काम', te: 'పనులు' },
  footerLanguage: { en: 'Language', hi: 'भाषा', te: 'భాష' },
  footerSupport: { en: 'Support', hi: 'सहायता', te: 'సహాయం' },
  footerSafetyRules: { en: 'Safety rules', hi: 'सुरक्षा नियम', te: 'భద్రతా నియమాలు' },
  footerCredit: {
    en: 'Built by Boya Yashwanth Kumar • Somba Founding 100',
    hi: 'Built by Boya Yashwanth Kumar • Somba Founding 100',
    te: 'Built by Boya Yashwanth Kumar • Somba Founding 100',
  },
  footerMadeFor: {
    en: 'Made for Indian electricians, plumbers & mechanics.',
    hi: 'भारतीय इलेक्ट्रीशियन, प्लंबर व मैकेनिक के लिए।',
    te: 'భారతీయ ఎలక్ట్రీషియన్లు, ప్లంబర్లు, మెకానిక్‌ల కోసం.',
  },
  privacyModalTitle: { en: 'Privacy Policy', hi: 'गोपनीयता नीति', te: 'గోప్యతా విధానం' },
  privacyModalBody: {
    en: 'Ustaad AI runs in your browser. Photos, camera frames, questions and the mailing-list email stay on your device. Nothing is uploaded to a server. You can clear your browser data at any time.',
    hi: 'Ustaad AI आपके ब्राउज़र में चलता है। फ़ोटो, कैमरा फ़्रेम, सवाल और ईमेल आपके फ़ोन पर ही रहते हैं। कुछ भी सर्वर पर नहीं जाता।',
    te: 'Ustaad AI మీ బ్రౌజర్‌లోనే నడుస్తుంది. ఫోటోలు, క్యామెరా ఫ్రేములు, ప్రశ్నలు, ఇమెయిల్ మీ ఫోన్‌లోనే ఉంటాయి. ఏదీ సర్వర్‌కు పంపబడదు.',
  },
  termsModalTitle: { en: 'Terms', hi: 'शर्तें', te: 'నిబంధనలు' },
  termsModalBody: {
    en: 'Ustaad AI is a safety guide, not a licensed inspector. Always switch off power, close gas valves and follow your local electrical and safety rules. Use your own judgement and protective gear.',
    hi: 'Ustaad AI एक सुरक्षा मार्गदर्शक है, अधिकृत निरीक्षक नहीं। हमेशा बिजली बंद करें, गैस वाल्व बंद करें और स्थानीय सुरक्षा नियमों का पालन करें।',
    te: 'Ustaad AI ఒక భద్రతా మార్గదర్శి, అధికారిక తనిఖీదారు కాదు. ఎల్లప్పుడూ విద్యుత్ ఆపండి, గ్యాస్ వాల్వ్ మూయండి, స్థానిక భద్రతా నియమాలు పాటించండి.',
  },
  safetyModalTitle: { en: 'Golden safety rules', hi: 'सुरक्षा के सुनहरे नियम', te: 'భద్రతా సువర్ణ నియమాలు' },
  safetyModalBody: {
    en: 'Before every job: cut the power at the main switch and test with a tester. For gas work: close the cylinder or mains valve and ventilate the room. For vehicles: switch off the engine and disconnect the negative battery terminal first.',
    hi: 'हर काम से पहले: मुख्य स्विच से बिजली काटें और टेस्टर से जाँचें। गैस के काम में: सिलेंडर या मुख्य वाल्व बंद करें और कमरा हवादार करें। वाहन में: इंजन बंद करें और पहले नेगेटिव टर्मिनल हटाएँ।',
    te: 'ప్రతి పనికి ముందు: మెయిన్ స్విచ్ నుంచి విద్యుత్ తొలగించి టెస్టర్‌తో తనిఖీ చేయండి. గ్యాస్ పనికి: సిలిండర్ లేదా మెయిన్ వాల్వ్ మూసివేసి గదిలో గాలి వెళ్లేలా చేయండి. వాహనాల్లో: ఇంజన్ ఆపి ముందుగా నెగటివ్ టర్మినల్ తీసేయండి.',
  },
  aboutModalTitle: { en: 'About Ustaad AI', hi: 'उस्ताद AI के बारे में', te: 'ఉస్తాద్ AI గురించి' },
  aboutModalBody: {
    en: 'Ustaad AI is a real-time voice and vision safety copilot for Indian electricians, plumbers and mechanics. It supports English, Hindi and Telugu, works without any API key, and keeps every photo and question on your device.',
    hi: 'Ustaad AI भारतीय इलेक्ट्रीशियन, प्लंबर और मैकेनिक के लिए वॉइस व विज़न सुरक्षा साथी है। अंग्रेज़ी, हिंदी, तेलुगु में चलता है, बिना किसी API key के, और सब डेटा आपके फ़ोन पर रहता है।',
    te: 'Ustaad AI భారతీయ ఎలక్ట్రీషియన్లు, ప్లంబర్లు, మెకానిక్‌ల కోసం వాయిస్ అండ్ విజన్ భద్రతా సహాయకుడు. ఇంగ్లీష్, హిందీ, తెలుగులో పనిచేస్తుంది, ఏ API key అవసరం లేదు, అన్ని డేటా మీ ఫోన్‌లోనే ఉంటుంది.',
  },

  /* ---------- Live voice agent ---------- */
  vaOpen: { en: 'Open voice agent', hi: 'वॉइस एजेंट खोलें', te: 'వాయిస్ ఏజెంట్ తెరవండి' },
  vaTitle: { en: 'Ustaad voice agent', hi: 'उस्ताद वॉइस एजेंट', te: 'ఉస్తాద్ వాయిస్ ఏజెంట్' },
  vaSubtitle: {
    en: 'Speak or show a photo. I answer in four parts: what, where, how and how to fix.',
    hi: 'बोलिए या फ़ोटो दिखाइए। मैं चार हिस्सों में जवाब दूँगा: क्या, कहाँ, कैसे और कैसे ठीक करें।',
    te: 'మాట్లాడండి లేదా ఫోటో చూపండి. నేను నాలుగు భాగాలుగా చెబుతాను: ఏమిటి, ఎక్కడ, ఎలా, ఎలా చేయాలి.',
  },
  vaIdle: { en: 'Tap the mic and tell me the job', hi: 'माइक दबाइए और काम बताइए', te: 'మైక్ నొక్కి పని చెప్పండి' },
  vaListening: { en: 'Listening… speak now', hi: 'सुन रहा हूँ… बोलिए', te: 'వినిపిస్తోంది… మాట్లాడండి' },
  vaThinking: { en: 'Checking the safe steps…', hi: 'सुरक्षित कदम देख रहा हूँ…', te: 'సురక్షిత అడుగులు చూస్తున్నాను…' },
  vaSpeaking: { en: 'Ustaad is speaking…', hi: 'उस्ताद बोल रहा है…', te: 'ఉస్తాద్ మాట్లాడుతున్నాడు…' },
  vaYou: { en: 'You said', hi: 'आपने कहा', te: 'మీరు చెప్పారు' },
  vaUstaad: { en: 'Ustaad said', hi: 'उस्ताद ने कहा', te: 'ఉస్తాద్ చెప్పాడు' },
  vaStart: { en: 'Start voice', hi: 'आवाज़ शुरू करें', te: 'వాయిస్ ప్రారంభించండి' },
  vaStop: { en: 'Stop listening', hi: 'सुनना रोकें', te: 'వినడం ఆపండి' },
  vaCamera: { en: 'Camera', hi: 'कैमरा', te: 'క్యామెరా' },
  vaCameraOn: {
    en: 'Point at the switch, pipe or battery, then capture',
    hi: 'स्विच, पाइप या बैटरी पर कैमरा रखें, फिर कैप्चर करें',
    te: 'స్విచ్, పైపు లేదా బ్యాటరీ వైపు చూపి, క్యాప్చర్ చేయండి',
  },
  vaCapture: { en: 'Capture & check', hi: 'कैप्चर करें और जाँचें', te: 'క్యాప్చర్ చేసి తనిఖీ చేయండి' },
  vaClose: { en: 'Close voice agent', hi: 'वॉइस एजेंट बंद करें', te: 'వాయిస్ ఏజెంట్ మూసివేయండి' },
  vaClear: { en: 'New session', hi: 'नया सेशन', te: 'కొత్త సెషన్' },
  vaType: { en: 'Type instead', hi: 'लिखकर पूछें', te: 'టైప్ చేయండి' },
  vaPlaceholder: { en: 'Say or type the job…', hi: 'काम बोलिए या लिखिए…', te: 'పని చెప్పండి లేదా టైప్ చేయండి…' },
  vaHint: {
    en: 'Speak in English, Hindi or Telugu',
    hi: 'अंग्रेज़ी, हिंदी या तेलुगु में बोलिए',
    te: 'ఇంగ్లీష్, హిందీ లేదా తెలుగులో మాట్లాడండి',
  },
  vaNoVoice: {
    en: 'This browser has no voice input. Type below — the four-step answer still works.',
    hi: 'इस ब्राउज़र में आवाज़ इनपुट नहीं है। नीचे लिखिए — चार कदमों वाला जवाब मिलेगा।',
    te: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ లేదు. కింద టైప్ చేయండి — నాలుగు అడుగుల సమాధానం వస్తుంది.',
  },
  vaMicDenied: {
    en: 'Microphone is blocked. Allow the mic in your browser, or type below.',
    hi: 'माइक्रोफ़ोन बंद है। ब्राउज़र में माइक की अनुमति दें, या नीचे लिखें।',
    te: 'మైక్రోఫోన్ బ్లాక్ అయింది. బ్రౌజర్‌లో మైక్ అనుమతి ఇవ్వండి, లేదా కింద టైప్ చేయండి.',
  },
  vaNoSpeech: {
    en: 'I did not hear anything. Try again or type below.',
    hi: 'कुछ सुनाई नहीं दिया। फिर कोशिश करें या नीचे लिखें।',
    te: 'ఏమీ వినిపించలేదు. మళ్లీ ప్రయత్నించండి లేదా కింద టైప్ చేయండి.',
  },
  vaNetwork: {
    en: 'Voice input needs internet in this browser. Type below — the answer is the same.',
    hi: 'इस ब्राउज़र में आवाज़ के लिए इंटरनेट चाहिए। नीचे लिखें — जवाब वही मिलेगा।',
    te: 'ఈ బ్రౌజర్‌లో వాయిస్‌కు ఇంటర్నెట్ కావాలి. కింద టైప్ చేయండి — సమాధానం అదే.',
  },
  vaCameraOff: { en: 'Close camera', hi: 'कैमरा बंद करें', te: 'క్యామెరా మూసివేయండి' },
  vaCameraDenied: {
    en: 'Camera not available. Allow camera access, or pick a sample photo below.',
    hi: 'कैमरा उपलब्ध नहीं है। कैमरा की अनुमति दें, या नीचे नमूना फ़ोटो चुनें।',
    te: 'క్యామెరా అందుబాటులో లేదు. క్యామెరా అనుమతి ఇవ్వండి, లేదా కింద నమూనా ఫోటో ఎంచుకోండి.',
  },
  vaWorkflow: { en: 'Field workflow', hi: 'फ़ील्ड वर्कफ़्लो', te: 'ఫీల్డ్ వర్క్‌ఫ్లో' },
  vaEmpty: {
    en: 'Nothing asked yet. Tap the mic, type the job, or scan a photo.',
    hi: 'अभी कुछ नहीं पूछा। माइक दबाएँ, काम लिखें, या फ़ोटो स्कैन करें।',
    te: 'ఇంకా ఏమీ అడగలేదు. మైక్ నొక్కండి, పని టైప్ చేయండి, లేదా ఫోటో స్కాన్ చేయండి.',
  },
  vaQuick: { en: 'Try one of these', hi: 'इनमें से एक चुनें', te: 'వీటిలో ఒకటి ఎంచుకోండి' },
  vaScanned: { en: 'Photo checked', hi: 'फ़ोटो जाँची गई', te: 'ఫోటో తనిఖీ అయింది' },
  vaLive: { en: 'LIVE', hi: 'लाइव', te: 'లైవ్' },
  vaSample: { en: 'Sample photo', hi: 'नमूना फ़ोटो', te: 'నమూనా ఫోటో' },
  wfWhat: { en: '01 / What is it?', hi: '01 / क्या है?', te: '01 / ఏమిటి?' },
  wfWhere: { en: '02 / Where is it?', hi: '02 / कहाँ है?', te: '02 / ఎక్కడ ఉంది?' },
  wfHow: { en: '03 / How does it work?', hi: '03 / यह कैसे काम करता है?', te: '03 / ఇది ఎలా పనిచేస్తుంది?' },
  wfFix: { en: '04 / How to fix safely', hi: '04 / सुरक्षित मरम्मत कैसे करें', te: '04 / సురక్షితంగా ఎలా సరిచేయాలి' },
  vaGateLocked: {
    en: 'Repair steps stay locked until you confirm this isolation.',
    hi: 'जब तक आप यह ऊर्जा बंद होने की पुष्टि नहीं करेंगे, मरम्मत के कदम बंद रहेंगे।',
    te: 'ఈ ఐసోలేషన్ నిర్ధారించేదాకా మరమ్మతు అడుగులు లాక్‌గా ఉంటాయి.',
  },
  vaGateConfirm: {
    en: 'I have isolated it — unlock the steps',
    hi: 'मैंने बंद कर दिया — कदम खोलें',
    te: 'నేను ఆపేశాను — అడుగులు తెరవండి',
  },
  vaGateDone: {
    en: 'Isolation confirmed. Work slowly and keep the tester with you.',
    hi: 'ऊर्जा बंद की पुष्टि हुई। धीरे काम करें और टेस्टर पास रखें।',
    te: 'ఐసోలేషన్ నిర్ధారణ అయింది. నెమ్మదిగా పని చేయండి, టెస్టర్ దగ్గర ఉంచుకోండి.',
  },
  vaStepLocked: {
    en: 'Locked — confirm isolation first',
    hi: 'बंद है — पहले ऊर्जा बंद होने की पुष्टि करें',
    te: 'లాక్‌లో ఉంది — ముందు ఐసోలేషన్ నిర్ధారించండి',
  },
  vaTools: { en: 'Tools you need', hi: 'ज़रूरी औज़ार', te: 'కావాల్సిన సాధనాలు' },
  vaPpe: { en: 'Wear before you start', hi: 'शुरू से पहले पहनें', te: 'మొదలుపెట్టే ముందు ధరించండి' },
  vaEscalate: {
    en: 'Call a licensed technician when',
    hi: 'लाइसेंस्ड तकनीशियन को कब बुलाएँ',
    te: 'లైసెన్స్ ఉన్న టెక్నీషియన్‌ను ఎప్పుడు పిలవాలి',
  },
  vaHighRisk: {
    en: 'HIGH RISK · call a licensed technician',
    hi: 'उच्च जोखिम · लाइसेंस्ड तकनीशियन को बुलाएँ',
    te: 'అధిక ప్రమాదం · లైసెన్స్ ఉన్న టెక్నీషియన్‌ను పిలవండి',
  },
  vaIsolated: { en: 'Isolated', hi: 'बंद', te: 'ఆపేశారు' },
  vaSettings: {
    en: 'Voice & AI settings',
    hi: 'आवाज़ और AI सेटिंग',
    te: 'వాయిస్ మరియు AI సెట్టింగ్‌లు',
  },
  vaBack: { en: 'Back to voice', hi: 'आवाज़ पर वापस', te: 'వాయిస్‌కు తిరిగి' },
  vaAiTitle: { en: 'Online AI answers', hi: 'ऑनलाइन AI जवाब', te: 'ఆన్‌లైన్ AI సమాధానాలు' },
  vaAiHelp: {
    en: 'Ustaad answers any question online, like a big AI assistant — and it needs no key. Pick FREE and just ask. Paste your own key only if you want to use your own provider.',
    hi: 'Ustaad हर सवाल का जवाब ऑनलाइन देता है, बड़े AI की तरह — और इसके लिए key नहीं चाहिए। FREE चुनकर सीधे पूछें। अपनी key सिर्फ़ तब डालें जब अपना provider इस्तेमाल करना हो।',
    te: 'ఉస్తాద్ ఏ ప్రశ్నకైనా ఆన్‌లైన్‌లో సమాధానం ఇస్తుంది, పెద్ద AI లాగా — దానికి key అవసరం లేదు. FREE ఎంచుకుని నేరుగా అడగండి. మీ సొంత provider వాడాలంటే మాత్రమే key పెట్టండి.',
  },
  vaAiFreeMode: { en: 'FREE · no key', hi: 'फ़्री · बिना key', te: 'ఫ్రీ · key లేదు' },
  vaAiKeyMode: { en: 'My own key', hi: 'अपनी key', te: 'నా సొంత key' },
  vaAiFreeBadge: { en: 'AI FREE', hi: 'AI फ़्री', te: 'AI ఫ్రీ' },
  vaAiSharedBadge: { en: 'AI SHARED', hi: 'AI साझा', te: 'AI షేర్డ్' },
  vaAiSharedNote: {
    en: 'This site already carries one shared AI key, so you do not need to add anything. A key you paste here replaces it for you only.',
    hi: 'इस साइट में पहले से एक साझा AI key है, आपको कुछ डालने की ज़रूरत नहीं। यहाँ डाली key सिर्फ़ आपके लिए उसे बदल देती है।',
    te: 'ఈ సైట్‌లో ఇప్పటికే ఒక షేర్డ్ AI key ఉంది, మీరు ఏమీ పెట్టాల్సిన అవసరం లేదు. ఇక్కడ పెట్టే key మీకు మాత్రమే దాన్ని మారుస్తుంది.',
  },
  vaAiFreeHelp: {
    en: 'Free mode uses a public AI relay, so the question leaves the phone and the answer can take a few seconds. Switch it off below to keep everything on the device.',
    hi: 'फ़्री मोड में सवाल एक सार्वजनिक AI सर्विस को जाता है, इसलिए जवाब में कुछ सेकंड लग सकते हैं। सब कुछ फ़ोन पर ही रखना हो तो नीचे इसे बंद करें।',
    te: 'ఫ్రీ మోడ్‌లో ప్రశ్న ఒక పబ్లిక్ AI సర్వీసుకు వెళ్తుంది, సమాధానానికి కొన్ని సెకన్లు పట్టవచ్చు. అంతా ఫోన్‌లోనే ఉంచాలంటే కింద దాన్ని ఆఫ్ చేయండి.',
  },
  vaAiKey: { en: 'API key', hi: 'API key', te: 'API key' },
  vaAiModel: { en: 'Model', hi: 'मॉडल', te: 'మోడల్' },
  vaAiBase: { en: 'API base URL', hi: 'API base URL', te: 'API base URL' },
  vaAiEnable: {
    en: 'Use online AI for answers',
    hi: 'जवाबों के लिए ऑनलाइन AI चलाएँ',
    te: 'సమాధానాలకు ఆన్‌లైన్ AI వాడండి',
  },
  vaAiSave: { en: 'Save in this browser', hi: 'इस ब्राउज़र में सेव करें', te: 'ఈ బ్రౌజర్‌లో సేవ్ చేయండి' },
  vaAiSaved: {
    en: 'Saved. This device only.',
    hi: 'सेव हो गया। सिर्फ़ इस डिवाइस पर।',
    te: 'సేవ్ అయింది. ఈ పరికరంలో మాత్రమే.',
  },
  vaAiOn: { en: 'ONLINE AI', hi: 'ऑनलाइन AI', te: 'ఆన్‌లైన్ AI' },
  vaAiOff: { en: 'ON-DEVICE', hi: 'डिवाइस पर', te: 'పరికరంలోనే' },
  vaAiFailed: {
    en: 'Online AI did not answer. Showing the on-device answer instead.',
    hi: 'ऑनलाइन AI ने जवाब नहीं दिया। फ़ोन वाला जवाब दिखाया जा रहा है।',
    te: 'ఆన్‌లైన్ AI సమాధానం ఇవ్వలేదు. ఫోన్‌లోని సమాధానం చూపిస్తున్నాం.',
  },
  vaAiPrivacy: {
    en: 'Free mode sends only your question to a public AI relay. A key you paste stays in this browser and goes only to your provider. Nothing is stored on any server of ours.',
    hi: 'फ़्री मोड में सिर्फ़ आपका सवाल एक सार्वजनिक AI सर्विस को जाता है। आपकी डाली key इसी ब्राउज़र में रहती है और सिर्फ़ आपके provider को जाती है। हमारे किसी सर्वर पर कुछ नहीं रखा जाता।',
    te: 'ఫ్రీ మోడ్‌లో మీ ప్రశ్న మాత్రమే ఒక పబ్లిక్ AI సర్వీసుకు వెళ్తుంది. మీరు పెట్టిన key ఈ బ్రౌజర్‌లోనే ఉండి మీ provider‌కే వెళ్తుంది. మా సర్వర్‌లో ఏదీ నిల్వ ఉండదు.',
  },
  vaVoice: { en: 'Speaking voice', hi: 'बोलने वाली आवाज़', te: 'మాట్లాడే వాయిస్' },
  vaVoiceNatural: { en: 'natural', hi: 'प्राकृतिक', te: 'సహజం' },
  vaVoiceBasic: { en: 'basic', hi: 'साधारण', te: 'సాధారణం' },
  vaVoiceNone: {
    en: 'No voice is installed for this language on this phone.',
    hi: 'इस फ़ोन पर इस भाषा की आवाज़ नहीं है।',
    te: 'ఈ ఫోన్‌లో ఈ భాషకు వాయిస్ లేదు.',
  },
  vaVoiceHelp: {
    en: 'For clearer Telugu or Hindi speech, install that voice in your phone settings (Android: Settings → Text-to-speech → Install voice data).',
    hi: 'तेलुगु या हिंदी साफ़ सुनने के लिए फ़ोन की सेटिंग में वह आवाज़ इंस्टॉल करें (Android: Settings → Text-to-speech → Install voice data)।',
    te: 'తెలుగు లేదా హిందీ స్పష్టంగా వినడానికి ఫోన్ సెట్టింగ్‌లో ఆ వాయిస్ ఇన్‌స్టాల్ చేయండి (Android: Settings → Text-to-speech → Install voice data).',
  },
  vaAiHint: {
    en: 'That one needs online AI, which is not answering right now. Name the part or scan a photo and I will answer on the device.',
    hi: 'उस सवाल के लिए ऑनलाइन AI चाहिए, जो अभी जवाब नहीं दे रहा। हिस्सा बताइए या फ़ोटो स्कैन करें, मैं फ़ोन पर ही जवाब दूँगा।',
    te: 'ఆ ప్రశ్నకు ఆన్‌లైన్ AI కావాలి, అది ఇప్పుడు సమాధానం ఇవ్వడం లేదు. భాగం చెప్పండి లేదా ఫోటో స్కాన్ చేయండి, నేను ఫోన్‌లోనే సమాధానం చెబుతాను.',
  },
  vaVoiceTest: { en: 'Hear a sample', hi: 'आवाज़ सुनें', te: 'వాయిస్ వినండి' },
  pwaInstall: { en: 'Install app', hi: 'ऐप इंस्टॉल करें', te: 'యాప్ ఇన్‌స్టాల్ చేయండి' },
  pwaInstallHint: {
    en: 'Install Ustaad — opens like an app, works without internet.',
    hi: 'Ustaad इंस्टॉल करें — ऐप की तरह खुलेगा, बिना इंटरनेट चलेगा।',
    te: 'ఉస్తాద్ ఇన్‌స్టాల్ చేయండి — యాప్‌లా తెరుచుకుంటుంది, ఇంటర్నెట్ లేకుండా పనిచేస్తుంది.',
  },
  pwaIosHint: {
    en: 'On iPhone: tap Share, then Add to Home Screen.',
    hi: 'iPhone पर: Share दबाएँ, फिर Add to Home Screen चुनें।',
    te: 'iPhoneలో: Share నొక్కి, తర్వాత Add to Home Screen ఎంచుకోండి.',
  },
  pwaOffline: {
    en: 'Offline · answers come from this phone',
    hi: 'ऑफ़लाइन · जवाब इसी फ़ोन से आ रहे हैं',
    te: 'ఆఫ్‌లైన్ · సమాధానాలు ఈ ఫోన్ నుంచే',
  },
  pwaUpdate: { en: 'New version ready', hi: 'नया वर्ज़न तैयार', te: 'కొత్త వెర్షన్ సిద్ధం' },
  pwaReload: { en: 'Reload', hi: 'रीलोड', te: 'రీలోడ్' },
  pwaDone: { en: 'Dismiss', hi: 'हटाएँ', te: 'తీసేయండి' },
  vaVoicePick: { en: 'Pick a voice', hi: 'आवाज़ चुनें', te: 'వాయిస్ ఎంచుకోండి' },
  vaVoiceAuto: { en: 'Automatic (best on this phone)', hi: 'ऑटो (फ़ोन में सबसे अच्छी)', te: 'ఆటో (ఫోన్‌లో బెస్ట్)' },
  vaVoiceMissingShort: {
    en: 'No Telugu voice on this phone — speaking it in English. Add Telugu in the gear ⚙ settings.',
    hi: 'इस फ़ोन में तेलुगु आवाज़ नहीं है — अंग्रेज़ी में बोल रहा हूँ। गियर ⚙ में जोड़ने का तरीका देखें।',
    te: 'ఈ ఫోన్‌లో తెలుగు వాయిస్ లేదు — ఇంగ్లీష్‌లో చెబుతున్నాను. గేర్ ⚙ సెట్టింగ్‌లో చేర్చడం చూడండి.',
  },
  vaListenLang: {
    en: 'This browser cannot hear Telugu. Type the question, or switch to English for the mic.',
    hi: 'यह ब्राउज़र तेलुगु सुन नहीं सकता। सवाल टाइप करें, या माइक के लिए अंग्रेज़ी चुनें।',
    te: 'ఈ బ్రౌజర్ తెలుగు వినలేదు. ప్రశ్న టైప్ చేయండి, లేదా మైక్ కోసం ఇంగ్లీష్ ఎంచుకోండి.',
  },
  introSkip: { en: 'Skip', hi: 'छोड़ें', te: 'దాటవేయి' },
  introNext: { en: 'Next', hi: 'आगे', te: 'తర్వాత' },
  introReplay: { en: 'Replay briefing', hi: 'फिर से देखें', te: 'మళ్లీ చూడండి' },
  introS1Title: {
    en: 'Safety, before speed.',
    hi: 'रफ़्तार से पहले, सुरक्षा।',
    te: 'వేగం కంటే ముందు, భద్రత.',
  },
  introS1Sub: {
    en: 'A field copilot for electricians, plumbers and mechanics. First your language — then your trade.',
    hi: 'Ustaad इलेक्ट्रीशियन, प्लंबर और मैकेनिक का फ़ील्ड साथी है। अपनी भाषा चुनें — पूरी साइट साथ बदल जाएगी।',
    te: 'ఉస్తాద్ ఎలక్ట్రీషియన్, ప్లంబర్, మెకానిక్‌ల ఫీల్డ్ సహాయకుడు. మీ భాష ఎంచుకోండి — సైట్ మొత్తం మారుతుంది.',
  },
  introTradeKicker: { en: 'YOUR TRADE', hi: 'आपका काम', te: 'మీ పని' },
  introTradeTitle: {
    en: 'What’s your line?',
    hi: 'आपका काम क्या है?',
    te: 'మీ పని ఏమిటి?',
  },
  introTradeSub: {
    en: 'Pick your trade. The example case, the voice questions and the rest of this site change with you.',
    hi: 'अपना काम चुनें। उदाहरण, आवाज़ के सवाल और पूरी साइट आपके हिसाब से बदल जाएगी।',
    te: 'మీ పని ఎంచుకోండి. ఉదాహరణ, వాయిస్ ప్రశ్నలు, సైట్ మొత్తం మీకు తగ్గట్టు మారుతాయి.',
  },
  introTradeCase: { en: 'Your starting case', hi: 'आपका पहला केस', te: 'మీ మొదటి కేసు' },
  introVoiceHeardElectrician: {
    en: '“Anna, this switch gives a shock when I touch the fan.”',
    hi: '“भैया, पंखा चालू करते ही स्विच में झटका लगता है।”',
    te: '“అన్నా, ఫ్యాన్ ఆన్ చేస్తే స్విచ్‌లో షాక్ కొడుతోంది.”',
  },
  introVoiceHeardPlumber: {
    en: '“Anna, gas smell is coming from under the kitchen sink.”',
    hi: '“भैया, रसोई के सिंक के नीचे से गैस की गंध आ रही है।”',
    te: '“అన్నా, వంటగది సింక్ కింద నుంచి గ్యాస్ వాసన వస్తోంది.”',
  },
  introVoiceHeardMechanic: {
    en: '“Anna, the bike only clicks, it is not starting.”',
    hi: '“भैया, बाइक सिर्फ़ क्लिक करती है, स्टार्ट नहीं होती।”',
    te: '“అన్నా, బైక్ క్లిక్ మాత్రమే అవుతోంది, స్టార్ట్ అవ్వట్లేదు.”',
  },
  introVoiceKicker: { en: 'VOICE', hi: 'आवाज़', te: 'వాయిస్' },
  introVoiceTitle: { en: 'Talk. Don’t type.', hi: 'बोलिए। टाइप नहीं।', te: 'మాట్లాడండి. టైప్ చేయకండి.' },
  introVoiceSub: {
    en: 'Hands busy, gloves on? Tap the mic and ask. Ustaad answers out loud, one safe step at a time.',
    hi: 'हाथ व्यस्त, दस्ताने पहने हैं? माइक दबाकर पूछें। Ustaad बोलकर जवाब देगा, एक-एक सुरक्षित कदम।',
    te: 'చేతులు బిజీగా ఉన్నాయా? మైక్ నొక్కి అడగండి. ఉస్తాద్ బిగ్గరగా చెబుతుంది, ఒక్కో సురక్షిత అడుగు.',
  },
  introVoiceTap: { en: 'Tap the mic', hi: 'माइक दबाएँ', te: 'మైక్ నొక్కండి' },
  introVoiceHeard: {
    en: '“Anna, my ceiling fan is turning very slowly.”',
    hi: '“भैया, मेरा पंखा बहुत धीमा घूम रहा है।”',
    te: '“అన్నా, నా ఫ్యాన్ చాలా నెమ్మదిగా తిరుగుతోంది.”',
  },
  introProtoKicker: { en: 'PROTOCOL', hi: 'तरीका', te: 'ప్రోటోకాల్' },
  introProtoTitle: {
    en: 'Four questions. Every single time.',
    hi: 'चार सवाल। हर बार।',
    te: 'నాలుగు ప్రశ్నలు. ప్రతిసారీ.',
  },
  introProtoSub: {
    en: 'No answer is allowed to skip a step. What is it, where is it, how does it work, how to fix it safely.',
    hi: 'कोई जवाब कदम नहीं छोड़ सकता। क्या है, कहाँ है, कैसे काम करता है, सुरक्षित कैसे ठीक करें।',
    te: 'ఏ సమాధానమూ అడుగు దాటదు. ఏమిటి, ఎక్కడ ఉంది, ఎలా పనిచేస్తుంది, సురక్షితంగా ఎలా చేయాలి.',
  },
  introLockKicker: { en: 'SAFETY LOCK', hi: 'सुरक्षा ताला', te: 'భద్రతా లాక్' },
  introLockTitle: { en: 'Stop. Isolate first.', hi: 'रुकें। पहले बिजली बंद।', te: 'ఆగండి. ముందు విద్యుత్ ఆపండి.' },
  introLockSub: {
    en: 'Every repair step stays locked until you confirm the power, gas or fuel is off. Try the lock here.',
    hi: 'बिजली, गैस या ईंधन बंद होने की पुष्टि तक हर मरम्मत कदम बंद रहता है। यहाँ ताला आज़माएँ।',
    te: 'విద్యుత్, గ్యాస్ లేదా ఇంధనం ఆపినట్టు నిర్ధారించే వరకు ప్రతీ మరమ్మతు అడుగు లాక్‌లో ఉంటుంది. ఇక్కడ ప్రయత్నించండి.',
  },
  introLockHold: { en: 'Hold to isolate', hi: 'दबाकर रखें', te: 'నొక్కి పట్టుకోండి' },
  introLockHeld: { en: 'Isolated · steps unlocked', hi: 'बंद · कदम खुले', te: 'ఆపేశారు · అడుగులు తెరిచాయి' },
  introReadyKicker: { en: 'READY', hi: 'तैयार', te: 'సిద్ధం' },
  introReadyTitle: { en: 'You’re set, anna.', hi: 'तैयार हैं, भैया।', te: 'సిద్ధమయ్యారు, అన్నా.' },
  introReadySub: {
    en: 'No key, no sign-in, no tracker. Install it on this phone and it keeps working without internet.',
    hi: 'कोई key नहीं, कोई साइन-इन नहीं, कोई ट्रैकर नहीं। फ़ोन में इंस्टॉल करें, बिना इंटरनेट भी चलेगा।',
    te: 'key లేదు, సైన్-ఇన్ లేదు, ట్రాకర్ లేదు. ఈ ఫోన్‌లో ఇన్‌స్టాల్ చేయండి, ఇంటర్నెట్ లేకుండా కూడా పనిచేస్తుంది.',
  },
  introOpenPhone: { en: 'Open the phone', hi: 'फ़ोन खोलें', te: 'ఫోన్ తెరవండి' },
  introExplore: { en: 'Explore the site', hi: 'साइट देखें', te: 'సైట్ చూడండి' },
  introChipKeys: { en: '0 API keys', hi: '0 API key', te: '0 API key' },
  introChipOffline: { en: 'Works offline', hi: 'बिना इंटरनेट चलेगा', te: 'ఆఫ్‌లైన్‌లో పనిచేస్తుంది' },
  introChipLang: { en: '3 languages', hi: '3 भाषाएँ', te: '3 భాషలు' },
  mqSafety: {
    en: 'ISOLATE FIRST · PROVE IT DEAD · PPE ON · ONE STEP AT A TIME',
    hi: 'पहले बंद करें · डेड जाँचें · PPE पहनें · एक-एक कदम',
    te: 'ముందు ఆపండి · డెడ్ నిరూపించండి · PPE ధరించండి · ఒక్కో అడుగు',
  },
  specsEyebrow: { en: 'USTAAD ( SPECS )', hi: 'USTAAD ( ब्यौरा )', te: 'USTAAD ( వివరాలు )' },
  specsTitle: { en: 'Technical specs.', hi: 'तकनीकी ब्यौरा।', te: 'సాంకేతిక వివరాలు.' },
  heroFor: { en: 'FIELD COPILOT FOR', hi: 'फ़ील्ड साथी —', te: 'ఫీల్డ్ సహాయకుడు —' },
  heroImA: { en: 'I am a', hi: 'मैं हूँ', te: 'నేను' },
  heroStartMyDemo: { en: 'Start my demo', hi: 'मेरा डेमो चलाएँ', te: 'నా డెమో చలించండి' },
  heroSeeAnswers: { en: 'See the four answers', hi: 'चारों जवाब देखें', te: 'నాలుగు జవాబులు చూడండి' },
  heroCaseLabel: { en: 'TODAY’S CASE FOR YOU', hi: 'आज का केस — आपके लिए', te: 'ఈరోజు కేసు — మీ కోసం' },
  demoYourTrade: { en: 'YOUR TRADE', hi: 'आपका काम', te: 'మీ పని' },
  demosForTrade: { en: 'Yours is first', hi: 'आपका पहले', te: 'మీది ముందు' },
  specTrades: { en: 'Built for', hi: 'किसके लिए', te: 'ఎవరి కోసం' },
  specLanguages: { en: 'Languages', hi: 'भाषाएँ', te: 'భాషలు' },
  specKeys: { en: 'API keys needed', hi: 'API key चाहिए', te: 'API key అవసరం' },
  specOffline: { en: 'Offline', hi: 'ऑफ़लाइन', te: 'ఆఫ్‌లైన్' },
  specVoice: { en: 'Voice', hi: 'आवाज़', te: 'వాయిస్' },
  specProtocol: { en: 'Answer format', hi: 'जवाब का ढाँचा', te: 'సమాధాన నిర్మాణం' },
  specTopics: { en: 'Built-in field topics', hi: 'अंदर के फ़ील्ड विषय', te: 'లోపలి ఫీల్డ్ విషయాలు' },
  specSize: { en: 'App size', hi: 'ऐप साइज़', te: 'యాప్ సైజు' },
  specPrivacy: { en: 'Privacy', hi: 'निजता', te: 'గోప్యత' },
  specOfflineValue: { en: 'Yes — installable app, works in aeroplane mode', hi: 'हाँ — इंस्टॉल करें, हवाई जहाज़ मोड में भी चलेगा', te: 'అవును — ఇన్‌స్టాల్ చేయండి, ఎయిర్‌ప్లేన్ మోడ్‌లోనూ పనిచేస్తుంది' },
  specVoiceValue: { en: 'Device speech in and out · no server', hi: 'फ़ोन की आवाज़ · कोई सर्वर नहीं', te: 'ఫోన్ వాయిస్ · సర్వర్ లేదు' },
  specProtocolValue: { en: 'What / Where / How / How to fix safely · isolation gate', hi: 'क्या / कहाँ / कैसे / सुरक्षित कैसे · बिजली बंद करने का ताला', te: 'ఏమిటి / ఎక్కడ / ఎలా / సురక్షితంగా ఎలా · ఐసొలేషన్ లాక్' },
  specTopicsValue: { en: '18 on-device topics + online AI for anything else', hi: '18 विषय फ़ोन पर + बाकी सब ऑनलाइन AI', te: '18 విషయాలు ఫోన్‌లో + మిగతావి ఆన్‌లైన్ AI' },
  specPrivacyValue: { en: 'No accounts, no trackers, key stays in your browser', hi: 'कोई खाता नहीं, कोई ट्रैकर नहीं, key आपके ब्राउज़र में', te: 'ఖాతాలు లేవు, ట్రాకర్లు లేవు, key మీ బ్రౌజర్‌లోనే' },
  vaTapPhoneHint: {
    en: 'Tap the phone to talk to Ustaad',
    hi: 'उस्ताद से बात करने के लिए फ़ोन पर टैप करें',
    te: 'ఉస్తాద్‌తో మాట్లాడటానికి ఫోన్‌ను తట్టండి',
  },
  vaStopChip: { en: 'STOP FIRST', hi: 'पहले रुकें', te: 'ముందు ఆగండి' },
  vaReadStep: { en: 'Read aloud', hi: 'सुनिए', te: 'వినండి' },
  vaStepNext: { en: 'Next step', hi: 'अगला कदम', te: 'తదుపరి అడుగు' },
  vaStepDone: { en: 'Step done', hi: 'कदम पूरा', te: 'అడుగు పూర్తి' },
  vaProgress: { en: 'Progress', hi: 'प्रगति', te: 'పురోగతి' },
  vaVoiceUnavailable: {
    en: 'Voice is not available here',
    hi: 'यहाँ आवाज़ उपलब्ध नहीं',
    te: 'ఇక్కడ వాయిస్ అందుబాటులో లేదు',
  },
};

export function t(key: string, lang: Language): string {
  const value = UI[key]?.[lang] ?? UI[key]?.en ?? key;
  return typeof value === 'string' ? value : value.join(' ');
}

export function tList(key: string, lang: Language): string[] {
  const value = UI[key]?.[lang] ?? UI[key]?.en ?? [];
  return Array.isArray(value) ? value : [value];
}

export function pick(text: LocalizedText, lang: Language): string {
  return text[lang] ?? text.en;
}
