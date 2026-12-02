export const locationSource = {
  name: 'Local Government Directory (LGD)',
  url: 'https://data.gov.in/catalog/local-government-directory-lgd',
  verifiedOn: '2026-12-02',
  version: 'LGD monthly catalogue, November 2026'
};

export const institutionSource = {
  name: 'AISHE Higher Education Institution Directory',
  url: 'https://dashboard.aishe.gov.in/',
  verifiedOn: '2026-12-02',
  coverage: 'Directory integration pending; manual entry is marked unverified.'
};

export const indianStates = [
  ['AN', 'Andaman and Nicobar Islands'], ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'],
  ['AS', 'Assam'], ['BR', 'Bihar'], ['CH', 'Chandigarh'], ['CG', 'Chhattisgarh'],
  ['DH', 'Dadra and Nagar Haveli and Daman and Diu'], ['DL', 'Delhi'], ['GA', 'Goa'],
  ['GJ', 'Gujarat'], ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JK', 'Jammu and Kashmir'],
  ['JH', 'Jharkhand'], ['KA', 'Karnataka'], ['KL', 'Kerala'], ['LA', 'Ladakh'],
  ['LD', 'Lakshadweep'], ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'], ['MN', 'Manipur'],
  ['ML', 'Meghalaya'], ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OD', 'Odisha'],
  ['PY', 'Puducherry'], ['PB', 'Punjab'], ['RJ', 'Rajasthan'], ['SK', 'Sikkim'],
  ['TN', 'Tamil Nadu'], ['TS', 'Telangana'], ['TR', 'Tripura'], ['UP', 'Uttar Pradesh'],
  ['UK', 'Uttarakhand'], ['WB', 'West Bengal']
];

export const districtsByState = {
  Karnataka: [
    'Bagalkote', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Bidar',
    'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru', 'Chitradurga', 'Dakshina Kannada',
    'Davanagere', 'Dharwad', 'Gadag', 'Hassan', 'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar',
    'Koppal', 'Mandya', 'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga', 'Tumakuru',
    'Udupi', 'Uttara Kannada', 'Vijayapura', 'Vijayanagara', 'Yadgir'
  ]
};

export const educationLevels = [
  'Not currently enrolled', 'Pre-primary education', 'Primary education', 'Upper primary education',
  'Secondary education', 'Higher secondary education', 'PUC or Class 11-12', 'ITI',
  'Vocational education', 'Certificate programme', 'Diploma', 'Polytechnic', 'Undergraduate',
  'Postgraduate', 'Integrated degree', 'Postgraduate diploma', 'Doctoral or PhD',
  'Postdoctoral research', 'Professional education', 'Other'
];

export const degreesByLevel = {
  Undergraduate: ['B.E.', 'B.Tech.', 'B.Sc.', 'B.Com.', 'B.A.', 'BCA', 'BBA', 'BMS', 'B.Arch.',
    'B.Des.', 'B.Pharm.', 'Pharm.D.', 'MBBS', 'BDS', 'BAMS', 'BHMS', 'BUMS', 'B.Sc. Nursing',
    'BPT', 'B.Ed.', 'LLB', 'BSW', 'B.Voc.', 'B.Sc. Agriculture', 'Other'],
  Postgraduate: ['M.E.', 'M.Tech.', 'M.Sc.', 'M.Com.', 'M.A.', 'MCA', 'MBA', 'M.Pharm.', 'M.Arch.',
    'M.Des.', 'MD', 'MS', 'MDS', 'LLM', 'M.Ed.', 'MSW', 'Other'],
  Diploma: ['Diploma in Engineering', 'Diploma in Pharmacy', 'Diploma in Nursing', 'Other'],
  Polytechnic: ['Diploma in Engineering', 'Other'],
  ITI: ['Engineering trade', 'Non-engineering trade', 'Other'],
  'Integrated degree': ['Integrated B.Tech.-M.Tech.', 'Integrated B.Sc.-M.Sc.', 'Integrated BBA-MBA',
    'Integrated B.A.-LLB', 'Integrated B.Com.-LLB', 'Other'],
  'Doctoral or PhD': ['PhD', 'Professional doctorate', 'Other'],
  'Postdoctoral research': ['Postdoctoral fellowship', 'Other'],
  'Postgraduate diploma': ['PG Diploma', 'Other'],
  'Professional education': ['CA', 'CMA', 'CS', 'Other']
};

export const specializationsByDegree = {
  'B.E.': ['Computer Science and Engineering', 'Artificial Intelligence and Machine Learning',
    'Artificial Intelligence and Data Science', 'Information Science and Engineering',
    'Information Technology', 'Data Science', 'Cyber Security', 'Electronics and Communication Engineering',
    'Electrical and Electronics Engineering', 'Mechanical Engineering', 'Civil Engineering',
    'Chemical Engineering', 'Biotechnology', 'Aerospace Engineering', 'Automobile Engineering',
    'Robotics and Automation', 'Mechatronics', 'Other'],
  'B.Tech.': ['Computer Science and Engineering', 'Artificial Intelligence and Machine Learning',
    'Artificial Intelligence and Data Science', 'Information Technology', 'Data Science', 'Cyber Security',
    'Electronics and Communication Engineering', 'Electrical and Electronics Engineering',
    'Mechanical Engineering', 'Civil Engineering', 'Chemical Engineering', 'Biotechnology',
    'Aerospace Engineering', 'Automobile Engineering', 'Robotics and Automation', 'Mechatronics', 'Other'],
  'B.Com.': ['Accounting and Finance', 'Banking and Insurance', 'Taxation', 'Business Analytics',
    'Computer Applications', 'International Business', 'Other'],
  'B.Sc.': ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'Data Science', 'Biotechnology',
    'Microbiology', 'Agriculture', 'Nursing', 'Other'],
  MBA: ['Finance', 'Marketing', 'Human Resource Management', 'Operations', 'Business Analytics',
    'International Business', 'Healthcare Management', 'Entrepreneurship', 'Other'],
  'M.Tech.': ['Computer Science and Engineering', 'Artificial Intelligence', 'Data Science', 'Cyber Security',
    'VLSI Design', 'Power Systems', 'Structural Engineering', 'Thermal Engineering', 'Other']
};

export const categoryOptions = [
  ['student', 'Student', 'ವಿದ್ಯಾರ್ಥಿ'], ['farmer', 'Farmer', 'ರೈತ'],
  ['agricultural-worker', 'Agricultural worker', 'ಕೃಷಿ ಕಾರ್ಮಿಕ'], ['labourer', 'Labourer', 'ಕಾರ್ಮಿಕ'],
  ['construction-worker', 'Construction worker', 'ನಿರ್ಮಾಣ ಕಾರ್ಮಿಕ'],
  ['salaried', 'Salaried employee', 'ವೇತನದ ಉದ್ಯೋಗಿ'], ['self-employed', 'Self-employed', 'ಸ್ವಯಂ ಉದ್ಯೋಗಿ'],
  ['entrepreneur', 'Entrepreneur', 'ಉದ್ಯಮಿ'], ['homemaker', 'Homemaker', 'ಗೃಹಿಣಿ'],
  ['unemployed', 'Unemployed', 'ನಿರುದ್ಯೋಗಿ'], ['retired', 'Retired', 'ನಿವೃತ್ತ'],
  ['senior', 'Senior citizen', 'ಹಿರಿಯ ನಾಗರಿಕ'], ['disability', 'Person with disability', 'ಅಂಗವಿಕಲ ವ್ಯಕ್ತಿ'],
  ['low-income', 'Low-income household', 'ಕಡಿಮೆ ಆದಾಯದ ಕುಟುಂಬ'], ['citizen', 'General citizen', 'ಸಾಮಾನ್ಯ ನಾಗರಿಕ'],
  ['woman', 'Women Empowerment & Welfare', 'ಮಹಿಳಾ ಸಬಲೀಕರಣ ಮತ್ತು ಕಲ್ಯಾಣ'], ['other', 'Other', 'ಇತರೆ']
];
