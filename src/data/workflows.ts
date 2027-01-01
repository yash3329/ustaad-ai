import {
  AssistantReply,
  FieldWorkflow,
  Language,
  LocalizedText,
  SafetyGate,
  ScanResult,
  Trade,
  WorkflowStage,
} from '../types';
import { getAssistantReply } from '../utils/assistant';
import { pick } from './i18n';

/**
 * Field workflow content.
 *
 * Every answer is deliberately built from the same four questions a senior
 * technician asks on site:
 *   1. What is it?          -> name the fault, explain the danger
 *   2. Where is it?         -> the exact points to look at
 *   3. How does it happen?  -> the cause, so it does not come back
 *   4. How we do it?        -> the safe, ordered repair
 *
 * All of this runs on the device. No API key, no network, no guessing.
 */
interface Detail {
  what: LocalizedText;
  where: LocalizedText;
  how: LocalizedText;
}

const DETAIL: Record<string, Detail> = {
  emergency: {
    what: {
      en: 'This is an emergency — fire, smoke, shock or strong gas. Life safety first, repair later. Do not go hunting for the fault with your hands now.',
      hi: 'यह आपात स्थिति है — आग, धुआँ, झटका या तेज़ गैस। पहले जान बचाएँ, मरम्मत बाद में। अभी हाथ लगाकर गड़बड़ी न खोजें।',
      te: 'ఇది అత్యవసర పరిస్థితి — మంట, పొగ, షాక్ లేదా భారీ గ్యాస్. ముందు ప్రాణ భద్రత, మరమ్మతు తర్వాత. ఇప్పుడు చేతులతో లోపం వెతకకండి.',
    },
    where: {
      en: 'Get everyone out of that room and away from the panel, cylinder, battery or machine. Stay at least one room away and keep children back.',
      hi: 'सबको उस कमरे से बाहर और पैनल, सिलेंडर, बैटरी या मशीन से दूर ले जाएँ। कम से कम एक कमरे की दूरी रखें, बच्चों को पीछे रखें।',
      te: 'అందరినీ ఆ గది నుంచి బయటకు, ప్యానెల్, సిలిండర్, బ్యాటరీ లేదా మెషిన్‌కు దూరంగా తీసుకెళ్లండి. కనీసం ఒక గది దూరం ఉండండి, పిల్లలను దూరంగా ఉంచండి.',
    },
    how: {
      en: 'An arc, a gas cloud or a charged metal body can hurt anyone standing close — even someone not touching anything. That is why distance comes first.',
      hi: 'आर्क, गैस का बादल या करंट वाला धातु हिस्सा पास खड़े किसी भी व्यक्ति को नुकसान पहुँचा सकता है, भले वह कुछ छू न रहा हो। इसलिए दूरी पहले ज़रूरी है।',
      te: 'ఆర్క్, గ్యాస్ మేఘం లేదా కరెంట్ ఉన్న లోహ భాగం దగ్గర ఉన్న ఎవరికైనా హాని చేయగలదు — ఏదీ తాకని వారికీ. అందుకే దూరం ముందు.',
    },
  },
  spark: {
    what: {
      en: 'A sparking switch or socket is arcing inside. An arc is hotter than 1000°C and burns the wire behind the wall, not only the switch.',
      hi: 'चिंगारी निकलता स्विच या सॉकेट अंदर से आर्क कर रहा है। आर्क 1000°C से ज़्यादा गरम होता है और सिर्फ़ स्विच नहीं, दीवार के पीछे का तार भी जला देता है।',
      te: 'స్పార్క్ వస్తున్న స్విచ్ లేదా సాకెట్ లోపల ఆర్క్ అవుతోంది. ఆర్క్ వేడి 1000°C కంటే ఎక్కువ; అది స్విచ్‌తో పాటు గోడ వెనుక తీగను కూడా కాలుస్తుంది.',
    },
    where: {
      en: 'Open that plate and look at the terminal screws and the loop wires behind it. Then check the other sockets on the same MCB and the wire coming down from the board.',
      hi: 'वही प्लेट खोलकर टर्मिनल के पेंच और पीछे के लूप तार देखें। फिर उसी MCB के बाकी सॉकेट और बोर्ड से आने वाला तार जाँचें।',
      te: 'ఆ ప్లేట్ తెరిచి టర్మినల్ స్క్రూలు, వెనుక ఉన్న లూప్ తీగలు చూడండి. తర్వాత అదే MCB లోని మిగతా సాకెట్లు, బోర్డు నుంచి వచ్చే తీగ తనిఖీ చేయండి.',
    },
    how: {
      en: 'Usually a loose screw, a thin wire on a heavy load, cracked insulation, or an old aluminium-to-copper joint. Heat builds up quietly, then arcs the moment you switch on.',
      hi: 'आमतौर पर ढीला पेंच, भारी लोड पर पतला तार, फटा इंसुलेशन या पुराना एल्युमिनियम-तांबा जोड़। गर्मी चुपचाप बढ़ती है और स्विच ऑन करते ही आर्क होता है।',
      te: 'సాధారణంగా వదులైన స్క్రూ, ఎక్కువ లోడ్‌కు సన్నని తీగ, చిరిగిన ఇన్సులేషన్ లేదా పాత అల్యూమినియం-రాగి జాయింట్. వేడి మెల్లగా పెరిగి, స్విచ్ ఆన్ చేయగానే ఆర్క్ అవుతుంది.',
    },
  },
  mcb: {
    what: {
      en: 'The MCB is not the fault — it is saving you. It trips because that circuit is pulling more current than the wire can carry safely.',
      hi: 'MCB गड़बड़ी नहीं है — वह आपको बचा रहा है। वह ट्रिप होता है क्योंकि उस सर्किट में तार की क्षमता से ज़्यादा करंट खिंच रहा है।',
      te: 'MCB లోపం కాదు — అది మిమ్మల్ని కాపాడుతోంది. ఆ సర్కిట్ తీగ మోయగలిగిన దానికంటే ఎక్కువ కరెంట్ తీసుకుంటున్నందుకే ట్రిప్ అవుతోంది.',
    },
    where: {
      en: 'Read the board: note which MCB trips (lights, sockets, geyser, motor). Then count what is plugged into that one circuit and see whether the RCCB trips too.',
      hi: 'बोर्ड देखें: कौन-सा MCB ट्रिप होता है (लाइट, सॉकेट, गीज़र, मोटर)। फिर उसी सर्किट में क्या-क्या लगा है गिनें और देखें RCCB भी ट्रिप होता है या नहीं।',
      te: 'బోర్డు చూడండి: ఏ MCB ట్రిప్ అవుతోంది (లైట్లు, సాకెట్లు, గీజర్, మోటార్). తర్వాత ఆ సర్కిట్‌లో ఏమి ప్లగ్ చేశారో లెక్కపెట్టి, RCCB కూడా ట్రిప్ అవుతోందా చూడండి.',
    },
    how: {
      en: 'Overload on one circuit, a short inside an appliance, damp wiring, or a mismatch between breaker rating and wire size. A 1.5 sq mm wire must never sit behind a 32A breaker.',
      hi: 'एक सर्किट पर ओवरलोड, उपकरण में शॉर्ट, नम तार, या ब्रेकर रेटिंग और तार के माप में अंतर। 1.5 वर्ग मिमी तार के पीछे कभी 32A ब्रेकर न लगाएँ।',
      te: 'ఒక సర్కిట్‌పై ఓవర్‌లోడ్, పరికరంలో షార్ట్, తడి వైరింగ్, లేదా బ్రేకర్ రేటింగ్‌కూ తీగ మందానికీ పొంతన లేకపోవడం. 1.5 sq mm తీగ వెనుక ఎప్పుడూ 32A బ్రేకర్ పెట్టకండి.',
    },
  },
  earthing: {
    what: {
      en: 'Current is finding a path through a person or through an appliance body instead of the earth wire. That is a shock waiting to happen.',
      hi: 'करंट अर्थ तार की जगह किसी व्यक्ति या उपकरण के शरीर से रास्ता ढूँढ रहा है। यह झटके का सीधा खतरा है।',
      te: 'కరెంట్ ఎర్త్ తీగ బదులు మనిషి లేదా పరికరం బాడీ ద్వారా మార్గం వెతుకుతోంది. ఇది షాక్ వచ్చే ప్రమాదం.',
    },
    where: {
      en: 'Check the third (earth) pin of the socket, the neutral-to-earth voltage right there, and the earth wire at the board and at the earth pit or rod.',
      hi: 'सॉकेट का तीसरा (अर्थ) पिन, वहीं न्यूट्रल-अर्थ वोल्टेज, और बोर्ड तथा अर्थ पिट या रॉड पर अर्थ तार जाँचें।',
      te: 'సాకెట్ మూడో (ఎర్త్) పిన్, అక్కడే న్యూట్రల్–ఎర్త్ వోల్టేజ్, బోర్డు మరియు ఎర్త్ పిట్ లేదా రాడ్ వద్ద ఎర్త్ తీగ తనిఖీ చేయండి.',
    },
    how: {
      en: 'Neutral and earth joined inside a socket, a broken earth wire, or high earth resistance. Anything above about 5V AC between neutral and earth is a fault.',
      hi: 'सॉकेट के अंदर न्यूट्रल और अर्थ जुड़े होना, टूटा अर्थ तार, या ज़्यादा अर्थ प्रतिरोध। न्यूट्रल-अर्थ के बीच ~5V AC से ज़्यादा होना ही फ़ॉल्ट है।',
      te: 'సాకెట్ లోపల న్యూట్రల్, ఎర్త్ కలిసి ఉండడం, తెగిన ఎర్త్ తీగ, లేదా ఎక్కువ ఎర్త్ రెసిస్టెన్స్. న్యూట్రల్–ఎర్త్ మధ్య ~5V AC కంటే ఎక్కువ ఉంటే లోపం.',
    },
  },
  gas: {
    what: {
      en: 'Gas is escaping from the cylinder, regulator, hose or a pipe joint. One spark can light up the whole room.',
      hi: 'सिलेंडर, रेगुलेटर, होज़ या पाइप के जोड़ से गैस निकल रही है। एक चिंगारी पूरे कमरे में आग लगा सकती है।',
      te: 'సిలిండర్, రెగ్యులేటర్, హోస్ లేదా పైపు జాయింట్ నుంచి గ్యాస్ బయటకు వస్తోంది. ఒక్క స్పార్క్ గదిని మొత్తం మండిస్తుంది.',
    },
    where: {
      en: 'Smell and feel at the cylinder valve, the regulator, both ends of the hose, the stove knobs and every pipe joint. Soap water shows the exact spot.',
      hi: 'सिलेंडर वाल्व, रेगुलेटर, होज़ के दोनों सिरे, चूल्हे के नॉब और पाइप के हर जोड़ पर गंध व हवा महसूस करें। साबुन पानी सही जगह दिखा देता है।',
      te: 'సిలిండర్ వాల్వ్, రెగ్యులేటర్, హోస్ రెండు కొనలు, స్టవ్ నాబ్‌లు, ప్రతి పైపు జాయింట్ వద్ద వాసన, గాలి చూడండి. సబ్బు నీరు సరైన చోటును చూపుతుంది.',
    },
    how: {
      en: 'A cracked rubber hose, a loose clamp, a worn regulator washer or a damaged valve. Old rubber hoses crack from heat and age without any visible warning.',
      hi: 'फटी रबर होज़, ढीला क्लैंप, घिसी रेगुलेटर वॉशर या खराब वाल्व। पुरानी रबर होज़ गर्मी और उम्र से चुपचाप फट जाती है।',
      te: 'చిరిగిన రబ్బర్ హోస్, వదులైన క్లాంప్, అరిగిన రెగ్యులేటర్ వాషర్ లేదా పాడైన వాల్వ్. పాత రబ్బర్ హోస్ వేడి, వయసుతో ముందు చెప్పకుండా చిరుగుతుంది.',
    },
  },
  water: {
    what: {
      en: 'Water is escaping at a joint, gasket or pipe. Small drips quietly rot the wall and slowly reach electrical points.',
      hi: 'जोड़, गैस्केट या पाइप से पानी निकल रहा है। छोटी टपकन चुपचाप दीवार को गला देती है और बिजली के पॉइंट तक पहुँच जाती है।',
      te: 'జాయింట్, గ్యాస్కెట్ లేదా పైపు నుంచి నీరు బయటకు వస్తోంది. చిన్న చుక్కలు మెల్లగా గోడను కుళ్లబెట్టి కరెంట్ పాయింట్ల వరకు చేరుతాయి.',
    },
    where: {
      en: 'Dry the area and watch: the elbow or coupling, the tap body and washer, the thread under the fitting, and the hose connection.',
      hi: 'जगह सुखाकर देखें: एल्बो या कपलिंग, नल का शरीर व वॉशर, फिटिंग के नीचे का धागा और होज़ का जोड़।',
      te: 'చోటు ఆరబెట్టి చూడండి: ఎల్బో లేదా కప్లింగ్, ట్యాప్ బాడీ, వాషర్, ఫిట్టింగ్ కింద థ్రెడ్, హోస్ కనెక్షన్.',
    },
    how: {
      en: 'Dried-out or missing PTFE tape, a worn gasket or O-ring, a cracked PVC elbow, or over-tightening that split the thread.',
      hi: 'सूखी या गायब PTFE टेप, घिसी गैस्केट या O-रिंग, फटा PVC एल्बो, या ज़्यादा कसने से चटका धागा।',
      te: 'ఆరిపోయిన లేదా లేని PTFE టేప్, అరిగిన గ్యాస్కెట్ లేదా O-రింగ్, చిరిగిన PVC ఎల్బో, లేదా అతిగా బిగించి పగిలిన థ్రెడ్.',
    },
  },
  battery: {
    what: {
      en: 'The battery posts or clamps are not passing current properly. Corrosion adds resistance, so the starter turns slowly or not at all.',
      hi: 'बैटरी के पोल या क्लैंप करंट ठीक से नहीं भेज रहे। जंग प्रतिरोध बढ़ाती है, इसलिए स्टार्टर धीमा घूमता है या नहीं घूमता।',
      te: 'బ్యాటరీ పోల్స్ లేదా క్లాంప్‌లు కరెంట్‌ను సరిగ్గా పంపడం లేదు. తుప్పు రెసిస్టెన్స్ పెంచుతుంది, అందుకే స్టార్టర్ నెమ్మదిగా తిరుగుతుంది లేదా తిరగదు.',
    },
    where: {
      en: 'Both battery posts and clamps, the earth strap bolted to the chassis, and the thick cable running to the starter motor.',
      hi: 'बैटरी के दोनों पोल और क्लैंप, चेसिस पर लगी अर्थ पट्टी, और स्टार्टर मोटर तक जाने वाली मोटी केबल।',
      te: 'బ్యాటరీ రెండు పోల్స్, క్లాంప్‌లు, చాసిస్‌కు బిగించిన ఎర్త్ స్ట్రాప్, స్టార్టర్ మోటార్‌కు వెళ్లే మందపాటి కేబుల్.',
    },
    how: {
      en: 'Acid fumes build a white-green crust on the posts, a loose clamp arcs and glazes the metal, and a rusty earth strap quietly adds resistance.',
      hi: 'तेज़ाब के धुएँ से पोल पर सफ़ेद-हरी परत बनती है, ढीला क्लैंप आर्क करके धातु चिकना कर देता है, और जंग लगी अर्थ पट्टी चुपचाप प्रतिरोध बढ़ाती है।',
      te: 'యాసిడ్ ఆవిరితో పోల్స్‌పై తెల్ల-ఆకుపచ్చ పొర ఏర్పడుతుంది, వదులైన క్లాంప్ ఆర్క్ అయ్యి లోహాన్ని నున్నగా చేస్తుంది, తుప్పు పట్టిన ఎర్త్ స్ట్రాప్ రెసిస్టెన్స్ పెంచుతుంది.',
    },
  },
  brake: {
    what: {
      en: 'A hot, worn or stuck mechanical part. Heat and worn friction parts fail suddenly, so this is not a "do it later" job.',
      hi: 'गरम, घिसा या जाम हुआ यांत्रिक हिस्सा। गरमी और घिसे हिस्से अचानक फेल होते हैं, इसलिए इसे "बाद में" न टालें।',
      te: 'వేడి, అరిగిన లేదా ఇరుక్కుపోయిన మెకానికల్ భాగం. వేడి, అరిగిన భాగాలు అకస్మాత్తుగా పనిచేయవు, కాబట్టి దీన్ని "తర్వాత" అని వదిలేయకండి.',
    },
    where: {
      en: 'Brake disc or drum and pads, the caliper, engine oil and coolant level, the fan belt and the wheel bearing.',
      hi: 'ब्रेक डिस्क या ड्रम और पैड, कैलिपर, इंजन ऑयल व कूलेंट लेवल, फैन बेल्ट और व्हील बेयरिंग।',
      te: 'బ్రేక్ డిస్క్ లేదా డ్రమ్, ప్యాడ్‌లు, కాలిపర్, ఇంజన్ ఆయిల్, కూలెంట్ లెవెల్, ఫ్యాన్ బెల్ట్, వీల్ బేరింగ్.',
    },
    how: {
      en: 'Worn pads, low or old oil, a stuck caliper piston, an over-tight belt, or a cooling fan that has stopped. Each one smells or sounds different — say what you hear.',
      hi: 'घिसे पैड, कम या पुराना तेल, जाम कैलिपर पिस्टन, ज़्यादा कसी बेल्ट, या बंद हो चुका कूलिंग फैन। हर एक की आवाज़ या गंध अलग होती है — जो सुनें वह बताएँ।',
      te: 'అరిగిన ప్యాడ్‌లు, తక్కువ లేదా పాత ఆయిల్, ఇరుక్కున్న కాలిపర్ పిస్టన్, అతిగా బిగించిన బెల్ట్, ఆగిపోయిన కూలింగ్ ఫ్యాన్. ప్రతిదాని శబ్దం, వాసన వేరు — మీకు వినిపించినది చెప్పండి.',
    },
  },
  tester: {
    what: {
      en: 'A tester is only as good as its own proof. A flat battery or a broken lead will happily show "dead" on a live wire.',
      hi: 'टेस्टर उतना ही भरोसेमंद है जितनी उसकी अपनी जाँच। खत्म बैटरी या टूटा लीड लाइव तार पर भी "डेड" दिखा देता है।',
      te: 'టెస్టర్ తనను తాను నిరూపించుకున్నంత వరకే నమ్మదగినది. బ్యాటరీ అయిపోయినా, లీడ్ తెగినా లైవ్ తీగపై కూడా "డెడ్" అని చూపుతుంది.',
    },
    where: {
      en: 'Prove it first on a socket you know is live, then test the point you are working on, then prove it again on the live socket.',
      hi: 'पहले ऐसे सॉकेट पर परखें जो पक्का लाइव है, फिर अपने काम की जगह जाँचें, फिर दोबारा उसी लाइव सॉकेट पर परखें।',
      te: 'ముందు లైవ్ ఉన్నదని తెలిసిన సాకెట్‌పై పరీక్షించండి, తర్వాత మీరు పని చేస్తున్న చోటు, మళ్లీ ఆ లైవ్ సాకెట్‌పై పరీక్షించండి.',
    },
    how: {
      en: 'Cheap neon testers, a dead battery, a broken probe lead, or testing through gloves and paint. The rule stays: prove, test, prove again.',
      hi: 'सस्ते नियॉन टेस्टर, खत्म बैटरी, टूटा प्रोब लीड, या दस्ताने व पेंट के ऊपर से जाँच। नियम वही है: परखो, जाँचो, फिर परखो।',
      te: 'చవకైన నియాన్ టెస్టర్లు, అయిపోయిన బ్యాటరీ, తెగిన ప్రోబ్ లీడ్, లేదా చేతి తొడుగులు, పెయింట్ పైనుంచి పరీక్ష. నియమం ఇదే: పరీక్షించు, తనిఖీ చెయ్యి, మళ్లీ పరీక్షించు.',
    },
  },
  greeting: {
    what: {
      en: 'I am Ustaad, your field copilot. I answer in four parts: what it is, where it is, how it happens, and how we fix it safely.',
      hi: 'मैं उस्ताद हूँ, आपका फ़ील्ड साथी। मैं चार हिस्सों में जवाब देता हूँ: क्या है, कहाँ है, कैसे होता है, और सुरक्षित मरम्मत कैसे करें।',
      te: 'నేను ఉస్తాద్, మీ ఫీల్డ్ సహాయకుడు. నేను నాలుగు భాగాలుగా చెబుతాను: ఏమిటి, ఎక్కడ ఉంది, ఎలా జరుగుతుంది, సురక్షితంగా ఎలా చేయాలి.',
    },
    where: {
      en: 'Tell me the trade and the exact point — switch, socket, MCB, pipe joint, cylinder, battery — or open the camera and show me the spot.',
      hi: 'काम और सही जगह बताइए — स्विच, सॉकेट, MCB, पाइप जोड़, सिलेंडर, बैटरी — या कैमरा खोलकर जगह दिखाइए।',
      te: 'పని, సరైన చోటు చెప్పండి — స్విచ్, సాకెట్, MCB, పైపు జాయింట్, సిలిండర్, బ్యాటరీ — లేదా క్యామెరా తెరిచి చోటు చూపండి.',
    },
    how: {
      en: 'The more exact the spot you name, the shorter and safer my steps. If you are not sure, scan a photo and I will mark the area for you.',
      hi: 'जगह जितनी साफ़ बताएँगे, कदम उतने छोटे व सुरक्षित होंगे। पक्का न हो तो फ़ोटो स्कैन करें, मैं जगह चिह्नित कर दूँगा।',
      te: 'చోటు స్పష్టంగా చెబితే అడుగులు చిన్నగా, సురక్షితంగా ఉంటాయి. ఖచ్చితంగా తెలియకపోతే ఫోటో స్కాన్ చేయండి, నేను చోటును గుర్తిస్తాను.',
    },
  },
  'fan-slow': {
    what: {
      en: 'A slow ceiling fan is a capacitor losing capacitance, so the motor gets only a weak starting push.',
      hi: 'धीमा चलता पंखा कैपेसिटर की घटती कैपेसिटेंस है, इसलिए मोटर को शुरू करने का धक्का कमज़ोर मिलता है।',
      te: 'నెమ్మదిగా తిరిగే ఫ్యాన్ అంటే కెపాసిటర్ కెపాసిటెన్స్ తగ్గడం; అందుకే మోటారుకు స్టార్టింగ్ ధక్కా బలహీనంగా ఉంటుంది.',
    },
    where: {
      en: 'Inside the canopy above the downrod: the black capacitor next to the terminal block, and the regulator on the wall.',
      hi: 'डाउनरॉड के ऊपर कैनोपी के अंदर: टर्मिनल ब्लॉक के पास काला कैपेसिटर, और दीवार पर रेगुलेटर।',
      te: 'డౌన్‌రాడ్ పైన క్యానోపీ లోపల: టర్మినల్ బ్లాక్ పక్కన నల్ల కెపాసిటర్, గోడపై రెగ్యులేటర్.',
    },
    how: {
      en: 'The capacitor shifts the phase that drives the motor. When it dries out the fan still turns, only very slowly, and the winding slowly heats.',
      hi: 'कैपेसिटर मोटर चलाने वाला फ़ेज़ शिफ़्ट देता है। सूख जाए तो पंखा घूमता तो है, पर बहुत धीमा, और वाइंडिंग धीरे-धीरे गरम होती है।',
      te: 'కెపాసిటర్ మోటారును తిప్పే ఫేజ్ షిఫ్ట్ ఇస్తుంది. అది ఆరిపోతే ఫ్యాన్ తిరుగుతుంది కానీ చాలా నెమ్మదిగా, వైండింగ్ నెమ్మదిగా వేడెక్కుతుంది.',
    },
  },
  inverter: {
    what: {
      en: 'An inverter that never reaches full charge is usually a bad battery or a loose terminal, and sometimes a failed charging board.',
      hi: 'पूरा चार्ज न होने वाला इन्वर्टर अक्सर खराब बैटरी या ढीले टर्मिनल की वजह से होता है, कभी चार्जिंग बोर्ड की भी।',
      te: 'పూర్తిగా ఛార్జ్ కాని ఇన్వర్టర్ సాధారణంగా పాడైన బ్యాటరీ లేదా లూస్ టర్మినల్ వల్లే, కొన్నిసార్లు ఛార్జింగ్ బోర్డు వల్లా.',
    },
    where: {
      en: 'The battery terminals and the fuse between battery and inverter, then the charging indicator on the front panel.',
      hi: 'बैटरी के टर्मिनल और बैटरी से इन्वर्टर के बीच का फ़्यूज़, फिर आगे के पैनल पर चार्जिंग इंडिकेटर।',
      te: 'బ్యాటరీ టర్మినల్స్, బ్యాటరీ–ఇన్వర్టర్ మధ్య ఫ్యూజ్; తర్వాత ముందు ప్యానెల్‌లో ఛార్జింగ్ ఇండికేటర్.',
    },
    how: {
      en: 'The board charges at a fixed current. A loose joint or a battery that can no longer hold charge keeps the panel showing "charging" while the backup shrinks.',
      hi: 'बोर्ड एक तय करंट से चार्ज करता है। ढीला जोड़ या चार्ज न रोकने वाली बैटरी से पैनल चार्जिंग दिखाता रहता है पर बैकअप घटता जाता है।',
      te: 'బోర్డు ఒక స్థిర కరెంట్‌తో ఛార్జ్ చేస్తుంది. లూస్ జాయింట్ లేదా ఛార్జ్ నిల్వ చేయలేని బ్యాటరీ ఉంటే ప్యానెల్ ఛార్జింగ్ చూపిస్తూనే ఉంటుంది కానీ బ్యాకప్ తగ్గుతూనే ఉంటుంది.',
    },
  },
  geyser: {
    what: {
      en: 'A geyser that runs but stays cold has a failed element or a thermostat that has tripped open.',
      hi: 'चलता पर ठंडा रहने वाला गीज़र टूटे एलिमेंट या खुले थर्मोस्टेट की वजह से होता है।',
      te: 'నడుస్తున్నా వేడి కాని గీజర్ అంటే ఎలిమెంట్ పోవడం లేదా థర్మోస్టాట్ తెరుచుకోవడం.',
    },
    where: {
      en: 'The thermostat knob and heating element behind the side cover, and the geyser MCB on the board.',
      hi: 'साइड कवर के पीछे थर्मोस्टेट नॉब और हीटिंग एलिमेंट, और बोर्ड पर गीज़र का MCB।',
      te: 'సైడ్ కవర్ వెనుక థర్మోస్టాట్ నాబ్, హీటింగ్ ఎలిమెంట్; బోర్డులో గీజర్ MCB.',
    },
    how: {
      en: 'The thermostat switches the element on and off. If it fails open, or the element coil breaks, the water simply never heats.',
      hi: 'थर्मोस्टेट एलिमेंट चालू-बंद करता है। वह खुला रह जाए या एलिमेंट की कॉइल टूटे, तो पानी कभी गरम नहीं होता।',
      te: 'థర్మోస్టాట్ ఎలిమెంట్‌ను ఆన్–ఆఫ్ చేస్తుంది. అది తెరిచే ఉంటే లేదా ఎలిమెంట్ కాయిల్ తెగితే నీళ్లు వేడెక్కవు.',
    },
  },
  pump: {
    what: {
      en: 'A pump that hums or will not start is usually running dry, tripped at the starter, or has a failed capacitor.',
      hi: 'गुनगुनाता या न चालू होता पंप अक्सर सूखा चल रहा होता है, स्टार्टर ट्रिप है या कैपेसिटर खराब है।',
      te: 'గుర్రుగుర్రుమంటున్నా స్టార్ట్ కాని పంప్ అంటే ఎండగా నడవడం, స్టార్టర్ ట్రిప్ లేదా కెపాసిటర్ పోవడం.',
    },
    where: {
      en: 'The starter box and MCB first, then the suction line and the water level in the sump or borewell.',
      hi: 'पहले स्टार्टर बॉक्स और MCB, फिर सक्शन लाइन और सम्प या बोरवेल का पानी स्तर।',
      te: 'ముందు స్టార్టర్ బాక్స్, MCB; తర్వాత సక్షన్ లైన్, సంప్ లేదా బోరులో నీటి మట్టం.',
    },
    how: {
      en: 'A dry pump loses its water seal, the winding overheats and the starter trips. Repeating that burns the motor.',
      hi: 'सूखा पंप पानी की सील खो देता है, वाइंडिंग गरम होती है और स्टार्टर ट्रिप करता है। दोहराने से मोटर जल जाती है।',
      te: 'ఎండి నడిచే పంప్ నీటి సీల్ పోతుంది, వైండింగ్ వేడెక్కి స్టార్టర్ ట్రిప్ అవుతుంది. మళ్లీ మళ్లీ చేస్తే మోటార్ కాలిపోతుంది.',
    },
  },
  'tap-drip': {
    what: {
      en: 'A tap that keeps dripping has a worn washer, a scored seat or a cracked ceramic cartridge.',
      hi: 'टपकता नल घिसी वॉशर, खराब सीट या फटी सिरेमिक कार्ट्रिज की वजह से होता है।',
      te: 'కారే కుళాయి అంటే అరిగిన వాషర్, పాడైన సీట్ లేదా పగిలిన సెరామిక్ కార్ట్రిడ్జ్.',
    },
    where: {
      en: 'Inside the tap body, under the handle; and the angle valve below the sink.',
      hi: 'हैंडल के नीचे नल के शरीर में; और सिंक के नीचे का एंगल वाल्व।',
      te: 'హ్యాండిల్ కింద కుళాయి లోపల; సింక్ కింద యాంగిల్ వాల్వ్.',
    },
    how: {
      en: 'Water cuts a groove through the washer over months, so the tap never seats fully even when you close it hard.',
      hi: 'महीनों में पानी वॉशर में नाली बना देता है, इसलिए कसकर बंद करने पर भी नल पूरा बंद नहीं होता।',
      te: 'నెలల్లో నీరు వాషర్‌లో గాడి చేస్తుంది; అందుకే గట్టిగా మూసినా కుళాయి పూర్తిగా మూసుకోదు.',
    },
  },
  'low-pressure': {
    what: {
      en: 'Weak flow means the water is being throttled somewhere between the tank and the tap.',
      hi: 'कमज़ोर बहाव का मतलब पानी टंकी से नल तक कहीं रुक रहा है।',
      te: 'బలహీన ఫ్లో అంటే ట్యాంక్ నుంచి కుళాయి వరకు ఎక్కడో నీరు ఆగుతోంది.',
    },
    where: {
      en: 'Every valve on that line, the tap aerator, the overhead tank outlet and the float valve.',
      hi: 'उस लाइन के सारे वाल्व, नल का एरेटर, ऊपर की टंकी का आउटलेट और फ्लोट वाल्व।',
      te: 'ఆ లైన్‌లోని అన్ని వాల్వ్‌లు, కుళాయి ఏరేటర్, పైన ట్యాంక్ అవుట్‌లెట్, ఫ్లోట్ వాల్వ్.',
    },
    how: {
      en: 'A half-closed valve, a clogged aerator or trapped air all narrow the path, so the pressure drops at the far end.',
      hi: 'आधा बंद वाल्व, जमा एरेटर या फँसी हवा रास्ता सँकरा कर देते हैं, इसलिए आख़िर में दबाव गिर जाता है।',
      te: 'సగం మూసిన వాల్వ్, మురికైన ఏరేటర్ లేదా ఇరుక్కున్న గాలి దారిని ఇరుకు చేస్తాయి; అందుకే చివర్లో ఒత్తిడి పడిపోతుంది.',
    },
  },
  'engine-hot': {
    what: {
      en: 'The engine is making more heat than the cooling system can remove, which warps the head if you keep driving.',
      hi: 'इंजन ज़रूरत से ज़्यादा गरम हो रहा है — कूलिंग सिस्टम उतनी गरमी निकाल नहीं पा रहा, चलाते रहे तो सिर बिगड़ता है।',
      te: 'ఇంజిన్ అవసరానికి మించి వేడెక్కుతోంది — కూలింగ్ వ్యవస్థ ఆ వేడిని తీసేయలేకపోతోంది; నడిపిస్తే హెడ్ దెబ్బతింటుంది.',
    },
    where: {
      en: 'Coolant level, radiator fins and cap, the fan and belt, and the temperature sensor wire.',
      hi: 'कूलेंट स्तर, रेडिएटर की फिन और ढक्कन, पंखा और बेल्ट, और टेम्परेचर सेंसर का तार।',
      te: 'కూలెంట్ మట్టం, రేడియేటర్ ఫిన్‌లు, మూత, ఫ్యాన్, బెల్ట్, టెంపరేచర్ సెన్సర్ తీగ.',
    },
    how: {
      en: 'Low coolant, blocked fins or a fan that does not spin stops heat exchange, so the gauge climbs and the oil thins.',
      hi: 'कम कूलेंट, बंद फिन या न घूमने वाला पंखा गरमी निकालना रोक देता है, इसलिए गेज चढ़ता है और तेल पतला हो जाता है।',
      te: 'తక్కువ కూలెంట్, మూసుకున్న ఫిన్‌లు లేదా తిరగని ఫ్యాన్ వేడి తీసేయడాన్ని ఆపేస్తాయి; అందుకే గేజ్ పెరుగుతుంది, ఆయిల్ పలచబడుతుంది.',
    },
  },
  'bike-start': {
    what: {
      en: 'No start means the engine is not getting spark, fuel or a good crank — on a two-wheeler it is usually electrical.',
      hi: 'स्टार्ट न होना मतलब इंजन को स्पार्क, पेट्रोल या ठीक क्रैंक नहीं मिल रहा — दोपहिया में अक्सर बिजली का मामला है।',
      te: 'స్టార్ట్ కాకపోవడం అంటే ఇంజిన్‌కు స్పార్క్, పెట్రోల్ లేదా సరైన క్రాంక్ అందడం లేదు — ద్విచక్ర వాహనంలో సాధారణంగా కరెంట్ సమస్య.',
    },
    where: {
      en: 'Battery terminals, kill switch, side-stand switch, then the spark plug cap and the fuse.',
      hi: 'बैटरी टर्मिनल, किल स्विच, साइड-स्टैंड स्विच, फिर स्पार्क प्लग कैप और फ़्यूज़।',
      te: 'బ్యాటరీ టర్మినల్స్, కిల్ స్విచ్, సైడ్-స్టాండ్ స్విచ్, తర్వాత స్పార్క్ ప్లగ్ క్యాప్, ఫ్యూజ్.',
    },
    how: {
      en: 'The starter needs a healthy battery. A loose terminal or a switch left open cuts the ignition circuit, so nothing fires.',
      hi: 'सेल्फ स्टार्टर को ठीक बैटरी चाहिए। ढीला टर्मिनल या खुला स्विच इग्निशन सर्किट काट देता है, इसलिए कुछ फ़ायर नहीं होता।',
      te: 'సెల్ఫ్ స్టార్టర్‌కు మంచి బ్యాటరీ కావాలి. లూస్ టర్మినల్ లేదా తెరిచి ఉన్న స్విచ్ ఇగ్నిషన్ సర్క్యూట్ కట్ చేస్తుంది; అందుకే మంట రాదు.',
    },
  },
  fallback: {
    what: {
      en: 'I need one more clue before I answer. Guessing on live work is not safe, so I will not guess.',
      hi: 'जवाब देने से पहले मुझे एक और सुराग चाहिए। लाइव काम में अंदाज़ा लगाना सुरक्षित नहीं है, इसलिए मैं अंदाज़ा नहीं लगाऊँगा।',
      te: 'సమాధానం ఇచ్చే ముందు నాకు మరో ఆధారం కావాలి. లైవ్ పనిలో ఊహించడం సురక్షితం కాదు, అందుకే నేను ఊహించను.',
    },
    where: {
      en: 'Name the part — switch or socket, MCB, earth wire, pipe joint, gas hose, battery terminal, brake — or open the camera and show me.',
      hi: 'हिस्सा बताइए — स्विच या सॉकेट, MCB, अर्थ तार, पाइप जोड़, गैस होज़, बैटरी टर्मिनल, ब्रेक — या कैमरा खोलकर दिखाइए।',
      te: 'భాగం చెప్పండి — స్విచ్ లేదా సాకెట్, MCB, ఎర్త్ తీగ, పైపు జాయింట్, గ్యాస్ హోస్, బ్యాటరీ టర్మినల్, బ్రేక్ — లేదా క్యామెరా తెరిచి చూపండి.',
    },
    how: {
      en: 'Each fault has its own test. Once I know the part, I give you the exact test and the safe order to work in.',
      hi: 'हर गड़बड़ी की अपनी जाँच होती है। हिस्सा पता चलते ही मैं सही जाँच और काम का सुरक्षित क्रम बता दूँगा।',
      te: 'ప్రతి లోపానికి దాని సొంత పరీక్ష ఉంటుంది. భాగం తెలిసిన వెంటనే సరైన పరీక్ష, సురక్షిత క్రమం చెబుతాను.',
    },
  },
};

const SAFETY: LocalizedText = {
  en: 'This is on-device guidance, not a certified inspection. Isolate power, gas or fuel before you touch anything.',
  hi: 'यह फ़ोन पर मिलने वाला मार्गदर्शन है, प्रमाणित जाँच नहीं। कुछ भी छूने से पहले बिजली, गैस या ईंधन बंद करें।',
  te: 'ఇది ఫోన్‌లో ఇచ్చే మార్గదర్శనం మాత్రమే, అధికారిక తనిఖీ కాదు. ఏదైనా తాకే ముందు విద్యుత్, గ్యాస్ లేదా ఇంధనం ఆపండి.',
};

const ROW_LABEL: Record<string, LocalizedText> = {
  top: { en: 'top of the frame', hi: 'फ़्रेम के ऊपर', te: 'ఫ్రేమ్ పైభాగం' },
  middle: { en: 'middle of the frame', hi: 'फ़्रेम के बीच', te: 'ఫ్రేమ్ మధ్య' },
  bottom: { en: 'lower part of the frame', hi: 'फ़्रेम के निचले हिस्से', te: 'ఫ్రేమ్ కింది భాగం' },
};

const COL_LABEL: Record<string, LocalizedText> = {
  left: { en: 'left side', hi: 'बाईं ओर', te: 'ఎడమ వైపు' },
  centre: { en: 'centre', hi: 'बीच में', te: 'మధ్యలో' },
  right: { en: 'right side', hi: 'दाईं ओर', te: 'కుడి వైపు' },
};

function placeOf(box: { x: number; y: number; w: number; h: number }): string {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const row = cy < 34 ? 'top' : cy > 66 ? 'bottom' : 'middle';
  const col = cx < 34 ? 'left' : cx > 66 ? 'right' : 'centre';
  return `${row}:${col}`;
}

function speakable(parts: string[]): string {
  return parts.filter(Boolean).join(' ');
}

/**
 * Turn a spoken/typed question into a four-stage field workflow.
 */
export function buildQuestionWorkflow(
  query: string,
  trade: Trade
): { reply: AssistantReply; workflow: FieldWorkflow } {
  const reply = getAssistantReply(query, trade, 'en');
  const detail = DETAIL[reply.key] ?? DETAIL.fallback;
  const steps = reply.steps;

  const stages: WorkflowStage[] = [
    { id: 'what', body: detail.what },
    { id: 'where', body: detail.where },
    { id: 'how', body: detail.how },
    { id: 'fix', steps },
  ];

  const spoken: LocalizedText = {
    en: speakable([pick(detail.what, 'en'), steps ? steps.en[0] : '']),
    hi: speakable([pick(detail.what, 'hi'), steps ? steps.hi[0] : '']),
    te: speakable([pick(detail.what, 'te'), steps ? steps.te[0] : '']),
  };

  // Newer on-device topics reuse the trade's gate, tools, PPE and escalation.
  const info = SAFETY_INFO[reply.key] ?? SCAN_SAFETY[trade] ?? SAFETY_INFO.fallback;

  return {
    reply,
    workflow: {
      key: reply.key,
      urgent: Boolean(reply.urgent),
      source: 'voice',
      stages,
      spoken,
      safety: SAFETY,
      gate: info.gate,
      tools: info.tools,
      ppe: info.ppe,
      escalate: info.escalate,
    },
  };
}

/**
 * Turn a camera photo or demo preset into the same four-stage workflow,
 * using the marked hazard area from the scanner.
 */
export function buildScanWorkflow(result: ScanResult): FieldWorkflow {
  const finding = result.findings[0];
  const place = placeOf(finding.box);
  const [row, col] = place.split(':');
  const where: LocalizedText = {
    en: `Marked area on your photo — ${pick(ROW_LABEL[row], 'en')}, ${pick(COL_LABEL[col], 'en')}. Check that spot and the joint or terminal next to it.`,
    hi: `आपकी फ़ोटो पर चिह्नित जगह — ${pick(ROW_LABEL[row], 'hi')}, ${pick(COL_LABEL[col], 'hi')}। उस जगह और उसके पास के जोड़ या टर्मिनल को जाँचें।`,
    te: `మీ ఫోటోలో గుర్తించిన చోటు — ${pick(ROW_LABEL[row], 'te')}, ${pick(COL_LABEL[col], 'te')}. ఆ చోటు, దాని పక్కనున్న జాయింట్ లేదా టర్మినల్ తనిఖీ చేయండి.`,
  };

  const spoken: LocalizedText = {
    en: speakable([pick(finding.title, 'en'), pick(result.firstStep, 'en')]),
    hi: speakable([pick(finding.title, 'hi'), pick(result.firstStep, 'hi')]),
    te: speakable([pick(finding.title, 'te'), pick(result.firstStep, 'te')]),
  };

  const info = SCAN_SAFETY[result.trade] ?? SCAN_SAFETY.all;

  return {
    key: `scan-${finding.id}`,
    urgent: finding.severity === 'high',
    source: 'scan',
    gate: info.gate,
    tools: info.tools,
    ppe: info.ppe,
    escalate: info.escalate,
    stages: [
      { id: 'what', body: finding.title },
      { id: 'where', body: where },
      { id: 'how', body: finding.detail },
      { id: 'fix', steps: finding.steps },
    ],
    spoken,
    safety: result.disclaimer,
  };
}

/** Headline used for the "Ustaad said" bubble after a scan. */
export function scanHeadline(result: ScanResult): LocalizedText {
  const finding = result.findings[0];
  return {
    en: `I checked your photo. ${pick(finding.title, 'en')} — ${pick(result.firstStep, 'en')}`,
    hi: `मैंने आपकी फ़ोटो देखी। ${pick(finding.title, 'hi')} — ${pick(result.firstStep, 'hi')}`,
    te: `మీ ఫోటో చూశాను. ${pick(finding.title, 'te')} — ${pick(result.firstStep, 'te')}`,
  };
}

/* ============================================================
   LIFE-SAFETY LAYER
   Every workflow is locked behind an isolation gate. No repair step can be
   ticked until the worker confirms the energy source is isolated, and every
   answer carries the exact tools, PPE and escalation point for that fault.
   ============================================================ */

export interface SafetyInfo {
  gate: SafetyGate;
  tools: Record<Language, string[]>;
  ppe: Record<Language, string[]>;
  escalate?: LocalizedText;
}

const ELECTRICAL_GATE: SafetyGate = {
  title: {
    en: 'STOP · ISOLATE POWER FIRST',
    hi: 'रुकें · पहले बिजली बंद करें',
    te: 'ఆగండి · ముందు విద్యుత్ ఆపండి',
  },
  body: {
    en: 'Switch OFF the main MCB/breaker and lock the board. Prove the point is dead with a tester: test a known live socket, then your point, then the live socket again. Treat every wire as live until the tester proves it dead.',
    hi: 'मुख्य MCB/ब्रेकर बंद करें और बोर्ड लॉक करें। टेस्टर से जाँचें: पहले पक्का लाइव सॉकेट, फिर अपनी जगह, फिर दोबारा लाइव सॉकेट। जब तक टेस्टर डेड न बताए, हर तार को लाइव मानें।',
    te: 'మెయిన్ MCB/బ్రేకర్ ఆఫ్ చేసి బోర్డు లాక్ చేయండి. టెస్టర్‌తో నిరూపించండి: ముందు లైవ్ సాకెట్, తర్వాత మీ చోటు, మళ్లీ లైవ్ సాకెట్. టెస్టర్ డెడ్ అని చెప్పేదాకా ప్రతీ తీగ లైవ్‌గానే భావించండి.',
  },
  confirm: {
    en: 'Main breaker is OFF and the point is proved dead with a tester',
    hi: 'मुख्य ब्रेकर बंद है और टेस्टर से जगह डेड साबित हुई',
    te: 'మెయిన్ బ్రేకర్ ఆఫ్, టెస్టర్‌తో చోటు డెడ్ అని నిరూపించాను',
  },
};

const GAS_GATE: SafetyGate = {
  title: {
    en: 'STOP · CLOSE THE GAS VALVE FIRST',
    hi: 'रुकें · पहले गैस वाल्व बंद करें',
    te: 'ఆగండి · ముందు గ్యాస్ వాల్వ్ మూయండి',
  },
  body: {
    en: 'Close the cylinder or mains gas valve fully. Do not touch any flame, match, lighter, phone or electrical switch in that room. Open windows and doors for air. Work only after the smell has cleared.',
    hi: 'सिलेंडर या मुख्य गैस वाल्व पूरा बंद करें। उस कमरे में आग, माचिस, लाइटर, फ़ोन या बिजली का स्विच न छुएँ। खिड़कियाँ व दरवाज़े खोलें। गंध जाने के बाद ही काम करें।',
    te: 'సిలిండర్ లేదా మెయిన్ గ్యాస్ వాల్వ్ పూర్తిగా మూయండి. ఆ గదిలో మంట, అగ్గిపుల్ల, లైటర్, ఫోన్ లేదా కరెంట్ స్విచ్ తాకకండి. కిటికీలు, తలుపులు తెరవండి. వాసన పోయిన తర్వాతే పని చేయండి.',
  },
  confirm: {
    en: 'Gas valve is closed, room is ventilated, no flame or switch touched',
    hi: 'गैस वाल्व बंद, कमरा हवादार, आग या स्विच नहीं छुआ',
    te: 'గ్యాస్ వాల్వ్ మూసేశాను, గదిలో గాలి ఉంది, మంట లేదా స్విచ్ తాకలేదు',
  },
};

const WATER_GATE: SafetyGate = {
  title: {
    en: 'STOP · CLOSE THE WATER VALVE FIRST',
    hi: 'रुकें · पहले पानी का वाल्व बंद करें',
    te: 'ఆగండి · ముందు నీటి వాల్వ్ మూయండి',
  },
  body: {
    en: 'Close the local shut-off valve and drain the line. Keep every nearby socket, switch and appliance dry and switched off. If water has reached wiring, switch off that MCB before touching anything.',
    hi: 'स्थानीय वाल्व बंद करें और पानी निकाल दें। पास के सभी सॉकेट, स्विच और उपकरण सूखे व बंद रखें। पानी तारों तक पहुँचा हो तो छूने से पहले वह MCB बंद करें।',
    te: 'స్థానిక వాల్వ్ మూసి పైపులోని నీరు ఖాళీ చేయండి. దగ్గరి సాకెట్లు, స్విచ్‌లు, పరికరాలు పొడిగా, ఆఫ్‌లో ఉంచండి. నీరు వైరింగ్‌కు చేరితే తాకే ముందు ఆ MCB ఆఫ్ చేయండి.',
  },
  confirm: {
    en: 'Water valve is closed, line drained, nearby electrics dry and off',
    hi: 'पानी का वाल्व बंद, लाइन खाली, पास की बिजली सूखी व बंद',
    te: 'నీటి వాల్వ్ మూసేశాను, లైన్ ఖాళీ, దగ్గరి కరెంట్ పొడిగా, ఆఫ్‌లో ఉంది',
  },
};

const BATTERY_GATE: SafetyGate = {
  title: {
    en: 'STOP · ENGINE OFF, NEGATIVE TERMINAL FIRST',
    hi: 'रुकें · इंजन बंद, पहले नेगेटिव टर्मिनल',
    te: 'ఆగండి · ఇంజన్ ఆఫ్, ముందు నెగటివ్ టర్మినల్',
  },
  body: {
    en: 'Switch off the engine and take the key out. Disconnect the NEGATIVE (–) cable first and keep it away from the positive post. Remove rings, watch and metal tools from your hands and never lay a spanner across both posts.',
    hi: 'इंजन बंद करें और चाबी निकालें। पहले नेगेटिव (–) केबल हटाएँ और उसे पॉज़िटिव पोल से दूर रखें। अंगूठी, घड़ी और धातु के औज़ार उतार दें, पाना दोनों पोल पर कभी न रखें।',
    te: 'ఇంజన్ ఆఫ్ చేసి కీ తీసేయండి. ముందు నెగటివ్ (–) కేబుల్ తీసి పాజిటివ్ పోల్‌కు దూరంగా ఉంచండి. ఉంగరాలు, గడియారం, లోహ సాధనాలు తీసేయండి; స్పానర్‌ను రెండు పోల్స్ మీద ఎప్పుడూ పెట్టకండి.',
  },
  confirm: {
    en: 'Engine is off and the NEGATIVE (–) cable is disconnected',
    hi: 'इंजन बंद है और नेगेटिव (–) केबल हटा दिया',
    te: 'ఇంజన్ ఆఫ్, నెగటివ్ (–) కేబుల్ తీసేశాను',
  },
};

const MECHANICAL_GATE: SafetyGate = {
  title: {
    en: 'STOP · ENGINE OFF AND PARTS COOLED',
    hi: 'रुकें · इंजन बंद और हिस्से ठंडे',
    te: 'ఆగండి · ఇంజన్ ఆఫ్, భాగాలు చల్లబడ్డాయి',
  },
  body: {
    en: 'Switch off the engine, take the key out, chock the wheels and support the vehicle on a stand. Let hot parts cool before opening any cap or line, and never work under a vehicle held only by a jack.',
    hi: 'इंजन बंद करें, चाबी निकालें, पहियों में चॉक लगाएँ और वाहन स्टैंड पर टिकाएँ। गरम हिस्से खोलने से पहले ठंडे होने दें, सिर्फ़ जैक पर टिके वाहन के नीचे कभी काम न करें।',
    te: 'ఇంజన్ ఆఫ్ చేసి కీ తీసేయండి, చక్రాలకు బ్లాక్ పెట్టి వాహనాన్ని స్టాండ్‌పై నిలబెట్టండి. వేడి భాగాలు తెరవడానికి ముందు చల్లారనివ్వండి; జాక్ మీద మాత్రమే ఉన్న వాహనం కింద ఎప్పుడూ పని చేయకండి.',
  },
  confirm: {
    en: 'Engine is off, key is out, wheels are chocked and the vehicle is on a stand',
    hi: 'इंजन बंद, चाबी बाहर, पहिये चॉक पर, वाहन स्टैंड पर',
    te: 'ఇంజన్ ఆఫ్, కీ బయట, చక్రాలకు బ్లాక్, వాహనం స్టాండ్‌పై ఉంది',
  },
};

const RESCUE_GATE: SafetyGate = {
  title: {
    en: 'STOP · GET PEOPLE OUT FIRST',
    hi: 'रुकें · पहले लोगों को बाहर निकालें',
    te: 'ఆగండి · ముందు ప్రజలను బయటకు తీసుకెళ్లండి',
  },
  body: {
    en: 'Move everyone out of the room and away from the panel, cylinder or machine. Do not touch any switch, do not use a phone near a gas leak, and keep children back. Repair only after the fire, gas or shock source is made safe by a professional.',
    hi: 'सबको कमरे से बाहर और पैनल, सिलेंडर या मशीन से दूर ले जाएँ। कोई स्विच न छुएँ, गैस लीक के पास फ़ोन न चलाएँ, बच्चों को पीछे रखें। आग, गैस या झटके का स्रोत विशेषज्ञ द्वारा सुरक्षित होने के बाद ही मरम्मत करें।',
    te: 'అందరినీ గది నుంచి బయటకు, ప్యానెల్, సిలిండర్ లేదా మెషిన్‌కు దూరంగా తీసుకెళ్లండి. ఏ స్విచ్ తాకకండి, గ్యాస్ లీక్ దగ్గర ఫోన్ వాడకండి, పిల్లలను దూరంగా ఉంచండి. మంట, గ్యాస్ లేదా షాక్ మూలాన్ని నిపుణుడు సురక్షితం చేసిన తర్వాతే మరమ్మతు చేయండి.',
  },
  confirm: {
    en: 'Everyone is out, nobody is touching anything, and help is being called',
    hi: 'सब बाहर हैं, कोई कुछ नहीं छू रहा, और मदद बुलाई जा रही है',
    te: 'అందరూ బయట ఉన్నారు, ఎవరూ ఏదీ తాకడం లేదు, సహాయం పిలుస్తున్నాం',
  },
};

export const GENERIC_GATE: SafetyGate = {
  title: {
    en: 'STOP · ISOLATE BEFORE YOU TOUCH',
    hi: 'रुकें · छूने से पहले ऊर्जा बंद करें',
    te: 'ఆగండి · తాకే ముందు శక్తిని ఆపండి',
  },
  body: {
    en: 'Before any repair: cut the power at the main breaker, close the gas or water valve, or switch off the engine and remove the negative battery cable. Prove it dead, then work.',
    hi: 'किसी भी मरम्मत से पहले: मुख्य ब्रेकर से बिजली काटें, गैस या पानी का वाल्व बंद करें, या इंजन बंद कर नेगेटिव बैटरी केबल हटाएँ। डेड साबित करें, फिर काम करें।',
    te: 'ఏ మరమ్మతుకూ ముందు: మెయిన్ బ్రేకర్‌లో కరెంట్ ఆపండి, గ్యాస్ లేదా నీటి వాల్వ్ మూయండి, లేదా ఇంజన్ ఆఫ్ చేసి నెగటివ్ బ్యాటరీ కేబుల్ తీసేయండి. డెడ్ అని నిరూపించి, తర్వాత పని చేయండి.',
  },
  confirm: {
    en: 'Energy source is isolated and proved dead',
    hi: 'ऊर्जा स्रोत बंद है और डेड साबित हुआ',
    te: 'శక్తి వనరు ఆపేశాను, డెడ్ అని నిరూపించాను',
  },
};

const SCAN_SAFETY: Record<Trade, SafetyInfo> = {
  electrician: {
    gate: ELECTRICAL_GATE,
    tools: {
      en: ['Insulated screwdriver set', 'Two-pole voltage tester or multimeter', 'Wire stripper and crimping tool', 'Insulation tape and correct-rating lugs'],
      hi: ['इंसुलेटेड पेचकस सेट', 'टू-पोल टेस्टर या मल्टीमीटर', 'वायर स्ट्रिपर व क्रिम्पिंग टूल', 'इंसुलेशन टेप व सही रेटिंग के लग'],
      te: ['ఇన్సులేటెడ్ స్క్రూడ్రైవర్ సెట్', 'టూ-పోల్ టెస్టర్ లేదా మల్టీమీటర్', 'వైర్ స్ట్రిప్పర్, క్రింపింగ్ టూల్', 'ఇన్సులేషన్ టేప్, సరైన రేటింగ్ లగ్స్'],
    },
    ppe: {
      en: ['Dry insulated gloves', 'Safety glasses', 'Rubber-soled shoes', 'Non-conductive helmet on site'],
      hi: ['सूखे इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'रबर तले के जूते', 'साइट पर नॉन-कंडक्टिव हेलमेट'],
      te: ['పొడి ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'రబ్బర్ అడుగుల చెప్పులు', 'సైట్‌లో నాన్-కండక్టివ్ హెల్మెట్'],
    },
    escalate: {
      en: 'If you find burning inside the wall, a melted busbar, or the breaker trips again with nothing plugged in, stop and call a licensed electrician.',
      hi: 'दीवार के अंदर जलन, पिघली बसबार, या कुछ भी न लगा होने पर भी ब्रेकर ट्रिप हो तो रुकें और लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'గోడలోపల కాలడం, కరిగిన బస్‌బార్, లేదా ఏమీ ప్లగ్ చేయకుండానే బ్రేకర్ మళ్లీ ట్రిప్ అయితే ఆగి లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  plumber: {
    gate: WATER_GATE,
    tools: {
      en: ['Pipe wrench and adjustable spanner', 'PTFE tape and joint compound', 'Spare gasket / O-ring set', 'Bucket and dry cloth'],
      hi: ['पाइप रिंच व एडजस्टेबल पाना', 'PTFE टेप व जॉइंट कंपाउंड', 'स्पेयर गैस्केट / O-रिंग सेट', 'बाल्टी व सूखा कपड़ा'],
      te: ['పైప్ రెంచ్, అడ్జస్టబుల్ స్పానర్', 'PTFE టేప్, జాయింట్ కాంపౌండ్', 'స్పేర్ గ్యాస్కెట్ / O-రింగ్ సెట్', 'బకెట్, పొడి గుడ్డ'],
    },
    ppe: {
      en: ['Grip gloves', 'Safety glasses', 'Non-slip shoes'],
      hi: ['ग्रिप दस्ताने', 'सेफ़्टी चश्मा', 'नॉन-स्लिप जूते'],
      te: ['గ్రిప్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'జారని చెప్పులు'],
    },
    escalate: {
      en: 'If you smell gas at any joint, stop the water work, close the gas valve, ventilate and call the gas company. For water reaching wiring, call a licensed electrician.',
      hi: 'किसी जोड़ पर गैस की गंध आए तो पानी का काम रोकें, गैस वाल्व बंद करें, हवा करें और गैस कंपनी को बुलाएँ। पानी तारों तक पहुँचे तो लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'ఏ జాయింట్ వద్దనైనా గ్యాస్ వాసన వస్తే నీటి పని ఆపి, గ్యాస్ వాల్వ్ మూసి, గాలి చొరబెట్టి గ్యాస్ కంపెనీకి చెప్పండి. నీరు వైరింగ్‌కు చేరితే లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  mechanic: {
    gate: BATTERY_GATE,
    tools: {
      en: ['Insulated spanner set', 'Battery terminal brush', 'Baking soda solution and water', 'Torch and torque wrench'],
      hi: ['इंसुलेटेड पाना सेट', 'बैटरी टर्मिनल ब्रश', 'बेकिंग सोडा घोल व पानी', 'टॉर्च व टॉर्क रिंच'],
      te: ['ఇన్సులేటెడ్ స్పానర్ సెట్', 'బ్యాటరీ టర్మినల్ బ్రష్', 'బేకింగ్ సోడా ద్రావణం, నీరు', 'టార్చ్, టార్క్ రెంచ్'],
    },
    ppe: {
      en: ['Acid-resistant gloves', 'Safety glasses or face shield', 'Closed shoes', 'No rings, watch or chain'],
      hi: ['एसिड-रोधी दस्ताने', 'सेफ़्टी चश्मा या फेस शील्ड', 'बंद जूते', 'अंगूठी, घड़ी या चेन नहीं'],
      te: ['యాసిడ్ నిరోధక చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు లేదా ఫేస్ షీల్డ్', 'మూసి చెప్పులు', 'ఉంగరాలు, గడియారం, చైన్ వద్దు'],
    },
    escalate: {
      en: 'If the battery is hot, swollen or smells of rotten eggs, do not jump-start it. Call a licensed auto electrician.',
      hi: 'बैटरी गरम, फूली हुई या सड़े अंडे जैसी गंध दे तो जंप-स्टार्ट न करें। लाइसेंस्ड ऑटो इलेक्ट्रीशियन को बुलाएँ।',
      te: 'బ్యాటరీ వేడిగా, వాపుగా లేదా కుళ్లిన గుడ్డు వాసన వస్తే జంప్ స్టార్ట్ చేయకండి. లైసెన్స్ ఉన్న ఆటో ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  all: {
    gate: GENERIC_GATE,
    tools: {
      en: ['Insulated screwdriver set', 'Voltage tester', 'Adjustable spanner', 'Torch'],
      hi: ['इंसुलेटेड पेचकस सेट', 'वोल्टेज टेस्टर', 'एडजस्टेबल पाना', 'टॉर्च'],
      te: ['ఇన్సులేటెడ్ స్క్రూడ్రైవర్ సెట్', 'వోల్టేజ్ టెస్టర్', 'అడ్జస్టబుల్ స్పానర్', 'టార్చ్'],
    },
    ppe: {
      en: ['Insulated gloves', 'Safety glasses', 'Closed non-slip shoes'],
      hi: ['इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'बंद नॉन-स्लिप जूते'],
      te: ['ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'మూసి జారని చెప్పులు'],
    },
  },
};

export const SAFETY_INFO: Record<string, SafetyInfo> = {
  emergency: {
    gate: RESCUE_GATE,
    tools: {
      en: ['None. Do not pick up tools.', 'Torch', 'Phone kept outside the gas area'],
      hi: ['कोई औज़ार नहीं उठाना।', 'टॉर्च', 'फ़ोन गैस वाली जगह से बाहर रखें'],
      te: ['ఏ సాధనం తీసుకోకండి.', 'టార్చ్', 'ఫోన్ గ్యాస్ ప్రాంతానికి బయట ఉంచండి'],
    },
    ppe: {
      en: ['Shoes on, stay back', 'No loose metal', 'Nothing else — distance is your protection'],
      hi: ['जूते पहने रहें, दूर रहें', 'कोई ढीली धातु नहीं', 'और कुछ नहीं — दूरी ही सुरक्षा है'],
      te: ['చెప్పులు పెట్టుకుని దూరంగా ఉండండి', 'లోహ వస్తువులు వద్దు', 'మిగతావి ఏమీ లేదు — దూరమే మీ రక్షణ'],
    },
    escalate: {
      en: 'Call 112 in India. For gas call the gas company emergency line, for fire call 101. Do not re-enter until a professional says it is safe.',
      hi: 'भारत में 112 पर कॉल करें। गैस के लिए गैस कंपनी की इमरजेंसी लाइन, आग के लिए 101। विशेषज्ञ के सुरक्षित कहने तक वापस न जाएँ।',
      te: 'భారత్‌లో 112కు కాల్ చేయండి. గ్యాస్‌కు గ్యాస్ కంపెనీ ఎమర్జెన్సీ లైన్, మంటకు 101. నిపుణుడు సురక్షితం అని చెప్పేదాకా తిరిగి వెళ్లకండి.',
    },
  },
  spark: {
    gate: ELECTRICAL_GATE,
    tools: {
      en: ['Insulated screwdriver', 'Two-pole voltage tester', 'Wire stripper and crimper', 'Correct-rating switch or socket, ISI marked'],
      hi: ['इंसुलेटेड पेचकस', 'टू-पोल वोल्टेज टेस्टर', 'वायर स्ट्रिपर व क्रिम्पर', 'सही रेटिंग का ISI स्विच या सॉकेट'],
      te: ['ఇన్సులేటెడ్ స్క్రూడ్రైవర్', 'టూ-పోల్ వోల్టేజ్ టెస్టర్', 'వైర్ స్ట్రిప్పర్, క్రింపర్', 'సరైన రేటింగ్ ISI స్విచ్ లేదా సాకెట్'],
    },
    ppe: {
      en: ['Dry insulated gloves', 'Safety glasses', 'Rubber-soled shoes'],
      hi: ['सूखे इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'रबर तले के जूते'],
      te: ['పొడి ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'రబ్బర్ అడుగుల చెప్పులు'],
    },
    escalate: {
      en: 'If the copper is blackened deeper than the terminal, or the same MCB trips again after a correct repair, call a licensed electrician.',
      hi: 'तांबा टर्मिनल से आगे तक काला है, या सही मरम्मत के बाद वही MCB फिर ट्रिप होता है, तो लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'రాగి టర్మినల్ కంటే లోపలికి కాలి ఉంటే, లేదా సరైన మరమ్మతు తర్వాతా అదే MCB ట్రిప్ అయితే లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  mcb: {
    gate: ELECTRICAL_GATE,
    tools: {
      en: ['Clamp meter or multimeter', 'Insulated screwdriver', 'Correct-rating MCB', 'Torch'],
      hi: ['क्लैंप मीटर या मल्टीमीटर', 'इंसुलेटेड पेचकस', 'सही रेटिंग का MCB', 'टॉर्च'],
      te: ['క్లాంప్ మీటర్ లేదా మల్టీమీటర్', 'ఇన్సులేటెడ్ స్క్రూడ్రైవర్', 'సరైన రేటింగ్ MCB', 'టార్చ్'],
    },
    ppe: {
      en: ['Insulated gloves', 'Safety glasses', 'Rubber-soled shoes'],
      hi: ['इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'रबर तले के जूते'],
      te: ['ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'రబ్బర్ అడుగుల చెప్పులు'],
    },
    escalate: {
      en: 'If it trips with nothing plugged in, if the RCCB trips, or if the breaker is warm to touch, stop and call a licensed electrician.',
      hi: 'कुछ भी न लगा होने पर ट्रिप हो, RCCB ट्रिप हो, या ब्रेकर छूने पर गरम लगे, तो रुकें और लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'ఏమీ ప్లగ్ చేయకుండానే ట్రిప్ అయితే, RCCB ట్రిప్ అయితే, లేదా బ్రేకర్ తాకితే వేడిగా ఉంటే ఆగి లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  earthing: {
    gate: ELECTRICAL_GATE,
    tools: {
      en: ['Multimeter with AC volts', 'Earth resistance tester', 'Insulated screwdriver', 'New earth wire and lugs'],
      hi: ['AC वोल्ट वाला मल्टीमीटर', 'अर्थ रेजिस्टेंस टेस्टर', 'इंसुलेटेड पेचकस', 'नया अर्थ तार व लग'],
      te: ['AC వోల్ట్ మల్టీమీటర్', 'ఎర్త్ రెసిస్టెన్స్ టెస్టర్', 'ఇన్సులేటెడ్ స్క్రూడ్రైవర్', 'కొత్త ఎర్త్ తీగ, లగ్స్'],
    },
    ppe: {
      en: ['Insulated gloves', 'Safety glasses', 'Rubber mat or dry wooden platform'],
      hi: ['इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'रबर मैट या सूखा लकड़ी प्लेटफ़ॉर्म'],
      te: ['ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'రబ్బర్ మ్యాట్ లేదా పొడి కలప వేదిక'],
    },
    escalate: {
      en: 'If earth resistance is high, the earth pit is dry or broken, or anyone felt a shock, do not use that point. Call a licensed electrician.',
      hi: 'अर्थ प्रतिरोध ज़्यादा हो, अर्थ पिट सूखी या टूटी हो, या किसी को झटका लगा हो, तो उस पॉइंट का उपयोग न करें। लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'ఎర్త్ రెసిస్టెన్స్ ఎక్కువగా ఉంటే, ఎర్త్ పిట్ పొడిగా లేదా పగిలి ఉంటే, లేదా ఎవరికైనా షాక్ తగిలితే ఆ పాయింట్ వాడకండి. లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  gas: {
    gate: GAS_GATE,
    tools: {
      en: ['Soap water in a spray bottle', 'Adjustable spanner', 'New rubber hose and clamps', 'Gas leak detector (if available)'],
      hi: ['स्प्रे बोतल में साबुन पानी', 'एडजस्टेबल पाना', 'नई रबर होज़ व क्लैंप', 'गैस लीक डिटेक्टर (अगर हो)'],
      te: ['స్ప్రే బాటిల్‌లో సబ్బు నీరు', 'అడ్జస్టబుల్ స్పానర్', 'కొత్త రబ్బర్ హోస్, క్లాంప్‌లు', 'గ్యాస్ లీక్ డిటెక్టర్ (ఉంటే)'],
    },
    ppe: {
      en: ['No flame or spark source', 'Safety glasses', 'Grip gloves', 'Shoes with rubber sole'],
      hi: ['आग या चिंगारी का स्रोत नहीं', 'सेफ़्टी चश्मा', 'ग्रिप दस्ताने', 'रबर तले के जूते'],
      te: ['మంట లేదా స్పార్క్ లేదు', 'సేఫ్టీ కళ్లద్దాలు', 'గ్రిప్ చేతి తొడుగులు', 'రబ్బర్ అడుగుల చెప్పులు'],
    },
    escalate: {
      en: 'If the smell continues after the valve is closed, or you hear hissing, leave the building and call the gas company emergency line and 112.',
      hi: 'वाल्व बंद करने के बाद भी गंध रहे या फुफकार सुनाई दे, तो इमारत छोड़कर गैस कंपनी की इमरजेंसी लाइन और 112 पर कॉल करें।',
      te: 'వాల్వ్ మూసిన తర్వాతా వాసన ఉంటే లేదా చిరుగు శబ్దం వస్తే భవనం విడిచి గ్యాస్ కంపెనీ ఎమర్జెన్సీ లైన్, 112కు కాల్ చేయండి.',
    },
  },
  water: {
    gate: WATER_GATE,
    tools: {
      en: ['Pipe wrench and adjustable spanner', 'PTFE tape', 'New gasket or O-ring', 'Bucket and dry cloth'],
      hi: ['पाइप रिंच व एडजस्टेबल पाना', 'PTFE टेप', 'नई गैस्केट या O-रिंग', 'बाल्टी व सूखा कपड़ा'],
      te: ['పైప్ రెంచ్, అడ్జస్టబుల్ స్పానర్', 'PTFE టేప్', 'కొత్త గ్యాస్కెట్ లేదా O-రింగ్', 'బకెట్, పొడి గుడ్డ'],
    },
    ppe: {
      en: ['Grip gloves', 'Safety glasses', 'Non-slip shoes'],
      hi: ['ग्रिप दस्ताने', 'सेफ़्टी चश्मा', 'नॉन-स्लिप जूते'],
      te: ['గ్రిప్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'జారని చెప్పులు'],
    },
    escalate: {
      en: 'If water is reaching a socket, switchboard or ceiling wiring, switch off that MCB and call a licensed electrician along with the plumber.',
      hi: 'पानी सॉकेट, स्विचबोर्ड या छत की वायरिंग तक पहुँच रहा हो, तो वह MCB बंद करें और प्लंबर के साथ लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'నీరు సాకెట్, స్విచ్‌బోర్డ్ లేదా సీలింగ్ వైరింగ్‌కు చేరుతుంటే ఆ MCB ఆఫ్ చేసి, ప్లంబర్‌తో పాటు లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  battery: {
    gate: BATTERY_GATE,
    tools: {
      en: ['Insulated spanner set', 'Terminal brush', 'Baking soda solution and water', 'Petroleum jelly and new clamp'],
      hi: ['इंसुलेटेड पाना सेट', 'टर्मिनल ब्रश', 'बेकिंग सोडा घोल व पानी', 'पेट्रोलियम जेली व नया क्लैंप'],
      te: ['ఇన్సులేటెడ్ స్పానర్ సెట్', 'టర్మినల్ బ్రష్', 'బేకింగ్ సోడా ద్రావణం, నీరు', 'పెట్రోలియం జెల్లీ, కొత్త క్లాంప్'],
    },
    ppe: {
      en: ['Acid-resistant gloves', 'Safety glasses or face shield', 'Closed shoes', 'No rings or metal watch'],
      hi: ['एसिड-रोधी दस्ताने', 'सेफ़्टी चश्मा या फेस शील्ड', 'बंद जूते', 'अंगूठी या धातु घड़ी नहीं'],
      te: ['యాసిడ్ నిరోధక చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు లేదా ఫేస్ షీల్డ్', 'మూసి చెప్పులు', 'ఉంగరాలు, లోహ గడియారం వద్దు'],
    },
    escalate: {
      en: 'If the battery is hot, swollen or leaking, or the acid touches your skin, wash with water and call a licensed auto electrician or doctor.',
      hi: 'बैटरी गरम, फूली या लीक हो रही हो, या तेज़ाब त्वचा पर लगे तो पानी से धोएँ और लाइसेंस्ड ऑटो इलेक्ट्रीशियन या डॉक्टर को बुलाएँ।',
      te: 'బ్యాటరీ వేడిగా, వాపుగా లేదా లీక్ అవుతుంటే, లేదా యాసిడ్ చర్మానికి తగిలితే నీటితో కడిగి లైసెన్స్ ఉన్న ఆటో ఎలక్ట్రీషియన్ లేదా డాక్టర్‌ను కలవండి.',
    },
  },
  brake: {
    gate: MECHANICAL_GATE,
    tools: {
      en: ['Torque wrench', 'Jack and axle stands', 'Brake fluid / engine oil to spec', 'Clean rags and gloves'],
      hi: ['टॉर्क रिंच', 'जैक व एक्सल स्टैंड', 'मैनुअल के अनुसार ब्रेक फ्लूइड / इंजन ऑयल', 'साफ़ कपड़ा व दस्ताने'],
      te: ['టార్క్ రెంచ్', 'జాక్, యాక్సిల్ స్టాండ్‌లు', 'మాన్యువల్ ప్రకారం బ్రేక్ ఫ్లూయిడ్ / ఇంజన్ ఆయిల్', 'శుభ్రమైన గుడ్డ, చేతి తొడుగులు'],
    },
    ppe: {
      en: ['Grip gloves', 'Safety glasses', 'Closed shoes', 'Never work under a jack alone'],
      hi: ['ग्रिप दस्ताने', 'सेफ़्टी चश्मा', 'बंद जूते', 'सिर्फ़ जैक के नीचे कभी काम न करें'],
      te: ['గ్రిప్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'మూసి చెప్పులు', 'జాక్ మీద మాత్రమే ఉన్న వాహనం కింద పని చేయకండి'],
    },
    escalate: {
      en: 'If the brake pedal feels soft, the disc is deeply scored, fluid is leaking, or the engine overheats again, do not drive. Call a licensed mechanic.',
      hi: 'ब्रेक पैडल नरम लगे, डिस्क गहरी खरोंची हो, फ्लूइड लीक हो, या इंजन फिर गरम हो जाए, तो गाड़ी न चलाएँ। लाइसेंस्ड मैकेनिक को बुलाएँ।',
      te: 'బ్రేక్ పెడల్ మెత్తగా ఉంటే, డిస్క్ లోతుగా గీరుకుపోయి ఉంటే, ఫ్లూయిడ్ లీక్ అవుతుంటే, లేదా ఇంజన్ మళ్లీ వేడెక్కితే వాహనం నడపకండి. లైసెన్స్ ఉన్న మెకానిక్‌ను పిలవండి.',
    },
  },
  tester: {
    gate: ELECTRICAL_GATE,
    tools: {
      en: ['Proved two-pole tester', 'Multimeter', 'Spare batteries for the tester', 'Known live point for proving'],
      hi: ['जाँचा हुआ टू-पोल टेस्टर', 'मल्टीमीटर', 'टेस्टर के लिए अतिरिक्त बैटरी', 'जाँच के लिए पक्का लाइव पॉइंट'],
      te: ['నిరూపించిన టూ-పోల్ టెస్టర్', 'మల్టీమీటర్', 'టెస్టర్ కోసం స్పేర్ బ్యాటరీలు', 'నిరూపణకు లైవ్ పాయింట్'],
    },
    ppe: {
      en: ['Insulated gloves', 'Safety glasses', 'Dry insulated footwear'],
      hi: ['इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'सूखे इंसुलेटेड जूते'],
      te: ['ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'పొడి ఇన్సులేటెడ్ చెప్పులు'],
    },
    escalate: {
      en: 'If you cannot prove the tester on a known live point, stop. Use a known-good meter or call a licensed electrician.',
      hi: 'पक्के लाइव पॉइंट पर टेस्टर साबित न हो तो रुकें। अच्छा मीटर लें या लाइसेंस्ड इलेक्ट्रीशियन को बुलाएँ।',
      te: 'లైవ్ పాయింట్‌పై టెస్టర్ నిరూపించలేకపోతే ఆగండి. మంచి మీటర్ వాడండి లేదా లైసెన్స్ ఉన్న ఎలక్ట్రీషియన్‌ను పిలవండి.',
    },
  },
  greeting: {
    gate: GENERIC_GATE,
    tools: {
      en: ['Insulated screwdriver set', 'Voltage tester', 'Adjustable spanner', 'Torch'],
      hi: ['इंसुलेटेड पेचकस सेट', 'वोल्टेज टेस्टर', 'एडजस्टेबल पाना', 'टॉर्च'],
      te: ['ఇన్సులేటెడ్ స్క్రూడ్రైవర్ సెట్', 'వోల్టేజ్ టెస్టర్', 'అడ్జస్టబుల్ స్పానర్', 'టార్చ్'],
    },
    ppe: {
      en: ['Insulated gloves', 'Safety glasses', 'Closed non-slip shoes'],
      hi: ['इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'बंद नॉन-स्लिप जूते'],
      te: ['ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'మూసి జారని చెప్పులు'],
    },
  },
  fallback: {
    gate: GENERIC_GATE,
    tools: {
      en: ['Insulated screwdriver set', 'Voltage tester', 'Adjustable spanner', 'Torch'],
      hi: ['इंसुलेटेड पेचकस सेट', 'वोल्टेज टेस्टर', 'एडजस्टेबल पाना', 'टॉर्च'],
      te: ['ఇన్సులేటెడ్ స్క్రూడ్రైవర్ సెట్', 'వోల్టేజ్ టెస్టర్', 'అడ్జస్టబుల్ స్పానర్', 'టార్చ్'],
    },
    ppe: {
      en: ['Insulated gloves', 'Safety glasses', 'Closed non-slip shoes'],
      hi: ['इंसुलेटेड दस्ताने', 'सेफ़्टी चश्मा', 'बंद नॉन-स्लिप जूते'],
      te: ['ఇన్సులేటెడ్ చేతి తొడుగులు', 'సేఫ్టీ కళ్లద్దాలు', 'మూసి జారని చెప్పులు'],
    },
  },
};
