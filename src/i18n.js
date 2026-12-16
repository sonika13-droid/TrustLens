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
      guardTitle: 'सहमत होने से पहले…', guardBody: 'TrustLens को इस पेज पर गंभीर जोखिम मिले:', guardBack: 'वापस जाएँ', guardGo: 'ठीक है, आगे बढ़ें', guardMore: 'और {n} अन्य',
      caveat: 'यह जाँचकर्ता जाने-पहचाने जोखिम भरे शब्दों को पहचानता है और अलग शब्दों में लिखी धाराएँ चूक सकता है। कोई चेतावनी न होने का मतलब सुरक्षित होना नहीं है — मुख्य शर्तें खुद पढ़ें।',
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

  const norm = (l) => (LANGS[l] ? l : 'en');
  function t(lang, key) { lang = norm(lang); return (UI[lang] && UI[lang][key]) || UI.en[key] || key; }
  function category(lang, id, fallback) {
    const c = CATEGORY[norm(lang)] && CATEGORY[norm(lang)][id];
    return c ? { label: c[0], plain: c[1] } : { label: fallback && fallback.label, plain: fallback && fallback.plain };
  }
  function domTitle(lang, type, fallback) { return (DOM_TITLE[norm(lang)] && DOM_TITLE[norm(lang)][type]) || fallback; }
  function grade(lang, key) {
    const k = 'grade' + key.charAt(0).toUpperCase() + key.slice(1);
    return t(lang, k);
  }
  function detectLang() {
    const n = (typeof navigator !== 'undefined' && (navigator.language || '')).slice(0, 2).toLowerCase();
    return LANGS[n] ? n : 'en';
  }

  return { LANGS, UI, t, category, domTitle, grade, detectLang };
});
