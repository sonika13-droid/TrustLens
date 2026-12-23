/*
 * TrustLens i18n — English, Hindi (हिन्दी), Kannada (ಕನ್ನಡ).
 *
 * NOTE: the Hindi and Kannada strings were drafted by an AI assistant and have NOT yet been reviewed
 * by native speakers. They must be reviewed (ideally by consumer-rights volunteers) before a public
 * release. Anything missing falls back to English.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TrustLensI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LANGS = { en: 'English', hi: 'हिन्दी', kn: 'ಕನ್ನಡ' };

  const UI = {
    en: {
      tabPage: 'This page', tabPaste: 'Paste text', tabSettings: 'Settings',
      rescan: 'Rescan page', readPolicy: 'Read linked policies', reading: 'Reading…',
      domHeading: 'Deceptive design', polHeading: 'Terms & privacy clauses',
      showOnPage: 'Show on page', showInText: 'Show in text',
      gradeLow: 'Low risk', gradeModerate: 'Moderate risk', gradeHigh: 'High risk', gradeSevere: 'Severe risk',
      risk: 'Risk', clean: 'clean', flags: 'flags',
      nothingFound: 'Nothing suspicious found', worthLook: 'worth a second look',
      noDom: 'No deceptive UI patterns detected.', noPol: 'No warning found. Check fees, renewal and cancellation yourself.',
      analyse: 'Analyse text', clear: 'Clear', pasteHint: 'Paste any Terms of Service, loan agreement or privacy policy. It is analysed on this device only.',
      language: 'Language',
      helpHeading: 'Take action', draftComplaint: 'Draft a complaint', copy: 'Copy', copied: 'Copied',
      complaintHint: 'This text is written on your device. Edit it, then send it to the helpline or portal below.',
      shareHeading: 'Help others (optional)', shareBtn: 'Share anonymous report',
      shareHint: 'Sends ONLY what is shown below — never page text, links, or anything about you. Publication requires human review.',
      shareSent: 'Thank you — report sent.', shareFail: 'Could not reach the community server.', shareNone: 'Nothing to report on this page.',
      serverLabel: 'Community server', serverHint: 'Leave empty to disable sharing entirely.',
      helplines: 'Where to complain (India)',
      guardTitle: 'Before you agree…', guardBody: 'TrustLens found serious risks on this page:', guardBack: 'Go back', guardGo: 'I understand — continue', guardMore: 'and {n} more',
      caveat: 'This checker recognises known risky wording and can miss clauses that are phrased differently. No flag does not mean safe — read the key terms yourself.',
      listen: 'Read aloud', stop: 'Stop', access: 'Aa · Accessibility',
      senior: 'Senior mode', contrast: 'High contrast', textSize: 'Text size',
      sizeNormal: 'Standard', sizeLarge: 'Large', sizeLargest: 'Extra large',
      readSpeed: 'Reading speed', speedSlow: 'Slow', speedNormal: 'Normal', reset: 'Reset',
      install: 'Install or use offline', installReady: 'Install TrustLens',
      skipToContent: 'Skip to content',
      footerNote: 'Free & open source. No ads, no accounts, no tracking. Practice answers are never uploaded. Findings are automated signals, not legal advice or a legal finding against any company.',
      voiceReading: 'Reading with an on-device voice.',
      voiceMissing: 'No on-device {lang} voice found. Install a local speech voice in your device settings or use your screen reader.',
      voiceError: 'Voice unavailable. Try another installed voice.',
    },
    hi: {
      tabPage: 'यह पेज', tabPaste: 'टेक्स्ट पेस्ट करें', tabSettings: 'सेटिंग्स',
      rescan: 'पेज दोबारा जाँचें', readPolicy: 'लिंक की गई नीतियाँ पढ़ें', reading: 'पढ़ रहे हैं…',
      domHeading: 'भ्रामक डिज़ाइन', polHeading: 'शर्तें और गोपनीयता की धाराएँ',
      showOnPage: 'पेज पर दिखाएँ', showInText: 'टेक्स्ट में दिखाएँ',
      gradeLow: 'कम जोखिम', gradeModerate: 'मध्यम जोखिम', gradeHigh: 'उच्च जोखिम', gradeSevere: 'गंभीर जोखिम',
      risk: 'जोखिम', clean: 'साफ़', flags: 'चेतावनियाँ',
      nothingFound: 'कुछ संदिग्ध नहीं मिला', worthLook: 'दोबारा देखने लायक',
      noDom: 'कोई भ्रामक डिज़ाइन नहीं मिला।', noPol: 'कोई चेतावनी नहीं मिली। शुल्क, नवीनीकरण और रद्द करने की शर्तें खुद जाँचें।',
      analyse: 'टेक्स्ट जाँचें', clear: 'साफ़ करें', pasteHint: 'कोई भी सेवा की शर्तें, लोन अनुबंध या गोपनीयता नीति पेस्ट करें। जाँच सिर्फ़ आपके डिवाइस पर होती है।',
      language: 'भाषा',
      helpHeading: 'कार्रवाई करें', draftComplaint: 'शिकायत का मसौदा बनाएँ', copy: 'कॉपी करें', copied: 'कॉपी हो गया',
      complaintHint: 'यह टेक्स्ट आपके डिवाइस पर ही बना है। इसे सुधारें, फिर नीचे दी गई हेल्पलाइन या पोर्टल पर भेजें।',
      shareHeading: 'दूसरों की मदद करें (वैकल्पिक)', shareBtn: 'गुमनाम रिपोर्ट भेजें',
      shareHint: 'सिर्फ़ वही भेजा जाता है जो नीचे दिखता है — पेज का टेक्स्ट, लिंक या आपके बारे में कुछ भी नहीं। कई स्वतंत्र रिपोर्ट के बाद ही साइट सार्वजनिक होती है।',
      shareSent: 'धन्यवाद — रिपोर्ट भेज दी गई।', shareFail: 'कम्युनिटी सर्वर तक नहीं पहुँच सके।', shareNone: 'इस पेज पर रिपोर्ट करने लायक कुछ नहीं।',
      serverLabel: 'कम्युनिटी सर्वर', serverHint: 'साझा करना पूरी तरह बंद करने के लिए खाली छोड़ें।',
      helplines: 'शिकायत कहाँ करें (भारत)',
      guardTitle: 'सहमत होने से पहले…', guardBody: 'TrustLens को इस पेज पर गंभीर जोखिम मिले:', guardBack: 'वापस जाएँ', guardGo: 'मैं समझ गया — आगे बढ़ें', guardMore: 'और {n} अन्य',
      caveat: 'यह जाँचकर्ता जाने-पहचाने जोखिम भरे शब्दों को पहचानता है और अलग शब्दों में लिखी धाराएँ चूक सकता है। कोई चेतावनी न होने का मतलब सुरक्षित होना नहीं है — मुख्य शर्तें खुद पढ़ें।',
      listen: 'सुनें', stop: 'रोकें', access: 'Aa · पठन सहायता',
      senior: 'सीनियर मोड', contrast: 'उच्च कंट्रास्ट', textSize: 'अक्षर का आकार',
      sizeNormal: 'सामान्य', sizeLarge: 'बड़ा', sizeLargest: 'बहुत बड़ा',
      readSpeed: 'पढ़ने की गति', speedSlow: 'धीमी', speedNormal: 'सामान्य', reset: 'रीसेट करें',
      install: 'इंस्टॉल करें या ऑफ़लाइन चलाएँ', installReady: 'TrustLens इंस्टॉल करें',
      skipToContent: 'मुख्य सामग्री पर जाएँ',
      footerNote: 'निःशुल्क और ओपन सोर्स। कोई विज्ञापन नहीं, कोई खाता नहीं, कोई ट्रैकिंग नहीं। अभ्यास के उत्तर कभी अपलोड नहीं होते। परिणाम केवल स्वचालित संकेत हैं, कानूनी सलाह या किसी कंपनी के विरुद्ध कानूनी निष्कर्ष नहीं।',
      voiceReading: 'डिवाइस की आवाज़ से पढ़ा जा रहा है।',
      voiceMissing: 'इस डिवाइस पर {lang} की स्थानीय आवाज़ उपलब्ध नहीं है। डिवाइस सेटिंग्स में ऑफ़लाइन आवाज़ जोड़ें या स्क्रीन रीडर का उपयोग करें।',
      voiceError: 'आवाज़ उपलब्ध नहीं है। कृपया दूसरी इंस्टॉल की गई आवाज़ आज़माएँ।',
    },
    kn: {
      tabPage: 'ಈ ಪುಟ', tabPaste: 'ಪಠ್ಯ ಅಂಟಿಸಿ', tabSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
      rescan: 'ಪುಟವನ್ನು ಮರು ಪರಿಶೀಲಿಸಿ', readPolicy: 'ಲಿಂಕ್ ಮಾಡಿದ ನೀತಿಗಳನ್ನು ಓದಿ', reading: 'ಓದುತ್ತಿದೆ…',
      domHeading: 'ದಾರಿ ತಪ್ಪಿಸುವ ವಿನ್ಯಾಸ', polHeading: 'ನಿಯಮ ಮತ್ತು ಗೌಪ್ಯತೆ ಷರತ್ತುಗಳು',
      showOnPage: 'ಪುಟದಲ್ಲಿ ತೋರಿಸಿ', showInText: 'ಪಠ್ಯದಲ್ಲಿ ತೋರಿಸಿ',
      gradeLow: 'ಕಡಿಮೆ ಅಪಾಯ', gradeModerate: 'ಮಧ್ಯಮ ಅಪಾಯ', gradeHigh: 'ಹೆಚ್ಚಿನ ಅಪಾಯ', gradeSevere: 'ತೀವ್ರ ಅಪಾಯ',
      risk: 'ಅಪಾಯ', clean: 'ಸ್ವಚ್ಛ', flags: 'ಎಚ್ಚರಿಕೆಗಳು',
      nothingFound: 'ಯಾವುದೇ ಸಂಶಯಾಸ್ಪದ ಅಂಶ ಕಂಡುಬಂದಿಲ್ಲ', worthLook: 'ಮತ್ತೊಮ್ಮೆ ನೋಡಬೇಕಾದದ್ದು',
      noDom: 'ದಾರಿ ತಪ್ಪಿಸುವ ವಿನ್ಯಾಸ ಕಂಡುಬಂದಿಲ್ಲ.', noPol: 'ಎಚ್ಚರಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ. ಶುಲ್ಕ, ನವೀಕರಣ ಮತ್ತು ರದ್ದತಿಯ ಷರತ್ತುಗಳನ್ನು ನೀವೇ ಪರಿಶೀಲಿಸಿ.',
      analyse: 'ಪಠ್ಯ ವಿಶ್ಲೇಷಿಸಿ', clear: 'ಅಳಿಸಿ', pasteHint: 'ಯಾವುದೇ ಸೇವಾ ನಿಯಮ, ಸಾಲ ಒಪ್ಪಂದ ಅಥವಾ ಗೌಪ್ಯತಾ ನೀತಿಯನ್ನು ಅಂಟಿಸಿ. ವಿಶ್ಲೇಷಣೆ ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ನಡೆಯುತ್ತದೆ.',
      language: 'ಭಾಷೆ',
      helpHeading: 'ಕ್ರಮ ತೆಗೆದುಕೊಳ್ಳಿ', draftComplaint: 'ದೂರಿನ ಕರಡು ರಚಿಸಿ', copy: 'ನಕಲಿಸಿ', copied: 'ನಕಲಿಸಲಾಗಿದೆ',
      complaintHint: 'ಈ ಪಠ್ಯ ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ರಚಿತವಾಗಿದೆ. ಇದನ್ನು ತಿದ್ದಿ, ಕೆಳಗಿನ ಸಹಾಯವಾಣಿ ಅಥವಾ ಪೋರ್ಟಲ್‌ಗೆ ಕಳುಹಿಸಿ.',
      shareHeading: 'ಇತರರಿಗೆ ಸಹಾಯ ಮಾಡಿ (ಐಚ್ಛಿಕ)', shareBtn: 'ಅನಾಮಧೇಯ ವರದಿ ಕಳುಹಿಸಿ',
      shareHint: 'ಕೆಳಗೆ ತೋರಿಸಿದ್ದನ್ನು ಮಾತ್ರ ಕಳುಹಿಸಲಾಗುತ್ತದೆ — ಪುಟದ ಪಠ್ಯ, ಲಿಂಕ್‌ಗಳು ಅಥವಾ ನಿಮ್ಮ ಬಗ್ಗೆ ಏನನ್ನೂ ಅಲ್ಲ. ಹಲವು ಸ್ವತಂತ್ರ ವರದಿಗಳ ನಂತರವೇ ಸೈಟ್ ಸಾರ್ವಜನಿಕವಾಗುತ್ತದೆ.',
      shareSent: 'ಧನ್ಯವಾದ — ವರದಿ ಕಳುಹಿಸಲಾಗಿದೆ.', shareFail: 'ಸಮುದಾಯ ಸರ್ವರ್ ತಲುಪಲಾಗಲಿಲ್ಲ.', shareNone: 'ಈ ಪುಟದಲ್ಲಿ ವರದಿ ಮಾಡುವಂಥದ್ದೇನೂ ಇಲ್ಲ.',
      serverLabel: 'ಸಮುದಾಯ ಸರ್ವರ್', serverHint: 'ಹಂಚಿಕೆಯನ್ನು ಸಂಪೂರ್ಣ ನಿಲ್ಲಿಸಲು ಖಾಲಿ ಬಿಡಿ.',
      helplines: 'ದೂರು ಎಲ್ಲಿ ಸಲ್ಲಿಸಬೇಕು (ಭಾರತ)',
      guardTitle: 'ಒಪ್ಪುವ ಮೊದಲು…', guardBody: 'ಈ ಪುಟದಲ್ಲಿ TrustLens ಗಂಭೀರ ಅಪಾಯಗಳನ್ನು ಕಂಡುಕೊಂಡಿದೆ:', guardBack: 'ಹಿಂದೆ ಹೋಗಿ', guardGo: 'ಅರ್ಥವಾಯಿತು — ಮುಂದುವರಿಸಿ', guardMore: 'ಮತ್ತು {n} ಇನ್ನಷ್ಟು',
      caveat: 'ಈ ಪರಿಶೀಲಕ ತಿಳಿದ ಅಪಾಯಕಾರಿ ಪದಬಳಕೆಯನ್ನು ಗುರುತಿಸುತ್ತದೆ; ಬೇರೆ ರೀತಿ ಬರೆದ ಷರತ್ತುಗಳನ್ನು ತಪ್ಪಿಸಬಹುದು. ಎಚ್ಚರಿಕೆ ಇಲ್ಲದಿರುವುದು ಸುರಕ್ಷಿತ ಎಂದಲ್ಲ — ಮುಖ್ಯ ನಿಯಮಗಳನ್ನು ನೀವೇ ಓದಿ.',
      listen: 'ಓದಿ ಹೇಳಿ', stop: 'ನಿಲ್ಲಿಸಿ', access: 'Aa · ಓದುವ ನೆರವು',
      senior: 'ಹಿರಿಯರ ಮೋಡ್', contrast: 'ಹೆಚ್ಚು ಕಾಂಟ್ರಾಸ್ಟ್', textSize: 'ಅಕ್ಷರ ಗಾತ್ರ',
      sizeNormal: 'ಸಾಮಾನ್ಯ', sizeLarge: 'ದೊಡ್ಡದು', sizeLargest: 'ಅತಿ ದೊಡ್ಡದು',
      readSpeed: 'ಓದುವ ವೇಗ', speedSlow: 'ನಿಧಾನ', speedNormal: 'ಸಾಮಾನ್ಯ', reset: 'ಮರುಹೊಂದಿಸಿ',
      install: 'ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ ಅಥವಾ ಆಫ್‌ಲೈನ್ ಬಳಸಿ', installReady: 'TrustLens ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
      skipToContent: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ',
      footerNote: 'ಉಚಿತ ಮತ್ತು ಮುಕ್ತ ಮೂಲ. ಜಾಹೀರಾತುಗಳಿಲ್ಲ, ಖಾತೆಗಳಿಲ್ಲ, ಟ್ರ್ಯಾಕಿಂಗ್ ಇಲ್ಲ. ಅಭ್ಯಾಸದ ಉತ್ತರಗಳನ್ನು ಎಂದಿಗೂ ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗುವುದಿಲ್ಲ. ಫಲಿತಾಂಶಗಳು ಸ್ವಯಂಚಾಲಿತ ಸೂಚನೆಗಳು ಮಾತ್ರ — ಕಾನೂನು ಸಲಹೆ ಅಥವಾ ಯಾವುದೇ ಕಂಪನಿಯ ವಿರುದ್ಧದ ತೀರ್ಪಲ್ಲ.',
      voiceReading: 'ಸಾಧನದ ಧ್ವನಿಯಲ್ಲಿ ಓದಲಾಗುತ್ತಿದೆ.',
      voiceMissing: 'ಈ ಸಾಧನದಲ್ಲಿ {lang} ಸ್ಥಳೀಯ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಸಾಧನದ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಆಫ್‌ಲೈನ್ ಧ್ವನಿಯನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಸ್ಕ್ರೀನ್ ರೀಡರ್ ಬಳಸಿ.',
      voiceError: 'ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿದ ಬೇರೆ ಧ್ವನಿಯನ್ನು ಪ್ರಯತ್ನಿಸಿ.',
    },
  };

  // Policy categories: label + plain-language explanation
  const CATEGORY = {
    hi: {
      contact_access: ['आपके संपर्क, SMS या फ़ाइलों तक पहुँच', 'ऐप आपकी कॉन्टैक्ट लिस्ट, संदेशों, कॉल हिस्ट्री या फ़ाइलों तक पहुँच माँगता है। लोन ऐप्स इसका इस्तेमाल उधार लेने वालों के दोस्तों-रिश्तेदारों को संदेश भेजकर दबाव बनाने के लिए करते रहे हैं।'],
      harassment_recovery: ['आपके संपर्कों के ज़रिए वसूली', 'कंपनी वसूली के लिए आपके परिवार, दोस्तों, रेफ़रेंस या नियोक्ता से संपर्क करने, या चूककर्ताओं के नाम सार्वजनिक करने का अधिकार अपने पास रखती है। यह उत्पीड़न का आम तरीका है।'],
      data_sale: ['आपका निजी डेटा बेचना', 'कंपनी आपकी निजी जानकारी बेचने, किराये पर देने या उससे कमाई करने का अधिकार रखती है।'],
      auto_debit: ['ऑटो-डेबिट / बार-बार कटने वाले पैसे', 'आपके खाते, कार्ड या वॉलेट से बिना हर बार आपकी मंज़ूरी के अपने-आप पैसे कट सकते हैं — अक्सर बार-बार।'],
      high_cost: ['बहुत ऊँचा ब्याज या शुल्क', 'ब्याज दर, जुर्माना या शुल्क असामान्य रूप से ऊँचे या असीमित हैं। \'प्रति दिन\' या \'प्रति माह\' बताई गई दरें सालाना 36% से ऊपर हो सकती हैं।'],
      non_refundable: ['रिफ़ंड नहीं मिलेगा', 'सेवा विफल होने या रद्द करने पर भी आपका दिया पैसा वापस न मिले, ऐसा हो सकता है।'],
      data_sharing: ['आपका डेटा तीसरे पक्ष से साझा करना', 'आपकी जानकारी पार्टनर्स, सहयोगी कंपनियों या विज्ञापनदाताओं को दी जा सकती है, जो उसे अपने उपयोग में ला सकते हैं।'],
      sensitive_data: ['संवेदनशील डेटा का उपयोग', 'बायोमेट्रिक, आधार/पैन, स्वास्थ्य या बैंक विवरण जैसी बेहद निजी जानकारी ली जाती है और साझा या सुरक्षित रखी जा सकती है।'],
      perpetual_license: ['आपकी सामग्री पर स्थायी लाइसेंस', 'आप जो अपलोड या पोस्ट करते हैं, उस पर कंपनी को स्थायी और अपरिवर्तनीय उपयोग का अधिकार मिल जाता है।'],
      unilateral_changes: ['बिना बताए शर्तें बदल सकती है', 'कंपनी नियम, शुल्क या आपकी पहुँच जब चाहे बदल सकती है, कभी-कभी बिना चेतावनी के।'],
      cancellation_obstruction: ['रद्द करना या छोड़ना मुश्किल', 'रद्द करने के लिए काग़ज़ी आवेदन, फ़ोन कॉल, लंबा नोटिस या लॉक-इन अवधि ज़रूरी है।'],
      arbitration_waiver: ['मुक़दमा करने का अधिकार छोड़ना', 'विवाद निजी मध्यस्थता या कंपनी की पसंद की अदालत में जाएँगे, और आप सामूहिक मुक़दमे का अधिकार छोड़ सकते हैं।'],
      tracking_retention: ['ट्रैकिंग और लंबे समय तक डेटा रखना', 'साइटों या ऐप्स पर आपकी गतिविधि ट्रैक की जाती है, या आपके जाने के बाद भी डेटा रखा जाता है।'],
      liability_waiver: ['कंपनी ज़िम्मेदारी से इनकार करती है', 'कंपनी कहती है कि कुछ गड़बड़ होने पर वह ज़िम्मेदार नहीं है, और आपसे अपना खर्च भरवा सकती है।'],
      consent_override: ['"इस्तेमाल करना = सहमति"', 'सिर्फ़ सेवा इस्तेमाल करने को ही शर्तें मानना समझा जाता है, भविष्य के बदलावों समेत।'],
    },
    kn: {
      contact_access: ['ನಿಮ್ಮ ಸಂಪರ್ಕಗಳು, SMS ಅಥವಾ ಫೈಲ್‌ಗಳಿಗೆ ಪ್ರವೇಶ', 'ಆ್ಯಪ್ ನಿಮ್ಮ ಸಂಪರ್ಕ ಪಟ್ಟಿ, ಸಂದೇಶಗಳು, ಕರೆ ಇತಿಹಾಸ ಅಥವಾ ಫೈಲ್‌ಗಳಿಗೆ ಪ್ರವೇಶ ಕೇಳುತ್ತದೆ. ಸಾಲ ಆ್ಯಪ್‌ಗಳು ಸಾಲಗಾರರ ಸ್ನೇಹಿತರು-ಕುಟುಂಬದವರಿಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ ಒತ್ತಡ ಹಾಕಲು ಇದನ್ನು ಬಳಸಿವೆ.'],
      harassment_recovery: ['ನಿಮ್ಮ ಸಂಪರ್ಕಗಳ ಮೂಲಕ ವಸೂಲಿ', 'ವಸೂಲಿಗಾಗಿ ನಿಮ್ಮ ಕುಟುಂಬ, ಸ್ನೇಹಿತರು, ಉಲ್ಲೇಖಿತರು ಅಥವಾ ಉದ್ಯೋಗದಾತರನ್ನು ಸಂಪರ್ಕಿಸುವ ಅಥವಾ ಬಾಕಿದಾರರ ಹೆಸರನ್ನು ಬಹಿರಂಗಪಡಿಸುವ ಹಕ್ಕನ್ನು ಕಂಪನಿ ಕಾಯ್ದಿರಿಸಿಕೊಂಡಿದೆ. ಇದು ಕಿರುಕುಳದ ಸಾಮಾನ್ಯ ವಿಧಾನ.'],
      data_sale: ['ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಡೇಟಾ ಮಾರಾಟ', 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಮಾರಲು, ಬಾಡಿಗೆಗೆ ನೀಡಲು ಅಥವಾ ಹಣಗಳಿಸಲು ಕಂಪನಿ ಹಕ್ಕು ಕಾಯ್ದಿರಿಸಿಕೊಂಡಿದೆ.'],
      auto_debit: ['ಆಟೋ-ಡೆಬಿಟ್ / ಪುನರಾವರ್ತಿತ ಶುಲ್ಕ', 'ಪ್ರತಿ ಬಾರಿ ನಿಮ್ಮ ಒಪ್ಪಿಗೆ ಇಲ್ಲದೆಯೇ ನಿಮ್ಮ ಖಾತೆ, ಕಾರ್ಡ್ ಅಥವಾ ವಾಲೆಟ್‌ನಿಂದ ಹಣ ತಾನಾಗಿ ಕಡಿತವಾಗಬಹುದು — ಹಲವು ಬಾರಿ.'],
      high_cost: ['ಅತಿ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಅಥವಾ ಶುಲ್ಕ', 'ಬಡ್ಡಿ ದರ, ದಂಡ ಅಥವಾ ಶುಲ್ಕಗಳು ಅಸಾಮಾನ್ಯವಾಗಿ ಹೆಚ್ಚು ಅಥವಾ ಮಿತಿಯಿಲ್ಲದಿವೆ. \'ದಿನಕ್ಕೆ\' ಅಥವಾ \'ತಿಂಗಳಿಗೆ\' ಎಂದು ಹೇಳಿದ ದರಗಳು ವಾರ್ಷಿಕ 36% ಮೀರಬಹುದು.'],
      non_refundable: ['ಮರುಪಾವತಿ ಇಲ್ಲ', 'ಸೇವೆ ವಿಫಲವಾದರೂ ಅಥವಾ ನೀವು ರದ್ದುಪಡಿಸಿದರೂ ನೀವು ಪಾವತಿಸಿದ ಹಣ ಹಿಂತಿರುಗದಿರಬಹುದು.'],
      data_sharing: ['ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಮೂರನೇ ಪಕ್ಷಗಳೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳುವುದು', 'ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಪಾಲುದಾರರು, ಸಂಯೋಜಿತ ಕಂಪನಿಗಳು ಅಥವಾ ಜಾಹೀರಾತುದಾರರಿಗೆ ನೀಡಬಹುದು; ಅವರು ಅದನ್ನು ತಮ್ಮದೇ ಉದ್ದೇಶಕ್ಕೆ ಬಳಸಬಹುದು.'],
      sensitive_data: ['ಸೂಕ್ಷ್ಮ ಡೇಟಾ ನಿರ್ವಹಣೆ', 'ಬಯೋಮೆಟ್ರಿಕ್, ಆಧಾರ್/ಪ್ಯಾನ್, ಆರೋಗ್ಯ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳಂತಹ ಅತ್ಯಂತ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಸಂಗ್ರಹಿಸಿ ಹಂಚಿಕೊಳ್ಳಬಹುದು ಅಥವಾ ಉಳಿಸಿಕೊಳ್ಳಬಹುದು.'],
      perpetual_license: ['ನಿಮ್ಮ ವಿಷಯದ ಮೇಲೆ ಶಾಶ್ವತ ಪರವಾನಗಿ', 'ನೀವು ಅಪ್‌ಲೋಡ್ ಮಾಡುವ ಅಥವಾ ಪೋಸ್ಟ್ ಮಾಡುವ ವಿಷಯವನ್ನು ಶಾಶ್ವತವಾಗಿ ಮತ್ತು ಹಿಂಪಡೆಯಲಾಗದಂತೆ ಬಳಸುವ ಹಕ್ಕನ್ನು ಕಂಪನಿಗೆ ನೀಡುತ್ತೀರಿ.'],
      unilateral_changes: ['ಹೇಳದೆ ನಿಯಮ ಬದಲಿಸಬಹುದು', 'ಕಂಪನಿ ನಿಯಮಗಳು, ಶುಲ್ಕಗಳು ಅಥವಾ ನಿಮ್ಮ ಪ್ರವೇಶವನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ, ಕೆಲವೊಮ್ಮೆ ಎಚ್ಚರಿಕೆ ಇಲ್ಲದೆ, ಬದಲಿಸಬಹುದು.'],
      cancellation_obstruction: ['ರದ್ದುಪಡಿಸಲು ಅಥವಾ ಬಿಡಲು ಕಷ್ಟ', 'ರದ್ದುಪಡಿಸಲು ಲಿಖಿತ ಅರ್ಜಿ, ಫೋನ್ ಕರೆ, ದೀರ್ಘ ನೋಟಿಸ್ ಅಥವಾ ಲಾಕ್-ಇನ್ ಅವಧಿ ಬೇಕು.'],
      arbitration_waiver: ['ಮೊಕದ್ದಮೆ ಹೂಡುವ ಹಕ್ಕು ಬಿಟ್ಟುಕೊಡುವುದು', 'ವಿವಾದಗಳು ಖಾಸಗಿ ಮಧ್ಯಸ್ಥಿಕೆ ಅಥವಾ ಕಂಪನಿ ಆರಿಸಿದ ನ್ಯಾಯಾಲಯಕ್ಕೆ ಹೋಗುತ್ತವೆ; ಗುಂಪು ದಾವೆಯ ಹಕ್ಕನ್ನು ನೀವು ಬಿಟ್ಟುಕೊಡಬಹುದು.'],
      tracking_retention: ['ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ದೀರ್ಘಕಾಲ ಡೇಟಾ ಇಟ್ಟುಕೊಳ್ಳುವುದು', 'ಸೈಟ್‌ಗಳು ಅಥವಾ ಆ್ಯಪ್‌ಗಳಲ್ಲಿ ನಿಮ್ಮ ಚಟುವಟಿಕೆಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾಗುತ್ತದೆ, ಅಥವಾ ನೀವು ಹೊರಟ ನಂತರವೂ ಡೇಟಾ ಉಳಿಸಿಕೊಳ್ಳಲಾಗುತ್ತದೆ.'],
      liability_waiver: ['ಕಂಪನಿ ಹೊಣೆಗಾರಿಕೆ ನಿರಾಕರಿಸುತ್ತದೆ', 'ಏನಾದರೂ ತಪ್ಪಾದರೆ ತಾನು ಹೊಣೆಯಲ್ಲ ಎಂದು ಕಂಪನಿ ಹೇಳುತ್ತದೆ ಮತ್ತು ತನ್ನ ವೆಚ್ಚವನ್ನು ನಿಮ್ಮಿಂದ ವಸೂಲಿ ಮಾಡಬಹುದು.'],
      consent_override: ['"ಬಳಸಿದರೆ = ಒಪ್ಪಿದಂತೆ"', 'ಸೇವೆಯನ್ನು ಬಳಸುವುದೇ ಭವಿಷ್ಯದ ಬದಲಾವಣೆಗಳೂ ಸೇರಿದಂತೆ ನಿಯಮಗಳಿಗೆ ಒಪ್ಪಿಗೆ ಎಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ.'],
    },
  };

  // Dark-pattern titles
  const DOM_TITLE = {
    hi: {
      urgency: 'जल्दबाज़ी का दबाव', scarcity: 'कमी का दावा', social_pressure: 'दूसरों का दबाव',
      auto_debit: 'बार-बार कटने वाला शुल्क / ऑटो-डेबिट', trial_trap: 'मुफ़्त ट्रायल जो अपने-आप पेड बन जाता है',
      permission_request: 'संपर्क / SMS / डिवाइस तक पहुँच माँगता है', fake_timer: 'नकली टाइमर', countdown: 'उलटी गिनती टाइमर',
      confirmshaming: '\'ना\' कहने पर शर्मिंदा करने वाले शब्द', hidden_optout: '\'ना\' कहने का छिपा हुआ विकल्प', lopsided_choice: 'एकतरफ़ा विकल्प',
      prechecked: 'पहले से टिक किया हुआ विकल्प', bundled_consent: 'एक टिक में कई सहमतियाँ', fine_print: 'छोटे अक्षरों में छिपी शर्तें',
      cookie_no_reject: 'कुकी बैनर में \'अस्वीकार\' नहीं',
    },
    kn: {
      urgency: 'ತರಾತುರಿಯ ಒತ್ತಡ', scarcity: 'ಕೊರತೆಯ ಹೇಳಿಕೆ', social_pressure: 'ಇತರರ ಒತ್ತಡದ ಹೇಳಿಕೆ',
      auto_debit: 'ಪುನರಾವರ್ತಿತ ಶುಲ್ಕ / ಆಟೋ-ಡೆಬಿಟ್', trial_trap: 'ತಾನಾಗಿ ಪಾವತಿ ಯೋಜನೆಯಾಗುವ ಉಚಿತ ಟ್ರಯಲ್',
      permission_request: 'ಸಂಪರ್ಕ / SMS / ಸಾಧನ ಪ್ರವೇಶ ಕೇಳುತ್ತದೆ', fake_timer: 'ನಕಲಿ ಟೈಮರ್', countdown: 'ಕೌಂಟ್‌ಡೌನ್ ಟೈಮರ್',
      confirmshaming: '\'ಬೇಡ\' ಎನ್ನಲು ಮುಜುಗರ ಹುಟ್ಟಿಸುವ ಪದಗಳು', hidden_optout: '\'ಬೇಡ\' ಎನ್ನುವ ಅಡಗಿದ ಆಯ್ಕೆ', lopsided_choice: 'ಏಕಪಕ್ಷೀಯ ಆಯ್ಕೆ',
      prechecked: 'ಮೊದಲೇ ಟಿಕ್ ಮಾಡಿದ ಆಯ್ಕೆ', bundled_consent: 'ಒಂದೇ ಟಿಕ್‌ನಲ್ಲಿ ಹಲವು ಒಪ್ಪಿಗೆಗಳು', fine_print: 'ಚಿಕ್ಕ ಅಕ್ಷರಗಳಲ್ಲಿ ಅಡಗಿದ ಷರತ್ತುಗಳು',
      cookie_no_reject: 'ಕುಕೀ ಬ್ಯಾನರ್‌ನಲ್ಲಿ \'ತಿರಸ್ಕರಿಸು\' ಇಲ್ಲ',
    },
  };

  const DOM_TEXT = {
    hi: {
      urgency: 'जल्दबाज़ी पैदा करने वाले शब्द ("जल्दी करें", "अभी खत्म हो रहा है"), ताकि आप सोचने या तुलना करने से पहले ही हाँ कर दें।',
      scarcity: '"सिर्फ़ 2 बचे हैं" जैसे संदेश। कभी सच होते हैं, पर अक्सर हर किसी को यही तय संदेश दिखाया जाता है।',
      social_pressure: '"27 लोग अभी इसे देख रहे हैं" — ऐसे आँकड़े जो अक्सर अपने-आप गढ़े जाते हैं।',
      countdown: 'दबाव बनाने के लिए चलती हुई घड़ी। पेज रीलोड करें: अगर समय फिर से शुरू हो जाए, तो यह नकली है।',
      fake_timer: 'ऐसा टाइमर जो पेज रीलोड करने पर फिर शुरू हो या हिले ही नहीं — ऐसी समय-सीमा जो असल में है ही नहीं।',
      prechecked: 'बीमा, दान, सदस्यता या सहमति के लिए आपके लिए पहले से टिक किया हुआ बॉक्स।',
      bundled_consent: 'एक ही टिक से शर्तों के साथ-साथ मार्केटिंग और डेटा साझा करने की भी सहमति ले लेना। सहमति अलग और स्पष्ट होनी चाहिए।',
      confirmshaming: '"नहीं, मुझे पैसे बचाना पसंद नहीं" — मना करने का विकल्प आपको शर्मिंदा या दोषी महसूस कराता है।',
      hidden_optout: '"नहीं" कहने का विकल्प बहुत छोटे, हल्के या धुँधले अक्षरों में छिपा होता है ताकि आपकी नज़र न पड़े।',
      lopsided_choice: 'बड़ा-सा चमकदार "हाँ" बटन और उसके बगल में छोटा, साधारण "नहीं" लिंक।',
      cookie_no_reject: 'स्वीकार करना एक क्लिक में हो जाता है, लेकिन सीधे मना करने का बटन सामने नहीं दिया जाता।',
      fine_print: 'शुल्क, नवीनीकरण या रद्द करने की शर्तें बहुत छोटे या हल्के अक्षरों में लिखी होना।',
      auto_debit: 'बार-बार या अपने-आप पैसे कटना। राशि, समय और इसे रोकने का तरीका पहले जाँचें।',
      trial_trap: '"मुफ़्त" ट्रायल जो बिना स्पष्ट चेतावनी के अपने-आप पेड प्लान में बदल जाता है।',
      permission_request: 'ज़्यादातर सेवाओं को कॉन्टैक्ट लिस्ट, SMS या कॉल लॉग की ज़रूरत नहीं होती; लोन ऐप्स ने उधार लेने वालों को परेशान करने के लिए इनका दुरुपयोग किया है।',
    },
    kn: {
      urgency: 'ಯೋಚಿಸುವ ಅಥವಾ ಹೋಲಿಸುವ ಮೊದಲೇ ಒಪ್ಪುವಂತೆ ತರಾತುರಿ ಮಾಡುವ ಪದಗಳು ("ಬೇಗ ಮಾಡಿ", "ಕೊಡುಗೆ ಮುಗಿಯುತ್ತಿದೆ").',
      scarcity: '"ಇನ್ನು 2 ಮಾತ್ರ ಬಾಕಿ" ಎಂಬ ಸಂದೇಶಗಳು. ಕೆಲವೊಮ್ಮೆ ನಿಜ, ಆದರೆ ಹಲವು ಬಾರಿ ಎಲ್ಲರಿಗೂ ಒಂದೇ ಸ್ಥಿರ ಸಂದೇಶ ತೋರಿಸಲಾಗುತ್ತದೆ.',
      social_pressure: '"ಈಗ 27 ಜನ ಇದನ್ನು ನೋಡುತ್ತಿದ್ದಾರೆ" — ಸಾಮಾನ್ಯವಾಗಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ತೋರಿಸುವ ಸಂಖ್ಯೆಗಳು.',
      countdown: 'ಒತ್ತಡ ಹೇರಲು ಓಡುವ ಗಡಿಯಾರ. ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ ನೋಡಿ: ಸಮಯ ಮತ್ತೆ ಮೊದಲಿನಿಂದ ಶುರುವಾದರೆ ಅದು ನಕಲಿ.',
      fake_timer: 'ಮರುಲೋಡ್ ಮಾಡಿದಾಗ ಮತ್ತೆ ಶುರುವಾಗುವ ಅಥವಾ ಮುಂದೆ ಹೋಗದ ಟೈಮರ್ — ನಿಜವಾಗಿ ಇಲ್ಲದ ಗಡುವು.',
      prechecked: 'ವಿಮೆ, ದಾನ, ಚಂದಾ ಅಥವಾ ಒಪ್ಪಿಗೆಗಾಗಿ ನಿಮಗಾಗಿ ಮೊದಲೇ ಟಿಕ್ ಮಾಡಿದ ಬಾಕ್ಸ್.',
      bundled_consent: 'ಒಂದೇ ಟಿಕ್‌ನಲ್ಲಿ ನಿಯಮಗಳ ಜೊತೆಗೆ ಮಾರ್ಕೆಟಿಂಗ್ ಮತ್ತು ಡೇಟಾ ಹಂಚಿಕೆಗೂ ಒಪ್ಪಿಗೆ ಪಡೆಯುವುದು. ಒಪ್ಪಿಗೆ ಬೇರೆ ಬೇರೆಯಾಗಿ ಮತ್ತು ಸ್ಪಷ್ಟವಾಗಿರಬೇಕು.',
      confirmshaming: '"ಬೇಡ, ನನಗೆ ಹಣ ಉಳಿಸುವುದು ಇಷ್ಟವಿಲ್ಲ" — ನಿರಾಕರಿಸುವ ಆಯ್ಕೆಯೇ ನಿಮ್ಮನ್ನು ಮುಜುಗರಪಡಿಸುವಂತಿರುತ್ತದೆ.',
      hidden_optout: '"ಬೇಡ" ಎನ್ನುವ ಆಯ್ಕೆಯನ್ನು ನಿಮ್ಮ ಕಣ್ಣಿಗೆ ಬೀಳದಂತೆ ಅತಿ ಚಿಕ್ಕ, ಮಂದ ಅಥವಾ ಮಸುಕಾದ ಅಕ್ಷರಗಳಲ್ಲಿ ಇಡಲಾಗುತ್ತದೆ.',
      lopsided_choice: 'ದೊಡ್ಡ "ಹೌದು" ಬಟನ್ ಪಕ್ಕದಲ್ಲಿ ಚಿಕ್ಕದಾದ, ಸಾಧಾರಣ "ಬೇಡ" ಲಿಂಕ್.',
      cookie_no_reject: 'ಒಪ್ಪಿಕೊಳ್ಳಲು ಒಂದೇ ಕ್ಲಿಕ್ ಸಾಕು, ಆದರೆ ನೇರವಾಗಿ ತಿರಸ್ಕರಿಸುವ ಆಯ್ಕೆಯನ್ನು ಮುಂಭಾಗದಲ್ಲಿ ನೀಡುವುದಿಲ್ಲ.',
      fine_print: 'ಶುಲ್ಕ, ನವೀಕರಣ ಅಥವಾ ರದ್ದತಿ ನಿಯಮಗಳನ್ನು ಓದಲು ಕಷ್ಟವಾಗುವಷ್ಟು ಚಿಕ್ಕ ಅಥವಾ ಮಂದ ಅಕ್ಷರಗಳಲ್ಲಿ ತೋರಿಸುವುದು.',
      auto_debit: 'ಪದೇ ಪದೇ ಅಥವಾ ತಾನಾಗಿ ಹಣ ಕಡಿತವಾಗುವುದು. ಮೊತ್ತ, ಅವಧಿ ಮತ್ತು ನಿಲ್ಲಿಸುವ ವಿಧಾನವನ್ನು ಮೊದಲೇ ಪರಿಶೀಲಿಸಿ.',
      trial_trap: 'ಸೂಚನೆ ಇಲ್ಲದೆಯೇ ತಾನಾಗಿ ಪಾವತಿ ಯೋಜನೆಯಾಗಿ ಬದಲಾಗುವ "ಉಚಿತ" ಟ್ರಯಲ್.',
      permission_request: 'ಹೆಚ್ಚಿನ ಸೇವೆಗಳಿಗೆ ಸಂಪರ್ಕ ಪಟ್ಟಿ, SMS ಅಥವಾ ಕರೆ ವಿವರಗಳ ಅಗತ್ಯವಿಲ್ಲ; ಸಾಲದ ಆ್ಯಪ್‌ಗಳು ಸಾಲಗಾರರಿಗೆ ಕಿರುಕುಳ ನೀಡಲು ಇವನ್ನು ದುರುಪಯೋಗಪಡಿಸಿಕೊಂಡಿವೆ.',
    },
  };

  // Hindi and Kannada drafts pending native review.
  Object.assign(UI.en, {
  "enable": "Enable TrustLens",
  "enableHint": "All sites",
  "highlight": "Highlight page warnings",
  "highlightHint": "Outline items and explain on hover",
  "chip": "Show risk badge",
  "chipHint": "Bottom right of page",
  "auto": "Read linked policies automatically",
  "autoHint": "On signup or checkout, request linked policies without cookies.",
  "guard": "Pause before agreement",
  "guardHint": "Review serious warnings before continuing.",
  "local": "Local analysis may fetch linked policies.",
  "unchecked": "Policy unchecked",
  "failed": "Policy unavailable",
  "partial": "Policy unavailable in part",
  "completed": "Policy check completed",
  "disabled": "Off for this site",
  "unavailable": "Reload this tab or use Paste text.",
  "words": "words",
  "minutes": "min",
  "low": "low",
  "medium": "medium",
  "high": "high",
  "tip": "Check this term and ask for clarification before agreeing.",
  "request": "Please review these automated observations for",
  "reply": "Please clarify the terms and available options.",
  "review": "Translations pending native review",
  "reportOff": "Community reporting is disabled.",
  "site": "Enable on this site",
  "consumer": "National Consumer Helpline",
  "fraud": "Cyber fraud / harassment",
  "banks": "Banks / lenders",
  "verify": "Check official sites for details.",
  "pageSource": "Page text",
  "consentSource": "Consent text"
});
  Object.assign(UI.hi, {
  "enable": "TrustLens चालू करें",
  "enableHint": "सभी साइटें",
  "highlight": "चेतावनी दिखाएँ",
  "highlightHint": "चिह्न पर माउस रखने पर विवरण",
  "chip": "जोखिम चिह्न दिखाएँ",
  "chipHint": "नीचे दाईं ओर",
  "auto": "जुड़ी नीतियाँ अपने आप पढ़ें",
  "autoHint": "पंजीकरण या भुगतान पर बिना कुकी के नीति खोलें।",
  "guard": "सहमति से पहले रुकें",
  "guardHint": "आगे बढ़ने से पहले गंभीर चेतावनी पढ़ें।",
  "local": "स्थानीय जाँच में जुड़ी नीतियाँ डाउनलोड हो सकती हैं।",
  "unchecked": "नीति जाँची नहीं गई",
  "failed": "नीति उपलब्ध नहीं",
  "partial": "नीति का कुछ भाग उपलब्ध नहीं",
  "completed": "नीति जाँच पूरी",
  "disabled": "इस साइट पर बंद",
  "unavailable": "टैब फिर खोलें या टेक्स्ट चिपकाएँ।",
  "words": "शब्द",
  "minutes": "मिनट",
  "low": "कम",
  "medium": "मध्यम",
  "high": "उच्च",
  "tip": "सहमति से पहले यह शर्त पढ़ें और स्पष्टीकरण माँगें।",
  "request": "कृपया इन स्वचालित संकेतों की जाँच करें",
  "reply": "कृपया शर्तें और विकल्प स्पष्ट करें।",
  "review": "अनुवाद की मूल वक्ता द्वारा समीक्षा बाकी है",
  "reportOff": "सामुदायिक रिपोर्ट बंद हैं।",
  "site": "इस साइट पर चालू करें",
  "consumer": "राष्ट्रीय उपभोक्ता हेल्पलाइन",
  "fraud": "साइबर धोखाधड़ी या उत्पीड़न",
  "banks": "बैंक या ऋणदाता",
  "verify": "आधिकारिक साइटों पर जाँचें।",
  "pageSource": "पृष्ठ का पाठ",
  "consentSource": "सहमति का पाठ"
});
  Object.assign(UI.kn, {
  "enable": "TrustLens ಸಕ್ರಿಯಗೊಳಿಸಿ",
  "enableHint": "ಎಲ್ಲ ತಾಣಗಳು",
  "highlight": "ಎಚ್ಚರಿಕೆ ಗುರುತಿಸಿ",
  "highlightHint": "ಗುರುತಿನ ಮೇಲೆ ಮೌಸ್ ಇಟ್ಟಾಗ ವಿವರಣೆ",
  "chip": "ಅಪಾಯದ ಗುರುತು ತೋರಿಸಿ",
  "chipHint": "ಕೆಳಗೆ ಬಲಭಾಗದಲ್ಲಿ",
  "auto": "ಲಿಂಕ್ ಮಾಡಿದ ನೀತಿಗಳನ್ನು ಸ್ವಯಂ ಓದಿ",
  "autoHint": "ನೋಂದಣಿ ಅಥವಾ ಪಾವತಿಸುವಾಗ ಕುಕೀ ಇಲ್ಲದೆ ನೀತಿ ಪಡೆಯಿರಿ.",
  "guard": "ಒಪ್ಪುವ ಮೊದಲು ನಿಲ್ಲಿಸಿ",
  "guardHint": "ಮುಂದುವರಿಯುವ ಮೊದಲು ಗಂಭೀರ ಎಚ್ಚರಿಕೆ ಓದಿ.",
  "local": "ಸ್ಥಳೀಯ ಪರಿಶೀಲನೆಗೆ ನೀತಿಗಳನ್ನು ತರಬಹುದು.",
  "unchecked": "ನೀತಿ ಪರಿಶೀಲಿಸಿಲ್ಲ",
  "failed": "ನೀತಿ ಲಭ್ಯವಿಲ್ಲ",
  "partial": "ನೀತಿಯ ಭಾಗ ಲಭ್ಯವಿಲ್ಲ",
  "completed": "ನೀತಿ ಪರಿಶೀಲನೆ ಮುಗಿದಿದೆ",
  "disabled": "ಈ ತಾಣಕ್ಕೆ ನಿಷ್ಕ್ರಿಯ",
  "unavailable": "ಟ್ಯಾಬ್ ಮರುಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಪಠ್ಯ ಅಂಟಿಸಿ.",
  "words": "ಪದಗಳು",
  "minutes": "ನಿಮಿಷ",
  "low": "ಕಡಿಮೆ",
  "medium": "ಮಧ್ಯಮ",
  "high": "ಹೆಚ್ಚು",
  "tip": "ಒಪ್ಪುವ ಮೊದಲು ಈ ಷರತ್ತು ಓದಿ ವಿವರಣೆ ಕೇಳಿ.",
  "request": "ಈ ಸ್ವಯಂಚಾಲಿತ ಸೂಚನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
  "reply": "ದಯವಿಟ್ಟು ಷರತ್ತುಗಳು ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ವಿವರಿಸಿ.",
  "review": "ಮಾತೃಭಾಷಿಕರ ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ",
  "reportOff": "ಸಮುದಾಯ ವರದಿ ನಿಷ್ಕ್ರಿಯವಾಗಿದೆ.",
  "site": "ಈ ತಾಣದಲ್ಲಿ ಸಕ್ರಿಯಗೊಳಿಸಿ",
  "consumer": "ರಾಷ್ಟ್ರೀಯ ಗ್ರಾಹಕ ಸಹಾಯವಾಣಿ",
  "fraud": "ಸೈಬರ್ ವಂಚನೆ ಅಥವಾ ಕಿರುಕುಳ",
  "banks": "ಬ್ಯಾಂಕ್ ಅಥವಾ ಸಾಲದಾತರು",
  "verify": "ಅಧಿಕೃತ ತಾಣಗಳಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
  "pageSource": "ಪುಟದ ಪಠ್ಯ",
  "consentSource": "ಒಪ್ಪಿಗೆ ಪಠ್ಯ"
});
  // Hindi and Kannada drafts pending native review.
  Object.assign(UI.en, {
  "voicesLocal": "On-device voices",
  "voicesNone": "None detected",
  "voiceHelp": "For Hindi or Kannada, if offered, install a voice and reopen this page. Windows → Settings → Time & language → Speech → Add voices. Android → Accessibility → Text-to-speech output → Engine settings → Install voice data."
});
  Object.assign(UI.hi, {
  "voicesLocal": "डिवाइस की आवाज़ें",
  "voicesNone": "कोई नहीं मिली",
  "voiceHelp": "यदि उपलब्ध हो तो हिंदी या कन्नड़ की आवाज़ जोड़ें और पेज फिर खोलें। Windows → सेटिंग → समय और भाषा → वाक् → आवाज़ें जोड़ें। Android → सुलभता → टेक्स्ट से बोली → इंजन सेटिंग → आवाज़ का डेटा इंस्टॉल करें।"
});
  Object.assign(UI.kn, {
  "voicesLocal": "ಸಾಧನದಲ್ಲಿನ ಧ್ವನಿಗಳು",
  "voicesNone": "ಯಾವುದೂ ಕಂಡುಬಂದಿಲ್ಲ",
  "voiceHelp": "ಲಭ್ಯವಿದ್ದರೆ ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡ ಧ್ವನಿ ಸೇರಿಸಿ ಪುಟವನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ. Windows → ಸೆಟ್ಟಿಂಗ್‌ಗಳು → ಸಮಯ ಮತ್ತು ಭಾಷೆ → ಮಾತು → ಧ್ವನಿ ಸೇರಿಸಿ. Android → ಪ್ರವೇಶಸಾಧ್ಯತೆ → ಪಠ್ಯದಿಂದ ಮಾತು → ಎಂಜಿನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು → ಧ್ವನಿ ಡೇಟಾ ಸ್ಥಾಪಿಸಿ."
});
  // Hindi and Kannada drafts pending native review.
  Object.assign(UI.en, {
  "viewDetails": "View details",
  "dismiss": "Dismiss",
  "uncheck": "Uncheck anything you did not choose before continuing.",
  "scanNow": "Scan this page",
  "automatic": "Automatic",
  "alwaysScan": "Always scan this site",
  "neverScan": "Never scan this site"
});
  Object.assign(UI.hi, {
  "viewDetails": "विवरण देखें",
  "dismiss": "हटाएँ",
  "uncheck": "आगे बढ़ने से पहले अनचाहे विकल्प हटाएँ।",
  "scanNow": "यह पेज जाँचें",
  "automatic": "स्वचालित",
  "alwaysScan": "इस साइट को हमेशा जाँचें",
  "neverScan": "इस साइट को कभी न जाँचें"
});
  Object.assign(UI.kn, {
  "viewDetails": "ವಿವರ ನೋಡಿ",
  "dismiss": "ಮುಚ್ಚಿ",
  "uncheck": "ಮುಂದುವರಿಯುವ ಮೊದಲು ಬೇಡದ ಆಯ್ಕೆ ತೆಗೆದುಹಾಕಿ.",
  "scanNow": "ಈ ಪುಟ ಪರಿಶೀಲಿಸಿ",
  "automatic": "ಸ್ವಯಂಚಾಲಿತ",
  "alwaysScan": "ಈ ತಾಣವನ್ನು ಯಾವಾಗಲೂ ಪರಿಶೀಲಿಸಿ",
  "neverScan": "ಈ ತಾಣವನ್ನು ಎಂದಿಗೂ ಪರಿಶೀಲಿಸಬೇಡಿ"
});
  // Hindi and Kannada drafts pending native review.
  Object.assign(UI.en, {
  "notChecked": "Not checked",
  "checkingPage": "Checking",
  "hasWarnings": "Warnings found",
  "noneFound": "No warning found",
  "partChecked": "Partly checked",
  "scanFailed": "Failed",
  "checkOwn": "Check fees, renewal and cancellation yourself.",
  "closeDetails": "Close details",
  "site": "Scanning on this site",
  "chip": "Show warning card",
  "chipHint": "Appears only when a warning is found.",
  "checkChoice": "Pause and check the price and selected options before continuing.",
  "pageOnly": "Page checked. Linked policies not checked.",
  "accessReason": "Site access checks for relevant forms automatically. Preferences stay on this device. Linked policies are requested without cookies.",
  "morePopup": "See the extension for more warnings."
});
  Object.assign(UI.hi, {
  "notChecked": "जाँच नहीं हुई",
  "checkingPage": "जाँच जारी है",
  "hasWarnings": "चेतावनियाँ मिलीं",
  "noneFound": "कोई चेतावनी नहीं मिली",
  "partChecked": "आंशिक जाँच हुई",
  "scanFailed": "जाँच विफल रही",
  "checkOwn": "शुल्क, नवीनीकरण और रद्द करने की शर्तें खुद जाँचें।",
  "closeDetails": "विवरण बंद करें",
  "site": "इस साइट की जाँच",
  "chip": "चेतावनी कार्ड दिखाएँ",
  "chipHint": "चेतावनी मिलने पर ही दिखता है।",
  "checkChoice": "आगे बढ़ने से पहले कीमत और चुने हुए विकल्प जाँचें।",
  "pageOnly": "पेज की जाँच हुई। लिंक की गई नीतियाँ नहीं जाँची गईं।",
  "accessReason": "साइट की अनुमति से फ़ॉर्म की स्वतः जाँच होती है। सेटिंग इसी डिवाइस पर रहती हैं। लिंक की गई नीतियाँ बिना कुकी के माँगी जाती हैं।",
  "morePopup": "बाकी चेतावनियाँ एक्सटेंशन में देखें।"
});
  Object.assign(UI.kn, {
  "notChecked": "ಪರಿಶೀಲಿಸಿಲ್ಲ",
  "checkingPage": "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ",
  "hasWarnings": "ಎಚ್ಚರಿಕೆಗಳು ಕಂಡುಬಂದಿವೆ",
  "noneFound": "ಎಚ್ಚರಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ",
  "partChecked": "ಭಾಗಶಃ ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
  "scanFailed": "ಪರಿಶೀಲನೆ ವಿಫಲವಾಗಿದೆ",
  "checkOwn": "ಶುಲ್ಕ, ನವೀಕರಣ ಮತ್ತು ರದ್ದತಿಯನ್ನು ಸ್ವತಃ ಪರಿಶೀಲಿಸಿ.",
  "closeDetails": "ವಿವರ ಮುಚ್ಚಿ",
  "site": "ಈ ತಾಣದ ಪರಿಶೀಲನೆ",
  "chip": "ಎಚ್ಚರಿಕೆ ಕಾರ್ಡ್ ತೋರಿಸಿ",
  "chipHint": "ಎಚ್ಚರಿಕೆ ಕಂಡಾಗ ಮಾತ್ರ ಕಾಣಿಸುತ್ತದೆ.",
  "checkChoice": "ಮುಂದುವರಿಯುವ ಮೊದಲು ಬೆಲೆ ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "pageOnly": "ಪುಟ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಲಿಂಕ್ ಮಾಡಿದ ನೀತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ.",
  "accessReason": "ತಾಣದ ಅನುಮತಿಯಿಂದ ಫಾರ್ಮ್‌ಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ. ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಈ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತವೆ. ಲಿಂಕ್ ಮಾಡಿದ ನೀತಿಗಳನ್ನು ಕುಕೀಗಳಿಲ್ಲದೆ ಕೇಳಲಾಗುತ್ತದೆ.",
  "morePopup": "ಹೆಚ್ಚಿನ ಎಚ್ಚರಿಕೆಗಳಿಗಾಗಿ ವಿಸ್ತರಣೆ ನೋಡಿ."
});
  // Hindi and Kannada pending native review.
  Object.assign(UI.en,{pasteError:'Not checked. Paste a complete sentence in readable English text.',pasteScope:'Only the pasted English text was checked. Other terms, layout and selected options were not checked.'});
  Object.assign(UI.hi,{pasteError:'जाँच नहीं हुई। अंग्रेज़ी में एक पूरा, स्पष्ट वाक्य पेस्ट करें।',pasteScope:'केवल पेस्ट किए गए अंग्रेज़ी टेक्स्ट की जाँच हुई। अन्य शर्तें, लेआउट और चुने विकल्प नहीं जाँचे गए।'});
  Object.assign(UI.kn,{pasteError:'ಪರಿಶೀಲಿಸಿಲ್ಲ. ಓದಲು ಸಾಧ್ಯವಿರುವ ಪೂರ್ಣ ಇಂಗ್ಲಿಷ್ ವಾಕ್ಯ ಅಂಟಿಸಿ.',pasteScope:'ಅಂಟಿಸಿದ ಇಂಗ್ಲಿಷ್ ಪಠ್ಯವನ್ನು ಮಾತ್ರ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಇತರ ಷರತ್ತುಗಳು, ವಿನ್ಯಾಸ ಮತ್ತು ಆಯ್ಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ.'});
  // Draft actions pending native review. English uses the detector's original advice.
  const actions={
    contact_access:['संपर्क सूची की अनुमति बंद करें और पूछें कि इसकी ज़रूरत क्यों है।','ಸಂಪರ್ಕ ಪಟ್ಟಿಯ ಅನುಮತಿ ನಿಲ್ಲಿಸಿ ಮತ್ತು ಅದು ಏಕೆ ಬೇಕೆಂದು ಕೇಳಿ.'],
    harassment_recovery:['पूछें कि किस्त में देरी होने पर किससे संपर्क किया जाएगा।','ಕಂತು ತಡವಾದರೆ ಯಾರನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ ಎಂದು ಕೇಳಿ.'],
    data_sale:['देखें कि अपनी जानकारी की बिक्री रोकने का विकल्प कहाँ है।','ನಿಮ್ಮ ಮಾಹಿತಿ ಮಾರಾಟವನ್ನು ತಡೆಯುವ ಆಯ್ಕೆ ಹುಡುಕಿ.'],
    auto_debit:['अगली कटौती की तारीख और भुगतान रोकने का तरीका जाँचें।','ಮುಂದಿನ ಕಡಿತದ ದಿನಾಂಕ ಮತ್ತು ಪಾವತಿ ನಿಲ್ಲಿಸುವ ವಿಧಾನ ಪರಿಶೀಲಿಸಿ.'],
    high_cost:['सभी शुल्क जोड़कर कुल चुकाने वाली रकम पूछें।','ಎಲ್ಲ ಶುಲ್ಕ ಸೇರಿಸಿ ಒಟ್ಟು ಎಷ್ಟು ಪಾವತಿಸಬೇಕು ಎಂದು ಕೇಳಿ.'],
    non_refundable:['भुगतान से पहले पूछें कि रद्द करने पर कितनी रकम वापस मिलेगी।','ಪಾವತಿಸುವ ಮೊದಲು ರದ್ದು ಮಾಡಿದರೆ ಎಷ್ಟು ಹಣ ಹಿಂದಿರುಗುತ್ತದೆ ಎಂದು ಕೇಳಿ.'],
    data_sharing:['देखें कि जानकारी किसे दी जाती है और गैरज़रूरी साझाकरण बंद करें।','ಯಾರಿಗೆ ಮಾಹಿತಿ ನೀಡುತ್ತಾರೆ ಎಂದು ನೋಡಿ, ಅನಗತ್ಯ ಹಂಚಿಕೆ ನಿಲ್ಲಿಸಿ.'],
    sensitive_data:['ज़रूरत और सुरक्षा का तरीका जाने बिना निजी जानकारी न दें।','ಅಗತ್ಯ ಮತ್ತು ಸುರಕ್ಷತೆಯ ಬಗ್ಗೆ ತಿಳಿಯುವವರೆಗೆ ಖಾಸಗಿ ಮಾಹಿತಿ ನೀಡಬೇಡಿ.'],
    perpetual_license:['अपलोड से पहले पूछें कि हटाने के बाद भी सामग्री का उपयोग होगा या नहीं।','ಅಪ್‌ಲೋಡ್ ಮಾಡುವ ಮೊದಲು ಅಳಿಸಿದ ನಂತರವೂ ವಿಷಯ ಬಳಸುತ್ತಾರೆಯೇ ಎಂದು ಕೇಳಿ.'],
    unilateral_changes:['पूछें कि बदली हुई शर्तों की सूचना कैसे मिलेगी।','ಬದಲಾದ ಷರತ್ತುಗಳ ಸೂಚನೆ ಹೇಗೆ ಸಿಗುತ್ತದೆ ಎಂದು ಕೇಳಿ.'],
    cancellation_obstruction:['शुरू करने से पहले रद्द करने का तरीका और समय सीमा ढूँढें।','ಆರಂಭಿಸುವ ಮೊದಲು ರದ್ದು ಮಾಡುವ ವಿಧಾನ ಮತ್ತು ಗಡುವು ಹುಡುಕಿ.'],
    arbitration_waiver:['पूछें कि विवाद कहाँ सुलझेगा और खर्च कौन देगा।','ವಿವಾದ ಎಲ್ಲಿ ಬಗೆಹರಿಯುತ್ತದೆ ಮತ್ತು ವೆಚ್ಚ ಯಾರು ಭರಿಸುತ್ತಾರೆ ಎಂದು ಕೇಳಿ.'],
    tracking_retention:['देखें कि जानकारी कब मिटेगी और ट्रैकिंग कैसे बंद होगी।','ಮಾಹಿತಿ ಯಾವಾಗ ಅಳಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ಹೇಗೆ ನಿಲ್ಲಿಸಬಹುದು ಎಂದು ನೋಡಿ.'],
    liability_waiver:['पूछें कि गलती होने पर नुकसान की भरपाई कौन करेगा।','ತಪ್ಪಾದರೆ ನಷ್ಟವನ್ನು ಯಾರು ಭರಿಸುತ್ತಾರೆ ಎಂದು ಕೇಳಿ.'],
    consent_override:['आगे बढ़ने से पहले जाँचें कि किस कदम को सहमति माना जाएगा।','ಮುಂದುವರಿಯುವ ಮೊದಲು ಯಾವ ಕ್ರಮವನ್ನು ಒಪ್ಪಿಗೆ ಎಂದು ಪರಿಗಣಿಸುತ್ತಾರೆ ಎಂದು ನೋಡಿ.']
  };
  function action(lang,id,fallback){
    return actions[id]?.[{hi:0,kn:1}[lang]] || fallback || t(lang,'tip');
  }
  Object.assign(UI.en,{offlineReady:'Offline copy ready.',offlinePending:'Offline copy not confirmed.',offlineFile:'This file works offline. Open the hosted version to install.',offlineUnavailable:'Offline installation unavailable. Use the standalone HTML file.',installMenu:'Use the browser menu to install or add to your home screen where supported.'});
  Object.assign(UI.hi,{offlineReady:'ऑफ़लाइन प्रति तैयार है।',offlinePending:'ऑफ़लाइन प्रति की पुष्टि नहीं हुई।',offlineFile:'यह फ़ाइल ऑफ़लाइन चलती है। इंस्टॉल करने के लिए वेबसाइट खोलें।',offlineUnavailable:'ऑफ़लाइन इंस्टॉल नहीं हो सका। अलग HTML फ़ाइल इस्तेमाल करें।',installMenu:'यदि विकल्प उपलब्ध हो तो ब्राउज़र मेन्यू से इंस्टॉल करें या होम स्क्रीन पर जोड़ें।'});
  Object.assign(UI.kn,{offlineReady:'ಆಫ್‌ಲೈನ್ ಪ್ರತಿ ಸಿದ್ಧವಾಗಿದೆ.',offlinePending:'ಆಫ್‌ಲೈನ್ ಪ್ರತಿ ಖಚಿತವಾಗಿಲ್ಲ.',offlineFile:'ಈ ಕಡತ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ. ಸ್ಥಾಪಿಸಲು ವೆಬ್‌ಸೈಟ್ ತೆರೆಯಿರಿ.',offlineUnavailable:'ಆಫ್‌ಲೈನ್ ಸ್ಥಾಪನೆ ಲಭ್ಯವಿಲ್ಲ. ಪ್ರತ್ಯೇಕ HTML ಕಡತ ಬಳಸಿ.',installMenu:'ಲಭ್ಯವಿದ್ದರೆ ಬ್ರೌಸರ್ ಮೆನುವಿನಿಂದ ಸ್ಥಾಪಿಸಿ ಅಥವಾ ಮುಖಪುಟಕ್ಕೆ ಸೇರಿಸಿ.'});
  const norm = (l) => (LANGS[l] ? l : 'en');
  function t(lang, key) { lang = norm(lang); return (UI[lang] && UI[lang][key]) || UI.en[key] || key; }
  function category(lang, id, fallback) {
    const c = CATEGORY[norm(lang)] && CATEGORY[norm(lang)][id];
    return c ? { label: c[0], plain: c[1] } : { label: fallback && fallback.label, plain: fallback && fallback.plain };
  }
  function domTitle(lang, type, fallback) { return (DOM_TITLE[norm(lang)] && DOM_TITLE[norm(lang)][type]) || fallback; }
  function domText(lang, type, fallback) { return (DOM_TEXT[norm(lang)] && DOM_TEXT[norm(lang)][type]) || fallback; }
  function grade(lang, key) {
    const k = 'grade' + key.charAt(0).toUpperCase() + key.slice(1);
    return t(lang, k);
  }
  // A conservative input check, not a language classifier.
  function readableEnglish(text){
      const words=text.match(/[a-z]{2,}/gi)||[];
      const receipt=(/\b(?:tax|gst)\s+\p{Sc}\d+\.\d{2}\b/iu.test(text)&&
         (text.match(/\p{Sc}\d+\.\d{2}\b/gu)||[]).length>=3)||(/\b(?:sub[ -]?total|tax|gst|discount|cash|change)\b/i.test(text)&&
         /\btotal\b/i.test(text)&&(text.match(/\b\d+[.,]\d{2}\b/g)||[]).length>=2);
      return text.trim().length>=12 && !(/[^\x00-\x7f]/u.test(text.replace(/[^\p{L}\p{M}]/gu,'')) || words.length<3 ||
         !receipt&&!/\b(the|a|an|your?|our|we|this|will|is|are|to|for|and|can|cannot|may|no|not|fee|fees|payment|charge|charged|renewal|subscription|cancel|monthly|annually|access|data)\b/i.test(text));
  }
  function detectLang() {
    const n = (typeof navigator !== 'undefined' && (navigator.language || '')).slice(0, 2).toLowerCase();
    return LANGS[n] ? n : 'en';
  }

  return { LANGS, UI, t, category, action, domTitle, domText, grade, detectLang, readableEnglish };
});
