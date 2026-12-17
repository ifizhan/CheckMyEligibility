export const documentTypes = {
  'passport-photo': ['personal', 'Passport-Size Photograph', 'ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಭಾವಚಿತ್ರ'],
  birth: ['personal', 'Birth certificate', 'ಜನನ ಪ್ರಮಾಣಪತ್ರ'],
  domicile: ['personal', 'Domicile or residence certificate', 'ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರ'],
  income: ['eligibility', 'Income certificate', 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ'],
  caste: ['eligibility', 'Caste or category certificate', 'ಜಾತಿ ಅಥವಾ ವರ್ಗ ಪ್ರಮಾಣಪತ್ರ'],
  disability: ['eligibility', 'Disability certificate or UDID', 'ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ UDID'],
  minority: ['eligibility', 'Minority certificate', 'ಅಲ್ಪಸಂಖ್ಯಾತ ಪ್ರಮಾಣಪತ್ರ'],
  guardian: ['eligibility', 'Parent or guardian certificate', 'ಪೋಷಕರ ಪ್ರಮಾಣಪತ್ರ'],
  marksheet: ['education', 'Academic marks card', 'ಅಂಕಪಟ್ಟಿ'],
  degree: ['education', 'Degree or diploma certificate', 'ಪದವಿ ಅಥವಾ ಡಿಪ್ಲೊಮಾ ಪ್ರಮಾಣಪತ್ರ'],
  bonafide: ['education', 'Bonafide or study certificate', 'ವ್ಯಾಸಂಗ ಪ್ರಮಾಣಪತ್ರ'],
  admission: ['education', 'Admission letter or fee receipt', 'ಪ್ರವೇಶ ಪತ್ರ ಅಥವಾ ಶುಲ್ಕ ರಸೀದಿ'],
  attendance: ['education', 'Attendance certificate', 'ಹಾಜರಾತಿ ಪ್ರಮಾಣಪತ್ರ'],
  transfer: ['education', 'Transfer certificate', 'ವರ್ಗಾವಣೆ ಪ್ರಮಾಣಪತ್ರ'],
  'farmer-registration': ['work', 'Farmer or FRUITS registration', 'ರೈತ ಅಥವಾ FRUITS ನೋಂದಣಿ'],
  'land-record': ['work', 'Land or cultivation record (RTC/Pahani)', 'ಭೂಮಿ ಅಥವಾ ಸಾಗುವಳಿ ದಾಖಲೆ (RTC/ಪಹಣಿ)'],
  'labour-registration': ['work', 'Labour card or welfare board registration', 'ಕಾರ್ಮಿಕ ಕಾರ್ಡ್ ಅಥವಾ ಕಲ್ಯಾಣ ಮಂಡಳಿ ನೋಂದಣಿ'],
  eshram: ['work', 'e-Shram registration', 'ಇ-ಶ್ರಮ ನೋಂದಣಿ'],
  pension: ['work', 'Pension document', 'ಪಿಂಚಣಿ ದಾಖಲೆ'],
  livestock: ['work', 'Livestock certificate', 'ಜಾನುವಾರು ಪ್ರಮಾಣಪತ್ರ']
};

export const vaultCategories = Object.keys(documentTypes).filter(key => key !== 'passport-photo');
export const certificateReferences = { birth: 'birthDocumentId', income: 'incomeDocumentId', domicile: 'domicileDocumentId', disability: 'disabilityDocumentId',
  'farmer-registration': 'farmerRegistrationDocumentId', 'labour-registration': 'labourDocumentId', eshram: 'eshramDocumentId' };
export const documentCategoriesForAge = age => age === 0 ? ['birth', 'guardian', 'domicile', 'income', 'disability', 'caste', 'minority'] : vaultCategories;
export const documentLabel = (key, language) => documentTypes[key]?.[language === 'kn' ? 2 : 1] ?? key;
export const academicStages = [
  ['latest', 'Latest completed class or year', 'ಕೊನೆಯ ಪೂರ್ಣಗೊಂಡ ತರಗತಿ ಅಥವಾ ವರ್ಷ'],
  ['sslc', 'SSLC or Class 10', 'ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಅಥವಾ 10ನೇ ತರಗತಿ'],
  ['puc1', 'First PUC or Class 11', 'ಪ್ರಥಮ ಪಿಯುಸಿ ಅಥವಾ 11ನೇ ತರಗತಿ'],
  ['puc2', 'Second PUC or Class 12', 'ದ್ವಿತೀಯ ಪಿಯುಸಿ ಅಥವಾ 12ನೇ ತರಗತಿ'],
  ['diploma', 'Diploma', 'ಡಿಪ್ಲೊಮಾ'],
  ['undergraduate', 'Undergraduate', 'ಪದವಿ'],
  ['postgraduate', 'Postgraduate or research', 'ಸ್ನಾತಕೋತ್ತರ ಅಥವಾ ಸಂಶೋಧನೆ']
];
export const academicPeriods = [
  ['annual', 'Academic year', 'ಶೈಕ್ಷಣಿಕ ವರ್ಷ'], ['semester', 'Semester', 'ಸೆಮಿಸ್ಟರ್'],
  ['trimester', 'Trimester', 'ತ್ರೈಮಾಸಿಕ'], ['other', 'Other term', 'ಇತರೆ ಅವಧಿ']
];
