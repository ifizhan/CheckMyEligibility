export const guideTopics = [
  {
    keywords: /csss|pm.usp|scholarship|marksheet|income|ವಿದ್ಯಾರ್ಥಿವೇತನ|ಆದಾಯ|ಅಂಕಪಟ್ಟಿ/iu,
    en: 'For PM-USP CSSS fresh applications, check your Class XII board listing, regular degree enrollment and the ₹4.5 lakh annual family income limit. Keep your Class XII marksheet and income certificate ready.',
    kn: 'ಪಿಎಂ-ಯುಎಸ್‌ಪಿ ಹೊಸ ಅರ್ಜಿಗಾಗಿ 12ನೇ ತರಗತಿ ಮಂಡಳಿಯ ಪಟ್ಟಿ, ನಿಯಮಿತ ಪದವಿ ದಾಖಲಾತಿ ಮತ್ತು ₹4.5 ಲಕ್ಷ ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ಮಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ. ಅಂಕಪಟ್ಟಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿರಲಿ.',
    source: 'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/PM_USP_CSSS_guidelines_updated.pdf',
    route: '#eligibility'
  },
  {
    keywords: /yuva|nidhi|unemploy|diploma|ಯುವ|ನಿಧಿ|ನಿರುದ್ಯೋಗ|ಡಿಪ್ಲೊಮಾ/iu,
    en: 'Yuva Nidhi supports eligible unemployed degree and diploma holders in Karnataka. Confirm current application cohorts, the waiting period and exclusions with the official state service.',
    kn: 'ಯುವ ನಿಧಿ ಕರ್ನಾಟಕದ ಅರ್ಹ ನಿರುದ್ಯೋಗಿ ಪದವಿ ಮತ್ತು ಡಿಪ್ಲೊಮಾ ಅಭ್ಯರ್ಥಿಗಳಿಗೆ ನೆರವು ನೀಡುತ್ತದೆ. ಪ್ರಸ್ತುತ ಅರ್ಹತಾ ವರ್ಷ, ನಿರೀಕ್ಷಾ ಅವಧಿ ಮತ್ತು ಹೊರಗಿಡುವ ಷರತ್ತುಗಳನ್ನು ಅಧಿಕೃತ ಸೇವೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
    source: 'https://sevasindhu.karnataka.gov.in/',
    route: '#yuva-eligibility'
  },
  {
    keywords: /deadline|date|apply|ದಿನಾಂಕ|ಅರ್ಜಿ/iu,
    en: 'Check the National Scholarship Portal for current application announcements. Save an opportunity to see its published deadline and add your own reminder.',
    kn: 'ಪ್ರಸ್ತುತ ಅರ್ಜಿ ಪ್ರಕಟಣೆಗಳಿಗಾಗಿ ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ ನೋಡಿ. ಕೊನೆಯ ದಿನಾಂಕ ವೀಕ್ಷಿಸಲು ಮತ್ತು ಜ್ಞಾಪನೆ ಸೇರಿಸಲು ಅವಕಾಶವನ್ನು ಉಳಿಸಿ.',
    source: 'https://scholarships.gov.in/',
    route: '#explore'
  }
];

export function findGuideTopics(question) {
  return guideTopics.filter(topic => topic.keywords.test(question));
}
