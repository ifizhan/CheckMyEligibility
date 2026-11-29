export const applicationStatuses = {
  saved: ['Interested', 'ಆಸಕ್ತಿ ಇದೆ'],
  preparing: ['Preparing', 'ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ'],
  'documents-pending': ['Documents pending', 'ದಾಖಲೆಗಳು ಬಾಕಿ'],
  ready: ['Ready to apply', 'ಅರ್ಜಿಗೆ ಸಿದ್ಧ'],
  submitted: ['Submitted', 'ಸಲ್ಲಿಸಲಾಗಿದೆ'],
  'under-review': ['Under review', 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ'],
  selected: ['Selected', 'ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ'],
  'not-selected': ['Not selected', 'ಆಯ್ಕೆಯಾಗಿಲ್ಲ'],
  closed: ['Completed', 'ಪೂರ್ಣಗೊಂಡಿದೆ']
};

export const isApplicationStatus = value => typeof value === 'string' && Object.hasOwn(applicationStatuses, value);
