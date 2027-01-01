import { DemoPreset, LocalizedText } from '../types';
import switchboardImage from '../assets/images/preset-switchboard.jpg';
import pipeGasImage from '../assets/images/preset-pipe-gas.jpg';
import batteryImage from '../assets/images/preset-battery.jpg';

const DISCLAIMER: LocalizedText = {
  en: 'On-device visual clues only. Not a certified electrical, gas or mechanical inspection. Always isolate power, gas or fuel before touching.',
  hi: 'केवल फ़ोन पर मिलने वाले दृश्य संकेत। यह प्रमाणित जाँच नहीं है। छूने से पहले बिजली, गैस या ईंधन बंद करें।',
  te: 'కేవలం ఫోన్‌లో కనిపించే దృశ్య సూచనలు మాత్రమే. ఇది అధికారిక తనిఖీ కాదు. తాకే ముందు విద్యుత్, గ్యాస్ లేదా ఇంధనాన్ని ఆపండి.',
};

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'switchboard',
    trade: 'electrician',
    image: switchboardImage,
    tag: { en: '01 · ELECTRICIAN', hi: '01 · इलेक्ट्रीशियन', te: '01 · ఎలక్ట్రీషియన్' },
    title: {
      en: 'Sparking switchboard',
      hi: 'चिंगारी वाला स्विचबोर्ड',
      te: 'స్పార్క్ అయ్యే స్విచ్‌బోర్డు',
    },
    subtitle: {
      en: 'Exposed copper, charred switch, heat marks.',
      hi: 'खुला तांबा, जला स्विच, गर्मी के निशान।',
      te: 'బయటకు కనిపించే రాగి తీగ, కాలిన స్విచ్, వేడి గుర్తులు.',
    },
    result: {
      id: 'demo-switchboard',
      source: 'demo',
      trade: 'electrician',
      disclaimer: DISCLAIMER,
      firstStep: {
        en: 'Turn OFF the main MCB now. Test with a neon tester before touching any wire.',
        hi: 'अभी मुख्य MCB बंद करें। किसी भी तार को छूने से पहले टेस्टर से जाँचें।',
        te: 'ఇప్పుడే మెయిన్ MCB ఆఫ్ చేయండి. ఏ తీగనూ తాకే ముందు టెస్టర్‌తో తనిఖీ చేయండి.',
      },
      voiceSummary: {
        en: 'Stop. Sparking wire at the socket and a badly burnt switch. Switch off the main MCB, test for zero voltage, then replace both parts.',
        hi: 'रुकें। सॉकेट में चिंगारी वाला तार और पूरा जला स्विच दिख रहा है। मुख्य MCB बंद करें, वोल्टेज जाँचें, फिर दोनों पार्ट्स बदलें।',
        te: 'ఆగండి! సాకెట్ వద్ద స్పార్క్ అయ్యే తీగ, పూర్తిగా కాలిన స్విచ్ కనిపిస్తున్నాయి. మెయిన్ MCB ఆఫ్ చేసి, వోల్టేజ్ లేదని తనిఖీ చేసి, రెండింటినీ మార్చండి.',
      },
      findings: [
        {
          id: 'sb-live-wire',
          severity: 'high',
          box: { x: 68, y: 56, w: 19, h: 24 },
          title: {
            en: 'Exposed live copper & spark',
            hi: 'खुला लाइव तांबा और चिंगारी',
            te: 'బయటకు కనిపించే లైవ్ రాగి తీగ, స్పార్క్',
          },
          detail: {
            en: 'Bare copper strands are sticking out of the lower socket terminal. This can cause shock or fire.',
            hi: 'निचले सॉकेट टर्मिनल से नंगे तांबे के तार बाहर निकले हैं। इससे बिजली का झटका या आग लग सकती है।',
            te: 'కింది సాకెట్ టర్మినల్ నుంచి మెలికలు విప్పిన రాగి తీగలు బయటకు వచ్చాయి. దీనివల్ల షాక్ లేదా మంట వచ్చే అవకాశం ఉంది.',
          },
          steps: {
            en: [
              'Switch OFF the main breaker. Do not touch the copper.',
              'Confirm dead circuit with a tester on both wire and plate.',
              'Cut back frayed strands, re-terminate tightly, or replace the socket with an ISI marked 6A/16A unit.',
            ],
            hi: [
              'मुख्य ब्रेकर बंद करें। तांबे को हाथ न लगाएँ।',
              'टेस्टर से तार और प्लेट दोनों पर वोल्टेज न होने की पुष्टि करें।',
              'फटे सिरे काटकर टर्मिनल में कसें, या ISI वाला नया सॉकेट लगाएँ।',
            ],
            te: [
              'మెయిన్ బ్రేకర్ ఆఫ్ చేయండి. రాగి తీగను చేతితో తాకకండి.',
              'టెస్టర్‌తో తీగ, ప్లేట్ రెండింటిలోనూ వోల్టేజ్ లేదని నిర్ధారించండి.',
              'చిరిగిన కొనలు కత్తిరించి టర్మినల్‌లో గట్టిగా బిగించండి, లేదా ISI మార్క్ ఉన్న కొత్త సాకెట్ పెట్టండి.',
            ],
          },
        },
        {
          id: 'sb-charred-switch',
          severity: 'high',
          box: { x: 32, y: 26, w: 16, h: 41 },
          title: {
            en: 'Cracked & burnt switch',
            hi: 'फटा व जला हुआ स्विच',
            te: 'పగిలి కాలిన స్విచ్',
          },
          detail: {
            en: 'The middle rocker is cracked and blackened from overheating. Do not press it.',
            hi: 'बीच वाला स्विच गर्मी से फट व काला पड़ गया है। इसे दबाएँ नहीं।',
            te: 'మధ్య స్విచ్ వేడికి పగిలి నల్లబడిపోయింది. దీన్ని నొక్కకండి.',
          },
          steps: {
            en: [
              'Do not operate this switch even once.',
              'After isolating power, remove the module and inspect the wire insulation.',
              'Fit a new ISI marked switch of the same rating and tighten terminals firmly.',
            ],
            hi: [
              'इस स्विच को एक बार भी न दबाएँ।',
              'बिजली काटने के बाद मॉड्यूल निकालें और तार का इंसुलेशन देखें।',
              'उसी रेटिंग का नया ISI स्विच लगाकर टर्मिनल कसें।',
            ],
            te: [
              'ఈ స్విచ్‌ను ఒక్కసారి కూడా నొక్కకండి.',
              'విద్యుత్ తీసేసిన తర్వాత మాడ్యూల్ తీసి తీగ ఇన్సులేషన్ చూడండి.',
              'అదే రేటింగ్ ఉన్న కొత్త ISI స్విచ్ బిగించి టర్మినల్స్ గట్టిగా చేయండి.',
            ],
          },
        },
        {
          id: 'sb-soot',
          severity: 'medium',
          box: { x: 60, y: 27, w: 23, h: 30 },
          title: {
            en: 'Heat & soot marks on plate',
            hi: 'प्लेट पर गर्मी व कालिख के निशान',
            te: 'ప్లేట్ మీద వేడి, మసి గుర్తులు',
          },
          detail: {
            en: 'Darkening shows repeated arcing. Check the backing box and neutral looping.',
            hi: 'कालापन बार-बार चिंगारी होने का संकेत है। बैक बॉक्स व न्यूट्रल तार जाँचें।',
            te: 'నల్లబడటం పదేపదే ఆర్కింగ్ జరిగినదానికి సంకేతం. బ్యాక్ బాక్స్, న్యూట్రల్ వైరింగ్ తనిఖీ చేయండి.',
          },
          steps: {
            en: [
              'Inspect the concealed box for melted insulation.',
              'Verify tight neutral and earth connections.',
              'If the box is charred, call a senior contractor before restoring power.',
            ],
            hi: [
              'अंदरूनी बॉक्स में पिघला इंसुलेशन है या नहीं देखें।',
              'न्यूट्रल व अर्थ कनेक्शन कसे हुए हैं या नहीं जाँचें।',
              'बॉक्स जला हो तो बिजली लगाने से पहले वरिष्ठ ठेकेदार को बुलाएँ।',
            ],
            te: [
              'లోపలి బాక్స్‌లో ఇన్సులేషన్ కరిగిపోయిందా చూడండి.',
              'న్యూట్రల్, అర్థ్ కనెక్షన్లు గట్టిగా ఉన్నాయా తనిఖీ చేయండి.',
              'బాక్స్ కాలిపోయి ఉంటే విద్యుత్ పునరుద్ధరించే ముందు సీనియర్ కాంట్రాక్టర్‌ను పిలవండి.',
            ],
          },
        },
      ],
    },
  },
  {
    id: 'pipe-gas',
    trade: 'plumber',
    image: pipeGasImage,
    tag: { en: '02 · PLUMBER', hi: '02 · प्लंबर', te: '02 · ప్లంబర్' },
    title: {
      en: 'Leaking pipe & gas valve',
      hi: 'लीक पाइप व गैस वाल्व',
      te: 'లీక్ అయ్యే పైపు, గ్యాస్ వాల్వ్',
    },
    subtitle: {
      en: 'Wet PVC elbow, loose hose clamp, gas smell.',
      hi: 'गीला PVC कोहनी, ढीला hose क्लैंप, गैस की गंध।',
      te: 'తడిసిన PVC ఎల్బో, లూస్ హోస్ క్లాంప్, గ్యాస్ వాసన.',
    },
    result: {
      id: 'demo-pipe-gas',
      source: 'demo',
      trade: 'plumber',
      disclaimer: DISCLAIMER,
      firstStep: {
        en: 'No flame, no switch on/off in this room. Close the gas valve and open a window first.',
        hi: 'इस कमरे में आग या स्विच बिल्कुल न चलाएँ। पहले गैस वाल्व बंद करें और खिड़की खोलें।',
        te: 'ఈ గదిలో మంట లేదా ఏ స్విచ్ అయినా తాకకండి. ముందుగా గ్యాస్ వాల్వ్ మూసి కిటికీ తెరవండి.',
      },
      voiceSummary: {
        en: 'Stop. Gas leak at the hose clamp and a dripping PVC joint. Close the gas valve, open windows, test with soap water, then tighten or replace the hose.',
        hi: 'रुकें। होज़ क्लैंप पर गैस लीक और PVC जोड़ से पानी टपक रहा है। गैस वाल्व बंद करें, खिड़कियाँ खोलें, साबुन पानी से जाँचें, फिर कसें या बदलें।',
        te: 'ఆగండి! హోస్ క్లాంప్ వద్ద గ్యాస్ లీక్, PVC జాయింట్ నుంచి నీరు చుక్కలుతోంది. గ్యాస్ వాల్వ్ మూయండి, కిటికీలు తెరవండి, సబ్బు నీటితో తనిఖీ చేసి బిగించండి లేదా మార్చండి.',
      },
      findings: [
        {
          id: 'pg-gas-clamp',
          severity: 'high',
          box: { x: 70, y: 29, w: 21, h: 27 },
          title: {
            en: 'Gas hose clamp is loose',
            hi: 'गैस होज़ का क्लैंप ढीला है',
            te: 'గ్యాస్ హోస్ క్లాంప్ లూస్‌గా ఉంది',
          },
          detail: {
            en: 'Vapour near the brass valve and hose joint suggests a leak. A single spark can ignite it.',
            hi: 'पीतल के वाल्व व होज़ जोड़ के पास गैस की गंध लीक का संकेत है। एक चिंगारी भी आग पकड़ सकती है।',
            te: 'ఇత్తడి వాల్వ్, హోస్ జాయింట్ దగ్గర వాయువు కనిపించడం లీక్‌కు సంకేతం. ఒక్క స్పార్క్ కూడా మంట పట్టించొచ్చు.',
          },
          steps: {
            en: [
              'Shut the cylinder or mains gas valve immediately. Open doors and windows.',
              'Do not use a lighter, match, fan or electrical switch in the room.',
              'Brush soap water on the joint — bubbles confirm the leak. Refit clamp or replace old rubber hose.',
            ],
            hi: [
              'तुरंत सिलेंडर या मुख्य गैस वाल्व बंद करें। दरवाज़े व खिड़कियाँ खोलें।',
              'कमरे में लाइटर, माचिस, पंखा या कोई स्विच न चलाएँ।',
              'जोड़ पर साबुन पानी लगाएँ — बुलबुले लीक पक्के करेंगे। क्लैंप कसें या पुरानी होज़ बदलें।',
            ],
            te: [
              'వెంటనే సిలిండర్ లేదా మెయిన్ గ్యాస్ వాల్వ్ మూయండి. తలుపులు, కిటికీలు తెరవండి.',
              'ఆ గదిలో లైటర్, అగ్గిపుల్ల, ఫ్యాన్ లేదా ఏ ఎలక్ట్రిక్ స్విచ్ వాడకండి.',
              'జాయింట్ మీద సబ్బు నీరు రాయండి — బుడగలు వస్తే లీక్ పక్కా. క్లాంప్ బిగించండి లేదా పాత హోస్ మార్చండి.',
            ],
          },
        },
        {
          id: 'pg-pvc-elbow',
          severity: 'medium',
          box: { x: 16, y: 19, w: 30, h: 42 },
          title: {
            en: 'Dripping PVC elbow joint',
            hi: 'PVC कोहनी के जोड़ से पानी टपक रहा है',
            te: 'PVC ఎల్బో జాయింట్ నుంచి నీరు చుక్కలుతోంది',
          },
          detail: {
            en: 'Water beads are forming under the elbow and upper coupling. Moisture near electrical fittings is risky.',
            hi: 'कोहनी व ऊपरी कपलिंग के नीचे पानी की बूँदें बन रही हैं। बिजली के सामान के पास नमी खतरनाक है।',
            te: 'ఎల్బో, పై కప్లింగ్ కింద నీటి చుక్కలు పడుతున్నాయి. విద్యుత్ సరఫరా దగ్గర తేమ ప్రమాదకరం.',
          },
          steps: {
            en: [
              'Close the local water supply valve before opening the joint.',
              'Dry the area, check the rubber gasket or thread, and add fresh PTFE tape.',
              'Keep nearby sockets dry; re-tighten evenly without cracking the PVC.',
            ],
            hi: [
              'जोड़ खोलने से पहले पानी का स्थानीय वाल्व बंद करें।',
              'जगह सूखी करें, रबर गैस्केट या धागा जाँचें, नया PTFE टेप लगाएँ।',
              'पास के सॉकेट सूखे रखें; PVC न फटे इस तरह समान रूप से कसें।',
            ],
            te: [
              'జాయింట్ తెరవడానికి ముందు స్థానిక నీటి వాల్వ్ మూయండి.',
              'చోటు ఆరబెట్టి రబ్బర్ గ్యాస్కెట్ లేదా థ్రెడ్ చూడండి, కొత్త PTFE టేప్ వేయండి.',
              'దగ్గరి సాకెట్లు పొడిగా ఉంచండి; PVC పగలకుండా సమానంగా బిగించండి.',
            ],
          },
        },
      ],
    },
  },
  {
    id: 'battery',
    trade: 'mechanic',
    image: batteryImage,
    tag: { en: '03 · MECHANIC', hi: '03 · मैकेनिक', te: '03 · మెకానిక్' },
    title: {
      en: 'Corroded battery terminal',
      hi: 'जंग लगा बैटरी टर्मिनल',
      te: 'తుప్పు పట్టిన బ్యాటరీ టర్మినల్',
    },
    subtitle: {
      en: 'Loose clamp, bare copper strands, acid corrosion.',
      hi: 'ढीला क्लैंप, नंगे तार, एसिड जंग।',
      te: 'లూస్ క్లాంప్, బయటకు కనిపించే రాగి తీగలు, యాసిడ్ తుప్పు.',
    },
    result: {
      id: 'demo-battery',
      source: 'demo',
      trade: 'mechanic',
      disclaimer: DISCLAIMER,
      firstStep: {
        en: 'Switch off the engine. Disconnect the NEGATIVE (–) terminal first and keep metal tools away from both posts.',
        hi: 'इंजन बंद करें। पहले नेगेटिव (–) टर्मिनल हटाएँ और धातु के औज़ार दोनों पोल से दूर रखें।',
        te: 'ఇంజన్ ఆపండి. ముందుగా నెగటివ్ (–) టర్మినల్ తీసేయండి, లోహ సాధనాలను రెండు పోల్స్ నుంచి దూరంగా ఉంచండి.',
      },
      voiceSummary: {
        en: 'Stop. Bare copper strands are sparking at a badly corroded battery post. Switch off, remove the negative terminal first, clean the corrosion and crimp a proper lug.',
        hi: 'रुकें। जंग लगे पोल पर नंगे तांबे के तार चिंगारी दे रहे हैं। इंजन बंद करें, पहले नेगेटिव हटाएँ, जंग साफ़ करें और सही लग क्रिम्प करें।',
        te: 'ఆగండి! తుప్పు పట్టిన పోల్ వద్ద మెలికలు విప్పిన రాగి తీగలు స్పార్క్ అవుతున్నాయి. ఇంజన్ ఆపి, ముందు నెగటివ్ తీసి, తుప్పు శుభ్రం చేసి సరైన లగ్ బిగించండి.',
      },
      findings: [
        {
          id: 'bat-bare-wire',
          severity: 'high',
          box: { x: 24, y: 43, w: 27, h: 22 },
          title: {
            en: 'Bare copper strands & spark',
            hi: 'नंगे तांबे के तार व चिंगारी',
            te: 'బయటకు కనిపించే రాగి తీగలు, స్పార్క్',
          },
          detail: {
            en: 'Uninsulated wire is touching the terminal and sparking. A short circuit can cause battery acid spray or fire.',
            hi: 'बिना इंसुलेशन वाला तार टर्मिनल को छूकर चिंगारी दे रहा है। शॉर्ट सर्किट से आग या एसिड छिड़क सकता है।',
            te: 'ఇన్సులేషన్ లేని తీగ టర్మినల్‌ను తాకి స్పార్క్ అవుతోంది. షార్ట్ సర్కిట్ వల్ల మంట లేదా యాసిడ్ చిమ్మడం జరగొచ్చు.',
          },
          steps: {
            en: [
              'Turn off ignition and disconnect the negative (–) cable first.',
              'Never let a spanner touch the positive (+) and negative (–) posts together.',
              'Crimp a proper insulated ring lug and cover the joint with a heat-shrink sleeve.',
            ],
            hi: [
              'इग्निशन बंद करें और पहले नेगेटिव (–) केबल हटाएँ।',
              'रिंच को कभी (+) और (–) दोनों पोल पर एक साथ न लगाएँ।',
              'सही इंसुलेटेड रिंग लग क्रिम्प करें और जोड़ पर हीट-श्रिंक स्लीव लगाएँ।',
            ],
            te: [
              'ఇగ్నిషన్ ఆఫ్ చేసి ముందుగా నెగటివ్ (–) కేబుల్ తీసేయండి.',
              'స్పానర్ ఒకేసారి (+) మరియు (–) పోల్స్‌ను తాకకుండా చూడండి.',
              'సరైన ఇన్సులేటెడ్ రింగ్ లగ్ క్రిమ్ప్ చేసి, జాయింట్ మీద హీట్-ష్రింక్ స్లీవ్ పెట్టండి.',
            ],
          },
        },
        {
          id: 'bat-corrosion',
          severity: 'medium',
          box: { x: 40, y: 7, w: 43, h: 60 },
          title: {
            en: 'Heavy acid corrosion on clamp',
            hi: 'क्लैंप पर भारी एसिड जंग',
            te: 'క్లాంప్ మీద ఎక్కువ యాసిడ్ తుప్పు',
          },
          detail: {
            en: 'White-blue deposit blocks a good electrical connection and eats the metal clamp.',
            hi: 'सफ़ेद-नीली परत बिजली का संपर्क रोकती है और धातु के क्लैंप को खा रही है।',
            te: 'తెల్లని-నీలం మట్టి విద్యుత్ సంపర్కాన్ని అడ్డుకుంటూ లోహ క్లాంప్‌ను తినేస్తోంది.',
          },
          steps: {
            en: [
              'Wear gloves and eye protection. Clean with baking soda solution and a brush.',
              'Wipe dry, tighten the clamp firmly, then apply a thin coat of petroleum jelly.',
              'If the post or clamp is badly eaten away, replace the terminal.',
            ],
            hi: [
              'दस्ताने व चश्मा लगाएँ। बेकिंग सोडा के घोल व ब्रश से साफ़ करें।',
              'सूखा पोंछें, क्लैंप कसें, फिर पतली परत पेट्रोलियम जेली लगाएँ।',
              'पोल या क्लैंप बहुत खराब हो तो टर्मिनल बदलें।',
            ],
            te: [
              'చేతి తొడుగులు, కళ్లద్దాలు ధరించండి. బేకింగ్ సోడా ద్రావణం, బ్రష్‌తో శుభ్రం చేయండి.',
              'తుడిచి ఆరబెట్టి క్లాంప్ గట్టిగా బిగించండి, తర్వాత పలుచని పెట్రోలియం జెల్లీ రాయండి.',
              'పోల్ లేదా క్లాంప్ బాగా తిన్నట్టైతే టర్మినల్ మార్చండి.',
            ],
          },
        },
      ],
    },
  },
];

export const PRESET_BY_ID: Record<string, DemoPreset> = Object.fromEntries(
  DEMO_PRESETS.map((p) => [p.id, p])
);
