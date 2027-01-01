import { AssistantReply, FieldWorkflow, LocalizedText, ScanResult, Trade, WorkflowStage } from '../types';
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

  return {
    reply,
    workflow: {
      key: reply.key,
      urgent: Boolean(reply.urgent),
      source: 'voice',
      stages,
      spoken,
      safety: SAFETY,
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

  return {
    key: `scan-${finding.id}`,
    urgent: finding.severity === 'high',
    source: 'scan',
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
