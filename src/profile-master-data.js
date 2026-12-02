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

export const districtLocationSource = {
  name: 'Dakshina Kannada District Administration',
  url: 'https://dk.nic.in/en/collectorate/',
  verifiedOn: '2026-12-02',
  coverage: 'Nine current revenue taluks; locality suggestions are limited to published municipal places and are not a complete village directory.'
};

export const occupationOptions = [
  ['preschool-child', 'Preschool Child', 'ಪೂರ್ವಪ್ರಾಥಮಿಕ ಮಗು', 'student'],
  ['school-student', 'School Student', 'ಶಾಲಾ ವಿದ್ಯಾರ್ಥಿ', 'student'],
  ['college-student', 'College Student', 'ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿ', 'student'],
  ['university-student', 'University Student', 'ವಿಶ್ವವಿದ್ಯಾಲಯ ವಿದ್ಯಾರ್ಥಿ', 'student'],
  ['research-student', 'Research Student', 'ಸಂಶೋಧನಾ ವಿದ್ಯಾರ್ಥಿ', 'student'],
  ['farmer', 'Farmer', 'ರೈತ', 'farmer'],
  ['agricultural-worker', 'Agricultural Worker', 'ಕೃಷಿ ಕಾರ್ಮಿಕ', 'agricultural-worker'],
  ['farming-family', 'Member of a Farming Family', 'ರೈತ ಕುಟುಂಬದ ಸದಸ್ಯ', 'citizen'],
  ['daily-wage-worker', 'Daily Wage Worker', 'ದಿನಗೂಲಿ ಕಾರ್ಮಿಕ', 'labourer'],
  ['construction-worker', 'Construction Worker', 'ನಿರ್ಮಾಣ ಕಾರ್ಮಿಕ', 'construction-worker'],
  ['factory-worker', 'Factory Worker', 'ಕಾರ್ಖಾನೆ ಕಾರ್ಮಿಕ', 'labourer'],
  ['domestic-worker', 'Domestic Worker', 'ಗೃಹ ಕಾರ್ಮಿಕ', 'labourer'],
  ['driver', 'Driver or Transport Worker', 'ಚಾಲಕ ಅಥವಾ ಸಾರಿಗೆ ಕಾರ್ಮಿಕ', 'labourer'],
  ['street-vendor', 'Street Vendor', 'ಬೀದಿ ವ್ಯಾಪಾರಿ', 'self-employed'],
  ['fisherperson', 'Fisherperson', 'ಮೀನುಗಾರ', 'self-employed'],
  ['artisan', 'Artisan or Handicraft Worker', 'ಕುಶಲಕರ್ಮಿ ಅಥವಾ ಕರಕುಶಲ ಕಾರ್ಮಿಕ', 'self-employed'],
  ['government-employee', 'Government Employee', 'ಸರ್ಕಾರಿ ಉದ್ಯೋಗಿ', 'salaried'],
  ['private-employee', 'Private Employee', 'ಖಾಸಗಿ ಉದ್ಯೋಗಿ', 'salaried'],
  ['self-employed', 'Self-Employed', 'ಸ್ವಯಂ ಉದ್ಯೋಗಿ', 'self-employed'],
  ['small-business', 'Small Business Owner', 'ಸಣ್ಣ ವ್ಯಾಪಾರ ಮಾಲೀಕ', 'entrepreneur'],
  ['entrepreneur', 'Entrepreneur', 'ಉದ್ಯಮಿ', 'entrepreneur'],
  ['homemaker', 'Homemaker', 'ಗೃಹ ನಿರ್ವಾಹಕ', 'homemaker'],
  ['job-seeker', 'Job Seeker', 'ಉದ್ಯೋಗ ಹುಡುಕುವವರು', 'unemployed'],
  ['not-working', 'Currently Not Working', 'ಪ್ರಸ್ತುತ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ', 'unemployed'],
  ['retired', 'Retired', 'ನಿವೃತ್ತ', 'retired'],
  ['other', 'Other', 'ಇತರೆ', 'other']
];

export const beneficiaryOptions = [
  ['woman', 'Woman', 'ಮಹಿಳೆ'], ['senior', 'Senior citizen', 'ಹಿರಿಯ ನಾಗರಿಕ'],
  ['disability', 'Person with disability', 'ಅಂಗವಿಕಲ ವ್ಯಕ್ತಿ'],
  ['low-income', 'Low-income household', 'ಕಡಿಮೆ ಆದಾಯದ ಕುಟುಂಬ'],
  ['citizen', 'General citizen', 'ಸಾಮಾನ್ಯ ನಾಗರಿಕ']
];

export const taluksByDistrict = {
  'Dakshina Kannada': ['Mangaluru', 'Moodabidri', 'Mulki', 'Ullal', 'Bantwal', 'Belthangady', 'Puttur', 'Sullia', 'Kadaba']
};

export const localitiesByTaluk = {
  Mangaluru: ['Mangaluru', 'Bajpe', 'Kinnigoli'], Moodabidri: ['Moodabidri'], Mulki: ['Mulki'],
  Ullal: ['Ullal', 'Someshwara', 'Kotekar'], Bantwal: ['Bantwal', 'Vittla'], Belthangady: ['Belthangady'],
  Puttur: ['Puttur'], Sullia: ['Sullia'], Kadaba: ['Kadaba']
};

export const farmerTypes = ['Landowning Farmer', 'Tenant Farmer', 'Sharecropper', 'Agricultural Labourer',
  'Member of a Farming Household', 'Livestock Farmer', 'Other'];
export const agricultureTypes = ['Crop Cultivation', 'Horticulture', 'Plantation Farming', 'Dairy Farming',
  'Poultry Farming', 'Livestock Rearing', 'Organic Farming', 'Mixed Farming', 'Fisheries or Aquaculture',
  'Sericulture', 'Beekeeping', 'Other'];
export const irrigationSources = ['Open Well', 'Borewell', 'Canal', 'Tank or Pond', 'River', 'Drip Irrigation',
  'Sprinkler Irrigation', 'Rainwater', 'Other'];
export const cropOptions = ['Paddy or Rice', 'Wheat', 'Maize', 'Ragi', 'Jowar', 'Bajra', 'Other millets',
  'Red Gram', 'Green Gram', 'Black Gram', 'Bengal Gram', 'Horse Gram', 'Other pulses', 'Groundnut',
  'Sunflower', 'Sesame', 'Soybean', 'Mustard', 'Other oilseeds', 'Sugarcane', 'Cotton', 'Arecanut',
  'Coconut', 'Coffee', 'Tea', 'Rubber', 'Cashew', 'Cocoa', 'Banana', 'Mango', 'Papaya', 'Pineapple',
  'Guava', 'Jackfruit', 'Grapes', 'Other fruits', 'Tomato', 'Brinjal', 'Chilli', 'Onion', 'Potato',
  'Okra', 'Cucumber', 'Beans', 'Leafy vegetables', 'Other vegetables', 'Black Pepper', 'Cardamom',
  'Turmeric', 'Ginger', 'Other spices', 'Flowers', 'Fodder crops', 'Medicinal crops', 'I do not grow crops',
  'Other Crop', 'Not Sure'];
export const livestockOptions = ['Cow', 'Buffalo', 'Goat', 'Sheep', 'Chicken', 'Duck', 'Pig', 'Rabbit',
  'Other livestock or poultry'];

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
