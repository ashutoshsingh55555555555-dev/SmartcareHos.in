import React, { useState } from 'react'
import axios from 'axios'

export default function AISuggestions() {
  const [symptoms, setSymptoms] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [language, setLanguage] = useState('en') // en, hi, bho, ta, te, gu, pa, ml, kn
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

  // Multi-language translations
  const translations = {
    en: { welcome: '👋 Welcome to Healthmate! 🤖', subtitle: "Hi there! I'm your friendly AI health assistant. Tell me what's bothering you, and I'll help guide you to the right doctor!", priority: '💙 Your health is our priority • 🏥 Professional doctors available 24/7', tellFeeling: '😊 Tell me how you\'re feeling...', tellDetail: 'Be as detailed as you can! Include when it started, what makes it better/worse, and any other symptoms.', placeholder: 'E.g., I\'ve had a fever since yesterday morning, with a persistent dry cough and body aches...', getHelp: '✨ Get Help!', thinking: '⏳ Let me think...', quickSymptoms: '⚡ Quick Common Symptoms', cantFindWords: 'Can\'t find words? Click any of these to get started! 👇', hereFound: '🎯 Here\'s what I found!', shouldSee: '📋 You should see a:', bookAppointment: '📅 Book Appointment Now', mySuggestions: '💡 My Suggestions:', checkSomethingElse: '🔄 Check Something Else', remember: '💙 Remember: I\'m just an AI helper! Always talk to a real doctor for the best advice. They know you best!', homeRecovery: '🏠 Home Recovery Tips for Better Rest', whileWaiting: 'While waiting for your doctor\'s appointment, here are practical tips to help you feel better at home:', sleepRest: 'Sleep & Rest', hydration: 'Hydration', nutrition: 'Nutrition & Diet', posture: 'Body Posture', relaxation: 'Relaxation Techniques', avoid: 'Activities to Avoid', tip: 'ℹ️ Tip:', tipText: 'These tips are general guidance. Follow doctor\'s instructions for specific conditions. Seek emergency care if symptoms worsen!', howMedibot: '🌟 How Healthmate Helps You', feelBetter: '💚 Feel better soon! We\'re here to help you on your wellness journey. 💚' },
    hi: { welcome: '👋 Healthmate में स्वागत है! 🤖', subtitle: 'नमस्ते! मैं आपका दोस्ताना AI स्वास्थ्य सहायक हूँ। मुझे बताएं कि आपको क्या परेशानी है, और मैं आपको सही डॉक्टर के पास ले जाने में मदद करूँगा!', priority: '💙 आपका स्वास्थ्य हमारी प्राथमिकता है • 🏥 24/7 पेशेवर डॉक्टर उपलब्ध', tellFeeling: '😊 मुझे बताएं कि आप कैसा महसूस कर रहे हैं...', tellDetail: 'जितना हो सके विस्तार से बताएं! शुरुआत कब हुई, क्या बेहतर/बदतर बनाता है, और अन्य लक्षण भी बताएं।', placeholder: 'उदाहरण के लिए: कल सुबह से मुझे बुखार है, सूखी खांसी और शरीर में दर्द है...', getHelp: '✨ मदद पाएं!', thinking: '⏳ मुझे सोचने दीजिए...', quickSymptoms: '⚡ सामान्य लक्षण', cantFindWords: 'शब्द नहीं मिल रहे? शुरुआत करने के लिए इनमें से कोई भी क्लिक करें! 👇', hereFound: '🎯 मुझे यह मिला!', shouldSee: '📋 आपको यह विशेषज्ञ देखना चाहिए:', bookAppointment: '📅 अभी अपॉइंटमेंट बुक करें', mySuggestions: '💡 मेरी सलाह:', checkSomethingElse: '🔄 कुछ और चेक करें', remember: '💙 याद रखें: मैं सिर्फ एक AI हेल्पर हूँ! हमेशा एक असली डॉक्टर से सलाह लें। वे आपको सबसे अच्छी सलाह दे सकते हैं!', homeRecovery: '🏠 बेहतर स्वास्थ्य लाभ के लिए घर पर आराम की सलाह', whileWaiting: 'डॉक्टर की अपॉइंटमेंट के लिए प्रतीक्षा करते समय, यहाँ व्यावहारिक सुझाव दिए गए हैं:', sleepRest: 'नींद और आराम', hydration: 'हाइड्रेशन', nutrition: 'पोषण और आहार', posture: 'शरीर की मुद्रा', relaxation: 'विश्राम तकनीकें', avoid: 'बचने योग्य गतिविधियां', tip: 'ℹ️ सुझाव:', tipText: 'ये सामान्य मार्गदर्शन हैं। विशिष्ट स्थितियों के लिए डॉक्टर की सलाह का पालन करें। अगर लक्षण बिगड़ें तो तुरंत इमरजेंसी देखभाल लें!', howMedibot: '🌟 Healthmate आपकी कैसे मदद करता है', feelBetter: '💚 जल्दी ठीक हो जाइए! हम आपकी स्वास्थ्य यात्रा में आपकी मदद के लिए यहाँ हैं। 💚' },
    bho: { welcome: '👋 Healthmate में स्वागत बा! 🤖', subtitle: 'नमस्कार! हम तुम्हरे एगो दोस्ताना AI स्वास्थ्य सहायक बानी। हमसे बताव कि तुमके का परेशानी बा, और हम तुमके सही डॉक्टर के पास ले जाइब!', priority: '💙 तुम्हारो स्वास्थ्य हमरो पहिलो प्राथमिकता बा • 🏥 24/7 पेशेवर डॉक्टर उपलब्ध', tellFeeling: '😊 हमसे कहव कि तुम कइसे महसूस करत हव...', tellDetail: 'जितना हो सके विस्तार से कहव! शुरुआत कब भइल, का बेहतर/बदतर करेला, और अन्य लक्षण भी बताव।', placeholder: 'उदाहरण के लिए: कल सुबह से हमके बुखार बा, सूखी खांसी और शरीर में दर्द बा...', getHelp: '✨ मदद पाव!', thinking: '⏳ हम सोचतन...', quickSymptoms: '⚡ सामान्य लक्षण', cantFindWords: 'शब्द नहीं मिल रहल? शुरुआत करे के लिए इनमें से कोई भी क्लिक करव! 👇', hereFound: '🎯 हमसे यह पाइल!', shouldSee: '📋 तुमसे यह विशेषज्ञ देखे के चाहिए:', bookAppointment: '📅 अभी अपॉइंटमेंट बुक करव', mySuggestions: '💡 हमरो सलाह:', checkSomethingElse: '🔄 कुछ और चेक करव', remember: '💙 याद रखव: हम सिर्फ एगो AI हेल्पर बानी! हमेशा एक असली डॉक्टर से सलाह लव। वह तुमके सबसे अच्छो सलाह दे सकेला!', homeRecovery: '🏠 बेहतर स्वास्थ्य लाभ के लिए घर पर आराम के सलाह', whileWaiting: 'डॉक्टर के अपॉइंटमेंट के लिए प्रतीक्षा करत समय, यहाँ व्यावहारिक सुझाव दे गइल बा:', sleepRest: 'नींद और आराम', hydration: 'हाइड्रेशन', nutrition: 'पोषण और आहार', posture: 'शरीर के मुद्रा', relaxation: 'विश्राम तकनीक', avoid: 'बचे योग्य गतिविधि', tip: 'ℹ️ सुझाव:', tipText: 'ये सामान्य मार्गदर्शन बा। विशिष्ट स्थिति के लिए डॉक्टर के सलाह मानव। अगर लक्षण बिगड़े तो तुरंत इमरजेंसी देखभाल लव!', howMedibot: '🌟 Healthmate तुम्हरो कइसे मदद करेला', feelBetter: '💚 जल्दी ठीक हो जाव! हम तुम्हारो स्वास्थ्य यात्रा में तुम्हरो मदद के लिए यहाँ बानी। 💚' },
    ta: { welcome: '👋 Healthmate க்கு வரவேற்கிறோம்! 🤖', subtitle: 'வணக்கம்! நான் உங்களின் நன்மையான AI சுகாதார உதவியாளி. எனக்கு சொல்லுங்கள் உங்களை என்ன பிரச்சினை இருக்கிறது, என்றால் நான் உங்களை சரியான டாக்டரிடம் வழிநடத்துவேன்!', priority: '💙 உங்கள் ஆரோக்கியம் எங்கள் முதல் முன்னுரிமை • 🏥 24/7 தொழில்முறை மருத்துவர்கள் கிடைக்கிறது', tellFeeling: '😊 எப்படி உணர்கிறீர்கள் என்று சொல்லுங்கள்...', tellDetail: 'முடிந்தளவு விரிவாக சொல்லுங்கள்! எப்போது தொடங்கியது, எது சிறப்பு/மோசம் செய்கிறது, மற்ற அறிகுறிகளையும் சொல்லுங்கள்.', placeholder: 'உதாரணம்: நேற்று காலையில் இருந்து காய்ச்சல் உண்டு, உலர் இருமல் மற்றும் உடல் வலி உண்டு...', getHelp: '✨ உதவி பெறுங்கள்!', thinking: '⏳ சிந்திக்கட்டும்...', quickSymptoms: '⚡ பொதுவான அறிகுறிகள்', cantFindWords: 'சொற்கள் கிடைக்கவில்லையா? தொடங்க இதில் ஏதாவது க்லிக் செய்யுங்கள்! 👇', hereFound: '🎯 என்னிடம் இது கிடைத்தது!', shouldSee: '📋 நீங்கள் இந்த நிபுணரைப் பார்க்க வேண்டும்:', bookAppointment: '📅 இப்போது அப்பாயிண்ட்மென்ட் பதிவு செய்யுங்கள்', mySuggestions: '💡 என் ஆலோசனைகள்:', checkSomethingElse: '🔄 வேறு ஏதாவது சரிபார்க்கவும்', remember: '💙 நினைவில் வைக்கவும்: நான் AI உதவி மட்டுமே! எப்போதும் உண்மையான மருத்துவரிடம் ஆலோசனை பெறவும். அவர் உங்களுக்கு சிறந்த ஆலோசனை தரமுடியும்!', homeRecovery: '🏠 சிறந்த ஆரோக்கிய மீட்சிக்கான வீட்டு ஆலோசனைகள்', whileWaiting: 'மருத்துவர் அப்பாயிண்ட்மென்ட்க்கு வரும் வரை, உங்களை சிறந்தபடுத்த இங்கே நடைமுறை ஆலோசனைகள் உண்டு:', sleepRest: 'தூக்கம் மற்றும் ஆராம்', hydration: 'நீரேற்றம்', nutrition: 'ஊட்டச்சத்து மற்றும் உணவு', posture: 'உடல் நிலை', relaxation: 'தளர்வு நுட்பங்கள்', avoid: 'தவிர்க்க வேண்டிய செயல்பாடுகள்', tip: 'ℹ️ ஆலோசனை:', tipText: 'இவை பொதுவான வழிகாட்டுதல்கள். குறிப்பிட்ட நிலைமைகளுக்கு மருத்துவரின் ஆலோசனை பின்பற்றவும். அறிகுறிகள் மோசமாக மாறினால் உடனே அவசர சிகிச்சை பெறவும்!', howMedibot: '🌟 Healthmate உங்களுக்கு எப்படி உதவுகிறது', feelBetter: '💚 விரைவில் குணமாக போங்கள்! உங்கள் ஆரோக்கிய பயணத்தில் உங்களுக்கு உதவ நாங்கள் இங்கே இருக்கிறோம். 💚' },
    gu: { welcome: '👋 Healthmate માં આપનું સ્વાગત છે! 🤖', subtitle: 'નમસ્તે! હું તમારો મૈત્રીપૂર્ણ AI સ્વાસ્થ્ય સહાયક છું. મને કહો કે તમને શું પરેશાની છે, અને હું તમને યોગ્ય ડોક્ટર પાસે જવા માટે મદદ કરીશ!', priority: '💙 તમારું સ્વાસ્થ્ય આપણી પ્રથમ પ્રાથમિકતા છે • 🏥 24/7 વ્યાવસાયિક ડોક્ટરો ઉપલબ્ધ છે', tellFeeling: '😊 કૃપા કરીને કહો કે તમે કેવો અનુભવ કરી રહ્યા છો...', tellDetail: 'જ્યાં સુધી શક્ય હોય ત્યાં સુધી વિગતમાં કહો! તે ક્યારે શરૂ થયું, શું તેને સારું/ખરાબ બનાવે છે, અને અન્ય લક્ષણો પણ કહો.', placeholder: 'ઉદાહરણ તરીકે: કાલે સવારથી મને તાવ છે, સૂકી ઉધરાણ અને શરીરમાં દર્દ છે...', getHelp: '✨ મદદ લો!', thinking: '⏳ મને વિચારવા દો...', quickSymptoms: '⚡ સામાન્ય લક્ષણો', cantFindWords: 'શબ્દો મળતા નથી? શરૂ કરવા માટે આમાંથી કોઈ પર ક્લિક કરો! 👇', hereFound: '🎯 મને આ મળ્યું!', shouldSee: '📋 તમારે આ વિશેષજ્ઞને મળવો જોઈએ:', bookAppointment: '📅 હવે એપોઇન્ટમેન્ટ બુક કરો', mySuggestions: '💡 મારી સલાહો:', checkSomethingElse: '🔄 કંઈ અન્ય તપાસો', remember: '💙 યાદ રાખો: હું માત્ર એક AI સહાયક છું! હમેશા સાચા ડોક્ટરની સલાહ લો. તેઓ તમને સર્વોત્તમ સલાહ આપી શકે છે!', homeRecovery: '🏠 બેહતર સ્વાસ્થ્ય પુનઃપ્રાપ્તિ માટે ઘર પર આરામની સલાહો', whileWaiting: 'ડોક્ટરની એપોઇન્ટમેન્ટ માટે રાહ જોતા, તમને વધુ સારું અનુભવ કરવામાં મદદ કરવા માટે વ્યવહારુ ટિપ્સ છે:', sleepRest: 'ઊંઘ અને આરામ', hydration: 'જળીકરણ', nutrition: 'પોષણ અને આહાર', posture: 'શરીરની મુદ્રા', relaxation: 'આરામ તકનીકો', avoid: 'ટાળવા યોગ્ય પ્રવૃત્તિઓ', tip: 'ℹ️ ટિપ્સ:', tipText: 'આ સામાન્ય માર્ગદર્શન છે. વિશિષ્ટ પરિસ્થિતિ માટે ડોક્ટરની સલાહ અનુસરો. જો લક્ષણો બગડે તો તુરંત આપાતકાલીન સંભાળ લો!', howMedibot: '🌟 Healthmate તમને કેવી રીતે મદદ કરે છે', feelBetter: '💚 શીઘ્ર આરોગ્ય પામો! આપણે તમારી સ્વાસ્થ્ય મુસાફરીમાં મદદ કરવા માટે અહીં છીએ. 💚' },
    pa: { welcome: '👋 Healthmate ਵਿੱਚ ਸਵਾਗਤ ਹੈ! 🤖', subtitle: 'ਨਮਸਤੇ! ਮੈਂ ਤੁਹਾਡਾ ਦੋਸਤਾਨਾ AI ਸਿਹਤ ਸਹਾਇਕ ਹਾਂ। ਮੈਨੂੰ ਦੱਸੋ ਕਿ ਤੁਹਾਨੂੰ ਕੀ ਪ੍ਰੇਸ਼ਾਨੀ ਹੈ, ਅਤੇ ਮੈਂ ਤੁਹਾਨੂੰ ਸਹੀ ਡਾਕਟਰ ਕੋਲ ਜਾਣ ਵਿੱਚ ਮਦਦ ਕਰਾਂਗਾ!', priority: '💙 ਤੁਹਾਡੀ ਸਿਹਤ ਸਾਡੀ ਪਹਿਲੀ ਤਰਜੀਹ ਹੈ • 🏥 24/7 ਪੇਸ਼ੇਵਰ ਡਾਕਟਰ ਮੌਜੂਦ ਹਨ', tellFeeling: '😊 ਮੈਨੂੰ ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਕੀ ਅਨੁਭਵ ਕਰ ਰਹੇ ਹੋ...', tellDetail: 'ਜਿੰਨਾ ਹੋ ਸਕੇ ਵਿਸਤਰ ਵਿੱਚ ਦੱਸੋ! ਇਹ ਕਦੋਂ ਸ਼ੁਰੂ ਹੋਇਆ, ਕੀ ਇਸਨੂੰ ਬਿਹਤਰ/ਬਦਤਰ ਕਰਦਾ ਹੈ, ਅਤੇ ਹੋਰ ਲੱਛਣ ਵੀ ਦੱਸੋ।', placeholder: 'ਉਦਾਹਰਨ ਲਈ: ਕੱਲ ਸਵੇਰੇ ਤੋਂ ਮੈਨੂੰ ਬੁਖਾਰ ਹੈ, ਸੁੱਖੀ ਖੰਘ ਅਤੇ ਸਰੀਰ ਦਰਦ ਹੈ...', getHelp: '✨ ਮਦਦ ਪਾਓ!', thinking: '⏳ ਮੈਨੂੰ ਸੋਚਣ ਦਿਓ...', quickSymptoms: '⚡ ਆਮ ਲੱਛਣ', cantFindWords: 'ਸ਼ਬਦ ਨਹੀਂ ਮਿਲ ਰਹੇ? ਸ਼ੁਰੂਆਤ ਕਰਨ ਲਈ ਇਹਨਾਂ ਵਿੱਚੋਂ ਕੋਈ ਕਲਿਕ ਕਰੋ! 👇', hereFound: '🎯 ਮੈਨੂੰ ਇਹ ਮਿਲਿਆ!', shouldSee: '📋 ਤੁਹਾਨੂੰ ਇਸ ਮਾਹਿਰ ਨੂੰ ਵੇਖਣਾ ਚਾਹੀਦਾ ਹੈ:', bookAppointment: '📅 ਹੁਣ ਅਪੋਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ', mySuggestions: '💡 ਮੇਰੀਆਂ ਸਲਾਹਾਂ:', checkSomethingElse: '🔄 ਕੁਝ ਹੋਰ ਚੈਕ ਕਰੋ', remember: '💙 ਯਾਦ ਰੱਖੋ: ਮੈਂ ਸਿਰਫ ਇੱਕ AI ਸਹਾਇਕ ਹਾਂ! ਹਮੇਸ਼ਾ ਸੱਚੇ ਡਾਕਟਰ ਤੋਂ ਸਲਾਹ ਲਓ। ਉਹ ਤੁਹਾਨੂੰ ਸਭ ਤੋਂ ਵਧੀਆ ਸਲਾਹ ਦੇ ਸਕਦੇ ਹਨ!', homeRecovery: '🏠 ਬਿਹਤਰ ਸਿਹਤ ਲਾਭ ਲਈ ਘਰ ਅਤੇ ਆਰਾਮ ਦੀਆਂ ਸਲਾਹਾਂ', whileWaiting: 'ਡਾਕਟਰ ਦੀ ਅਪੋਇੰਟਮੈਂਟ ਦਾ ਇੰਤਜ਼ਾਰ ਕਰਦੇ ਸਮੇਂ, ਤੁਹਾਨੂੰ ਬਿਹਤਰ ਅਨੁਭਵ ਕਰਨ ਵਿੱਚ ਮਦਦ ਕਰਨ ਲਈ ਵਿਹਾਰਕ ਸੁਝਾਅ ਹਨ:', sleepRest: 'ਨੀਂਦ ਅਤੇ ਆਰਾਮ', hydration: 'ਜਲ ਭਰਨਾ', nutrition: 'ਪੋਸ਼ਣ ਅਤੇ ਖਾਣਾ', posture: 'ਸਰੀਰ ਦੀ ਭੰਗੀ', relaxation: 'ਆਰਾਮ ਤਕਨੀਕਾਂ', avoid: 'ਬਚਣ ਯੋਗ ਗਤੀਵਿਧੀਆਂ', tip: 'ℹ️ ਸੁਝਾਅ:', tipText: 'ਇਹ ਆਮ ਹਦਾਇਤਾਂ ਹਨ। ਖਾਸ ਸਥਿਤੀਆਂ ਲਈ ਡਾਕਟਰ ਦੀ ਸਲਾਹ ਦਾ ਪਾਲਣ ਕਰੋ। ਜੇ ਲੱਛਣ ਬੁਰੇ ਹੋ ਜਾਂਦੇ ਹਨ ਤਾਂ ਤੁਰੰਤ ਐਮਰਜੈਂਸੀ ਕੇਅਰ ਲਓ!', howMedibot: '🌟 Healthmate ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰਦਾ ਹੈ', feelBetter: '💚 ਜਲਦੀ ਠੀਕ ਹੋ ਜਾਓ! ਅਸੀਂ ਤੁਹਾਡੀ ਸਿਹਤ ਦੀ ਯਾਤਰਾ ਵਿੱਚ ਤੁਹਾਡੀ ਮਦਦ ਕਰਨ ਲਈ ਇੱਥੇ ਹਾਂ। 💚' }
  }

  const t = translations[language]

  const check = async () => {
    if (!symptoms.trim()) {
      setResult({ suggestions: ['Please tell us about your symptoms so we can help! 💙'] })
      return
    }
    setLoading(true)
    try {
      const res = await axios.post(`${API}/ai/symptom-check`, { symptoms })
      setResult(res.data)
    } catch (e) {
      console.error(e)
      setResult({ suggestions: ['Oops! The AI is taking a nap. Please try again! 😴'] })
    } finally {
      setLoading(false)
    }
  }

  const getHomeRecoveryTips = (text) => {
    const lowerText = (text || '').toLowerCase()
    
    // Fever & Cold Recovery Tips
    if (lowerText.includes('fever') || lowerText.includes('cold') || lowerText.includes('cough')) {
      return {
        sleep: '🛌 Get cozy and rest for 7-8 hours in a cool, dark room. Prop up your head with 2-3 pillows—it helps you breathe easier and feel so much better!',
        hydration: '💧 Sip, sip, sip! Drink plenty of water (8-10 glasses) throughout the day. Herbal teas with ginger, turmeric, and honey? Pure magic! 🍵',
        diet: '🍲 Go for comfort foods! Light broths, warm soups, porridge, and fresh oranges or kiwis (hello, vitamin C!) will help you bounce back faster.',
        posture: '🪑 Sit up straight when you\'re watching TV or reading—it keeps your airways clear and helps prevent that stuffy feeling.',
        relaxation: '🧘 Try some gentle deep breathing (breathe in for 4, out for 6). It\'s calming and helps your body fight back naturally!',
        avoid: '❌ Stay away from smoking, alcohol, heavy foods, intense workouts, and too much AC for now. Your body needs a break! 😊'
      }
    }
    
    // Headache & Migraine Tips
    if (lowerText.includes('headache') || lowerText.includes('migraine')) {
      return {
        sleep: '🛌 Create your sanctuary! Sleep in a quiet, dark room with a cool, comfy pillow. No bright lights creeping in, please!',
        hydration: '💧 Did you know? Dehydration is a sneaky headache trigger! Drink up—aim for 3 liters of water daily. Your head will thank you! 💙',
        diet: '🍲 Skip the caffeine, chocolate, and processed junk for now. Instead, fill your plate with leafy greens, nuts, and foods rich in magnesium—your new best friends!',
        posture: '🪑 Keep that neck in neutral! Stretch and massage your neck and shoulders every hour. A little TLC goes a long way.',
        relaxation: '🧘 Try a gentle neck massage, or place a warm compress on your forehead. Meditation also works wonders for tension relief.',
        avoid: '❌ Nope to loud noises, bright screens, alcohol, late nights, and stressful situations. Give yourself permission to chill out! 🌙'
      }
    }
    
    // Digestive Issues Tips
    if (lowerText.includes('stomach') || lowerText.includes('nausea') || lowerText.includes('diarrhea') || lowerText.includes('vomit')) {
      return {
        sleep: '🛌 Snooze on your left side for 6-8 hours—it\'s gentler on your belly! Also, wait at least 2 hours after eating before hitting the pillow.',
        hydration: '💧 Sip (don\'t gulp!) oral rehydration salts every 15 minutes. Coconut water is your tummy\'s best friend right now! 🥥',
        diet: '🍲 Remember BRAT? Bananas, Rice, Applesauce, Toast—the gentle tummy healers! Add some plain yogurt, boiled potatoes, or steamed carrots.',
        posture: '🪑 Sit upright for 30 minutes after meals—it helps your food digest smoothly. No lying flat just yet, okay?',
        relaxation: '🧘 A gentle belly massage in circles feels amazing and calms everything down. Deep, slow breathing helps too! Breathe, relax, heal. 🌸',
        avoid: '❌ Skip dairy, spicy foods, greasy stuff, caffeine, alcohol, raw veggies, and gym sessions. Be kind to your tummy!'
      }
    }
    
    // Stress & Anxiety Tips
    if (lowerText.includes('stress') || lowerText.includes('anxiety') || lowerText.includes('panic')) {
      return {
        sleep: '🛌 Aim for 7-9 beautiful hours of sleep! Keep a bedtime routine and ditch your phone an hour before bed. Sweet dreams await! 😴💤',
        hydration: '💧 Warm chamomile or lavender tea is like a hug in a cup! Staying hydrated also supports your mental clarity and calm vibes.',
        diet: '🍲 Feed your brain and mood! Omega-3s (fish, nuts), dark chocolate, and berries are your happiness boosters. Cut back on sugar and caffeine.',
        posture: '🪑 Did you know? Standing tall actually makes you feel calmer and more confident! Posture affects mood—strike that power pose! 💪',
        relaxation: '🧘 10 minutes of yoga, meditation, or progressive muscle relaxation daily. Chill music also works wonders. You\'ve got this! 🎵',
        avoid: '❌ Limit caffeine and alcohol (they amp up anxiety!), scrolling negative content, overworking, and isolating yourself. Reach out—connection heals! 💚'
      }
    }
    
    // Joint Pain & Arthritis Tips
    if (lowerText.includes('joint') || lowerText.includes('arthritis') || lowerText.includes('pain')) {
      return {
        sleep: '🛌 Get comfy with extra pillow support under your joints. A firm mattress keeps your spine happy too!',
        hydration: '💧 Drink 8-10 glasses of water and sip anti-inflammatory herbal teas (turmeric, ginger). Your joints will feel the love! 💛',
        diet: '🍲 Love turmeric, ginger, fatty fish, nuts, and spinach! Avoid processed foods and too much sugar—they can trigger inflammation.',
        posture: '🪑 Don\'t sit too long! Stretch and move gently every 30 minutes. Your joints love staying active but hate being stiff.',
        relaxation: '🧘 Warm baths with Epsom salt are SO soothing! Gentle stretching and tai chi help you move with ease and grace.',
        avoid: '❌ Skip intense workouts, heavy lifting, sitting for hours, and cold environments. Low-impact movement is your friend! 🌤️'
      }
    }
    
    // Sleep Issues Tips
    if (lowerText.includes('insomnia') || lowerText.includes('sleep')) {
      return {
        sleep: '🛌 Create the perfect sleep nest: dark, cool (around 65-68°F), and quiet! Same bedtime every night trains your body to sleep like a baby.',
        hydration: '💧 Drink water earlier in the day. Warm milk or chamomile tea 1 hour before bed? That\'s the sleepy-time ticket! 🥛',
        diet: '🍲 Light dinner 3 hours before bed (turkey, nuts, cheese have tryptophan—sleep\'s secret ingredient!). Nothing heavy allowed!',
        posture: '🪑 Back or side sleeper is best—stomach sleeping messes with your neck! Use a pillow that supports your head perfectly.',
        relaxation: '🧘 Try the 4-7-8 breathing trick, progressive relaxation, or guided meditation. Your mind will drift away peacefully... zzz 😴✨',
        avoid: '❌ Blue light (screens!) 1-2 hours before bed is a sleep-killer. No caffeine after 3 PM, and skip daytime naps. You\'ve got this!'
      }
    }
    
    // Fatigue & Weakness Tips
    if (lowerText.includes('fatigue') || lowerText.includes('weakness') || lowerText.includes('tired')) {
      return {
        sleep: '🛌 Snooze for 7-8 solid hours every night, same time daily! Consistency is key to boosting your energy reserves.',
        hydration: '💧 Drink, drink, drink! Water is fuel for energy. 8-10 glasses a day keeps fatigue away! 💪',
        diet: '🍲 Iron-rich foods (spinach, dates, red meat), whole grains, nuts, and fresh fruits are energy powerhouses. Munch with purpose!',
        posture: '🪑 Stand tall—seriously, it boosts energy! Take little movement breaks throughout your day. Your body craves motion!',
        relaxation: '🧘 Light yoga, stretching, and outdoor walks in sunshine are natural energy boosters. Fresh air + movement = power-up! ☀️',
        avoid: '❌ Heavy meals that drag you down, sugar crashes, sitting all day, and stress. Move a little, rest a little, live energized!'
      }
    }
    
    // Default Recovery Tips
    return {
      sleep: '🛌 Get 7-8 hours of quality sleep in a cozy, dark, quiet space. Your body does its best healing while you dream! 💤',
      hydration: '💧 Stay hydrated! 8-10 glasses of water daily keeps everything working smoothly. Cheers to good health! 🥤',
      diet: '🍲 Eat foods packed with proteins, vitamins, and minerals. Light meals are easier on your system—be gentle with yourself!',
      posture: '🪑 Sit and stand tall! Good posture boosts circulation and helps you feel better faster.',
      relaxation: '🧘 Meditate, breathe deeply, or do gentle yoga. Give your mind and body permission to heal at their own pace. 🌸',
      avoid: '❌ Skip intense workouts, stress, sleepless nights, and junk food for now. Your only job is to rest and recover! 💙'
    }
  }

  const commonSymptoms = [
    { text: 'fever and cough', emoji: '🤧' },
    { text: 'headache and stiff neck', emoji: '😰' },
    { text: 'chest pain', emoji: '💔' },
    { text: 'stomach pain and nausea', emoji: '🤢' },
    { text: 'high fever and body ache', emoji: '🤒' },
    { text: 'anxiety and panic', emoji: '😟' },
    { text: 'insomnia and fatigue', emoji: '😴' }
  ]

  const heroStyle = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '30px',
    borderRadius: '12px',
    marginBottom: '24px',
    textAlign: 'center'
  }

  const cardStyle = {
    background: 'white',
    borderRadius: '10px',
    padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  }

  const handleSuggestedSymptom = (symptom) => {
    setSymptoms(symptom)
  }

  const recoveryTips = result ? getHomeRecoveryTips(symptoms) : null

  return (
    <div>
      {/* Language Selector */}
      <div style={{marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end'}}>
        <label style={{fontSize: '14px', fontWeight: '600', marginTop: 3}}>🌍 Language:</label>
        <select 
          value={language} 
          onChange={e => setLanguage(e.target.value)}
          style={{padding: '8px 12px', borderRadius: '6px', border: '2px solid #667eea', fontSize: '14px', cursor: 'pointer'}}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="bho">भोजपुरी (Bhojpuri)</option>
          <option value="ta">தமிழ் (Tamil)</option>
          <option value="gu">ગુજરાતી (Gujarati)</option>
          <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
        </select>
      </div>

      {/* Hero Section */}
      <div style={heroStyle}>
        <h1 style={{margin: 0, fontSize: '32px'}}>{t.welcome}</h1>
        <p style={{opacity: 0.95, marginTop: 12, fontSize: '16px'}}>
          {t.subtitle}
        </p>
        <p style={{opacity: 0.85, marginTop: 8, fontSize: '14px'}}>
          {t.priority}
        </p>
      </div>

      {/* Main Input Section */}
      <div style={{...cardStyle, marginBottom: 20, background: '#f8f9ff'}}>
        <h3 style={{marginTop: 0, color: '#667eea'}}>{t.tellFeeling}</h3>
        <p style={{color: '#666', fontSize: '14px'}}>{t.tellDetail}</p>
        <textarea 
          rows={5} 
          value={symptoms} 
          onChange={e => setSymptoms(e.target.value)} 
          placeholder={t.placeholder}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '2px solid #667eea',
            fontSize: '14px',
            fontFamily: 'inherit',
            boxSizing: 'border-box'
          }}
        />
        <div style={{marginTop: 12, display: 'flex', gap: 10}}>
          <button 
            onClick={check}
            disabled={loading}
            style={{
              padding: '12px 24px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              opacity: loading ? 0.6 : 1,
              transition: 'all 0.3s'
            }}
          >
            {loading ? t.thinking : t.getHelp}
          </button>
        </div>
      </div>

      {/* Quick Symptom Suggestions */}
      <div style={{...cardStyle, marginBottom: 20}}>
        <h3 style={{marginTop: 0}}>{t.quickSymptoms}</h3>
        <p style={{color: '#666', fontSize: '13px', marginBottom: 12}}>{t.cantFindWords}</p>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10}}>
          {commonSymptoms.map((symptom, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggestedSymptom(symptom.text)}
              style={{
                padding: '12px',
                background: '#f0f0f0',
                border: '2px solid #ddd',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => {
                e.target.style.background = '#e6f2ff'
                e.target.style.borderColor = '#667eea'
              }}
              onMouseLeave={e => {
                e.target.style.background = '#f0f0f0'
                e.target.style.borderColor = '#ddd'
              }}
            >
              {symptom.emoji} {symptom.text}
            </button>
          ))}
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div>
          {/* Medical Recommendations */}
          <div style={{...cardStyle, background: '#f9f9f9', border: '2px solid #667eea', marginBottom: 20}}>
            <h3 style={{marginTop: 0, color: '#667eea'}}>{t.hereFound}</h3>

            {/* Specialist Recommendation */}
            {result.recommendedSpecialist && (
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '16px'
              }}>
                <p style={{margin: 0, fontSize: '12px', opacity: 0.9}}>
                  {t.shouldSee}
                </p>
                <p style={{margin: '8px 0 0 0', fontSize: '24px', fontWeight: 'bold'}}>
                  {result.recommendedSpecialist} 👨‍⚕️
                </p>
                <p style={{margin: '8px 0 0 0', fontSize: '13px', opacity: 0.9}}>
                  {t.bookAppointment}
                </p>
              </div>
            )}

            {/* Suggestions */}
            <div style={{marginBottom: 16}}>
              <h4 style={{marginTop: 0, marginBottom: 12, color: '#333'}}>{t.mySuggestions}</h4>
              <div style={{display: 'grid', gap: 10}}>
                {result.suggestions?.map((suggestion, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'white',
                      padding: '14px',
                      borderRadius: '8px',
                      borderLeft: '4px solid #667eea',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      fontSize: '14px',
                      lineHeight: '1.5'
                    }}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            </div>

            {/* Friendly Disclaimer */}
            <div style={{
              marginTop: '20px',
              padding: '14px',
              background: '#fff3cd',
              borderRadius: '8px',
              fontSize: '13px',
              color: '#856404',
              borderLeft: '4px solid #ffc107'
            }}>
              {t.remember}
            </div>

            {/* Action Buttons */}
            <div style={{marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap'}}>
              <button
                onClick={() => { setSymptoms(''); setResult(null); }}
                style={{
                  padding: '11px 16px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.target.style.background = '#764ba2'}
                onMouseLeave={e => e.target.style.background = '#667eea'}
              >
                {t.checkSomethingElse}
              </button>
              <button
                onClick={() => window.location.href = '/#/appointment'}
                style={{
                  padding: '11px 16px',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.target.style.background = '#218838'}
                onMouseLeave={e => e.target.style.background = '#28a745'}
              >
                {t.bookAppointment}
              </button>
            </div>
          </div>

          {/* Home Recovery Tips Section */}
          {recoveryTips && (
            <div style={{...cardStyle, background: '#f0fff4', border: '2px solid #28a745', marginBottom: 20}}>
              <h3 style={{marginTop: 0, color: '#28a745'}}>🏠 Home Recovery Tips for Better Rest</h3>
              <p style={{color: '#555', fontSize: '13px', marginBottom: 16}}>
                While waiting for your doctor's appointment, here are practical tips to help you feel better at home:
              </p>

              <div style={{display: 'grid', gap: 12}}>
                {/* Sleep */}
                <div style={{background: 'white', padding: '14px', borderRadius: '8px', borderLeft: '4px solid #667eea'}}>
                  <h5 style={{margin: '0 0 8px 0'}}>{recoveryTips.sleep.split(' ')[0]} Sleep & Rest</h5>
                  <p style={{margin: 0, fontSize: '13px'}}>{recoveryTips.sleep.substring(recoveryTips.sleep.indexOf(' ') + 1)}</p>
                </div>

                {/* Hydration */}
                <div style={{background: 'white', padding: '14px', borderRadius: '8px', borderLeft: '4px solid #17a2b8'}}>
                  <h5 style={{margin: '0 0 8px 0'}}>{recoveryTips.hydration.split(' ')[0]} Hydration</h5>
                  <p style={{margin: 0, fontSize: '13px'}}>{recoveryTips.hydration.substring(recoveryTips.hydration.indexOf(' ') + 1)}</p>
                </div>

                {/* Diet */}
                <div style={{background: 'white', padding: '14px', borderRadius: '8px', borderLeft: '4px solid #ffc107'}}>
                  <h5 style={{margin: '0 0 8px 0'}}>{recoveryTips.diet.split(' ')[0]} Nutrition & Diet</h5>
                  <p style={{margin: 0, fontSize: '13px'}}>{recoveryTips.diet.substring(recoveryTips.diet.indexOf(' ') + 1)}</p>
                </div>

                {/* Posture */}
                <div style={{background: 'white', padding: '14px', borderRadius: '8px', borderLeft: '4px solid #17a2b8'}}>
                  <h5 style={{margin: '0 0 8px 0'}}>{recoveryTips.posture.split(' ')[0]} Body Posture</h5>
                  <p style={{margin: 0, fontSize: '13px'}}>{recoveryTips.posture.substring(recoveryTips.posture.indexOf(' ') + 1)}</p>
                </div>

                {/* Relaxation */}
                <div style={{background: 'white', padding: '14px', borderRadius: '8px', borderLeft: '4px solid #28a745'}}>
                  <h5 style={{margin: '0 0 8px 0'}}>{recoveryTips.relaxation.split(' ')[0]} Relaxation Techniques</h5>
                  <p style={{margin: 0, fontSize: '13px'}}>{recoveryTips.relaxation.substring(recoveryTips.relaxation.indexOf(' ') + 1)}</p>
                </div>

                {/* Avoid */}
                <div style={{background: '#ffe6e6', padding: '14px', borderRadius: '8px', borderLeft: '4px solid #dc3545'}}>
                  <h5 style={{margin: '0 0 8px 0', color: '#dc3545'}}>{recoveryTips.avoid.split(' ')[0]} Activities to Avoid</h5>
                  <p style={{margin: 0, fontSize: '13px'}}>{recoveryTips.avoid.substring(recoveryTips.avoid.indexOf(' ') + 1)}</p>
                </div>
              </div>

              <div style={{marginTop: 16, padding: '12px', background: '#e7f3ff', borderRadius: '6px', fontSize: '12px', color: '#004085'}}>
                {t.tip} {t.tipText}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Information Section */}
      <div style={{...cardStyle, background: '#f0f7ff', borderLeft: '4px solid #667eea'}}>
        <h4 style={{marginTop: 0, color: '#667eea'}}>{t.howMedibot}</h4>
        <ul style={{marginBottom: 0, lineHeight: '1.8'}}>
          <li>✨ <strong>Be Descriptive:</strong> Tell me duration, severity, and location of symptoms</li>
          <li>🎯 <strong>Smart Matching:</strong> I'll find the perfect specialist for you</li>
          <li>🏠 <strong>Home Care Tips:</strong> Get personalized recovery advice while at home</li>
          <li>📱 <strong>Easy Booking:</strong> Schedule appointments in just one click</li>
          <li>24/7 <strong>Always Here:</strong> Need help at 2 AM? I'm awake!</li>
          <li>👨‍⚕️ <strong>Real Doctors:</strong> All recommendations connect you to verified professionals</li>
        </ul>
      </div>

      {/* Footer Message */}
      <div style={{textAlign: 'center', marginTop: 20, color: '#666', fontSize: '13px'}}>
        <p>{t.feelBetter}</p>
      </div>
    </div>
  )
}
