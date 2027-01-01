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
    key: 'fan-slow',
    words: ['fan', 'ceiling fan', 'slow speed', 'fan slow', 'पंखा', 'फैन', 'ఫ్యాన్', 'ఫ్యాన్', 'slowly turning'],
    reply: {
      en: 'Anna, a ceiling fan that turns very slowly is usually a weak capacitor, not a dead motor.',
      hi: 'भैया, बहुत धीमा घूमता पंखा ज़्यादातर कमज़ोर कैपेसिटर की वजह से होता है, मोटर खराब होने से नहीं।',
      te: 'అన్నా, చాలా నెమ్మదిగా తిరిగే సీలింగ్ ఫ్యాన్ సాధారణంగా కెపాసిటర్ బలహీనం కావడం వల్లే, మోటార్ పోవడం వల్ల కాదు.',
    },
    steps: {
      en: [
        'Switch off the fan MCB and prove the point dead with a tester.',
        'Open the canopy and check the capacitor; replace it with the same µF and voltage rating.',
        'If the winding smells burnt or the shaft feels tight by hand, stop and call an electrician.',
      ],
      hi: [
        'पंखे का MCB बंद करें और टेस्टर से जगह डेड जाँचें।',
        'कैनोपी खोलकर कैपेसिटर देखें; उसी µF और वोल्टेज रेटिंग का नया लगाएँ।',
        'वाइंडिंग जली बू आए या शाफ्ट हाथ से कड़ा लगे तो रुकें और इलेक्ट्रीशियन को बुलाएँ।',
      ],
      te: [
        'ఫ్యాన్ MCB ఆఫ్ చేసి టెస్టర్‌తో చోటు డెడ్ అని నిరూపించండి.',
        'క్యానోపీ తెరిచి కెపాసిటర్ చూడండి; అదే µF, వోల్టేజ్ రేటింగ్ కొత్తది పెట్టండి.',
        'వైండింగ్ కాలిన వాసన వస్తే లేదా షాఫ్ట్ చేతికి గట్టిగా ఉంటే ఆగి ఎలక్ట్రీషియన్‌ను పిలవండి.',
      ],
    },
  },
  {
    key: 'inverter',
    words: ['inverter', 'ups', 'battery backup', 'not charging', 'इनवर्टर', 'इन्वर्टर', 'इनवर्टर', 'బ్యాకప్', 'ఇన్వర్టర్', 'ఇన్వర్టర్'],
    reply: {
      en: 'An inverter that never reaches full charge is usually a bad battery or a loose terminal, not the board.',
      hi: 'पूरा चार्ज न होने वाला इन्वर्टर अक्सर खराब बैटरी या ढीले टर्मिनल की वजह से होता है, बोर्ड की नहीं।',
      te: 'పూర్తిగా ఛార్జ్ కాని ఇన్వర్టర్ సాధారణంగా పాడైన బ్యాటరీ లేదా లూస్ టర్మినల్ వల్లే, బోర్డు వల్ల కాదు.',
    },
    steps: {
      en: [
        'Switch off the mains supply to the inverter and unplug the battery leads.',
        'Clean and tighten both battery terminals, then check the battery voltage with a multimeter.',
        'If it still reads below 11.8 V after charging, replace the battery — do not open the inverter casing.',
      ],
      hi: [
        'इन्वर्टर की मुख्य सप्लाई बंद करें और बैटरी के तार निकालें।',
        'दोनों टर्मिनल साफ कर कसें, फिर मल्टीमीटर से बैटरी वोल्टेज जाँचें।',
        'चार्ज के बाद भी 11.8 V से कम रहे तो बैटरी बदलें — इन्वर्टर का ढक्कन न खोलें।',
      ],
      te: [
        'ఇన్వర్టర్ మెయిన్ సప్లై ఆఫ్ చేసి బ్యాటరీ తీగలు విడదీయండి.',
        'రెండు టర్మినల్స్ శుభ్రం చేసి బిగించి, మల్టీమీటర్‌తో బ్యాటరీ వోల్టేజ్ చూడండి.',
        'ఛార్జ్ తర్వాతా 11.8 V కంటే తక్కువ ఉంటే బ్యాటరీ మార్చండి — ఇన్వర్టర్ మూత తెరవకండి.',
      ],
    },
  },
  {
    key: 'geyser',
    words: ['geyser', 'water heater', 'hot water', 'गीज़र', 'गीजर', 'గీజర్', 'గీజర్', 'no hot water'],
    reply: {
      en: 'A geyser that runs but stays cold is usually the thermostat or the heating element, not the whole unit.',
      hi: 'चलता पर ठंडा रहने वाला गीज़र अक्सर थर्मोस्टेट या हीटिंग एलिमेंट की वजह से होता है, पूरी मशीन की नहीं।',
      te: 'నడుస్తున్నా వేడి కాని గీజర్ సాధారణంగా థర్మోస్టాట్ లేదా హీటింగ్ ఎలిమెంట్ వల్లే, పూర్తి యూనిట్ వల్ల కాదు.',
    },
    steps: {
      en: [
        'Switch off the geyser MCB at the board — never trust the geyser switch alone.',
        'Drain the tank, check the thermostat setting first, then look for a broken element.',
        'Fit the same wattage and rating, refill the tank with water before switching the power on.',
      ],
      hi: [
        'बोर्ड पर गीज़र का MCB बंद करें — सिर्फ़ गीज़र के स्विच पर भरोसा न करें।',
        'टैंक खाली कर पहले थर्मोस्टेट सेटिंग देखें, फिर एलिमेंट टूटा है या नहीं।',
        'उसी वाट और रेटिंग का पार्ट लगाएँ, बिजली चालू करने से पहले टैंक पानी से भरें।',
      ],
      te: [
        'బోర్డులో గీజర్ MCB ఆఫ్ చేయండి — గీజర్ స్విచ్‌ను మాత్రమే నమ్మకండి.',
        'ట్యాంక్ ఖాళీ చేసి ముందు థర్మోస్టాట్ సెట్టింగ్ చూడండి, తర్వాత ఎలిమెంట్ కాలిందా చూడండి.',
        'అదే వాటేజ్, రేటింగ్ పార్ట్ పెట్టండి; కరెంట్ ఇచ్చే ముందు ట్యాంక్ నీళ్లతో నింపండి.',
      ],
    },
  },
  {
    key: 'pump',
    words: ['pump', 'borewell', 'submersible', 'water motor', 'पंप', 'बोरवेल', 'మోటర్', 'పంప్', 'బోరు', 'బోర్‌వెల్'],
    reply: {
      en: 'A pump that hums but will not start is usually running dry, tripped at the starter, or has a weak capacitor.',
      hi: 'गुनगुनाता पर न चालू होता पंप अक्सर सूखा चल रहा होता है, स्टार्टर ट्रिप है या कैपेसिटर कमज़ोर है।',
      te: 'గుర్రుగుర్రుమంటున్నా స్టార్ట్ కాని పంప్ సాధారణంగా ఎండగా నడుస్తోంది, స్టార్టర్ ట్రిప్ అయింది లేదా కెపాసిటర్ బలహీనం.',
    },
    steps: {
      en: [
        'Switch off the pump MCB and prove it dead before opening the starter or panel.',
        'Check the water level first — never run a pump dry, it burns the winding.',
        'Reset the starter once; if it trips again, stop and call a pump mechanic.',
      ],
      hi: [
        'पंप का MCB बंद करें और स्टार्टर या पैनल खोलने से पहले डेड जाँचें।',
        'पहले पानी का स्तर देखें — पंप कभी सूखा न चलाएँ, वाइंडिंग जल जाती है।',
        'स्टार्टर एक बार रीसेट करें; फिर ट्रिप हो तो रुकें और पंप मैकेनिक को बुलाएँ।',
      ],
      te: [
        'పంప్ MCB ఆఫ్ చేసి, స్టార్టర్ లేదా ప్యానెల్ తెరిచే ముందు డెడ్ అని నిరూపించండి.',
        'ముందు నీటి మట్టం చూడండి — పంప్‌ను ఎప్పుడూ ఎండగా వదలకండి, వైండింగ్ కాలిపోతుంది.',
        'స్టార్టర్ ఒకసారి రీసెట్ చేయండి; మళ్లీ ట్రిప్ అయితే ఆగి పంప్ మెకానిక్‌ను పిలవండి.',
      ],
    },
  },
  {
    key: 'tap-drip',
    words: ['tap', 'dripping', 'drip', 'faucet', 'leaking tap', 'नल', 'टपक', 'కుళాయి', 'చెమ్మ', 'కారుతోంది'],
    reply: {
      en: 'A dripping tap is a worn washer or a cracked ceramic disc — cheap to fix, but do it before it wastes a tank.',
      hi: 'टपकता नल घिसी वॉशर या फटी सिरेमिक डिस्क की वजह से होता है — मरम्मत सस्ती है, पर टंकी बर्बाद होने से पहले करें।',
      te: 'చెమ్మగా కారే కుళాయి అరిగిన వాషర్ లేదా పగిలిన సెరామిక్ డిస్క్ వల్లే — మరమ్మతు చవక, కానీ ట్యాంక్ ఖాళీ అయ్యే ముందే చేయండి.',
    },
    steps: {
      en: [
        'Close the water valve under the sink or on the line and open the tap to release pressure.',
        'Open the handle and change the washer or ceramic cartridge — match the size exactly.',
        'Open the valve slowly, check for weeping at the base, and keep the area dry.',
      ],
      hi: [
        'सिंक के नीचे या लाइन पर वाल्व बंद करें और नल खोलकर दबाव निकालें।',
        'हैंडल खोलकर वॉशर या सिरेमिक कार्ट्रिज बदलें — साइज़ बिल्कुल वही लें।',
        'वाल्व धीरे खोलें, नीचे से रिसाव देखें और जगह सूखी रखें।',
      ],
      te: [
        'సింక్ కింద లేదా లైన్‌లో వాల్వ్ మూసి, కుళాయి తెరిచి ఒత్తిడి వదలండి.',
        'హ్యాండిల్ తెరిచి వాషర్ లేదా సెరామిక్ కార్ట్రిడ్జ్ మార్చండి — సైజ్ అదే ఉండాలి.',
        'వాల్వ్ నెమ్మదిగా తెరవండి, కింద కారుతోందా చూడండి, చోటు పొడిగా ఉంచండి.',
      ],
    },
  },
  {
    key: 'low-pressure',
    words: ['low pressure', 'pressure', 'less water', 'weak flow', 'slow water', 'दबाव', 'कम पानी', 'ओत్తిడి', 'ఒత్తిడి', 'నీళ్లు సరిగా'],
    reply: {
      en: 'Low pressure is usually a half-closed valve, a clogged aerator or air trapped in the line.',
      hi: 'कम दबाव अक्सर आधा बंद वाल्व, जमा हुआ एरेटर या लाइन में फँसी हवा की वजह से होता है।',
      te: 'తక్కువ ఒత్తిడి సాధారణంగా సగం మూసిన వాల్వ్, మురికైన ఏరేటర్ లేదా లైన్‌లో ఇరుక్కున్న గాలి వల్లే.',
    },
    steps: {
      en: [
        'Open every valve on that line fully and clean the tap aerator.',
        'Check the overhead tank outlet and the float valve — a stuck float cuts the flow.',
        'Open the nearest tap and let it run to clear trapped air, then re-check.',
      ],
      hi: [
        'उस लाइन के सारे वाल्व पूरे खोलें और नल का एरेटर साफ करें।',
        'ऊपर की टंकी का आउटलेट और फ्लोट वाल्व देखें — अटका फ्लोट पानी रोक देता है।',
        'सबसे पास का नल खोलकर हवा निकलने दें, फिर दोबारा जाँचें।',
      ],
      te: [
        'ఆ లైన్‌లోని అన్ని వాల్వ్‌లు పూర్తిగా తెరవండి, కుళాయి ఏరేటర్ శుభ్రం చేయండి.',
        'పైన ట్యాంక్ అవుట్‌లెట్, ఫ్లోట్ వాల్వ్ చూడండి — ఇరుక్కున్న ఫ్లోట్ నీటిని ఆపేస్తుంది.',
        'దగ్గరి కుళాయి తెరిచి గాలి పోనివ్వండి, తర్వాత మళ్లీ చూడండి.',
      ],
    },
  },
  {
    key: 'engine-hot',
    words: ['overheat', 'overheating', 'engine hot', 'hot engine', 'temperature high', 'गरम', 'ओवरहीट', 'వేడి', 'వేడెక్క'],
    reply: {
      en: 'An engine that runs hot is usually low coolant, blocked radiator fins or a dead fan — stop before it seizes.',
      hi: 'गरम होता इंजन अक्सर कम कूलेंट, बंद रेडिएटर फिन या न घूमने वाले पंखे की वजह से होता है — सीज़ होने से पहले रुकें।',
      te: 'వేడెక్కే ఇంజిన్ సాధారణంగా తక్కువ కూలెంట్, మూసుకున్న రేడియేటర్ ఫిన్‌లు లేదా ఆగిన ఫ్యాన్ వల్లే — సీజ్ అయ్యే ముందు ఆపండి.',
    },
    steps: {
      en: [
        'Switch the engine off and let it cool for at least 20 minutes — never open a hot radiator cap.',
        'Check the coolant level and look for leaks under the radiator and hoses.',
        'If the fan does not spin or the belt is loose, call a mechanic before driving again.',
      ],
      hi: [
        'इंजन बंद करें और कम से कम 20 मिनट ठंडा होने दें — गरम रेडिएटर का ढक्कन कभी न खोलें।',
        'कूलेंट स्तर देखें और रेडिएटर व होज़ के नीचे रिसाव खोजें।',
        'पंखा न घूमे या बेल्ट ढीली हो तो दोबारा चलाने से पहले मैकेनिक को बुलाएँ।',
      ],
      te: [
        'ఇంజిన్ ఆఫ్ చేసి కనీసం 20 నిమిషాలు చల్లబడనివ్వండి — వేడి రేడియేటర్ మూత ఎప్పుడూ తెరవకండి.',
        'కూలెంట్ మట్టం చూడండి, రేడియేటర్, హోస్ కింద లీక్ ఉందా చూడండి.',
        'ఫ్యాన్ తిరగకపోతే లేదా బెల్ట్ వదులుగా ఉంటే మళ్లీ నడపకముందే మెకానిక్‌ను పిలవండి.',
      ],
    },
  },
  {
    key: 'bike-start',
    words: ['not starting', 'self start', 'bike', 'scooter', 'car not start', 'स्टार्ट', 'बाइक', 'స్టార్ట్', 'బైక్', 'స్కూటర్'],
    reply: {
      en: 'A bike or car that will not start is usually the battery, the kill switch or a loose terminal — check those first.',
      hi: 'स्टार्ट न होने वाली बाइक या कार अक्सर बैटरी, किल स्विच या ढीले टर्मिनल की वजह से होती है — पहले वही देखें।',
      te: 'స్టార్ట్ కాని బైక్ లేదా కారు సాధారణంగా బ్యాటరీ, కిల్ స్విచ్ లేదా లూస్ టర్మినల్ వల్లే — ముందు అవే చూడండి.',
    },
    steps: {
      en: [
        'Check the kill switch and the side-stand switch first — both cut the engine.',
        'Clean and tighten the battery terminals; if the horn or light is weak, charge the battery.',
        'Do not push-start on a slope in traffic; if it still will not fire, call a mechanic.',
      ],
      hi: [
        'पहले किल स्विच और साइड-स्टैंड स्विच देखें — दोनों इंजन काट देते हैं।',
        'बैटरी टर्मिनल साफ कर कसें; हॉर्न या लाइट कमज़ोर हो तो बैटरी चार्ज करें।',
        'ट्रैफ़िक में ढलान पर धक्का स्टार्ट न करें; फिर भी न चले तो मैकेनिक को बुलाएँ।',
      ],
      te: [
        'ముందు కిల్ స్విచ్, సైడ్-స్టాండ్ స్విచ్ చూడండి — రెండూ ఇంజిన్ ఆపేస్తాయి.',
        'బ్యాటరీ టర్మినల్స్ శుభ్రం చేసి బిగించండి; హార్న్ లేదా లైట్ తక్కువగా ఉంటే బ్యాటరీ ఛార్జ్ చేయండి.',
        'ట్రాఫిక్‌లో వాలుపై పల్లం తోసి స్టార్ట్ చేయకండి; అప్పటికీ స్టార్ట్ కాకపోతే మెకానిక్‌ను పిలవండి.',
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
  // Score rules by how specific the matched keywords are: "overheating" (11)
  // must beat a generic "engine" (6), and "tap" alone must not win over the
  // dedicated dripping-tap rule.
  let best: Rule | null = null;
  let bestScore = 0;
  for (const rule of RULES) {
    if (rule.trades && !rule.trades.includes(trade)) continue;
    const score = rule.words.reduce(
      (acc, word) => acc + (q.includes(word.toLowerCase()) ? Math.min(word.length, 14) : 0),
      0
    );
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
