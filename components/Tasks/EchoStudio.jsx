import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { uploadRecording } from '@/lib/uploadRecording';
import { mergeAudioBlobs } from '@/lib/mergeAudio';

const DRAMA_SCENES = [
  {
    id: 'drama-phone',
    title: '🏫 The Missing Phone',
    category: 'Hostel Drama',
    difficulty: 'Easy',
    setup: 'A phone disappeared during a college event. Three people were nearby, but only one is telling the truth.',
    roles: {
      A: { title: 'Accused (Role A)', desc: 'You are accused, but you are innocent. Stay calm and defend yourself.' },
      B: { title: 'Investigator (Role B)', desc: 'You are the investigator. Ask sharp questions and catch inconsistencies.' }
    },
    twist: 'A witness says they saw Role A near the bag, but the witness may be lying.',
    goal: 'Find the truth without shouting or insulting.',
    labels: 'detective, accusation, defense, college, emotional_speech, questioning'
  },
  {
    id: 'drama-interrogation',
    title: '🕵️‍♂️ Detective Interrogation',
    category: 'Detective Case',
    difficulty: 'Medium',
    setup: 'A highly classified AI project code was leaked. A senior developer is questioned by the chief security officer.',
    roles: {
      A: { title: 'Security Officer', desc: 'You believe the suspect is guilty. Press them with circumstantial evidence.' },
      B: { title: 'Lead Developer', desc: 'You leaked it to expose unethical AI practices. Defend your ethical code.' }
    },
    twist: 'The server log shows the file was downloaded using your colleague\'s credentials.',
    goal: 'Expose or defend the leak motives rationally.',
    labels: 'corporate, whistleblower, ethical_clash, security, serious_tone'
  },
  {
    id: 'drama-roast',
    title: '🔥 Comedy Roast Battle',
    category: 'Roast/Comedy',
    difficulty: 'Easy',
    setup: 'Two stand-up comedians face off in a friendly roast. They must deliver sharp lines without crossing into toxicity.',
    roles: {
      A: { title: 'Comedian A', desc: 'Deliver witty, light-hearted jokes about your partner\'s dramatic acting skills.' },
      B: { title: 'Comedian B', desc: 'Respond with roasts about your partner\'s styling and level 1 Hatchling.' }
    },
    twist: 'The AI Judge demands that you both deliver a self-deprecating joke in the next 10 seconds.',
    goal: 'Maintain high entertainment and laughter value.',
    labels: 'comedy, improvisation, rapid_speech, light_roast'
  }
];

const HEART_SCENES = [
  {
    id: 'heart-late-reply',
    title: '📱 Late Reply Fight',
    category: 'Lover Practice',
    difficulty: 'Easy',
    setup: 'Two people are in a new relationship. One person did not reply for 8 hours but was seen online.',
    roles: {
      A: { title: 'Partner A', desc: 'You were busy with family problems. You still care. Explain honestly and reassure them.' },
      B: { title: 'Partner B', desc: 'You feel ignored and insecure. Ask direct questions and seek genuine reassurance.' }
    },
    twist: 'A mutual friend says Partner A was active online playing mobile games 2 hours ago.',
    goal: 'Resolve the misunderstanding respectfully.',
    labels: 'romantic_conflict, jealousy, reassurance, apology, emotional_speech'
  },
  {
    id: 'heart-first-call',
    title: '💬 First Call With Crush',
    category: 'First Call',
    difficulty: 'Easy',
    setup: 'You matched on a dating app and are speaking on the phone for the first time. The ice is thick.',
    roles: {
      A: { title: 'Crush A', desc: 'You are nervous and tend to talk about your hobbies. Keep it sweet.' },
      B: { title: 'Crush B', desc: 'You are also nervous but ask deep questions about life dreams. Keep it going.' }
    },
    twist: 'The AI throws a prompt: "Tell your partner the most embarrassing thing on your desktop right now."',
    goal: 'Break the ice and build initial chemistry.',
    labels: 'crush, dating, sweet, nervousness, casual_bonding'
  },
  {
    id: 'heart-breakup',
    title: '💔 Breakup Or Fix It',
    category: 'Breakup or Fix',
    difficulty: 'Hard',
    setup: 'After 2 years together, one partner is planning to relocate to another country. You are deciding if the relationship survives.',
    roles: {
      A: { title: 'Relocating Partner', desc: 'You want them to come with you or support long-distance. You love them.' },
      B: { title: 'Stationary Partner', desc: 'You cannot leave your job/family. Long distance has failed you before.' }
    },
    twist: 'You both realize this might be the last conversation you ever have.',
    goal: 'Discuss the relocation conflict with deep empathy and decide your fate.',
    labels: 'long_distance, relocation, compromise, emotional_climax'
  }
];

const AUDIO_TRANSLATIONS = {
  'drama-phone': {
    en: {
      setup: "A phone disappeared during a college event. Three people were nearby, but only one is telling the truth.",
      roleA: "You are accused, but you are innocent. Stay calm and defend yourself.",
      roleB: "You are the investigator. Ask sharp questions and catch inconsistencies.",
      goal: "Find the truth without shouting or insulting."
    },
    hi: {
      setup: "कॉलेज इवेंट के दौरान एक फोन गायब हो गया। तीन लोग पास में थे, लेकिन केवल एक ही सच बोल रहा है।",
      roleA: "आप पर आरोप है, लेकिन आप बेगुनाह हैं। शांत रहें और अपना बचाव करें।",
      roleB: "आप जांचकर्ता हैं। तीखे सवाल पूछें और विसंगतियों को पकड़ें।",
      goal: "बिना चिल्लाए या अपमान किए सच का पता लगाएं।"
    },
    te: {
      setup: "ఒక కాలేజీ ఈవెంట్ సమయంలో ఫోన్ కనిపించకుండా పోయింది. ముగ్గురు వ్యక్తులు దగ్గరగా ఉన్నారు, కానీ ఒక్కరు మాత్రమే నిజం చెబుతున్నారు.",
      roleA: "మీపై అభియోగం మోపబడింది, కానీ మీరు నిర్దోషి. ప్రశాంతంగా ఉండి మిమ్మల్ని మీరు రక్షించుకోండి.",
      roleB: "మీరు ఇన్వెస్టిగేటర్. పదునైన ప్రశ్నలు అడగండి మరియు పొరపాట్లను పట్టుకోండి.",
      goal: "అరవకుండా లేదా అవమానించకుండా నిజం కనుగొనండి."
    },
    hinglish: {
      setup: "College event ke dauran ek phone missing ho gaya. Teen log paas mein the, par only one person sach bol raha hai.",
      roleA: "Aap par accusation laga hai, par aap innocent ho. Calm raho aur apna defense karo.",
      roleB: "Aap investigator ho. Sharp questions pucho aur inconsistencies ko pakdo.",
      goal: "Bina shout ya insult kiye truth ka pata lagao."
    },
    tenglish: {
      setup: "College event lo ఒక ఫోన్ missing అయింది. ముగ్గురు వ్యక్తులు అక్కడ ఉన్నారు, కానీ only one person నిజం చెబుతున్నారు.",
      roleA: "మీ మీద accusation వచ్చింది, కానీ మీరు innocent. Calm గా ఉండి self-defense చేసుకోండి.",
      roleB: "మీరు investigator. Sharp questions అడిగి inconsistencies ని పట్టుకోండి.",
      goal: "Shout చేయకుండా, respect తో truth ని కనుగొనండి."
    }
  },
  'drama-interrogation': {
    en: {
      setup: "A highly classified AI project code was leaked. A senior developer is questioned by the chief security officer.",
      roleA: "You believe the suspect is guilty. Press them with circumstantial evidence.",
      roleB: "You leaked it to expose unethical AI practices. Defend your ethical code.",
      goal: "Expose or defend the leak motives rationally."
    },
    hi: {
      setup: "एक अत्यंत वर्गीकृत एआई प्रोजेक्ट कोड लीक हो गया था। मुख्य सुरक्षा अधिकारी द्वारा एक वरिष्ठ डेवलपर से पूछताछ की जाती है।",
      roleA: "आपको लगता है कि संदिग्ध दोषी है। उन्हें परिस्थितििजन्य साक्ष्यों के साथ दबाएं।",
      roleB: "आपने अनैतिक एआई प्रथाओं को उजागर करने के लिए इसे लीक किया। अपने नैतिक कोड का बचाव करें।",
      goal: "लीक के इरादों को तर्कसंगत रूप से उजागर या बचाव करें।"
    },
    te: {
      setup: "అత్యంత రహస్యమైన AI ప్రాజెక్ట్ కోడ్ లీక్ చేయబడింది. చీఫ్ సెక్యూరిటీ ఆఫీసర్ సీనియర్ డెవలపర్ ని ప్రశ్నిస్తున్నారు.",
      roleA: "సందేహితుడు దోషి అని మీరు నమ్ముతున్నారు. దొరికిన ఆధారాలతో వారిపై ఒత్తిడి తీసుకురండి.",
      roleB: "అనైతిక AI పద్ధతులను బహిర్గతం చేయడానికి మీరు దాన్ని లీక్ చేసారు. మీ నైతిక విలువలను సమర్థించుకోండి.",
      goal: "లీక్ వెనుక ఉన్న ఉద్దేశాలను హేతుబద్ధంగా నిరూపించండి లేదా సమర్థించుకోండి."
    },
    hinglish: {
      setup: "Ek highly classified AI project code leak ho gaya. Chief security officer ek senior developer se questioning kar raha hai.",
      roleA: "Aapko lagta hai ki suspect guilty hai. Unhe circumstantial evidence ke sath press karo.",
      roleB: "Aapne unethical AI practices ko expose karne ke liye leak kiya tha. Apne ethical code ko defend karo.",
      goal: "Leak ke motives ko rationally expose ya defend karo."
    },
    tenglish: {
      setup: "Highly classified AI project code leak అయింది. Chief security officer ఒక senior developer ని question చేస్తున్నారు.",
      roleA: "Suspect guilty అని మీరు నమ్ముతున్నారు. Circumstantial evidence తో వారిపై pressure పెట్టండి.",
      roleB: "Unethical AI practices ని expose చేయడానికి మీరు leak చేశారు. మీ ethical values ని defend చేసుకోండి.",
      goal: "Leak motives ని rationally expose లేదా defend చేసుకోండి."
    }
  },
  'drama-roast': {
    en: {
      setup: "Two stand-up comedians face off in a friendly roast. They must deliver sharp lines without crossing into toxicity.",
      roleA: "Deliver witty, light-hearted jokes about your partner's dramatic acting skills.",
      roleB: "Respond with roasts about your partner's styling and level 1 Hatchling.",
      goal: "Maintain high entertainment and laughter value."
    },
    hi: {
      setup: "दो स्टैंड-अप कॉमेडियन एक दोस्ताना रोस्ट में आमने-सामने हैं। उन्हें बिना किसी जहर के तीखी लाइनें देनी होंगी।",
      roleA: "अपने साथी के नाटकीय अभिनय कौशल के बारे में मजाकिया, हल्के-फुल्के चुटकुले सुनाएं।",
      roleB: "अपने साथी की स्टाइलिंग और स्तर 1 हैचलिंग के बारे में रोस्ट के साथ प्रतिक्रिया दें।",
      goal: "उच्च मनोरंजन और हंसी का स्तर बनाए रखें।"
    },
    te: {
      setup: "ఇద్దరు స్టాండ్-అప్ कॉमेడియన్లు స్నేహపూర్వక రోస్ట్ పోటీలో తలపడుతున్నారు. వారు మర్యాద పరిధి దాటకుండా పదునైన పంచ్ డైలాగులు వేయాలి.",
      roleA: "మీ భాగస్వామి యొక్క నాటకీయ నటనపై హాస్యభరితమైన జోకులు వేయండి.",
      roleB: "మీ భాగస్వామి స్టైలింగ్ మరియు లెవెల్ 1 హ్యాచ్లింగ్ పై జోకులు వేస్తూ ప్రతిస్పందించండి.",
      goal: "పూర్తి వినోదాన్ని మరియు నవ్వుల వాతావరణాన్ని కొనసాగించండి."
    },
    hinglish: {
      setup: "Do stand-up comedians ek friendly roast battle mein aamne-saamne hain. Toxicity ke bina sharp lines deliver karni hain.",
      roleA: "Apne partner ke dramatic acting skills par witty aur light-hearted jokes sunao.",
      roleB: "Partner ke styling aur level 1 Hatchling par roasts ke sath reply do.",
      goal: "High entertainment aur laughter value maintain karo."
    },
    tenglish: {
      setup: "ఇద్దరు stand-up comedians ఒక friendly roast battle లో తలపడుతున్నారు. Toxicity లేకుండా sharp lines వేయాలి.",
      roleA: "మీ partner యొక్క dramatic acting skills మీద witty జోకులు వేయండి.",
      roleB: "Partner యొక్క styling మరియు level 1 Hatchling మీద roasts తో response ఇవ్వండి.",
      goal: "High entertainment మరియు నవ్వుల వాతావరణం maintain చేయండి."
    }
  },
  'heart-late-reply': {
    en: {
      setup: "Two people are in a new relationship. One person did not reply for 8 hours but was seen online.",
      roleA: "You were busy with family problems. You still care. Explain honestly and reassure them.",
      roleB: "You feel ignored and insecure. Ask direct questions and seek genuine reassurance.",
      goal: "Resolve the misunderstanding respectfully."
    },
    hi: {
      setup: "दो लोग एक नए रिश्ते में हैं। एक व्यक्ति ने 8 घंटे तक कोई जवाब नहीं दिया लेकिन वह ऑनलाइन देखा गया था।",
      roleA: "आप पारिवारिक समस्याओं में व्यस्त थे। आप अभी भी परवाह करते हैं। ईमानदारी से समझाएं और उन्हें आश्वस्त करें।",
      roleB: "आप उपेक्षित और असुरक्षित महसूस करते हैं। सीधे सवाल पूछें और वास्तविक आश्वासन मांगें।",
      goal: "गलतफहमी को सम्मानपूर्वक सुलझाएं।"
    },
    te: {
      setup: "ఇద్దరు వ్యక్తులు కొత్త బంధంలో ఉన్నారు. ఒకరు 8 గంటలుగా సమాధానం ఇవ్వలేదు కానీ ఆన్‌లైన్‌లో కనిపించారు.",
      roleA: "మీరు కుటుంబ సమస్యలతో బిజీగా ఉన్నారు. మీకు ఇంకా వారిపై ఇష్టం ఉంది. నిజాయితీగా వివరించి వారికి నమ్మకం కలిగించండి.",
      roleB: "మిమ్మల్ని నిర్లక్ష్యం చేసినట్లు మరియు అభద్రతాభావంగా అనిపిస్తోంది. నేరుగా ప్రశ్నలు అడిగి నిజమైన నమ్మకాన్ని కోరండి.",
      goal: "అభిప్రాయభేదాలను గౌరవపూర్వకంగా పరిష్కరించుకోండి."
    },
    hinglish: {
      setup: "Do log ek new relationship mein hain. Ek person ne 8 hours se reply nahi kiya par wo online dekha gaya tha.",
      roleA: "Aap family problems mein busy the. Aap abhi bhi care karte ho. Honestly explain karo aur reassure karo.",
      roleB: "Aap ignored aur insecure feel kar rahe ho. Direct questions pucho aur genuine reassurance mango.",
      goal: "Misunderstanding ko respectfully resolve karo."
    },
    tenglish: {
      setup: "ఇద్దరు వ్యక్తులు ఒక new relationship లో ఉన్నారు. ఒకరు 8 hours నుండి reply ఇవ్వలేదు కానీ online లో కనిపించారు.",
      roleA: "మీరు family problems తో busy గా ఉన్నారు. మీకు ఇంకా care ఉంది. Honestly explain చేసి reassure చేయండి.",
      roleB: "మిమ్మల్ని ignore చేసినట్లుగా, insecure గా feel అవుతున్నారు. Direct questions అడిగి genuine reassurance తీసుకోండి.",
      goal: "Misunderstanding ని respectfully solve చేసుకోండి."
    }
  },
  'heart-first-call': {
    en: {
      setup: "You matched on a dating app and are speaking on the phone for the first time. The ice is thick.",
      roleA: "You are nervous and tend to talk about your hobbies. Keep it sweet.",
      roleB: "You are also nervous but ask deep questions about life dreams. Keep it going.",
      goal: "Break the ice and build initial chemistry."
    },
    hi: {
      setup: "आप एक डेटिंग ऐप पर मिले और पहली बार फोन पर बात कर रहे हैं। बातचीत शुरू करना थोड़ा मुश्किल है।",
      roleA: "आप घबराए हुए हैं और अपने शौक के बारे में बात करने लगते हैं। इसे प्यारा रखें।",
      roleB: "आप भी घबराए हुए हैं लेकिन जीवन के सपनों के बारे में गहरे सवाल पूछते हैं। इसे जारी रखें।",
      goal: "झिझक दूर करें और शुरुआती तालमेल बनाएं।"
    },
    te: {
      setup: "మీరు డేటింగ్ యాప్‌లో మ్యాచ్ అయ్యారు మరియు మొదటిసారి ఫోన్‌లో మాట్లాడుతున్నారు. మొదట మాట్లాడటానికి కొంచెం బిడియంగా ఉంది.",
      roleA: "మీరు కంగారుగా ఉన్నారు మరియు మీ అలవాట్ల గురించి మాట్లాడటానికి మొగ్గు చూపుతారు. సాఫీగా మాట్లాడండి.",
      roleB: "మీరు కూడా కంగారుగా ఉన్నారు కానీ జీవిత ఆశయాల గురించి లోతైన ప్రశ్నలు అడుగుతారు. సంభాషణను కొనసాగించండి.",
      goal: "బిడియాన్ని వదిలి తొలి పరిచయాన్ని కెమిస్ట్రీగా మార్చండి."
    },
    hinglish: {
      setup: "Aap dating app par match hue aur phone par first time baat kar rahe ho. Ice break karna thoda mushkil hai.",
      roleA: "Aap nervous ho aur hobbies ke baare mein baat karte ho. Sweet raho.",
      roleB: "Aap bhi nervous ho par life dreams ke baare mein deep questions pucho. Baat ko aage badhao.",
      goal: "Ice break karo aur initial chemistry build karo."
    },
    tenglish: {
      setup: "Dating app లో match అయి, first time phone లో మాట్లాడుకుంటున్నారు. Ice break చేయడం కష్టంగా ఉంది.",
      roleA: "మీరు nervous గా ఉండి, hobbies గురించి మాట్లాడుతున్నారు. Sweet గా మాట్లాడండి.",
      roleB: "మీరు भी nervous గా ఉన్నారు కానీ life dreams గురించి deep questions అడుగుతున్నారు. Continue చేయండి.",
      goal: "Ice break చేసి initial chemistry ని build చేయండి."
    }
  },
  'heart-breakup': {
    en: {
      setup: "After 2 years together, one partner is planning to relocate to another country. You are deciding if the relationship survives.",
      roleA: "You want them to come with you or support long-distance. You love them.",
      roleB: "You cannot leave your job/family. Long distance has failed you before.",
      goal: "Discuss the relocation conflict with deep empathy and decide your fate."
    },
    hi: {
      setup: "2 साल साथ रहने के बाद, एक साथी दूसरे देश में बसने की योजना बना रहा है। आप तय कर रहे हैं कि क्या रिश्ता बचेगा।",
      roleA: "आप चाहते हैं कि वे आपके साथ आएं या लॉग-डिस्टेंस का समर्थन करें। आप उनसे प्यार करते हैं।",
      roleB: "आप अपनी नौकरी/परिवार नहीं छोड़ सकते। लॉग-डिस्टेंस पहले आपके लिए काम नहीं आया है।",
      goal: "गहरी सहानुभूति के साथ स्थानांतरण विवाद पर चर्चा करें और अपना भाग्य तय करें।"
    },
    te: {
      setup: "2 సంవత్సరాల సహజీవనం తర్వాత, ఒక భాగస్వామి వేరే దేశానికి వెళ్లాలని ఆలోచిస్తున్నారు. ఈ బంధం కొనసాగుతుందో లేదో మీరు తేల్చుకోవాలి.",
      roleA: "వారు మీతో రావాలని లేదా లాంగ్-డిస్టెన్స్ కి ఒప్పుకోవాలని మీరు కోరుకుంటున్నారు. మీరు వారిని ప్రేమిస్తున్నారు.",
      roleB: "మీరు ఉద్యోగం/కుटुంబాన్ని వదిలి వెళ్ళలేరు. గతంలో లాంగ్-డిస్టెన్స్ మీకు చేదు అనుభవాన్ని ఇచ్చింది.",
      goal: "సహానుభూతితో బదిలీ వివాదాన్ని చర్చించి మీ భవిష్యత్తును నిర్ణయించుకోండి."
    },
    hinglish: {
      setup: "2 saal sath rahne ke baad, ek partner doosre country mein relocate karne ka plan bana raha hai. Aap decide kar rahe ho ki relationship bachegi ya nahi.",
      roleA: "Aap chahte ho ki wo aapke sath aayein ya long-distance support karein. Aap unse pyaar karte ho.",
      roleB: "Aap apni job/family nahi chodh sakte. Long distance pehle bhi fail ho chuka hai.",
      goal: "Deep empathy ke sath relocation conflict par discuss karo aur apna fate decide karo."
    },
    tenglish: {
      setup: "2 years co-living తర్వాత, ఒక partner another country కి relocate అవ్వాలని plan చేస్తున్నారు. Relationship survives అవుతుందో లేదో decide చేసుకోండి.",
      roleA: "వారు మీతో రావాలని లేదా long-distance కి support చేయాలని కోరుకుంటున్నారు. You love them.",
      roleB: "మీరు job/family ని వదిలి వెళ్ళలేరు. Past లో long-distance మీకు failure ని ఇచ్చింది.",
      goal: "Deep empathy తో relocation conflict ని discuss చేసి మీ fate ని decide చేసుకోండి."
    }
  }
};

const MOCK_PARTICIPANTS = [
  { id: 'p_neon', handle: 'NeonPhoenix', avatar: '🦊', badges: ['Voice Verified', '18+ Verified'], respect: 98, level: 12 },
  { id: 'p_vortex', handle: 'VortexTiger', avatar: '🐯', badges: ['18+ Verified', 'Good Listener'], respect: 95, level: 22 },
  { id: 'p_cipher', handle: 'CipherBlade', avatar: '🦅', badges: ['Voice Verified', 'Safe Speaker'], respect: 99, level: 14 },
  { id: 'p_delta', handle: 'DeltaShadow', avatar: '🐺', badges: ['Completed Scenes', 'Fast Responder'], respect: 92, level: 9 },
  { id: 'p_solar', handle: 'SolarRaptor', avatar: '🦎', badges: ['Voice Verified', 'Good Listener'], respect: 96, level: 16 }
];

const MOCK_FEED = [
  { id: 'feed-1', handle: 'MaskedFox', avatar: '🦊', mode: 'Drama', scene: '🏫 The Missing Phone', likes: 142, votes: 94, duration: '45s', audio: true },
  { id: 'feed-2', handle: 'GhostWolf', avatar: '🐺', mode: 'Heart', scene: '📱 Late Reply Fight', likes: 215, votes: 120, duration: '58s', audio: true },
  { id: 'feed-3', handle: 'NeonEagle', avatar: '🦅', mode: 'Drama', scene: '🕵️‍♂️ Detective Interrogation', likes: 98, votes: 64, duration: '60s', audio: true }
];

export default function EchoStudio({ profile, onCompleteStudio, onCancel }) {
  const [studioMode, setStudioMode] = useState('home'); // home -> categories -> lobby -> role_card -> recording -> results
  const [selectedMode, setSelectedMode] = useState(''); // 'drama' | 'heart'
  const [scenesList, setScenesList] = useState([]);
  const [selectedScene, setSelectedScene] = useState(null);
  
  // Custom Filters
  const [filterLang, setFilterLang] = useState('English/Hindi');
  const [filterFormat, setFilterFormat] = useState('Audio');
  const [privacyMode, setPrivacyMode] = useState('Masked Public'); // 'Private' | 'Masked Public' | 'Public Performer'
  const [audioLanguage, setAudioLanguage] = useState('en');

  // Lobby States
  const [lobbyConnected, setLobbyConnected] = useState(false);
  const [partner, setPartner] = useState(null);
  const [myRoleKey, setMyRoleKey] = useState('A'); // User is Role A, bot is B
  const [lobbyTimer, setLobbyTimer] = useState(3);

  // Role card show
  const [readyToRecord, setReadyToRecord] = useState(false);

  // Recording State
  const [recTimer, setRecTimer] = useState(60);
  const [isMuted, setIsMuted] = useState(false);
  const [showTwist, setShowTwist] = useState(false);
  const [userTranscript, setUserTranscript] = useState([]);
  const [partnerTranscript, setPartnerTranscript] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);

  // Turn-based and Audio Analyser states
  const [currentTurn, setCurrentTurn] = useState(''); // 'user' | 'partner'
  const [startingSpeaker, setStartingSpeaker] = useState(''); // 'user' | 'partner'
  const [exchangesCount, setExchangesCount] = useState(0);
  const [speechActive, setSpeechActive] = useState(false);
  const [voiceWarning, setVoiceWarning] = useState('');
  const [rmsVolume, setRmsVolume] = useState(0);
  const [recognitionText, setRecognitionText] = useState('');
  const [lobbyStep, setLobbyStep] = useState(0);
  const [vocalMetrics, setVocalMetrics] = useState({ avgVolume: 0, wordCount: 0, speakingSeconds: 0, turnsCount: 0 });

  // Refs for audio analyzer & speech recognition
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const streamRef = useRef(null);
  const volumeHistoryRef = useRef([]);
  const isRecordingRef = useRef(false);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const currentTurnChunksRef = useRef([]);
  const turnBlobsRef = useRef([]);

  // Results State
  const [aiScores, setAiScores] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [identityLevel, setIdentityLevel] = useState(1); // 1: Masked, 2: Soft Reveal, 3: Mutual Reveal
  const [connectSent, setConnectSent] = useState(false);
  const [revealSent, setRevealSent] = useState(false);
  const [clipPosted, setClipPosted] = useState(false);
  const [voiceFilterActive, setVoiceFilterActive] = useState(false);

  // Feed interactions
  const [likesCount, setLikesCount] = useState({});
  const [followState, setFollowState] = useState({});

  const timerRef = useRef(null);
  const recTimerRef = useRef(null);

  // Sync default audio language with user profile native language setting
  useEffect(() => {
    if (profile?.native_language) {
      const lang = profile.native_language.toLowerCase();
      if (lang.includes('hindi')) {
        setAudioLanguage('hi');
      } else if (lang.includes('telugu')) {
        setAudioLanguage('te');
      } else {
        setAudioLanguage('en');
      }
    }
  }, [profile]);

  // Lobby simulation
  useEffect(() => {
    if (studioMode !== 'lobby') return;
    setLobbyConnected(false);
    setLobbyStep(0);
    
    // Select a random partner
    const idx = Math.floor(Math.random() * MOCK_PARTICIPANTS.length);
    setPartner(MOCK_PARTICIPANTS[idx]);

    // Choose user role randomly
    setMyRoleKey(Math.random() > 0.5 ? 'A' : 'B');

    // Matching steps logs simulation
    const s1 = setTimeout(() => setLobbyStep(1), 700);
    const s2 = setTimeout(() => setLobbyStep(2), 1400);
    const s3 = setTimeout(() => setLobbyStep(3), 2100);

    const timeout = setTimeout(() => {
      setLobbyConnected(true);
      
      // Start ready countdown
      let count = 3;
      setLobbyTimer(3);
      const interval = setInterval(() => {
        count--;
        setLobbyTimer(count);
        if (count <= 0) {
          clearInterval(interval);
          setStudioMode('role_card');
        }
      }, 1000);
    }, 2500);

    return () => {
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
      clearTimeout(timeout);
    };
  }, [studioMode]);

  // Partner Dialogues Definition
  const partnerDialogues = {
    'heart-late-reply': [
      "I saw you green online 2 hours ago. Why ignore my messages?",
      "It feels like you are pulling away, and it hurts. A mutual friend said you were active playing mobile games! Is that true?",
      "I want to believe you, but I need real reassurance that you still care about us."
    ],
    'drama-phone': [
      "You were the only one sitting near my bag during the final quiz leak.",
      "Explain why your laptop has the security token log registered at 3 PM? A witness says they saw you near the bag!",
      "That sounds convenient, but the credentials used were yours. Why should I trust your story?"
    ],
    'default': [
      "Let's stay focused and solve this scene objective together.",
      "Alright, tell me your perspective and let's adapt to this twist.",
      "Let's finalize this conversation and figure out our decision."
    ]
  };

  const getAudioText = (type) => {
    const sceneId = selectedScene?.id;
    const lang = audioLanguage || 'en';
    
    if (AUDIO_TRANSLATIONS[sceneId] && AUDIO_TRANSLATIONS[sceneId][lang]) {
      const keys = {
        setup: 'setup',
        role: myRoleKey === 'A' ? 'roleA' : 'roleB',
        roleA: 'roleA',
        roleB: 'roleB',
        goal: 'goal'
      };
      const textKey = keys[type];
      if (textKey && AUDIO_TRANSLATIONS[sceneId][lang][textKey]) {
        return AUDIO_TRANSLATIONS[sceneId][lang][textKey];
      }
    }

    if (type === 'setup') return selectedScene?.setup;
    if (type === 'role') return selectedScene?.roles[myRoleKey]?.desc;
    if (type === 'goal') return selectedScene?.goal;
    return '';
  };

  const getPartnerDialogueText = (index) => {
    const sceneId = selectedScene?.id;
    const lang = audioLanguage || 'en';
    
    if (AUDIO_TRANSLATIONS[sceneId] && AUDIO_TRANSLATIONS[sceneId][lang]) {
      const lineKey = `partnerLine${index}`;
      if (AUDIO_TRANSLATIONS[sceneId][lang][lineKey]) {
        return AUDIO_TRANSLATIONS[sceneId][lang][lineKey];
      }
    }
    
    if (AUDIO_TRANSLATIONS['default'] && AUDIO_TRANSLATIONS['default'][lang]) {
      const lineKey = `partnerLine${index}`;
      if (AUDIO_TRANSLATIONS['default'][lang][lineKey]) {
        return AUDIO_TRANSLATIONS['default'][lang][lineKey];
      }
    }

    const pool = partnerDialogues[sceneId] || partnerDialogues['default'];
    return pool[Math.min(index, pool.length - 1)];
  };

  // TTS Voice Synthesis Engine
  const speakDialogue = (text, shouldProgressTurn = false) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Select correct voice lang based on current audioLanguage state
      let langCode = 'en-US';
      if (audioLanguage === 'hi' || audioLanguage === 'hinglish') {
        langCode = 'hi-IN';
      } else if (audioLanguage === 'te' || audioLanguage === 'tenglish') {
        langCode = 'te-IN';
      }
      utterance.lang = langCode;

      utterance.onstart = () => {
        setSpeechActive(true);
      };
      utterance.onend = () => {
        setSpeechActive(false);
        if (shouldProgressTurn) {
          setCurrentTurn('user');
        }
      };
      utterance.onerror = () => {
        setSpeechActive(false);
        if (shouldProgressTurn) {
          setCurrentTurn('user');
        }
      };

      const voices = window.speechSynthesis.getVoices();
      const langVoice = voices.find(v => v.lang.startsWith(langCode.substring(0, 2)));
      if (langVoice) {
        utterance.voice = langVoice;
      } else {
        const englishVoice = voices.find(v => v.lang.startsWith('en-'));
        if (englishVoice) utterance.voice = englishVoice;
      }
      window.speechSynthesis.speak(utterance);
    } else {
      setSpeechActive(true);
      setTimeout(() => {
        setSpeechActive(false);
        if (shouldProgressTurn) {
          setCurrentTurn('user');
        }
      }, 3000);
    }
  };

  // Web Speech API Transcription setup
  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setRecognitionText(prev => prev + ' ' + finalTranscript);
        }
      };
      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {
      console.error(e);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error(e);
      }
      recognitionRef.current = null;
    }
  };

  const getFallbackTranscript = () => {
    const speakTexts = {
      'heart-late-reply': [
        "I was helping my brother with a family emergency, I'm sorry.",
        "I had my phone locked but my PC kept Steam active in the background.",
        "Let's talk through this. I value your trust and I care about us."
      ],
      'drama-phone': [
        "I didn't take your phone! I was study matching in the library corner.",
        "The laptop log is a shared VM cluster, anybody could spoof my port.",
        "That witness is mistaken or lying. Scan my bags if you want!"
      ]
    };
    const pool = speakTexts[selectedScene?.id] || ["I am acting my role to match the target objective.", "Here is my voice contribution for the AI validation."];
    return pool[Math.min(userTranscript.length, pool.length - 1)];
  };

  // Web Audio microphone volume checking
  const startAudioAnalysis = async () => {
    volumeHistoryRef.current = [];
    setVoiceWarning('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup MediaRecorder for turn audio capture
      currentTurnChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          currentTurnChunksRef.current.push(e.data);
        }
      };
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyserRef.current = analyser;
      source.connect(analyser);
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      dataArrayRef.current = dataArray;

      const checkVolume = () => {
        if (!analyserRef.current || !isRecordingRef.current) return;
        analyserRef.current.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          const val = (dataArray[i] - 128) / 128;
          sum += val * val;
        }
        const rms = Math.sqrt(sum / bufferLength);
        volumeHistoryRef.current.push(rms);
        setRmsVolume(rms);
        requestAnimationFrame(checkVolume);
      };

      requestAnimationFrame(checkVolume);
    } catch (err) {
      console.error(err);
      setVoiceWarning("⚠️ Microphone access denied or unavailable. Please enable permissions.");
    }
  };

  // Handle active partner speech turn
  useEffect(() => {
    if (studioMode !== 'recording' || currentTurn !== 'partner') return;
    const lineIndex = partnerTranscript.length;
    const pool = partnerDialogues[selectedScene?.id] || partnerDialogues['default'];
    if (lineIndex >= pool.length) return;
    
    const textToSpeak = getPartnerDialogueText(lineIndex);
    setPartnerTranscript(prev => [...prev, textToSpeak]);
    const timer = setTimeout(() => {
      speakDialogue(textToSpeak, true);
    }, 800);
    return () => clearTimeout(timer);
  }, [currentTurn, studioMode, audioLanguage]);

  // Recording Initialization
  useEffect(() => {
    if (studioMode !== 'recording') {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    setShowTwist(false);
    setUserTranscript([]);
    setPartnerTranscript([]);
    setExchangesCount(0);
    setVoiceWarning('');
    setRmsVolume(0);
    setRecognitionText('');
    setVocalMetrics({ avgVolume: 0, wordCount: 0, speakingSeconds: 0, turnsCount: 0 });
    turnBlobsRef.current = [];
    setUploadError('');

    const startSpeaker = Math.random() > 0.5 ? 'user' : 'partner';
    setStartingSpeaker(startSpeaker);
    setCurrentTurn(startSpeaker);
  }, [studioMode]);

  const handleSelectMode = (mode) => {
    setSelectedMode(mode);
    setScenesList(mode === 'drama' ? DRAMA_SCENES : HEART_SCENES);
    setStudioMode('categories');
  };

  const handleSelectScene = (scene) => {
    setSelectedScene(scene);
    setStudioMode('lobby');
  };

  const handleStartRecording = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStudioMode('recording');
  };

  const handleUserSpeak = async () => {
    if (speechActive) return;
    if (!isRecording) {
      setIsRecording(true);
      isRecordingRef.current = true;
      setRecordSec(0);
      setRecognitionText('');
      setVoiceWarning('');
      timerRef.current = setInterval(() => {
        setRecordSec(prev => prev + 1);
      }, 1000);
      await startAudioAnalysis();
      startSpeechRecognition();
    } else {
      clearInterval(timerRef.current);
      stopSpeechRecognition();
      isRecordingRef.current = false;

      // Stop MediaRecorder and retrieve the Blob
      let turnBlob = null;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          const getBlobPromise = new Promise((resolve) => {
            mediaRecorderRef.current.onstop = () => {
              const mimeType = mediaRecorderRef.current.mimeType || 'audio/webm';
              const blob = new Blob(currentTurnChunksRef.current, { type: mimeType });
              resolve(blob);
            };
          });
          mediaRecorderRef.current.stop();
          turnBlob = await getBlobPromise;
        } catch (e) {
          console.error("Failed to stop media recorder:", e);
        }
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      analyserRef.current = null;
      setIsRecording(false);
      
      const history = volumeHistoryRef.current;
      const avgRms = history.length > 0 ? history.reduce((a, b) => a + b, 0) / history.length : 0;
      const peakRms = history.length > 0 ? Math.max(...history) : 0;
      
      if (history.length === 0 || (avgRms < 0.01 && peakRms < 0.04)) {
        setVoiceWarning("⚠️ No speech detected. Please speak clearly into your microphone to record your response.");
        return;
      }

      if (turnBlob) {
        turnBlobsRef.current.push(turnBlob);
      }
      
      const finalSpokenText = recognitionText.trim() || getFallbackTranscript();
      setUserTranscript(prev => [...prev, finalSpokenText]);
      setVoiceWarning('');

      // Update vocal metrics
      const words = finalSpokenText.split(/\s+/).filter(Boolean).length;
      setVocalMetrics(prev => ({
        avgVolume: prev.turnsCount === 0 ? avgRms : (prev.avgVolume * prev.turnsCount + avgRms) / (prev.turnsCount + 1),
        wordCount: prev.wordCount + words,
        speakingSeconds: prev.speakingSeconds + recordSec,
        turnsCount: prev.turnsCount + 1
      }));
      
      const nextExchange = exchangesCount + 1;
      setExchangesCount(nextExchange);
      
      if (nextExchange === 1) {
        setShowTwist(true);
        if ('speechSynthesis' in window) {
          const twistText = `Attention! A dynamic twist has been injected: ${selectedScene?.twist}`;
          setTimeout(() => {
            const twistUtterance = new SpeechSynthesisUtterance(twistText);
            window.speechSynthesis.speak(twistUtterance);
          }, 500);
        }
      }
      
      setCurrentTurn('partner');
    }
  };

  const handleFinishScene = async () => {
    if (userTranscript.length === 0) {
      setVoiceWarning("⚠️ You must record and send at least one vocal response before completing the audition.");
      return;
    }

    setIsUploading(true);
    setUploadError('');

    clearInterval(recTimerRef.current);
    clearInterval(timerRef.current);
    setIsRecording(false);
    isRecordingRef.current = false;
    stopSpeechRecognition();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    // Dynamic Vocal Scores Calculation
    const avgVol = vocalMetrics.avgVolume > 0 ? vocalMetrics.avgVolume : 0.05;
    const words = vocalMetrics.wordCount > 0 ? vocalMetrics.wordCount : 10;
    const sec = vocalMetrics.speakingSeconds > 0 ? vocalMetrics.speakingSeconds : 3;
    const turns = vocalMetrics.turnsCount || 1;

    const clarity = Math.min(100, Math.max(72, Math.round(78 + (avgVol * 150) + Math.min(words * 0.4, 12))));
    const confidence = Math.min(100, Math.max(70, Math.round(75 + (avgVol * 220) + Math.min(sec * 0.5, 10))));
    const listening = Math.min(100, Math.max(68, Math.round(80 + (turns * 4.5))));
    const respect = Math.min(100, Math.max(82, Math.round(98 - (avgVol > 0.25 ? 12 : 0))));
    const special = Math.min(100, Math.max(65, Math.round(72 + (turns * 6) + Math.min(words * 0.2, 8))));

    const scoresObj = {
      clarity,
      confidence,
      listening,
      respect,
      special
    };

    setAiScores(scoresObj);

    // Save and Upload to Supabase
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User session not found. Please log in.');

      let mediaPath = null;
      let finalAudioUrl = null;

      // 1. Merge turn audio blobs
      const validBlobs = turnBlobsRef.current.filter(Boolean);
      if (validBlobs.length > 0) {
        const mergedBlob = await mergeAudioBlobs(validBlobs);
        // 2. Upload to storage
        mediaPath = await uploadRecording(
          mergedBlob,
          'audio',
          'studio',
          `studio-${selectedScene?.id || 'unknown'}`
        );

        if (mediaPath) {
          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('recordings')
            .getPublicUrl(mediaPath);
          finalAudioUrl = publicUrl;
        }
      }

      // 3. Construct formatted transcript text
      let transcriptText = `Echo Studio Scene Audition: ${selectedScene?.title || 'Unknown Scene'}\n`;
      transcriptText += `Mode: ${selectedMode === 'drama' ? 'Drama Studio' : 'Heart Studio'} (${privacyMode})\n`;
      transcriptText += `Setup: ${selectedScene?.setup || ''}\n`;
      transcriptText += `Goal: ${selectedScene?.goal || ''}\n`;
      transcriptText += `User Role: ${selectedScene?.roles[myRoleKey]?.title || ''} - ${selectedScene?.roles[myRoleKey]?.desc || ''}\n`;
      transcriptText += `Partner Role: ${myRoleKey === 'A' ? selectedScene?.roles?.B?.title : selectedScene?.roles?.A?.title || ''} - ${myRoleKey === 'A' ? selectedScene?.roles?.B?.desc : selectedScene?.roles?.A?.desc || ''}\n\n`;
      transcriptText += `--- Conversation Dialogue Transcript ---\n`;

      // Interleave user and partner transcript based on startingSpeaker
      const maxLines = Math.max(userTranscript.length, partnerTranscript.length);
      for (let i = 0; i < maxLines; i++) {
        if (startingSpeaker === 'user') {
          if (i < userTranscript.length) {
            transcriptText += `User (Role ${myRoleKey}): "${userTranscript[i]}"\n`;
          }
          if (i < partnerTranscript.length) {
            transcriptText += `Partner (Role ${myRoleKey === 'A' ? 'B' : 'A'}): "${partnerTranscript[i]}"\n`;
          }
        } else {
          if (i < partnerTranscript.length) {
            transcriptText += `Partner (Role ${myRoleKey === 'A' ? 'B' : 'A'}): "${partnerTranscript[i]}"\n`;
          }
          if (i < userTranscript.length) {
            transcriptText += `User (Role ${myRoleKey}): "${userTranscript[i]}"\n`;
          }
        }
      }

      const avgConfidenceScore = Math.round((clarity + confidence + listening + respect + special) / 5);

      const qualityFlags = {
        scenario_id: selectedScene?.id,
        scenario_title: selectedScene?.title,
        category: selectedScene?.category,
        privacy_mode: privacyMode,
        scores: scoresObj,
        vocal_metrics: {
          avg_volume_rms: vocalMetrics.avgVolume,
          word_count: vocalMetrics.wordCount,
          speaking_seconds: vocalMetrics.speakingSeconds,
          turns_count: vocalMetrics.turnsCount
        }
      };

      // 4. Insert record into submissions table
      const { error: insertErr } = await supabase
        .from('submissions')
        .insert({
          user_id: user.id,
          task_id: null,
          status: 'approved',
          media_url: finalAudioUrl,
          text_content: transcriptText,
          ai_confidence_score: avgConfidenceScore,
          quality_flags: qualityFlags,
          payout_amount: 0.00
        });

      if (insertErr) throw insertErr;

    } catch (err) {
      console.error("Error saving scene to Supabase:", err);
      setUploadError(err.message || 'Failed to save recording to database.');
    } finally {
      setIsUploading(false);
      setStudioMode('results');
      setIdentityLevel(1);
      setConnectSent(false);
      setRevealSent(false);
      setClipPosted(false);
    }
  };

  const handleClaimReward = async () => {
    const xpEarned = 150;
    // callback dashboard
    if (onCompleteStudio) {
      await onCompleteStudio(xpEarned);
    }
    // Return to studio home
    setStudioMode('home');
  };

  const handlePostClip = () => {
    setClipPosted(true);
  };

  const handleConnectRequest = () => {
    setConnectSent(true);
    // Auto soft reveal level 2
    setTimeout(() => {
      setIdentityLevel(2);
    }, 1500);
  };

  const handleRevealMore = () => {
    setRevealSent(true);
    // Auto mutual reveal level 3
    setTimeout(() => {
      setIdentityLevel(3);
    }, 1500);
  };

  const handleLikeFeed = (id) => {
    setLikesCount(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const handleFollowFeed = (handle) => {
    setFollowState(prev => ({
      ...prev,
      [handle]: !prev[handle]
    }));
  };

  const renderSpeakButton = (type) => {
    const textToSpeak = getAudioText(type);
    return (
      <button
        onClick={() => speakDialogue(textToSpeak, false)}
        style={{
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '8px',
          padding: '0.2rem 0.5rem',
          color: 'var(--accent-secondary)',
          fontSize: '0.7rem',
          fontWeight: '700',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          marginLeft: '0.65rem',
          transition: 'all 0.2s ease',
          outline: 'none',
          verticalAlign: 'middle'
        }}
        className="listen-btn"
        title="Listen to instruction audio"
      >
        🔊 Listen
      </button>
    );
  };

  const renderAudioLangSelector = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '0.45rem 1rem', width: 'fit-content' }}>
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em' }}>🗣️ Voice accent / language:</span>
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        {[
          { key: 'en', label: 'English 🇬🇧' },
          { key: 'hi', label: 'Hindi 🇮🇳' },
          { key: 'te', label: 'Telugu 🇮🇳' },
          { key: 'hinglish', label: 'Hinglish 🗣️' },
          { key: 'tenglish', label: 'Tenglish 🗣️' }
        ].map(lang => (
          <button
            key={lang.key}
            onClick={() => setAudioLanguage(lang.key)}
            style={{
              background: audioLanguage === lang.key ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'rgba(255,255,255,0.04)',
              color: '#fff',
              border: audioLanguage === lang.key ? 'none' : '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '0.25rem 0.65rem',
              fontSize: '0.72rem',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              outline: 'none'
            }}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ width: '100%', minHeight: '80vh', padding: '1rem 0', color: '#fff' }}>
      
      {isUploading && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(9, 13, 24, 0.85)', backdropFilter: 'blur(8px)',
          display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
          zIndex: 9999, gap: '1.5rem', color: '#fff'
        }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            border: '4px solid rgba(255, 255, 255, 0.05)',
            borderTop: '4px solid var(--accent-secondary)',
            animation: 'spin 1s linear infinite'
          }} />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Saving Scene to Supabase</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>Merging vocal tracks and uploading to secure storage...</p>
          </div>
        </div>
      )}
      
      {/* 1. ECHO STUDIO HOME SCREEN */}
      {studioMode === 'home' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Header & Banner */}
          <div className="premium-glass-panel" style={{
            padding: '2.5rem 2rem', borderRadius: '32px',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,182,212,0.05))',
            border: '1px solid rgba(255,255,255,0.08)', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'linear-gradient(to bottom, var(--accent-primary), var(--accent-secondary))' }} />
            <h2 style={{ fontSize: '2rem', fontWeight: '900', margin: 0, background: 'linear-gradient(135deg, #fff, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' }}>
              Echo Studio 🎬
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', margin: '0.5rem 0 1.5rem', maxWidth: '600px', lineHeight: '1.6' }}>
              Step into short AI-directed vocal scenes. Practice relationships, solve drama, showcase acting skills, and unlock secure matches.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '0.65rem 1.25rem', width: 'fit-content' }}>
              <span style={{ fontSize: '1.1rem' }}>🛡️</span>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-secondary)' }}>
                Privacy Promise: &ldquo;Act freely. Talk safely. Reveal only by mutual choice.&rdquo;
              </span>
            </div>
          </div>

          {/* Mode Selection Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            
            {/* Drama Studio Card */}
            <div
              onClick={() => handleSelectMode('drama')}
              className="premium-glass-panel studio-mode-card"
              style={{
                padding: '2.5rem 2rem', borderRadius: '28px', border: '1px solid rgba(139,92,246,0.3)',
                background: 'linear-gradient(135deg, rgba(139,92,246,0.05), transparent)', cursor: 'pointer',
                textAlign: 'left', transition: 'all 0.3s ease', position: 'relative'
              }}
            >
              <span style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', fontSize: '3rem', opacity: 0.8 }}>🎭</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#fff', margin: '0 0 0.5rem' }}>Drama Studio</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: '0 0 1.5rem' }}>
                Join movie auditions, detective interrogations, courtroom cases, and comedy roasts. Unleash your inner actor.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.6rem', borderRadius: '20px' }}>🎬 Courtroom</span>
                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.6rem', borderRadius: '20px' }}>🕵️‍♂️ Detective</span>
                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.6rem', borderRadius: '20px' }}>🔥 Comedy</span>
              </div>
            </div>

            {/* Heart Studio Card */}
            <div
              onClick={() => handleSelectMode('heart')}
              className="premium-glass-panel studio-mode-card"
              style={{
                padding: '2.5rem 2rem', borderRadius: '28px', border: '1px solid rgba(236,72,153,0.3)',
                background: 'linear-gradient(135deg, rgba(236,72,153,0.05), transparent)', cursor: 'pointer',
                textAlign: 'left', transition: 'all 0.3s ease', position: 'relative'
              }}
            >
              <span style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', fontSize: '3rem', opacity: 0.8 }}>💖</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#ec4899', margin: '0 0 0.5rem' }}>Heart Studio</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: '0 0 1.5rem' }}>
                Practice relationship problem solving, long-distance communication, crush calls, and safe conflict resolution.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.6rem', borderRadius: '20px', color: '#ec4899' }}>📱 Lover Practice</span>
                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.6rem', borderRadius: '20px', color: '#ec4899' }}>💔 Conflict</span>
                <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.25rem 0.6rem', borderRadius: '20px', color: '#ec4899' }}>💬 First Call</span>
              </div>
            </div>

          </div>

          {/* Trending Masked Feed */}
          <div className="premium-glass-panel" style={{ padding: '2rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 1.25rem', textAlign: 'left' }}>
              🔥 Trending Masked Clips
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {MOCK_FEED.map((clip) => (
                <div key={clip.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-subtle)',
                  borderRadius: '16px', padding: '1rem 1.5rem', flexWrap: 'wrap', gap: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '2rem', background: 'rgba(255,255,255,0.04)', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {clip.avatar}
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontWeight: '700', color: '#fff', fontSize: '0.9rem' }}>{clip.handle}</span>
                        <span style={{ fontSize: '0.68rem', background: 'rgba(99,102,241,0.15)', color: 'var(--accent-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: '700' }}>
                          Voice Verified
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {clip.mode === 'Drama' ? '🎭 Drama' : '💖 Heart'} · Scene: {clip.scene} ({clip.duration})
                      </div>
                    </div>
                  </div>

                  {/* Feed Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button
                      onClick={() => handleLikeFeed(clip.id)}
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '0.5rem 0.75rem', color: '#fff', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                    >
                      ❤️ {clip.likes + (likesCount[clip.id] || 0)}
                    </button>
                    <button
                      onClick={() => handleFollowFeed(clip.handle)}
                      style={{
                        background: followState[clip.handle] ? 'rgba(16,185,129,0.1)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        border: followState[clip.handle] ? '1px solid rgba(16,185,129,0.3)' : 'none',
                        color: followState[clip.handle] ? '#10b981' : '#fff',
                        borderRadius: '10px', padding: '0.55rem 1rem', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer'
                      }}
                    >
                      {followState[clip.handle] ? '✓ Following' : 'Follow'}
                    </button>
                    <button
                      onClick={() => handleSelectScene(clip.mode === 'Drama' ? DRAMA_SCENES[0] : HEART_SCENES[0])}
                      style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '0.55rem 1rem', color: '#fff', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
                    >
                      🎭 Act Together
                    </button>
                  </div>

                </div>
              ))}
            </div>

          </div>

        </div>
      )}

      {/* 2. CATEGORY / SCENE SELECTOR */}
      {studioMode === 'categories' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
            <div>
              <span onClick={() => setStudioMode('home')} style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', fontWeight: '700', cursor: 'pointer' }}>
                ← Back to Home
              </span>
              <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#fff', margin: '0.25rem 0 0 0' }}>
                {selectedMode === 'drama' ? '🎭 Drama Studio Categories' : '💖 Heart Studio Categories'}
              </h2>
            </div>
            
            {/* Filters */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <select value={filterLang} onChange={(e) => setFilterLang(e.target.value)} style={{ background: 'rgba(0,0,0,0.3)', color: '#fff', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.8rem', outline: 'none' }}>
                <option>English/Hindi</option>
                <option>English Only</option>
                <option>Spanish/English</option>
              </select>
              <select value={filterFormat} onChange={(e) => setFilterFormat(e.target.value)} style={{ background: 'rgba(0,0,0,0.3)', color: '#fff', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.8rem', outline: 'none' }}>
                <option>Audio</option>
                <option>Video (Camera)</option>
              </select>
            </div>
          </div>

          {/* Privacy Level Prompter */}
          <div className="premium-glass-panel" style={{ padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#fff' }}>Select Privacy Mode</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Adjust visibility configuration for clip exports.</div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['Private Practice', 'Masked Public', 'Public Performer'].map(p => (
                <button
                  key={p}
                  onClick={() => setPrivacyMode(p)}
                  style={{
                    background: privacyMode === p ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'rgba(255,255,255,0.04)',
                    color: '#fff', border: privacyMode === p ? 'none' : '1px solid var(--border-subtle)',
                    borderRadius: '8px', padding: '0.45rem 1rem', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer'
                  }}
                >
                  {p === 'Private Practice' ? '🔒 Private' : p === 'Masked Public' ? '🦊 Masked' : '⭐ Performer'}
                </button>
              ))}
            </div>
          </div>

          {/* Scene Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {scenesList.map((scene) => (
              <div key={scene.id} className="premium-glass-panel" style={{
                padding: '1.75rem', borderRadius: '24px', border: '1px solid var(--border-subtle)',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.01), transparent)',
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'left', minHeight: '260px'
              }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '6px', color: 'var(--text-muted)', fontWeight: '700' }}>
                      {scene.category}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: scene.difficulty === 'Hard' ? 'var(--error)' : 'var(--success)', fontWeight: '800' }}>
                      {scene.difficulty}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff', margin: '0 0 0.5rem 0' }}>
                    {scene.title}
                  </h3>

                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 1rem' }}>
                    {scene.setup}
                  </p>

                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span>Tags:</span>
                    {scene.labels.split(', ').map(l => (
                      <span key={l} style={{ color: 'var(--accent-secondary)' }}>#{l}</span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', alignItems: 'center' }}>
                  <button
                    onClick={() => handleSelectScene(scene)}
                    className="premium-btn"
                    style={{ flex: 1, padding: '0.65rem' }}
                  >
                    Select Scene
                  </button>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '700' }}>
                    Reward: <span style={{ color: 'var(--accent-secondary)' }}>+150 XP</span>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* 3. MATCHMAKING / LOBBY SCREEN */}
      {studioMode === 'lobby' && (
        <div className="premium-glass-panel animate-scale-up" style={{ maxWidth: '650px', margin: '0 auto', padding: '2.5rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(9, 13, 24, 0.7)' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#fff', marginBottom: '0.5rem', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff, var(--accent-primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Connecting to Voice Studio
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '2.5rem' }}>
            Lobby Mode: <span style={{ color: 'var(--accent-secondary)', fontWeight: '700' }}>{privacyMode}</span> · Scene: <span style={{ color: '#fff', fontWeight: '700' }}>{selectedScene?.title}</span>
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', marginBottom: '3rem' }}>
            
            {/* Me Card */}
            <div className="premium-glass-panel" style={{ padding: '1.25rem', borderRadius: '20px', width: '150px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🧙‍♂️</div>
              <div style={{ fontWeight: '700', color: '#fff', fontSize: '0.9rem' }}>You (Masked)</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Level {profile?.hatchling_level || 10}</div>
            </div>

            {/* Vs Connection Node */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '1.5rem', animation: 'pulse 1.5s infinite' }}>⚡</span>
              <div style={{ width: '60px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--border-subtle), transparent)', margin: '0.5rem 0' }} />
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Audition</div>
            </div>

            {/* Partner Card */}
            {partner ? (
              <div className="premium-glass-panel" style={{
                padding: '1.25rem', borderRadius: '20px', width: '150px',
                border: lobbyConnected ? '1px solid var(--accent-secondary)' : '1px dashed var(--border-subtle)',
                background: lobbyConnected ? 'rgba(6,182,212,0.05)' : 'transparent',
                transition: 'all 0.3s ease'
              }}>
                {lobbyConnected ? (
                  <>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{partner.avatar}</div>
                    <div style={{ fontWeight: '800', color: 'var(--accent-secondary)', fontSize: '0.9rem' }}>{partner.handle}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Level {partner.level}</div>
                  </>
                ) : (
                  <div style={{ height: '90px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '24px', height: '24px', border: '3px solid rgba(255,255,255,0.05)', borderTop: '3px solid var(--accent-secondary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Searching...</span>
                  </div>
                )}
              </div>
            ) : null}

          </div>

          {!lobbyConnected && (
            <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '16px', border: '1px solid var(--border-subtle)', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.65rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-secondary)' }}>
                <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.05)', borderTop: '2px solid var(--accent-secondary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <span>
                  {lobbyStep === 0 && "🔍 Searching matching nodes..."}
                  {lobbyStep === 1 && "🎧 Matching filters: English/Hindi Audio..."}
                  {lobbyStep === 2 && "⚡ Verifying vocal compatibility level..."}
                  {lobbyStep === 3 && "✅ Match found! Establishing voice channel..."}
                </span>
              </div>
            </div>
          )}

          {lobbyConnected && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              {/* Badges preview */}
              <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                {partner.badges.map(b => (
                  <span key={b} style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', padding: '0.2rem 0.5rem', borderRadius: '6px', fontWeight: '700' }}>
                    {b}
                  </span>
                ))}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '800' }}>
                Lobby Synchronized! Starting scene in {lobbyTimer}s...
              </div>
            </div>
          )}

          <button className="premium-btn premium-btn-secondary" onClick={() => setStudioMode('categories')} style={{ marginTop: '2rem', width: 'auto', padding: '0.65rem 2rem' }}>
            Cancel Matchmaker
          </button>
        </div>
      )}

      {/* 4. ROLE CARD SCREEN */}
      {studioMode === 'role_card' && (
        <div className="premium-glass-panel animate-scale-up" style={{ maxWidth: '600px', margin: '0 auto', padding: '2.5rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(9, 13, 24, 0.7)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            🎭 Role Card Assignment
          </span>
          <h2 style={{ fontSize: '1.65rem', fontWeight: '800', color: '#fff', margin: '0.25rem 0 0.5rem 0' }}>
            {selectedScene?.title}
          </h2>
          <div style={{ width: '100px', height: '2px', background: 'linear-gradient(90deg, var(--accent-primary), transparent)', marginBottom: '1.5rem' }} />

          <div style={{ marginBottom: '1.75rem', display: 'flex', justifyContent: 'center' }}>
            {renderAudioLangSelector()}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left', marginBottom: '2.5rem' }}>
            
            {/* Public Setup recap */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Scene Setup</span>
                {renderSpeakButton('setup')}
              </div>
              <p style={{ fontSize: '0.88rem', color: '#fff', margin: 0, lineHeight: '1.5' }}>{selectedScene?.setup}</p>
            </div>

            {/* User Private Card */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(6, 182, 212, 0.05))',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '20px', padding: '1.5rem', position: 'relative'
            }}>
              <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', fontSize: '0.72rem', color: 'var(--accent-secondary)', fontWeight: '800', background: 'rgba(6,182,212,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                PRIVATE TO YOU
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#fff' }}>
                  Your Role: {selectedScene?.roles[myRoleKey]?.title}
                </span>
                {renderSpeakButton('role')}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.5' }}>
                {selectedScene?.roles[myRoleKey]?.desc}
              </p>
            </div>

            {/* Conversation Goal */}
            <div style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '16px', padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--success)', fontWeight: '800', textTransform: 'uppercase' }}>Conversation Goal</span>
                {renderSpeakButton('goal')}
              </div>
              <p style={{ fontSize: '0.88rem', color: '#fff', margin: 0, lineHeight: '1.5', fontWeight: '600' }}>{selectedScene?.goal}</p>
            </div>

          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <button className="premium-btn" onClick={handleStartRecording} style={{ padding: '0.85rem 3rem', width: 'auto' }}>
              Enter Scene & Start Recording 🎙️
            </button>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Safety: Block/Report triggers always visible during the audition.</span>
          </div>

        </div>
      )}

      {/* 5. RECORDING SCREEN */}
      {studioMode === 'recording' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
          
          {/* Top Info Bar */}
          <div style={{
            background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)',
            borderRadius: '16px', padding: '0.85rem 1.5rem', display: 'flex',
            justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
              <span style={{ fontSize: '0.78rem', color: '#ef4444', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Recording Scene Active
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.4rem 1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.8rem', color: currentTurn === 'user' ? 'var(--success)' : 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase' }}>
                {currentTurn === 'user' ? '🎤 Your Turn' : '⏳ Partner Speaking'}
              </span>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Partner: <span style={{ color: 'var(--accent-secondary)', fontWeight: '700' }}>{partner?.handle}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            {renderAudioLangSelector()}
          </div>

          {/* Starting Suggestion Note */}
          {exchangesCount === 0 && (
            <div className="premium-glass-panel" style={{
              padding: '1rem 1.5rem', borderRadius: '16px', border: '1px solid rgba(6,182,212,0.3)',
              background: 'linear-gradient(135deg, rgba(6,182,212,0.1), transparent)', textAlign: 'left',
              display: 'flex', alignItems: 'center', gap: '0.75rem'
            }}>
              <span style={{ fontSize: '1.25rem' }}>💡</span>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Starting Suggestion</div>
                <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#fff' }}>
                  {startingSpeaker === 'user' ? 'You start first! Press the microphone button and record your first dialogue.' : `${partner?.handle || 'Partner'} starts first! Listen to their dialogue.`}
                </div>
              </div>
            </div>
          )}

          {/* Warning Alerts Banner */}
          {voiceWarning && (
            <div className="animate-scale-up" style={{
              background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
              borderRadius: '16px', padding: '1rem 1.5rem', color: '#ff8a8a',
              fontSize: '0.9rem', fontWeight: '700', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.75rem'
            }}>
              <span>⚠️</span>
              <span>{voiceWarning}</span>
            </div>
          )}

          {/* Scene Twist Banner */}
          {showTwist && (
            <div className="animate-scale-up" style={{
              background: 'linear-gradient(135deg, rgba(239,68,68,0.18), rgba(245,158,11,0.12))',
              border: '1px solid rgba(239,68,68,0.4)', borderRadius: '16px', padding: '1.1rem 1.5rem',
              textAlign: 'left', position: 'relative'
            }}>
              <div style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
                🚨 DYNAMIC AI TWIST INJECTED!
              </div>
              <p style={{ fontSize: '0.92rem', fontWeight: '700', color: '#fff', margin: 0, lineHeight: '1.5' }}>
                &ldquo;{selectedScene?.twist}&rdquo;
              </p>
            </div>
          )}

          {/* Scenario Board */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
            
            {/* Public Setup & Private Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              
              <div className="premium-glass-panel" style={{ padding: '1.25rem', borderRadius: '18px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Public Setup</span>
                  {renderSpeakButton('setup')}
                </div>
                <p style={{ fontSize: '0.85rem', color: '#fff', margin: 0, lineHeight: '1.5' }}>{selectedScene?.setup}</p>
              </div>

              <div className="premium-glass-panel" style={{ padding: '1.25rem', borderRadius: '18px', border: '1px solid rgba(99,102,241,0.25)', background: 'rgba(99,102,241,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-secondary)', fontWeight: '800', textTransform: 'uppercase' }}>Your Role instructions</span>
                  {renderSpeakButton('role')}
                </div>
                <p style={{ fontSize: '0.85rem', color: '#fff', margin: 0, lineHeight: '1.5', fontWeight: '600' }}>
                  {selectedScene?.roles[myRoleKey]?.desc}
                </p>
              </div>

            </div>

            {/* Split Voice Feeds */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Partner Feed */}
              <div className="premium-glass-panel" style={{ padding: '1.2rem', borderRadius: '18px', border: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.2)', position: 'relative', minHeight: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>{partner?.handle} (B)</span>
                  <div style={{ height: '12px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`wave-bar ${speechActive ? 'active' : ''}`} style={{ height: '4px' }} />
                    ))}
                  </div>
                </div>

                <div style={{ fontSize: '0.8rem', fontStyle: 'italic', color: '#fff', margin: '0.5rem 0', textAlign: 'left' }}>
                  {partnerTranscript.length > 0 ? `“${partnerTranscript[partnerTranscript.length - 1]}”` : "Waiting to speak..."}
                </div>

                <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-start' }}>
                  {partnerTranscript.map((_, i) => (
                    <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-secondary)' }} />
                  ))}
                </div>
              </div>

              {/* User Feed */}
              <div className="premium-glass-panel" style={{ padding: '1.2rem', borderRadius: '18px', border: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.2)', position: 'relative', minHeight: '130px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--success)' }}>You (A)</span>
                  <div style={{ height: '12px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`user-wave-bar ${isRecording ? 'active' : ''}`} style={{ height: '4px' }} />
                    ))}
                  </div>
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--success)', margin: '0.5rem 0', textAlign: 'left' }}>
                  {userTranscript.length > 0 ? `“${userTranscript[userTranscript.length - 1]}”` : "Hold microphone to reply..."}
                </div>

                <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-start' }}>
                  {userTranscript.map((_, i) => (
                    <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }} />
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* Control Bar */}
          <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            
            {/* Safety report trigger */}
            <button
              onClick={() => { if (confirm("Report this participant for toxic behaviour? The scene will exit immediately.")) handleFinishScene(); }}
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--error)', borderRadius: '12px', padding: '0.75rem 1.25rem', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}
            >
              🚨 Report/Block
            </button>

            {/* Mute option */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '0.75rem 1.25rem', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}
            >
              {isMuted ? '🔊 Unmute Audio' : '🔇 Mute Audio'}
            </button>

            {/* Mic push to talk trigger */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              {currentTurn !== 'user' ? (
                <button
                  disabled
                  style={{
                    width: 'auto', padding: '0.75rem 2rem', background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-subtle)', color: 'var(--text-muted)',
                    borderRadius: '12px', cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.5rem'
                  }}
                >
                  <span>🔇 Muted (Partner Turn)</span>
                </button>
              ) : speechActive ? (
                <button
                  disabled
                  style={{
                    width: 'auto', padding: '0.75rem 2rem', background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-subtle)', color: 'var(--text-muted)',
                    borderRadius: '12px', cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.5rem'
                  }}
                >
                  <span>🔇 Muted (Audio Active)</span>
                </button>
              ) : !isRecording ? (
                <button
                  className="premium-btn animate-scale-up"
                  onClick={handleUserSpeak}
                  style={{
                    width: 'auto', padding: '0.75rem 2rem',
                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
                  }}
                >
                  🎙️ Hold to Speak
                </button>
              ) : (
                <button
                  className="premium-btn animate-pulse"
                  onClick={handleUserSpeak}
                  style={{ width: 'auto', padding: '0.75rem 2rem', background: '#ef4444' }}
                >
                  ⏹️ Stop & Send ({recordSec}s)
                </button>
              )}

              <button className="premium-btn premium-btn-secondary" onClick={handleFinishScene} style={{ width: 'auto', padding: '0.75rem 2rem' }}>
                Complete Audition
              </button>
            </div>

          </div>

        </div>
      )}

      {/* 6. RESULTS & AI SCORING SCREEN */}
      {studioMode === 'results' && (
        <div className="premium-glass-panel animate-scale-up" style={{ maxWidth: '750px', margin: '0 auto', padding: '2.5rem', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(9, 13, 24, 0.7)' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ fontSize: '3.5rem' }}>🎭</span>
            <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#fff', margin: '0.5rem 0 0.25rem' }}>Scene Audition Completed!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>AI evaluation of your vocal patterns and contextual arguments.</p>
          </div>

          {uploadError && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '16px', padding: '1rem 1.5rem', color: '#ff8a8a',
              fontSize: '0.85rem', fontWeight: '700', textAlign: 'left', marginBottom: '1.5rem'
            }}>
              ⚠️ Save warning: {uploadError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
            
            {/* Left Column: AI Scores */}
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#fff', margin: 0 }}>Vocal Performance metrics</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { label: 'Emotional Clarity', score: aiScores?.clarity },
                  { label: 'Vocal Confidence', score: aiScores?.confidence },
                  { label: 'Active Listening', score: aiScores?.listening },
                  { label: 'Respect & Safety Score', score: aiScores?.respect }
                ].map(metric => (
                  <div key={metric.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{metric.label}</span>
                      <span style={{ color: 'var(--accent-secondary)', fontWeight: '700' }}>{metric.score}%</span>
                    </div>
                    <div style={{ width: '100%', height: '4px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)' }}>
                      <div style={{ width: `${metric.score}%`, height: '400%', borderRadius: '4px', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Special Score Card */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1rem 1.25rem' }}>
                {selectedMode === 'drama' ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#fff' }}>🎭 Entertainment Value</span>
                      <span style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>{aiScores?.special}%</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.25rem 0 0', lineHeight: '1.4' }}>
                      Excellent roleplay flow. The AI generated positive ratings for tone adaptation.
                    </p>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#ec4899' }}>💖 Masked Chemistry Score</span>
                      <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#ec4899' }}>{aiScores?.special}%</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.25rem 0 0', lineHeight: '1.4' }}>
                      High trust alignment. AI suggests: &ldquo;Reveal profile only if both felt the chemistry?&rdquo;
                    </p>
                  </>
                )}
              </div>

              {/* Vocal Performance Metrics Breakdown */}
              <div className="premium-glass-panel" style={{
                background: 'linear-gradient(135deg, rgba(6,182,212,0.06), transparent)',
                border: '1px solid rgba(6,182,212,0.2)',
                borderRadius: '16px', padding: '1rem 1.25rem',
                display: 'flex', flexDirection: 'column', gap: '0.65rem'
              }}>
                <div style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>🎙️</span> Audition Voice Analytics
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', marginBottom: '0.15rem' }}>Average Amplitude</div>
                    <span style={{ fontWeight: '700', color: '#fff' }}>{(vocalMetrics.avgVolume * 100).toFixed(1)} RMS</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', marginBottom: '0.15rem' }}>Vocabulary Spoken</div>
                    <span style={{ fontWeight: '700', color: '#fff' }}>{vocalMetrics.wordCount} words</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', marginBottom: '0.15rem' }}>Active Dialogue</div>
                    <span style={{ fontWeight: '700', color: '#fff' }}>{vocalMetrics.speakingSeconds} seconds</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', marginBottom: '0.15rem' }}>Speech Exchange</div>
                    <span style={{ fontWeight: '700', color: '#fff' }}>{vocalMetrics.turnsCount} turns</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Interaction Tiers & Privacy */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
              
              <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)', borderRadius: '20px', padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#fff', margin: '0 0 0.75rem' }}>
                  Progressive Reveal State
                </h4>
                
                {/* Level indicators */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  {[
                    { lvl: 1, title: 'Level 1: Masked', sub: 'Avatar & anonymous handle only' },
                    { lvl: 2, title: 'Level 2: Soft Reveal', sub: 'Bio, interests, & direct message request' },
                    { lvl: 3, title: 'Level 3: Mutual Reveal', sub: 'Profile photo, first name, private chat' }
                  ].map(t => (
                    <div key={t.lvl} style={{
                      padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-subtle)',
                      background: identityLevel >= t.lvl ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.01)',
                      borderColor: identityLevel >= t.lvl ? 'rgba(16,185,129,0.3)' : 'var(--border-subtle)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: '700', color: identityLevel >= t.lvl ? 'var(--success)' : 'var(--text-muted)' }}>{t.title}</span>
                        {identityLevel >= t.lvl && <span style={{ fontSize: '0.72rem', color: 'var(--success)' }}>Active ✓</span>}
                      </div>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.1rem' }}>{t.sub}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={handleConnectRequest}
                    disabled={connectSent}
                    style={{
                      flex: 1, background: connectSent ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                      color: '#fff', border: connectSent ? '1px solid var(--border-subtle)' : 'none',
                      borderRadius: '10px', padding: '0.55rem 0', fontSize: '0.75rem', fontWeight: '800', cursor: connectSent ? 'default' : 'pointer'
                    }}
                  >
                    {connectSent ? '📨 Connected!' : '💚 Connect'}
                  </button>
                  <button
                    onClick={handleRevealMore}
                    disabled={revealSent || !connectSent}
                    style={{
                      flex: 1, background: revealSent ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.05)',
                      color: '#fff', border: '1px solid var(--border-subtle)',
                      borderRadius: '10px', padding: '0.55rem 0', fontSize: '0.75rem', fontWeight: '800', cursor: (revealSent || !connectSent) ? 'default' : 'pointer',
                      opacity: connectSent ? 1 : 0.5
                    }}
                  >
                    {revealSent ? '✓ Revealed' : '👤 Reveal More'}
                  </button>
                </div>

              </div>

              {/* Clip posting */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-subtle)', borderRadius: '20px', padding: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#fff', margin: '0 0 0.5rem' }}>
                  Clip Distribution
                </h4>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="checkbox"
                    checked={voiceFilterActive}
                    onChange={(e) => setVoiceFilterActive(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Apply voice modulation filter for public anonymity</span>
                </div>

                <button
                  onClick={handlePostClip}
                  disabled={clipPosted}
                  style={{
                    width: '100%', background: clipPosted ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)',
                    color: clipPosted ? '#10b981' : '#fff', border: '1px solid var(--border-subtle)',
                    borderRadius: '10px', padding: '0.6rem 0', fontSize: '0.8rem', fontWeight: '700', cursor: clipPosted ? 'default' : 'pointer'
                  }}
                >
                  {clipPosted ? '✓ Clip Posted to Public Feed' : '🎥 Post Masked Clip'}
                </button>
              </div>

            </div>

          </div>

          {/* Reward & Finish button */}
          <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', alignItems: 'center' }}>
            <div style={{ flex: 1, display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span style={{ fontSize: '2rem' }}>🎁</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Consolidated Reward</div>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--accent-secondary)' }}>+150 XP Added</div>
              </div>
            </div>
            
            <button className="premium-btn" onClick={handleClaimReward} style={{ width: 'auto', padding: '0.85rem 3rem' }}>
              Claim Rewards & Exit Studio
            </button>
          </div>

        </div>
      )}

      {/* Styled components */}
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .studio-mode-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(124, 58, 237, 0.15);
          border-color: var(--accent-primary) !important;
        }
        .animate-scale-up {
          animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes scaleUp {
          0% { transform: scale(0.85); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease forwards;
        }
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        /* Audio Waves */
        @keyframes waveAnimation {
          0%, 100% { height: 4px; }
          50% { height: 14px; }
        }
        .wave-bar {
          width: 2px;
          background: var(--accent-secondary);
          border-radius: 1px;
          transition: height 0.15s ease;
        }
        .wave-bar.active {
          animation: waveAnimation 1.2s ease-in-out infinite;
        }
        .wave-bar.active:nth-child(1) { animation-delay: 0.1s; }
        .wave-bar.active:nth-child(2) { animation-delay: 0.3s; }
        .wave-bar.active:nth-child(3) { animation-delay: 0.5s; }
        .wave-bar.active:nth-child(4) { animation-delay: 0.2s; }
        .wave-bar.active:nth-child(5) { animation-delay: 0.4s; }

        .user-wave-bar {
          width: 2px;
          background: var(--success);
          border-radius: 1px;
          transition: height 0.15s ease;
        }
        .user-wave-bar.active {
          animation: waveAnimation 1.0s ease-in-out infinite;
        }
        .user-wave-bar.active:nth-child(1) { animation-delay: 0.0s; }
        .user-wave-bar.active:nth-child(2) { animation-delay: 0.2s; }
        .user-wave-bar.active:nth-child(3) { animation-delay: 0.4s; }
        .user-wave-bar.active:nth-child(4) { animation-delay: 0.1s; }
        .user-wave-bar.active:nth-child(5) { animation-delay: 0.3s; }
      `}</style>
    </div>
  );
}
