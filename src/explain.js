/*
 * TrustLens explain — plain-language explanations, risk summary and read-aloud text.
 * Everything is written for a normal reader (short sentences, no jargon): WHAT is happening,
 * WHAT COULD HAPPEN to you, and WHAT YOU CAN DO.
 *
 * NOTE: Hindi and Kannada were drafted by an AI assistant and still need native-speaker review.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./i18n.js'));
  else root.TrustLensExplain = factory(root.TrustLensI18n);
})(typeof self !== 'undefined' ? self : this, function (I18n) {
  'use strict';

  // ---- one entry per dark-pattern type: [what, risk, do] ---------------------------------------
  const DOM = {
    en: {
      urgency: ['The page is trying to rush you.', 'You may agree to something before you have time to think.', 'Stop and take a few minutes. Real offers do not vanish in minutes.'],
      scarcity: ['It says only a few are left.', 'Fear of missing out can make you buy or sign in a hurry.', 'Compare other sellers. Do not rush.'],
      social_pressure: ['It says many people are looking at this right now.', 'Such numbers are often fake and made to push you.', 'Ignore the numbers and decide on your own.'],
      countdown: ['A clock is counting down to push you.', 'A fake deadline makes you decide too fast.', 'Reload the page. If the clock starts again, it is fake.'],
      fake_timer: ['This clock is fake. It restarts or never moves.', 'You are being pressured by a deadline that does not exist.', 'Ignore it. You have as much time as you need.'],
      prechecked: ['A box is already ticked for you.', 'You may pay for extras like insurance, or give permissions, without knowing.', 'Untick anything you do not want before you continue.'],
      bundled_consent: ['One tick says yes to many things together.', 'You may allow marketing calls and data sharing just to get the service.', 'Read what the tick covers. Agree only to what you need.'],
      confirmshaming: ['The "no" button is worded to make you feel bad.', 'You may click "yes" only to avoid feeling guilty.', 'Saying no is fine. Ignore the guilt words.'],
      hidden_optout: ['The "no" option is hard to see.', 'You may miss it and accept something you did not want.', 'Look for tiny or faded text. That is your way out.'],
      lopsided_choice: ['"Yes" is a big button. "No" is a small link.', 'You may click the big button without noticing you had a choice.', 'Look for the small "no" option before you click.'],
      cookie_no_reject: ['Accepting cookies is easy but refusing is not offered.', 'Your visits may be tracked.', 'Look for "Manage settings" and switch off what you do not need.'],
      fine_print: ['Costs or rules are written in tiny or faint letters.', 'You may pay fees or get trapped without seeing it.', 'Zoom in and read it before you agree.'],
      auto_debit: ['The company can take money from your account on its own.', 'Money can be taken again and again, even after you forget.', 'Do not allow auto-debit if you can pay by hand. Turn on bank alerts.'],
      trial_trap: ['A "free" trial that turns into a paid plan on its own.', 'You get charged when the trial ends.', 'Set a reminder to cancel before the trial ends.'],
      permission_request: ['The app wants to read your contacts, messages or call history.', 'Some loan apps message your family and friends to shame you into paying.', 'Say NO to these permissions. A real lender does not need them.'],
    },
    hi: {
      urgency: ['यह पेज आपको जल्दबाज़ी में डाल रहा है।', 'सोचने का समय मिलने से पहले आप किसी बात पर हामी भर सकते हैं।', 'रुकिए और कुछ मिनट सोचिए। असली ऑफ़र मिनटों में ख़त्म नहीं होते।'],
      scarcity: ['यह कहता है कि बस कुछ ही बचे हैं।', 'छूट जाने का डर आपसे जल्दी में ख़रीदारी या साइन-अप करवा सकता है।', 'दूसरे विक्रेताओं से तुलना करें। जल्दी न करें।'],
      social_pressure: ['यह कहता है कि अभी बहुत लोग इसे देख रहे हैं।', 'ऐसे आँकड़े अक्सर नकली होते हैं और दबाव बनाने के लिए होते हैं।', 'आँकड़ों को अनदेखा करें और अपने हिसाब से तय करें।'],
      countdown: ['आपको दबाव में लाने के लिए एक घड़ी उलटी गिनती कर रही है।', 'नकली समय-सीमा आपसे जल्दबाज़ी में फ़ैसला करवाती है।', 'पेज दोबारा खोलें। अगर घड़ी फिर से शुरू हो जाए तो वह नकली है।'],
      fake_timer: ['यह घड़ी नकली है। यह दोबारा शुरू हो जाती है या चलती ही नहीं।', 'आप पर ऐसी समय-सीमा का दबाव है जो असल में है ही नहीं।', 'इसे अनदेखा करें। आपके पास जितना चाहें उतना समय है।'],
      prechecked: ['एक डिब्बा आपके लिए पहले से टिक किया हुआ है।', 'आप बिना जाने बीमा जैसे अतिरिक्त पैसे दे सकते हैं या अनुमति दे सकते हैं।', 'आगे बढ़ने से पहले जो नहीं चाहिए उसका टिक हटा दें।'],
      bundled_consent: ['एक टिक कई बातों पर एक साथ हाँ कह देता है।', 'सेवा पाने के लिए आप मार्केटिंग कॉल और डेटा साझा करने की भी इजाज़त दे सकते हैं।', 'देखें कि टिक किन बातों के लिए है। सिर्फ़ उतनी ही बातों पर सहमत हों जितनी ज़रूरी हैं।'],
      confirmshaming: ['"ना" का बटन ऐसे लिखा है कि आपको बुरा लगे।', 'शर्मिंदगी से बचने के लिए आप "हाँ" दबा सकते हैं।', 'ना कहना बिल्कुल ठीक है। अपराधबोध वाले शब्दों को अनदेखा करें।'],
      hidden_optout: ['"ना" कहने का विकल्प मुश्किल से दिखता है।', 'आप उसे चूककर ऐसी चीज़ मान सकते हैं जो आप नहीं चाहते थे।', 'बहुत छोटे या फीके अक्षर ढूँढें। वही आपका रास्ता है।'],
      lopsided_choice: ['"हाँ" बड़ा बटन है और "ना" छोटा लिंक।', 'आप बिना ध्यान दिए बड़ा बटन दबा सकते हैं।', 'दबाने से पहले छोटा "ना" विकल्प ढूँढें।'],
      cookie_no_reject: ['कुकी स्वीकार करना आसान है, पर मना करने का विकल्प नहीं दिया गया।', 'आपके देखे गए पेजों पर नज़र रखी जा सकती है।', '"सेटिंग्स प्रबंधित करें" ढूँढें और जो ज़रूरी नहीं उसे बंद करें।'],
      fine_print: ['ख़र्च या नियम बहुत छोटे या फीके अक्षरों में लिखे हैं।', 'आप बिना देखे शुल्क दे सकते हैं या फँस सकते हैं।', 'ज़ूम करके पढ़ें, फिर सहमत हों।'],
      auto_debit: ['कंपनी आपके खाते से अपने-आप पैसे काट सकती है।', 'पैसे बार-बार कट सकते हैं, आपके भूल जाने के बाद भी।', 'हाथ से भुगतान कर सकते हों तो ऑटो-डेबिट की अनुमति न दें। बैंक अलर्ट चालू रखें।'],
      trial_trap: ['एक "मुफ़्त" ट्रायल जो अपने-आप पेड प्लान बन जाता है।', 'ट्रायल ख़त्म होते ही आपके पैसे कट जाते हैं।', 'ट्रायल ख़त्म होने से पहले रद्द करने का रिमाइंडर लगा लें।'],
      permission_request: ['ऐप आपके संपर्क, संदेश या कॉल हिस्ट्री पढ़ना चाहता है।', 'कुछ लोन ऐप आपके परिवार और दोस्तों को संदेश भेजकर आपको शर्मिंदा करके पैसे वसूलते हैं।', 'इन अनुमतियों को "ना" कहें। असली कर्ज़दाता को इनकी ज़रूरत नहीं होती।'],
    },
    kn: {
      urgency: ['ಈ ಪುಟ ನಿಮ್ಮನ್ನು ಆತುರಪಡಿಸುತ್ತಿದೆ.', 'ಯೋಚಿಸಲು ಸಮಯ ಸಿಗುವ ಮೊದಲೇ ನೀವು ಒಪ್ಪಿಕೊಳ್ಳಬಹುದು.', 'ನಿಲ್ಲಿ, ಕೆಲವು ನಿಮಿಷ ಯೋಚಿಸಿ. ನಿಜವಾದ ಆಫರ್‌ಗಳು ನಿಮಿಷಗಳಲ್ಲಿ ಮಾಯವಾಗುವುದಿಲ್ಲ.'],
      scarcity: ['ಕೆಲವೇ ಉಳಿದಿವೆ ಎಂದು ಹೇಳುತ್ತದೆ.', 'ಕಳೆದುಕೊಳ್ಳುವ ಭಯ ನಿಮ್ಮನ್ನು ಆತುರದಲ್ಲಿ ಖರೀದಿಸಲು ಅಥವಾ ಸಹಿ ಮಾಡಲು ಪ್ರೇರೇಪಿಸಬಹುದು.', 'ಬೇರೆ ಮಾರಾಟಗಾರರೊಂದಿಗೆ ಹೋಲಿಸಿ. ಆತುರ ಬೇಡ.'],
      social_pressure: ['ಈಗ ಅನೇಕರು ಇದನ್ನು ನೋಡುತ್ತಿದ್ದಾರೆ ಎಂದು ಹೇಳುತ್ತದೆ.', 'ಇಂತಹ ಸಂಖ್ಯೆಗಳು ಹೆಚ್ಚಾಗಿ ನಕಲಿ; ನಿಮ್ಮ ಮೇಲೆ ಒತ್ತಡ ಹಾಕಲು ಇರುತ್ತವೆ.', 'ಸಂಖ್ಯೆಗಳನ್ನು ಕಡೆಗಣಿಸಿ, ನಿಮ್ಮದೇ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಿ.'],
      countdown: ['ನಿಮ್ಮ ಮೇಲೆ ಒತ್ತಡ ಹಾಕಲು ಗಡಿಯಾರ ಎಣಿಸುತ್ತಿದೆ.', 'ನಕಲಿ ಗಡುವು ನಿಮ್ಮನ್ನು ಬೇಗ ನಿರ್ಧರಿಸುವಂತೆ ಮಾಡುತ್ತದೆ.', 'ಪುಟವನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ. ಗಡಿಯಾರ ಮತ್ತೆ ಮೊದಲಿನಿಂದ ಶುರುವಾದರೆ ಅದು ನಕಲಿ.'],
      fake_timer: ['ಈ ಗಡಿಯಾರ ನಕಲಿ. ಇದು ಮತ್ತೆ ಶುರುವಾಗುತ್ತದೆ ಅಥವಾ ಚಲಿಸುವುದೇ ಇಲ್ಲ.', 'ಇಲ್ಲದ ಗಡುವಿನ ಮೂಲಕ ನಿಮ್ಮ ಮೇಲೆ ಒತ್ತಡ ಹಾಕಲಾಗುತ್ತಿದೆ.', 'ಇದನ್ನು ಕಡೆಗಣಿಸಿ. ನಿಮಗೆ ಬೇಕಾದಷ್ಟು ಸಮಯ ಇದೆ.'],
      prechecked: ['ಒಂದು ಪೆಟ್ಟಿಗೆ ನಿಮಗಾಗಿ ಮೊದಲೇ ಟಿಕ್ ಆಗಿದೆ.', 'ನಿಮಗೆ ತಿಳಿಯದೆ ವಿಮೆಯಂತಹ ಹೆಚ್ಚುವರಿ ಹಣ ಪಾವತಿಸಬಹುದು ಅಥವಾ ಅನುಮತಿ ನೀಡಬಹುದು.', 'ಮುಂದುವರಿಯುವ ಮೊದಲು ನಿಮಗೆ ಬೇಡದ್ದರ ಟಿಕ್ ತೆಗೆಯಿರಿ.'],
      bundled_consent: ['ಒಂದೇ ಟಿಕ್ ಹಲವು ವಿಷಯಗಳಿಗೆ ಒಟ್ಟಿಗೆ ಒಪ್ಪಿಗೆ ನೀಡುತ್ತದೆ.', 'ಸೇವೆ ಪಡೆಯಲು ಮಾರ್ಕೆಟಿಂಗ್ ಕರೆಗಳು ಮತ್ತು ಡೇಟಾ ಹಂಚಿಕೆಗೂ ನೀವು ಅನುಮತಿ ನೀಡಬಹುದು.', 'ಟಿಕ್ ಯಾವುದನ್ನು ಒಳಗೊಂಡಿದೆ ಎಂದು ಓದಿ. ಬೇಕಾದದ್ದಕ್ಕೆ ಮಾತ್ರ ಒಪ್ಪಿ.'],
      confirmshaming: ['"ಬೇಡ" ಬಟನ್ ನಿಮಗೆ ಬೇಸರವಾಗುವಂತೆ ಬರೆಯಲಾಗಿದೆ.', 'ತಪ್ಪಿತಸ್ಥ ಭಾವನೆ ತಪ್ಪಿಸಲು ನೀವು "ಹೌದು" ಒತ್ತಬಹುದು.', 'ಬೇಡ ಎನ್ನುವುದು ಸರಿಯೇ. ಮುಜುಗರದ ಪದಗಳನ್ನು ಕಡೆಗಣಿಸಿ.'],
      hidden_optout: ['"ಬೇಡ" ಎನ್ನುವ ಆಯ್ಕೆ ಕಷ್ಟದಿಂದ ಕಾಣುತ್ತದೆ.', 'ನೀವು ಅದನ್ನು ಗಮನಿಸದೆ ಬೇಡದ್ದಕ್ಕೆ ಒಪ್ಪಬಹುದು.', 'ಬಹಳ ಚಿಕ್ಕ ಅಥವಾ ಮಸುಕಾದ ಅಕ್ಷರಗಳನ್ನು ಹುಡುಕಿ. ಅದೇ ನಿಮ್ಮ ದಾರಿ.'],
      lopsided_choice: ['"ಹೌದು" ದೊಡ್ಡ ಬಟನ್, "ಬೇಡ" ಚಿಕ್ಕ ಲಿಂಕ್.', 'ಆಯ್ಕೆ ಇದೆ ಎಂದು ಗಮನಿಸದೆ ದೊಡ್ಡ ಬಟನ್ ಒತ್ತಬಹುದು.', 'ಒತ್ತುವ ಮೊದಲು ಚಿಕ್ಕ "ಬೇಡ" ಆಯ್ಕೆ ಹುಡುಕಿ.'],
      cookie_no_reject: ['ಕುಕೀ ಒಪ್ಪುವುದು ಸುಲಭ, ಆದರೆ ನಿರಾಕರಿಸುವ ಆಯ್ಕೆ ಕೊಟ್ಟಿಲ್ಲ.', 'ನೀವು ನೋಡುವ ಪುಟಗಳನ್ನು ಹಿಂಬಾಲಿಸಬಹುದು.', '"ಸೆಟ್ಟಿಂಗ್‌ಗಳು" ಹುಡುಕಿ, ಬೇಡದ್ದನ್ನು ಆಫ್ ಮಾಡಿ.'],
      fine_print: ['ವೆಚ್ಚ ಅಥವಾ ನಿಯಮಗಳನ್ನು ಬಹಳ ಚಿಕ್ಕ ಅಥವಾ ಮಸುಕಾದ ಅಕ್ಷರಗಳಲ್ಲಿ ಬರೆಯಲಾಗಿದೆ.', 'ನೀವು ನೋಡದೆ ಶುಲ್ಕ ಕೊಡಬಹುದು ಅಥವಾ ಸಿಕ್ಕಿಹಾಕಿಕೊಳ್ಳಬಹುದು.', 'ಜೂಮ್ ಮಾಡಿ ಓದಿ, ನಂತರ ಒಪ್ಪಿ.'],
      auto_debit: ['ಕಂಪನಿ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ತಾನೇ ಹಣ ತೆಗೆಯಬಹುದು.', 'ನೀವು ಮರೆತ ಮೇಲೂ ಹಣ ಮತ್ತೆ ಮತ್ತೆ ಕಡಿತವಾಗಬಹುದು.', 'ಕೈಯಾರೆ ಪಾವತಿಸಲು ಸಾಧ್ಯವಿದ್ದರೆ ಆಟೋ-ಡೆಬಿಟ್‌ಗೆ ಅನುಮತಿ ಕೊಡಬೇಡಿ. ಬ್ಯಾಂಕ್ ಅಲರ್ಟ್ ಆನ್ ಮಾಡಿ.'],
      trial_trap: ['"ಉಚಿತ" ಟ್ರಯಲ್ ತಾನಾಗಿ ಪಾವತಿ ಯೋಜನೆಯಾಗುತ್ತದೆ.', 'ಟ್ರಯಲ್ ಮುಗಿದಾಗ ನಿಮ್ಮಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.', 'ಟ್ರಯಲ್ ಮುಗಿಯುವ ಮೊದಲು ರದ್ದು ಮಾಡಲು ರಿಮೈಂಡರ್ ಇಡಿ.'],
      permission_request: ['ಆ್ಯಪ್ ನಿಮ್ಮ ಸಂಪರ್ಕಗಳು, ಸಂದೇಶಗಳು ಅಥವಾ ಕರೆ ಇತಿಹಾಸ ಓದಲು ಬಯಸುತ್ತದೆ.', 'ಕೆಲವು ಸಾಲ ಆ್ಯಪ್‌ಗಳು ನಿಮ್ಮ ಕುಟುಂಬ ಮತ್ತು ಸ್ನೇಹಿತರಿಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ ಮುಜುಗರ ಉಂಟುಮಾಡಿ ಹಣ ವಸೂಲಿ ಮಾಡುತ್ತವೆ.', 'ಈ ಅನುಮತಿಗಳಿಗೆ "ಬೇಡ" ಎನ್ನಿ. ನಿಜವಾದ ಸಾಲದಾತರಿಗೆ ಇವು ಬೇಕಾಗಿಲ್ಲ.'],
    },
  };

  // ---- policy categories: what could happen --------------------------------------------------------
  const CAT_RISK = {
    en: {
      contact_access: 'Your friends and family may get messages about you.',
      harassment_recovery: 'You may be shamed or pressured in front of family and your workplace.',
      data_sale: 'Your phone number and details may be sold, bringing spam or scam calls.',
      auto_debit: 'Money can be taken from your account again and again.',
      high_cost: 'You may end up repaying much more than you borrowed.',
      non_refundable: 'You may lose the money you paid, even if things go wrong.',
      data_sharing: 'Companies you never heard of may get your details.',
      sensitive_data: 'Your ID, health or bank details could be misused or leaked.',
      perpetual_license: 'They can use your photos or content forever, without paying you.',
      unilateral_changes: 'Rules and fees can change without telling you.',
      cancellation_obstruction: 'It may be hard or slow to quit, so you keep paying.',
      arbitration_waiver: 'You may lose the right to go to court or join a group case.',
      tracking_retention: 'Your activity can be followed and your data kept even after you leave.',
      liability_waiver: 'If they cause you harm, you may not be able to ask for compensation.',
      consent_override: 'Just using the service counts as "yes" to everything, even future changes.',
    },
    hi: {
      contact_access: 'आपके दोस्तों और परिवार को आपके बारे में संदेश जा सकते हैं।',
      harassment_recovery: 'परिवार और आपके कार्यस्थल के सामने आपको शर्मिंदा या परेशान किया जा सकता है।',
      data_sale: 'आपका फ़ोन नंबर और जानकारी बेची जा सकती है, जिससे स्पैम या ठगी के कॉल आ सकते हैं।',
      auto_debit: 'आपके खाते से बार-बार पैसे कट सकते हैं।',
      high_cost: 'आप जितना उधार लेते हैं, उससे कहीं ज़्यादा लौटाना पड़ सकता है।',
      non_refundable: 'चीज़ें बिगड़ने पर भी आपका दिया पैसा वापस नहीं मिल सकता।',
      data_sharing: 'ऐसी कंपनियों को आपकी जानकारी मिल सकती है जिनका आपने नाम भी नहीं सुना।',
      sensitive_data: 'आपके पहचान-पत्र, सेहत या बैंक की जानकारी का ग़लत इस्तेमाल या लीक हो सकता है।',
      perpetual_license: 'वे आपकी फ़ोटो या सामग्री हमेशा के लिए, बिना पैसे दिए इस्तेमाल कर सकते हैं।',
      unilateral_changes: 'नियम और शुल्क आपको बताए बिना बदले जा सकते हैं।',
      cancellation_obstruction: 'छोड़ना मुश्किल या धीमा हो सकता है, इसलिए पैसे कटते रहते हैं।',
      arbitration_waiver: 'आप अदालत जाने या सामूहिक मामले में शामिल होने का अधिकार खो सकते हैं।',
      tracking_retention: 'आपकी गतिविधि पर नज़र रखी जा सकती है और छोड़ने के बाद भी डेटा रखा जा सकता है।',
      liability_waiver: 'अगर वे आपको नुकसान पहुँचाएँ, तो आप मुआवज़ा माँग नहीं पाएँगे।',
      consent_override: 'सेवा इस्तेमाल करना ही हर बात पर "हाँ" माना जाता है, भविष्य के बदलावों पर भी।',
    },
    kn: {
      contact_access: 'ನಿಮ್ಮ ಸ್ನೇಹಿತರು ಮತ್ತು ಕುಟುಂಬದವರಿಗೆ ನಿಮ್ಮ ಬಗ್ಗೆ ಸಂದೇಶ ಹೋಗಬಹುದು.',
      harassment_recovery: 'ಕುಟುಂಬ ಮತ್ತು ನಿಮ್ಮ ಕೆಲಸದ ಸ್ಥಳದ ಮುಂದೆ ನಿಮಗೆ ಮುಜುಗರ ಅಥವಾ ಒತ್ತಡ ಉಂಟುಮಾಡಬಹುದು.',
      data_sale: 'ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ವಿವರಗಳು ಮಾರಾಟವಾಗಿ ಸ್ಪ್ಯಾಮ್ ಅಥವಾ ವಂಚನೆಯ ಕರೆಗಳು ಬರಬಹುದು.',
      auto_debit: 'ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಮತ್ತೆ ಮತ್ತೆ ಹಣ ಕಡಿತವಾಗಬಹುದು.',
      high_cost: 'ನೀವು ಪಡೆದದ್ದಕ್ಕಿಂತ ಹೆಚ್ಚು ಹಣವನ್ನು ಮರುಪಾವತಿಸಬೇಕಾಗಬಹುದು.',
      non_refundable: 'ಏನೇ ತಪ್ಪಾದರೂ ನೀವು ಕೊಟ್ಟ ಹಣ ವಾಪಸ್ ಸಿಗದಿರಬಹುದು.',
      data_sharing: 'ನೀವು ಹೆಸರೂ ಕೇಳದ ಕಂಪನಿಗಳಿಗೆ ನಿಮ್ಮ ವಿವರಗಳು ಸಿಗಬಹುದು.',
      sensitive_data: 'ನಿಮ್ಮ ಗುರುತಿನ ಚೀಟಿ, ಆರೋಗ್ಯ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳು ದುರ್ಬಳಕೆ ಅಥವಾ ಸೋರಿಕೆಯಾಗಬಹುದು.',
      perpetual_license: 'ಅವರು ನಿಮ್ಮ ಫೋಟೋ ಅಥವಾ ವಿಷಯವನ್ನು ಹಣ ಕೊಡದೆ ಶಾಶ್ವತವಾಗಿ ಬಳಸಬಹುದು.',
      unilateral_changes: 'ನಿಮಗೆ ಹೇಳದೆ ನಿಯಮ ಮತ್ತು ಶುಲ್ಕಗಳು ಬದಲಾಗಬಹುದು.',
      cancellation_obstruction: 'ಬಿಡುವುದು ಕಷ್ಟ ಅಥವಾ ನಿಧಾನ, ಆದ್ದರಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತಲೇ ಇರುತ್ತದೆ.',
      arbitration_waiver: 'ನ್ಯಾಯಾಲಯಕ್ಕೆ ಹೋಗುವ ಅಥವಾ ಗುಂಪು ಪ್ರಕರಣದಲ್ಲಿ ಸೇರುವ ಹಕ್ಕನ್ನು ನೀವು ಕಳೆದುಕೊಳ್ಳಬಹುದು.',
      tracking_retention: 'ನಿಮ್ಮ ಚಟುವಟಿಕೆಯನ್ನು ಹಿಂಬಾಲಿಸಬಹುದು ಮತ್ತು ನೀವು ಹೊರಟ ಮೇಲೂ ಡೇಟಾ ಇಟ್ಟುಕೊಳ್ಳಬಹುದು.',
      liability_waiver: 'ಅವರು ನಿಮಗೆ ಹಾನಿ ಮಾಡಿದರೂ ನೀವು ಪರಿಹಾರ ಕೇಳಲಾಗದಿರಬಹುದು.',
      consent_override: 'ಸೇವೆ ಬಳಸುವುದೇ ಎಲ್ಲದಕ್ಕೂ "ಹೌದು" ಎಂದು ಪರಿಗಣಿಸಲ್ಪಡುತ್ತದೆ, ಭವಿಷ್ಯದ ಬದಲಾವಣೆಗಳಿಗೂ.',
    },
  };

  // ---- generic UI strings for the explanation views ------------------------------------------------
  const U = {
    en: {
      scoreLine: 'Risk score {s} out of 100.', serious: 'serious', medium: 'medium', minor: 'minor',
      warningsHere: 'Warnings on this page', readAll: 'Read summary aloud', stop: 'Stop', listen: 'Listen',
      details: 'Details', hide: 'Hide', show: 'Show', mainProblems: 'Main problems:', couldHappen: 'What could happen to you', whatToDo: 'What you can do',
      simpleWords: 'In simple words', howScore: 'How the score is worked out', tricks: 'Tricks on the page', finePrint: 'Fine print (terms & policies)',
      notReadYet: 'not read yet', legend: '0–24 low · 25–49 be careful · 50–74 risky · 75–100 very risky',
      noVoice: 'No {lang} voice found on this device. Add one in your system speech settings.', moreBelow: '+{n} more below — scroll or open the full list',
      allWarnings: 'All warnings', readIn: 'Read aloud in', noneFound: 'No warning signs found on this page. Still read the important terms before you agree.',
      outOf: 'out of 100', totalWarn: '{n} warnings', helplineTip: 'If you were cheated, call 1915 (consumer helpline) or 1930 (cyber fraud).',
      warningsWord: 'warnings', nearby: 'on this page',
    },
    hi: {
      scoreLine: 'जोखिम स्कोर 100 में से {s}।', serious: 'गंभीर', medium: 'मध्यम', minor: 'हल्का',
      warningsHere: 'इस पेज की चेतावनियाँ', readAll: 'सारांश सुनें', stop: 'रोकें', listen: 'सुनें',
      details: 'ब्यौरा', hide: 'छिपाएँ', show: 'दिखाएँ', mainProblems: 'मुख्य समस्याएँ:', couldHappen: 'आपके साथ क्या हो सकता है', whatToDo: 'आप क्या कर सकते हैं',
      simpleWords: 'आसान शब्दों में', howScore: 'स्कोर कैसे बनता है', tricks: 'पेज पर चालाकियाँ', finePrint: 'छोटे अक्षरों की शर्तें और नीतियाँ',
      notReadYet: 'अभी पढ़ा नहीं गया', legend: '0–24 कम · 25–49 सावधान · 50–74 जोखिम भरा · 75–100 बहुत जोखिम भरा',
      noVoice: 'इस डिवाइस पर {lang} आवाज़ नहीं मिली। सिस्टम की स्पीच सेटिंग में जोड़ें।', moreBelow: 'नीचे +{n} और — स्क्रॉल करें या पूरी सूची खोलें',
      allWarnings: 'सभी चेतावनियाँ', readIn: 'इस भाषा में सुनें', noneFound: 'इस पेज पर कोई चेतावनी नहीं मिली। फिर भी सहमत होने से पहले ज़रूरी शर्तें पढ़ें।',
      outOf: '100 में से', totalWarn: '{n} चेतावनियाँ', helplineTip: 'अगर आपके साथ धोखा हुआ है तो 1915 (उपभोक्ता हेल्पलाइन) या 1930 (साइबर धोखाधड़ी) पर कॉल करें।',
      warningsWord: 'चेतावनियाँ', nearby: 'इस पेज पर',
    },
    kn: {
      scoreLine: 'ಅಪಾಯ ಅಂಕ 100 ರಲ್ಲಿ {s}.', serious: 'ಗಂಭೀರ', medium: 'ಮಧ್ಯಮ', minor: 'ಸಣ್ಣ',
      warningsHere: 'ಈ ಪುಟದ ಎಚ್ಚರಿಕೆಗಳು', readAll: 'ಸಾರಾಂಶ ಕೇಳಿ', stop: 'ನಿಲ್ಲಿಸಿ', listen: 'ಕೇಳಿ',
      details: 'ವಿವರ', hide: 'ಮರೆಮಾಡಿ', show: 'ತೋರಿಸಿ', mainProblems: 'ಮುಖ್ಯ ಸಮಸ್ಯೆಗಳು:', couldHappen: 'ನಿಮಗೆ ಏನಾಗಬಹುದು', whatToDo: 'ನೀವು ಏನು ಮಾಡಬಹುದು',
      simpleWords: 'ಸರಳ ಮಾತುಗಳಲ್ಲಿ', howScore: 'ಅಂಕ ಹೇಗೆ ಬರುತ್ತದೆ', tricks: 'ಪುಟದಲ್ಲಿನ ಚಾಲಾಕಿ ತಂತ್ರಗಳು', finePrint: 'ಚಿಕ್ಕ ಅಕ್ಷರದ ಷರತ್ತುಗಳು ಮತ್ತು ನೀತಿಗಳು',
      notReadYet: 'ಇನ್ನೂ ಓದಿಲ್ಲ', legend: '0–24 ಕಡಿಮೆ · 25–49 ಜಾಗರೂಕರಾಗಿ · 50–74 ಅಪಾಯಕಾರಿ · 75–100 ಅತ್ಯಂತ ಅಪಾಯಕಾರಿ',
      noVoice: 'ಈ ಸಾಧನದಲ್ಲಿ {lang} ಧ್ವನಿ ಸಿಗಲಿಲ್ಲ. ಸಿಸ್ಟಮ್ ಸ್ಪೀಚ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಸೇರಿಸಿ.', moreBelow: 'ಕೆಳಗೆ +{n} ಇನ್ನಷ್ಟು — ಸ್ಕ್ರಾಲ್ ಮಾಡಿ ಅಥವಾ ಪೂರ್ಣ ಪಟ್ಟಿ ತೆರೆಯಿರಿ',
      allWarnings: 'ಎಲ್ಲ ಎಚ್ಚರಿಕೆಗಳು', readIn: 'ಈ ಭಾಷೆಯಲ್ಲಿ ಕೇಳಿ', noneFound: 'ಈ ಪುಟದಲ್ಲಿ ಎಚ್ಚರಿಕೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಆದರೂ ಒಪ್ಪುವ ಮೊದಲು ಮುಖ್ಯ ಷರತ್ತುಗಳನ್ನು ಓದಿ.',
      outOf: '100 ರಲ್ಲಿ', totalWarn: '{n} ಎಚ್ಚರಿಕೆಗಳು', helplineTip: 'ನಿಮಗೆ ಮೋಸವಾಗಿದ್ದರೆ 1915 (ಗ್ರಾಹಕ ಸಹಾಯವಾಣಿ) ಅಥವಾ 1930 (ಸೈಬರ್ ವಂಚನೆ) ಗೆ ಕರೆ ಮಾಡಿ.',
      warningsWord: 'ಎಚ್ಚರಿಕೆಗಳು', nearby: 'ಈ ಪುಟದಲ್ಲಿ',
    },
  };

  // ---- grade headline + advice ---------------------------------------------------------------------
  const GRADE = {
    en: {
      low: ['Looks fairly safe', 'We found few warning signs. Still read the important parts before you agree.'],
      moderate: ['Be careful', 'Some things here can cost you money or privacy. Read the warnings first.'],
      high: ['Risky — think twice', 'This page uses tricks and has terms that can hurt you. Do not rush.'],
      severe: ['Very risky — do not continue unless you are sure', 'This page has several serious warning signs. Do not share contacts, ID or bank details.'],
    },
    hi: {
      low: ['काफ़ी सुरक्षित लगता है', 'कम चेतावनियाँ मिलीं। फिर भी सहमत होने से पहले ज़रूरी हिस्से पढ़ें।'],
      moderate: ['सावधान रहें', 'यहाँ कुछ बातें आपके पैसे या निजता को नुकसान पहुँचा सकती हैं। पहले चेतावनियाँ पढ़ें।'],
      high: ['जोखिम भरा — दो बार सोचें', 'इस पेज पर चालाकियाँ और ऐसी शर्तें हैं जो आपको नुकसान पहुँचा सकती हैं। जल्दबाज़ी न करें।'],
      severe: ['बहुत जोखिम भरा — पक्का न हों तो आगे न बढ़ें', 'इस पेज पर कई गंभीर चेतावनियाँ हैं। अपने संपर्क, पहचान-पत्र या बैंक विवरण साझा न करें।'],
    },
    kn: {
      low: ['ಸಾಕಷ್ಟು ಸುರಕ್ಷಿತವಾಗಿ ಕಾಣುತ್ತದೆ', 'ಕಡಿಮೆ ಎಚ್ಚರಿಕೆಗಳು ಕಂಡುಬಂದಿವೆ. ಆದರೂ ಒಪ್ಪುವ ಮೊದಲು ಮುಖ್ಯ ಭಾಗಗಳನ್ನು ಓದಿ.'],
      moderate: ['ಜಾಗರೂಕರಾಗಿರಿ', 'ಇಲ್ಲಿನ ಕೆಲವು ಅಂಶಗಳು ನಿಮ್ಮ ಹಣ ಅಥವಾ ಗೌಪ್ಯತೆಗೆ ಹಾನಿ ಮಾಡಬಹುದು. ಮೊದಲು ಎಚ್ಚರಿಕೆಗಳನ್ನು ಓದಿ.'],
      high: ['ಅಪಾಯಕಾರಿ — ಎರಡು ಬಾರಿ ಯೋಚಿಸಿ', 'ಈ ಪುಟ ಚಾಲಾಕಿ ತಂತ್ರಗಳನ್ನು ಬಳಸುತ್ತದೆ ಮತ್ತು ನಿಮಗೆ ಹಾನಿ ಮಾಡಬಹುದಾದ ಷರತ್ತುಗಳಿವೆ. ಆತುರ ಬೇಡ.'],
      severe: ['ಅತ್ಯಂತ ಅಪಾಯಕಾರಿ — ಖಚಿತವಿಲ್ಲದಿದ್ದರೆ ಮುಂದುವರಿಯಬೇಡಿ', 'ಈ ಪುಟದಲ್ಲಿ ಹಲವಾರು ಗಂಭೀರ ಎಚ್ಚರಿಕೆಗಳಿವೆ. ನಿಮ್ಮ ಸಂಪರ್ಕಗಳು, ಗುರುತಿನ ಚೀಟಿ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.'],
    },
  };

  const norm = (l) => (U[l] ? l : 'en');
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
  const u = (lang, key, vars) => fill((U[norm(lang)][key] !== undefined ? U[norm(lang)][key] : U.en[key]) || key, vars || {});
  const sevName = (s) => ({ 3: 'high', 2: 'medium', 1: 'low', high: 'high', medium: 'medium', low: 'low' }[s]);
  const sevWord = (lang, s) => u(lang, { high: 'serious', medium: 'medium', low: 'minor' }[sevName(s)]);
  const sevRank = (s) => ({ high: 3, medium: 2, low: 1 }[sevName(s)]);

  /** [what, risk, do] for a dark-pattern type. */
  function domText(lang, type) {
    const t = (DOM[norm(lang)] || DOM.en)[type] || DOM.en[type];
    return t ? { what: t[0], risk: t[1], do: t[2] } : null;
  }
  /** What / risk / do for a policy category (what = plain language from i18n; do = English tip fallback). */
  function catText(lang, f) {
    const c = I18n ? I18n.category(norm(lang), f.category, { label: f.label, plain: f.plain }) : { label: f.label, plain: f.plain };
    return { title: c.label, what: c.plain, risk: (CAT_RISK[norm(lang)] || CAT_RISK.en)[f.category] || CAT_RISK.en[f.category] || '', do: f.tip || '' };
  }
  const gradeText = (lang, key) => { const g = (GRADE[norm(lang)] || GRADE.en)[key]; return { headline: g[0], advice: g[1] }; };

  /** Everything the UI needs to explain a page's risk in simple words. */
  function summarize(st, lang) {
    lang = norm(lang);
    const dom = (st.domFindings || []).slice().sort((a, b) => sevRank(b.severity) - sevRank(a.severity));
    const pol = (st.policy && st.policy.findings ? st.policy.findings : []).slice().sort((a, b) => sevRank(b.severity) - sevRank(a.severity));
    const counts = { high: 0, medium: 0, low: 0 };
    for (const f of dom.concat(pol)) counts[sevName(f.severity)]++;
    const g = gradeText(lang, st.grade.key);

    // distinct reasons, most serious first
    const seen = new Set(); const reasons = [];
    for (const f of dom) { const k = 'd:' + f.type; if (seen.has(k)) continue; seen.add(k); const t = domText(lang, f.type); if (t) reasons.push({ sev: sevName(f.severity), what: t.what, risk: t.risk, do: t.do }); }
    for (const f of pol) { const k = 'p:' + f.category; if (seen.has(k)) continue; seen.add(k); const t = catText(lang, f); reasons.push({ sev: sevName(f.severity), what: t.what, risk: t.risk, do: t.do }); }
    reasons.sort((a, b) => sevRank(b.sev) - sevRank(a.sev));

    const uniq = (arr) => [...new Set(arr.filter(Boolean))];
    const top = reasons.slice(0, 4);
    const risks = uniq(top.map((r) => r.risk));
    const actions = uniq(top.map((r) => r.do)).slice(0, 4);
    if (counts.high || st.grade.key === 'severe' || st.grade.key === 'high') actions.push(u(lang, 'helplineTip'));

    const total = dom.length + pol.length;
    const sentence = total
      ? u(lang, 'scoreLine', { s: st.pageScore }) + ' ' + g.headline + '. ' + g.advice + ' ' + u(lang, 'mainProblems') + ' ' + top.slice(0, 3).map((r) => r.what).join(' ')
      : u(lang, 'scoreLine', { s: st.pageScore }) + ' ' + g.headline + '. ' + u(lang, 'noneFound');
    const speak = [sentence].concat(risks.length ? [u(lang, 'couldHappen') + '. ' + risks.join(' ')] : [], actions.length ? [u(lang, 'whatToDo') + '. ' + actions.join(' ')] : []).join(' ');

    return {
      score: st.pageScore, gradeKey: st.grade.key, headline: g.headline, advice: g.advice, counts, total,
      simple: sentence, risks, actions, speak,
      breakdown: { tricks: st.domScore, tricksCount: dom.length, finePrint: st.policy && st.policy.sources && st.policy.sources.some((x) => !x.error) ? st.policy.score : null, finePrintCount: pol.length },
    };
  }

  /** Text read aloud for one dark-pattern finding. */
  function speakDom(lang, f) {
    const t = domText(lang, f.type); if (!t) return '';
    const title = I18n ? I18n.domTitle(norm(lang), f.type, f.title) : f.title;
    return [title + '.', t.what, u(lang, 'couldHappen') + '. ' + t.risk, u(lang, 'whatToDo') + '. ' + t.do].join(' ');
  }
  /** Text read aloud for one policy clause. */
  function speakClause(lang, f) {
    const t = catText(lang, f);
    return [t.title + '.', t.what, t.risk ? u(lang, 'couldHappen') + '. ' + t.risk : ''].filter(Boolean).join(' ');
  }

  return { DOM, CAT_RISK, U, GRADE, u, domText, catText, gradeText, summarize, speakDom, speakClause, sevWord, sevName };
});
