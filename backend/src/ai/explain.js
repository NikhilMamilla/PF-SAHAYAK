import { RULES } from '../store.js'

export function templateExplanation(overallStatus, rules, lang = 'en') {
  const fails = rules.filter((r) => r.status === 'FAIL')
  const warnings = rules.filter((r) => r.status === 'WARNING')
  const per_rule = {}

  for (const rule of [...fails, ...warnings]) {
    const meta = RULES.find((r) => r.rule_id === rule.rule_id)
    per_rule[rule.rule_id] =
      lang === 'hi' ? hindiFor(rule, meta) : meta?.user_facing_explanation || rule.label
  }

  let summary
  if (lang === 'hi') {
    if (overallStatus === 'READY') {
      summary =
        'आपका दावा इस जाँच के अनुसार दाखिल करने के लिए तैयार दिखता है। नीचे दी गई जानकारी नियम इंजन के परिणामों पर आधारित है, न कि किसी मॉडल के अनुमान पर। आधिकारिक पोर्टल अंतिम शब्द है।'
    } else if (overallStatus === 'NEEDS ATTENTION') {
      summary = `कोई हार्ड फेल नहीं है, लेकिन ${warnings.length} बात पर ध्यान दें। इन्हें ठीक करके दोबारा जाँच करें। कुछ नियम केवल चेतावनी हैं क्योंकि स्रोत असहमत हैं।`
    } else {
      summary = `अभी दावा दाखिल करने के लिए तैयार नहीं है। ${fails.length} समस्या${fails.length > 1 ? 'एँ' : ''} रोक रही है। नीचे प्रत्येक के लिए सादा भाषा में कारण और सुधार कदम हैं।`
    }
  } else if (overallStatus === 'READY') {
    summary =
      'Your claim looks ready to file based on this check. The notes below only restate the rule-engine results — they are not a new eligibility decision. The official EPFO portal is the final word.'
  } else if (overallStatus === 'NEEDS ATTENTION') {
    summary = `Nothing is a hard fail, but ${warnings.length} item${warnings.length > 1 ? 's need' : ' needs'} attention before you file. Review the warnings, fix what you can, and recheck. Some warnings exist because sources disagree — confirm those on the official portal.`
  } else {
    summary = `This claim is not ready to file yet. ${fails.length} issue${fails.length > 1 ? 's' : ''} would likely block it. Each one below includes a plain-language reason and a fix path. This check does not cover every possible EPFO case.`
  }

  return { summary, per_rule, ai_generated: false }
}

function hindiFor(rule, meta) {
  const map = {
    'R-01': 'आपका आधार अभी UAN से लिंक नहीं है। अधिकांश ऑनलाइन दावों के लिए यह ज़रूरी है।',
    'R-02': 'आपका PAN अभी लिंक नहीं है।',
    'R-03': 'बैंक खाता या IFSC सत्यापित नहीं है, इसलिए राशि जमा नहीं हो सकती।',
    'R-04': 'आंशिक निकासी के लिए आमतौर पर 12 महीने की सेवा का उदाहरण नियम है — आधिकारिक पोर्टल पर पुष्टि करें।',
    'R-05': 'आपने शेष राशि के 75% से अधिक माँगा है। यह एक उदाहरण नियम है।',
    'R-06': 'नियोक्ता KYC स्वीकृति पर स्रोत असहमत हैं। यह चेतावनी है, हार्ड फेल नहीं। आधिकारिक पोर्टल पर पुष्टि करें।',
    'R-07': 'आपका बताया कारण चुनी हुई श्रेणी से मेल नहीं खाता — यह रूटिंग चेतावनी है, फेल नहीं।',
    'R-09': 'पूर्ण निपटान की प्रतीक्षा अवधि पर स्रोत असहमत हैं। यह केवल उदाहरण है — आधिकारिक पोर्टल पर पुष्टि करें।',
    'R-10': 'EPS निकासी की 36-महीने की अवधि एक स्रोत से है और सत्यापित नहीं है।',
    'R-11': 'एक से अधिक UAN होने पर दावा अटक सकता है जब तक स्थानांतरण पूरा न हो।',
  }
  return map[rule.rule_id] || meta?.user_facing_explanation || rule.label
}

export const CACHED_EXPLANATIONS = {
  'demo-001': {
    en: 'Nikhil, your KYC looks complete and this essential-needs amount is within the example 75% cap, so the rule engine marks the claim READY. An info badge notes possible fast-track auto-settlement under ₹5 lakh. This is based only on the listed rule results.',
    hi: 'निखिल, आपका KYC पूरा दिखता है और यह राशि उदाहरण 75% सीमा के अंदर है, इसलिए नियम इंजन दावे को READY मानता है। ₹5 लाख तक तेज़ ऑटो-सेटलमेंट की जानकारी अलग से दी गई है।',
  },
  'demo-002': {
    en: 'Yagna, almost everything looks in order, but Aadhaar is not linked to the UAN. That single fail is why this check is NOT READY. Link Aadhaar and recheck — the engine does not invent any other blocker here.',
    hi: 'यज्ञ, लगभग सब ठीक है, लेकिन आधार UAN से लिंक नहीं है। यही एकमात्र फेल है जिसकी वजह से स्थिति NOT READY है। आधार लिंक करके दोबारा जाँच करें।',
  },
  'demo-003': {
    en: 'Sreemouna, three hard fails are in the way: Aadhaar not linked, bank not verified, and fewer than 12 months of service for a housing withdrawal. There is also a warning about a prior unmerged UAN. Fix the fails first, then recheck.',
    hi: 'श्रीमौना, तीन हार्ड फेल हैं: आधार लिंक नहीं, बैंक सत्यापित नहीं, और हाउसिंग निकासी के लिए 12 महीने से कम सेवा। एक पुराने UAN की चेतावनी भी है। पहले फेल ठीक करें, फिर दोबारा जाँच करें।',
  },
  'demo-004': {
    en: 'Dhanush, the rejection remark matches employer approval pending. Sources disagree on whether employer digital KYC is still required, so the engine raises a WARNING rather than a hard fail. Confirm on the official portal, or simulate the employer confirmation in this prototype.',
    hi: 'धनुष, अस्वीकृति टिप्पणी नियोक्ता स्वीकृति लंबित से मेल खाती है। स्रोत असहमत हैं कि यह अभी भी अनिवार्य है, इसलिए यह WARNING है, हार्ड फेल नहीं।',
  },
}
