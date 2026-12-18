import { profileUrl } from './managed-profiles.js';
import { bindProfileEditor, bindProfilePhoto, collectProfile, focusProfileField, profilePanel } from './profile-ui.js';
import { ageFromDateOfBirth, validDateOfBirth, validateProfilePayload } from './profile-fields.js';
import { certificateReferences, documentLabel } from './document-types.js';
import { speak } from './speech.js';
import { editorialPhoto, editorialPhotoCredit } from './editorial-art.js';

const words = {
  en: {
    signIn: 'Sign in', register: 'Create an account', profile: 'My profile', setup: 'Set up your profile', continue: 'Continue',
    remember: 'Remember me', consent: 'I agree to the terms and have read the privacy notice.', privacy: 'Privacy notice', terms: 'Terms of use',
    google: 'Continue with Google', googleError: 'Google sign-in could not be completed. Please try again.',
    googleRegisterConfirm: 'Create a new Check My Eligibility account using this Google account? You can add your beneficiary profile after sign-in.',
    googleExisting: 'This email already has an account. Sign in with its existing password.',
    googleRegisterFirst: 'Create an account with Google first.',
    googleLink: 'Link your Google account', googleDelete: 'Delete account with Google', googleConfirmDelete: 'Permanently delete this account and its saved data?',
    verifyFirst: 'Verify your email to finish setting up your account.', chooseCategory: 'Choose at least one category.',
    privacyBody: 'We store your account email, profile and saved activity so you can use your account across devices. Resend delivers account emails. Delete your account from your profile. Never share banking details or passwords in forms outside sign-in and account settings.',
    termsBody: 'This independent project helps you find opportunities and check published criteria. Confirm rules and deadlines with the official provider before applying. Providers decide awards and benefits.',
    name: 'Full name', email: 'Email address', password: 'Password', confirm: 'Confirm password',
    show: 'Show password', hide: 'Hide password', tagline: 'Find benefits that match you.',
    description: 'Explore scholarships and Karnataka government schemes, check requirements, and keep your profile in one place.',
    formDescription: 'Use your email address to access your profile.',
    createDescription: 'Use a password with at least 12 characters.',
    preferences: 'Categories', state: 'State', district: 'District', save: 'Save profile', saved: 'Profile saved.',
    exportReport: 'Save student report as PDF', exportData: 'Export raw data (JSON)', logout: 'Sign out', remove: 'Delete account', removeHelp: 'Enter your password to permanently delete your account and saved profile.',
    forgot: 'Forgot password?', reset: 'Reset password', verify: 'Verify email', verified: 'Email verified',
    sendVerification: 'Send verification link', verificationSent: 'Verification link requested. Check your inbox.',
    recoverySent: 'If a reset link can be sent to this address, check your inbox and spam folder.',
    email_unavailable: 'Password reset by email is currently unavailable. If you linked Google sign-in, you can use it from the sign-in page.',
    email_test_sender: 'The app is using a test email sender. Password-reset emails are unavailable until a verified sending domain is configured.',
    email_delivery_failed: 'We could not send the email. Please try again later.', bad_email_link: 'This link is invalid or has expired.',
    verificationOptional: 'Email verification is optional during the pilot. Password recovery by email may be unavailable until a sending domain is connected.',
    resetDone: 'Password updated. You can now sign in.',
    documents_remaining: 'Delete your files from My documents before deleting your account.',
    busy: 'Please wait…', unavailable: 'The account service is unavailable. Try again.',
    profile_changed: 'This profile changed during the save. Try again.',
    api_missing: 'This preview is missing the account API. Open the address printed by npm run dev.',
    invalid_request: 'Check the form fields and try again.', invalid_registration: 'Enter your name and matching passwords of at least 12 characters.',
    invalid_credentials: 'Check the email and password you used to create your account on this site.',
    cookie_required: 'Your browser did not keep your session. Open this link directly in Chrome, Safari or Firefox and allow cookies for this site.',
    missing_required: 'Please complete the highlighted required field.', invalid_date_of_birth: 'Please enter a valid date of birth.',
    invalid_indian_mobile: 'Please enter a valid 10-digit mobile number.', age_education_mismatch: 'Review the date of birth and choose an education level available for this profile.',
    invalid_school_class: 'Choose the actual class within the selected school level.',
    invalid_qualification: 'Choose the qualification you completed, or choose Other to enter it.',
    invalid_grading_format: 'Choose a result format available for this education level.',
    invalid_marks: 'Enter both marks and maximum marks. The maximum must be greater than zero and at least as high as the marks.',
    invalid_grading_scale: 'Enter the scale from the result. The score must fit within that scale.',
    contradictory_study_status: 'Review the education status and current activity so they agree.',
    invalid_occupation: 'Choose an occupation from the available list.', contradictory_occupation: 'These current activities conflict. Review your occupation selections.',
    invalid_pin_code: 'Enter a six-digit PIN code.',
    invalid_state: 'Choose a state or Union Territory from the official list.', invalid_district: 'Choose a district that belongs to this state.', invalid_taluk: 'Choose a taluk or subdistrict that belongs to this district.',
    invalid_indian_mobile: 'Please enter a valid 10-digit mobile number.',
    contradictory_occupation: 'These current activities do not fit together. Choose one current study level and remove any conflicting work status.',
    age_occupation_mismatch: 'Your age may not match the selected occupation. Please check your date of birth or select the correct occupation.',
    draftSaved: 'Draft saved. Complete the required fields when you are ready.',
    registration_failed: 'We could not create the account. If you already have an account, sign in or reset your password. Otherwise, check your details and try again.',
    try_later: 'Too many requests. Try again later.', sign_in_required: 'Sign in to continue.',
    categories: ['Student', 'Farmer', 'Woman', 'Senior citizen', 'Person with disability', 'Entrepreneur', 'Unemployed', 'Low-income household', 'General citizen']
  },
  kn: {
    signIn: 'ಲಾಗಿನ್ ಮಾಡಿ', register: 'ಖಾತೆ ತೆರೆಯಿರಿ', profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್', setup: 'ಪ್ರೊಫೈಲ್ ಸಿದ್ಧಪಡಿಸಿ', continue: 'ಮುಂದುವರಿಯಿರಿ',
    remember: 'ನನ್ನನ್ನು ನೆನಪಿಡಿ', consent: 'ನಾನು ಬಳಕೆಯ ನಿಯಮಗಳಿಗೆ ಒಪ್ಪುತ್ತೇನೆ ಮತ್ತು ಗೌಪ್ಯತಾ ಸೂಚನೆಯನ್ನು ಓದಿದ್ದೇನೆ.', privacy: 'ಗೌಪ್ಯತಾ ಸೂಚನೆ', terms: 'ಬಳಕೆಯ ನಿಯಮಗಳು',
    google: 'Google ಮೂಲಕ ಮುಂದುವರಿಯಿರಿ', googleError: 'Google ಲಾಗಿನ್ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    googleRegisterConfirm: 'ಈ Google ಖಾತೆಯಿಂದ Check My Eligibility ಖಾತೆ ರಚಿಸಬೇಕೇ? ಲಾಗಿನ್ ಆದ ನಂತರ ಕುಟುಂಬದ ಪ್ರೊಫೈಲ್ ಸೇರಿಸಬಹುದು.',
    googleExisting: 'ಈ ಇಮೇಲ್‌ಗೆ ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ. ಅದರ ಗುಪ್ತಪದ ಬಳಸಿ ಲಾಗಿನ್ ಮಾಡಿ.',
    googleRegisterFirst: 'ಮೊದಲು Google ಮೂಲಕ ಖಾತೆ ತೆರೆಯಿರಿ.',
    googleLink: 'Google ಖಾತೆಯನ್ನು ಸಂಪರ್ಕಿಸಿ', googleDelete: 'Google ಮೂಲಕ ಖಾತೆ ಅಳಿಸಿ', googleConfirmDelete: 'ಈ ಖಾತೆ ಮತ್ತು ಉಳಿಸಿದ ಡೇಟಾವನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಬೇಕೇ?',
    verifyFirst: 'ಖಾತೆಯ ಸೆಟಪ್ ಮುಗಿಸಲು ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ.', chooseCategory: 'ಕನಿಷ್ಠ ಒಂದು ವರ್ಗವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
    privacyBody: 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ವಿವಿಧ ಸಾಧನಗಳಲ್ಲಿ ಬಳಸಲು ಇಮೇಲ್, ಪ್ರೊಫೈಲ್ ಮತ್ತು ಉಳಿಸಿದ ಚಟುವಟಿಕೆಯನ್ನು ಸಂಗ್ರಹಿಸುತ್ತೇವೆ. Resend ಖಾತೆಯ ಇಮೇಲ್‌ಗಳನ್ನು ತಲುಪಿಸುತ್ತದೆ. ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಖಾತೆ ಅಳಿಸಬಹುದು. ಬ್ಯಾಂಕಿಂಗ್ ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
    termsBody: 'ಈ ಸ್ವತಂತ್ರ ಯೋಜನೆ ಅವಕಾಶಗಳನ್ನು ಮತ್ತು ಪ್ರಕಟಿತ ಅರ್ಹತಾ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ಮೂಲದಲ್ಲಿ ನಿಯಮಗಳು ಮತ್ತು ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    name: 'ಪೂರ್ಣ ಹೆಸರು', email: 'ಇಮೇಲ್ ವಿಳಾಸ', password: 'ಗುಪ್ತಪದ', confirm: 'ಗುಪ್ತಪದವನ್ನು ದೃಢೀಕರಿಸಿ',
    show: 'ಗುಪ್ತಪದ ತೋರಿಸಿ', hide: 'ಗುಪ್ತಪದ ಮರೆಮಾಡಿ', tagline: 'ನಿಮಗೆ ಹೊಂದುವ ಪ್ರಯೋಜನಗಳನ್ನು ಹುಡುಕಿ.',
    description: 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಕರ್ನಾಟಕದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ, ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ನಿರ್ವಹಿಸಿ.',
    formDescription: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ತೆರೆಯಲು ಇಮೇಲ್ ವಿಳಾಸ ಬಳಸಿ.',
    createDescription: 'ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಗುಪ್ತಪದ ಬಳಸಿ.',
    preferences: 'ವರ್ಗಗಳು', state: 'ರಾಜ್ಯ', district: 'ಜಿಲ್ಲೆ', save: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ', saved: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಲಾಗಿದೆ.',
    exportReport: 'ವಿದ್ಯಾರ್ಥಿ ವರದಿಯನ್ನು PDF ಆಗಿ ಉಳಿಸಿ', exportData: 'ಮೂಲ ಡೇಟಾವನ್ನು ರಫ್ತು ಮಾಡಿ (JSON)', logout: 'ಲಾಗ್ ಔಟ್ ಮಾಡಿ', remove: 'ಖಾತೆ ಅಳಿಸಿ', removeHelp: 'ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಅಳಿಸಲು ಗುಪ್ತಪದ ನಮೂದಿಸಿ.',
    forgot: 'ಗುಪ್ತಪದ ಮರೆತಿರಾ?', reset: 'ಗುಪ್ತಪದ ಮರುಹೊಂದಿಸಿ', verify: 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ', verified: 'ಇಮೇಲ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    sendVerification: 'ಪರಿಶೀಲನಾ ಲಿಂಕ್ ಕಳುಹಿಸಿ', verificationSent: 'ಪರಿಶೀಲನಾ ಲಿಂಕ್ ವಿನಂತಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಇನ್‌ಬಾಕ್ಸ್ ನೋಡಿ.',
    recoverySent: 'ಪರಿಶೀಲಿಸಿದ ಖಾತೆಯ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್‌ಗಾಗಿ ಇನ್‌ಬಾಕ್ಸ್ ಅಥವಾ ಸ್ಪ್ಯಾಮ್ ಫೋಲ್ಡರ್ ನೋಡಿ. ಕೆಳಗೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು.',
    email_unavailable: 'ಇಮೇಲ್ ಮೂಲಕ ಗುಪ್ತಪದ ಮರುಹೊಂದಿಸುವ ಸೇವೆ ಈಗ ಲಭ್ಯವಿಲ್ಲ. Google ಲಾಗಿನ್ ಸಂಪರ್ಕಿಸಿದ್ದರೆ ಅದನ್ನು ಬಳಸಿ.',
    email_test_sender: 'ಆ್ಯಪ್ ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಸೇವೆಯನ್ನು ಬಳಸುತ್ತಿದೆ. ಪರಿಶೀಲಿಸಿದ ಡೊಮೇನ್ ಹೊಂದಿಸುವವರೆಗೆ ಮರುಹೊಂದಿಸುವ ಇಮೇಲ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ.',
    email_delivery_failed: 'ಪರಿಶೀಲನಾ ಇಮೇಲ್ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', bad_email_link: 'ಈ ಲಿಂಕ್ ಅಮಾನ್ಯವಾಗಿದೆ ಅಥವಾ ಅವಧಿ ಮುಗಿದಿದೆ.',
    verificationOptional: 'ಪ್ರಾಯೋಗಿಕ ಅವಧಿಯಲ್ಲಿ ಇಮೇಲ್ ಪರಿಶೀಲನೆ ಐಚ್ಛಿಕವಾಗಿದೆ. ಕಳುಹಿಸುವ ಡೊಮೇನ್ ಸಂಪರ್ಕಿಸುವವರೆಗೆ ಇಮೇಲ್ ಮೂಲಕ ಗುಪ್ತಪದ ಮರುಪಡೆಯುವಿಕೆ ಲಭ್ಯವಿಲ್ಲದಿರಬಹುದು.',
    resetDone: 'ಗುಪ್ತಪದ ಬದಲಾಗಿದೆ. ಈಗ ಲಾಗಿನ್ ಮಾಡಬಹುದು.',
    documents_remaining: 'ಖಾತೆಯನ್ನು ಅಳಿಸುವ ಮೊದಲು ನನ್ನ ದಾಖಲೆಗಳಿಂದ ನಿಮ್ಮ ಫೈಲ್‌ಗಳನ್ನು ಅಳಿಸಿ.',
    busy: 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ…', unavailable: 'ಖಾತೆ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    profile_changed: 'ಉಳಿಸುವಾಗ ಪ್ರೊಫೈಲ್ ಬದಲಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    api_missing: 'ಈ ಪೂರ್ವವೀಕ್ಷಣೆಯಲ್ಲಿ ಖಾತೆ ಸೇವೆ ಇಲ್ಲ. npm run dev ತೋರಿಸುವ ವಿಳಾಸವನ್ನು ತೆರೆಯಿರಿ.',
    invalid_request: 'ಫಾರ್ಮ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', invalid_registration: 'ಹೆಸರು ಮತ್ತು ಹೊಂದಾಣಿಕೆಯಾಗುವ ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಗುಪ್ತಪದಗಳನ್ನು ನಮೂದಿಸಿ.',
    invalid_credentials: 'ಈ ತಾಣದಲ್ಲಿ ಖಾತೆ ತೆರೆಯಲು ಬಳಸಿದ ಇಮೇಲ್ ಮತ್ತು ಗುಪ್ತಪದವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    cookie_required: 'ಲಾಗಿನ್ ಸ್ಥಿತಿ ಉಳಿಯಲಿಲ್ಲ. ಈ ತಾಣವನ್ನು Chrome, Safari ಅಥವಾ Firefox ನಲ್ಲಿ ತೆರೆದು ಕುಕಿಗಳಿಗೆ ಅನುಮತಿ ನೀಡಿ.',
    missing_required: 'ಗುರುತಿಸಿದ ಅಗತ್ಯ ಮಾಹಿತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.', invalid_date_of_birth: 'ಇಂದು ಅಥವಾ ಅದಕ್ಕೂ ಹಿಂದಿನ ಸರಿಯಾದ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.',
    invalid_indian_mobile: 'ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಸರಿಯಾದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.', age_education_mismatch: 'ಈ ಶಿಕ್ಷಣ ಮಟ್ಟವು ನಮೂದಿಸಿದ ವಯಸ್ಸಿಗೆ ಸಾಮಾನ್ಯವಲ್ಲ. ಸರಿಯಾಗಿದ್ದರೆ ಪರಿಶೀಲನೆ ಆಯ್ಕೆಯನ್ನು ದೃಢಪಡಿಸಿ.',
    invalid_occupation: 'ಪಟ್ಟಿಯಲ್ಲಿರುವ ಉದ್ಯೋಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.', contradictory_occupation: 'ಆಯ್ದ ಪ್ರಸ್ತುತ ಚಟುವಟಿಕೆಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ. ಪರಿಶೀಲಿಸಿ.',
    invalid_pin_code: 'ಆರು ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ.',
    invalid_school_class: 'ಆಯ್ದ ಶಾಲಾ ಹಂತದೊಳಗೆ ನಿಜವಾದ ತರಗತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    invalid_qualification: 'ಪೂರ್ಣಗೊಳಿಸಿದ ಅರ್ಹತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಇತರೆ ಆಯ್ಕೆಮಾಡಿ.',
    invalid_grading_format: 'ಈ ಶಿಕ್ಷಣ ಮಟ್ಟಕ್ಕೆ ಸರಿಹೊಂದುವ ಫಲಿತಾಂಶದ ಸ್ವರೂಪವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    invalid_marks: 'ಪಡೆದ ಅಂಕಗಳು ಮತ್ತು ಗರಿಷ್ಠ ಅಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    invalid_grading_scale: 'ಫಲಿತಾಂಶದಲ್ಲಿರುವ ಮಾಪಕ ಮತ್ತು ಅಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    contradictory_study_status: 'ಶಿಕ್ಷಣದ ಸ್ಥಿತಿ ಮತ್ತು ಪ್ರಸ್ತುತ ಚಟುವಟಿಕೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    invalid_state: 'ಅಧಿಕೃತ ಪಟ್ಟಿಯಿಂದ ರಾಜ್ಯ ಅಥವಾ ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ.', invalid_district: 'ಈ ರಾಜ್ಯಕ್ಕೆ ಸೇರಿದ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.', invalid_taluk: 'ಈ ಜಿಲ್ಲೆಗೆ ಸೇರಿದ ತಾಲೂಕು ಅಥವಾ ಉಪಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    age_occupation_mismatch: 'ನಿಮ್ಮ ವಯಸ್ಸು ಆಯ್ದ ಉದ್ಯೋಗಕ್ಕೆ ಹೊಂದದಿರಬಹುದು. ಜನ್ಮ ದಿನಾಂಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಸರಿಯಾದ ಉದ್ಯೋಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    draftSaved: 'ಕರಡು ಉಳಿಸಲಾಗಿದೆ. ಸಿದ್ಧರಾದಾಗ ಅಗತ್ಯ ಮಾಹಿತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
    registration_failed: 'ಖಾತೆ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಲಾಗಿನ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿ.',
    try_later: 'ಹಲವು ವಿನಂತಿಗಳು ಬಂದಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.', sign_in_required: 'ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ.',
    categories: ['ವಿದ್ಯಾರ್ಥಿ', 'ರೈತ', 'ಮಹಿಳೆ', 'ಹಿರಿಯ ನಾಗರಿಕ', 'ಅಂಗವೈಕಲ್ಯ ಹೊಂದಿರುವವರು', 'ಉದ್ಯಮಿ', 'ನಿರುದ್ಯೋಗಿ', 'ಕಡಿಮೆ ಆದಾಯದ ಕುಟುಂಬ', 'ಸಾಮಾನ್ಯ ನಾಗರಿಕ']
  }
};
export const accountWords = language => words[language];

const openProfileDrafts = new Map();
const editorAccount = account => ({ ...account, ...openProfileDrafts.get(account.id) });

export function rememberOpenProfile() {
  const form = document.querySelector('#profile-form[data-dirty=true]');
  if (!form) return;
  const previous = openProfileDrafts.get(form.dataset.profileId);
  openProfileDrafts.set(form.dataset.profileId, collectProfile(form, previous?.details ?? form.profileDetails));
}

export function clearProfileDrafts() {
  openProfileDrafts.clear();
  const form = document.querySelector('#profile-form');
  if (form) delete form.dataset.dirty;
}

async function accountResponse(method = 'GET', body, profileId, signal) {
  const response = await fetch(profileUrl('/api/account', profileId), {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(import.meta.env.DEV ? 'api_missing' : 'unavailable');
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export async function accountRequest(method, body, profileId, signal) {
  return (await accountResponse(method, body, profileId, signal)).account;
}

export function accountScreen(language, route, googleEnabled, account) {
  const t = words[language];
  const action = route.split('/')[0];
  if (route.startsWith('#google-')) {
    const message = route === '#google-existing-account' ? t.googleExisting : route === '#google-register-first' ? t.googleRegisterFirst : t.googleError;
    const next = route === '#google-register-first' ? '#register' : '#login';
    return `<main class="profile-page"><article><h1>${t.google}</h1><p>${message}</p><a href="${next}">${t.continue}</a></article></main>`;
  }
  if (route === '#privacy' || route === '#terms') {
    const privacy = route === '#privacy';
    return `<main class="profile-page"><article><h1>${privacy ? t.privacy : t.terms}</h1><p>${privacy ? t.privacyBody : t.termsBody}</p>${privacy ? `<p>${editorialPhotoCredit(language)}</p>` : ''}<a href="#login">${t.continue}</a></article></main>`;
  }
  if (route === '#profile-complete') {
    return `<main class="profile-page"><article class="profile-ready"><span class="profile-ready-mark" aria-hidden="true">✓</span>
      <h1>${language === 'kn' ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ!' : 'Your profile is ready!'}</h1>
      <p>${language === 'kn' ? 'ಈಗ ನಿಮ್ಮ ಮಾಹಿತಿಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕೋಣ.' : 'Now let’s find scholarships and government schemes that match the information you provided.'}</p>
      <p>${language === 'kn' ? 'ನಿಮ್ಮ ಮಾಹಿತಿ ಹೊಂದಾಣಿಕೆ ಮತ್ತು ಅರ್ಹತಾ ಪರಿಶೀಲನೆಗೆ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ನಾವು ಅದನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಯಾವುದೇ ಪೂರೈಕೆದಾರರಿಗೆ ಕಳುಹಿಸುವುದಿಲ್ಲ.' : 'Your information is used for matching and eligibility checks. We do not automatically submit it to any scholarship or scheme provider.'}</p>
      <div class="source-links"><a class="action" id="profile-ready-action" href="#find-benefits">${language === 'kn' ? 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ' : 'Check My Eligibility'}</a><a href="#home">${language === 'kn' ? 'ಮುಖಪುಟಕ್ಕೆ ಹೋಗಿ' : 'Go to home'}</a></div>
    </article></main>`;
  }
  if (['#forgot-password', '#reset-password', '#verify-email'].includes(action)) {
    const reset = action === '#reset-password';
    const verify = action === '#verify-email';
    const title = verify ? t.verify : t.reset;
    return `<main class="profile-page"><article><h1>${title}</h1><form id="email-form">
      ${verify ? '' : reset ? `<div class="account-field"><label for="new-password">${t.password}</label><input id="new-password" name="password" type="password" autocomplete="new-password" required minlength="12" maxlength="128"></div>
      <div class="account-field"><label for="confirm-password">${t.confirm}</label><input id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" required minlength="12" maxlength="128"></div>`
        : `<div class="account-field"><label for="recovery-email">${t.email}</label><input id="recovery-email" name="email" type="email" autocomplete="email" maxlength="254" required></div>`}
      <button class="action" type="submit">${title}</button></form><p id="account-status" role="status"></p><a href="${verify ? '#home' : '#login'}">${verify ? t.continue : t.signIn}</a></article></main>`;
  }
  if (['#profile', '#onboarding', '#verify-account'].includes(route)) {
    const verify = route === '#verify-account';
    const hasAccess = Boolean(account.email_verified_at || account.requires_email_verification === false);
    return `<main class="profile-page"><article>
      ${verify ? `<h1>${t.verify}</h1>` : profilePanel(editorAccount(account), language, route === '#onboarding')}
      <p id="account-email" class="profile-verification"></p>
      ${verify ? `<p>${t.verifyFirst}</p>` : ''}
      <form id="email-verification-form"><button class="secondary-action" type="submit">${t.sendVerification}</button></form>
      <p id="account-status" role="status"></p>
      ${route === '#profile' && hasAccess ? `<div class="source-links"><a class="action" href="${profileUrl('/api/account?view=report&lang=' + language, account.id).replaceAll('&', '&amp;')}">${t.exportReport}</a><a href="${profileUrl('/api/account?view=export', account.id).replaceAll('&', '&amp;')}" download>${t.exportData}</a></div>` : ''}
      ${route === '#profile' && hasAccess && !account.profile_owner_id && import.meta.env.VITE_FIREBASE_VAPID_KEY ? `<div><button type="button" class="secondary-action" id="register-push">${language === 'kn' ? 'ಪುಶ್ ಜ್ಞಾಪನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable push reminders'}</button><p id="push-status" role="status"></p></div>` : ''}
      ${googleEnabled && !verify && !account.profile_owner_id && !account.google_linked ? `<button class="secondary-action" id="google-link" type="button">${t.googleLink}</button>` : ''}
      ${route === '#profile' && hasAccess && !account.profile_owner_id ? `<details id="sessions"><summary>${language === 'kn' ? 'ಸಕ್ರಿಯ ಅಧಿವೇಶನಗಳು' : 'Active sessions'}</summary><div role="status"></div></details>` : ''}
      ${route === '#profile' && hasAccess && !account.profile_owner_id ? `<details><summary>${language === 'kn' ? 'ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ' : 'Change password'}</summary>
        ${account.email_verified_at ? '' : `<p>${language === 'kn' ? 'ಇಮೇಲ್ ಮೂಲಕ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ಮೊದಲು ನಿಮ್ಮ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ.' : 'Verify your email from this profile to enable email recovery. You can change your password here using your current password.'}</p>`}
        <form id="change-password-form">
          <label>${language === 'kn' ? 'ಪ್ರಸ್ತುತ ಪಾಸ್‌ವರ್ಡ್' : 'Current password'}<input type="password" name="currentPassword" autocomplete="current-password" maxlength="128" required></label>
          <label>${t.password}<input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <label>${t.confirm}<input type="password" name="confirmPassword" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <button class="action" type="submit">${language === 'kn' ? 'ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಿ' : 'Save new password'}</button>
          <a href="#forgot-password">${t.forgot}</a>
        </form></details>` : ''}
      ${account.profile_owner_id ? '' : `<details class="account-delete"><summary>${t.remove}</summary><p>${t.removeHelp}</p>
        <form id="delete-form"><label for="remove-password">${t.password}</label><input id="remove-password" name="password" type="password" autocomplete="current-password" required maxlength="128">
        <button type="submit" class="secondary-action">${t.remove}</button></form>
        ${googleEnabled && account.google_linked ? `<button class="secondary-action" id="google-delete" type="button">${t.googleDelete}</button>` : ''}
      </details>`}
    </article></main>`;
  }
  const register = route === '#register';
  return `<main class="auth-page"><section class="auth-intro">
    <div class="auth-editorial">
      <p class="editorial-label">${language === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ನೆರವು' : 'Scholarships & public benefits'}</p>
      <h1>${language === 'kn' ? 'ನಿಮ್ಮ ಸಾಮರ್ಥ್ಯ. ನಿಮ್ಮ ಅವಕಾಶಗಳು.' : 'Your potential.<br><em>Your opportunities.</em>'}</h1>
      <p>${language === 'kn' ? 'ನಿಮ್ಮ ಶಿಕ್ಷಣ, ಕೆಲಸ ಮತ್ತು ಕುಟುಂಬಕ್ಕೆ ಹೊಂದುವ ನೆರವನ್ನು ಹುಡುಕಿ.' : 'Find support for your studies, your work and your family.'}</p>
    </div>
    ${editorialPhoto(language, 'auth')}
  </section><article class="auth-card"><h2>${register ? t.register : t.signIn}</h2>
    <p>${register ? t.createDescription : t.formDescription}</p>
    <form id="auth-form">
      ${register ? `<div class="account-field"><label for="name">${t.name}</label><input id="name" name="name" autocomplete="name" maxlength="100" required></div>` : ''}
      <div class="account-field"><label for="email">${t.email}</label><input id="email" name="email" type="email" inputmode="email" autocapitalize="none" spellcheck="false" autocomplete="username" maxlength="254" required></div>
      <div class="account-field"><label for="password">${t.password}</label><input id="password" name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" ${register ? 'minlength="12"' : ''} maxlength="128" required></div>
      ${register ? `<div class="account-field"><label for="confirm">${t.confirm}</label><input id="confirm" name="confirmPassword" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></div>` : ''}
      <button class="secondary-action" type="button" id="toggle-password" aria-pressed="false">${t.show}</button>
      ${register ? `<label class="inline-check"><input type="checkbox" name="consent" required> ${t.consent}</label>`
        : `<label class="inline-check"><input type="checkbox" name="remember"> ${t.remember}</label>`}
      <label class="inline-check"><input type="checkbox" name="sharedDevice" autocomplete="off">
        ${language === 'kn' ? 'ಇದು ಸಾರ್ವಜನಿಕ ಅಥವಾ ಹಂಚಿದ ಸಾಧನ' : 'I’m using a public or shared device'}</label>
      <p class="profile-help" id="shared-device-help" hidden>${language === 'kn'
        ? 'ಪಾಸ್‌ವರ್ಡ್ ಮೂಲಕ ಲಾಗಿನ್ ಮಾಡಿ. 10 ನಿಮಿಷ ನಿಷ್ಕ್ರಿಯವಾದರೆ ಪ್ರವೇಶ ಮುಗಿಯುತ್ತದೆ. ಈ ಸಾಧನದಿಂದ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದ ಫೈಲ್‌ಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.'
        : 'Sign in with your password. Inactive sessions expire after 10 minutes. Files you download may stay on this device until you delete them.'}</p>
      <button class="action account-submit" type="submit">${register ? t.register : t.signIn}</button>
      ${googleEnabled ? `<button class="secondary-action account-submit" id="google-sign-in" type="button">${t.google}</button>` : ''}
      <p id="account-status" role="status"></p>
    </form>
    <div class="auth-alternate"><span>${register ? (language === 'kn' ? 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?' : 'Already have an account?') : (language === 'kn' ? 'ಇಲ್ಲಿ ಹೊಸಬರೇ?' : 'New here?')}</span>
      <a href="${register ? '#login' : '#register'}">${register ? t.signIn : t.register} →</a></div>
    <div class="source-links auth-footer">${register ? '' : `<a href="#forgot-password">${t.forgot}</a>`}<a href="#privacy">${t.privacy}</a><a href="#terms">${t.terms}</a></div>
  </article></main>`;
}

export function bindAccountScreen(language, route, account, update) {
  if (route === '#privacy' || route === '#terms' || route === '#profile-complete' || route.startsWith('#google-')) return;
  const t = words[language];
  const status = document.querySelector('#account-status');
  function bind(form, perform) {
    if (!form) return;
    form.onsubmit = async event => {
      event.preventDefault();
      const button = form.querySelector('[type=submit]');
      if (button.disabled) return;
      button.disabled = true;
      status.textContent = t.busy;
      try {
        await perform(new FormData(form));
      } catch (error) {
        status.textContent = Object.hasOwn(t, error.message) ? t[error.message] : t.unavailable;
      } finally {
        button.disabled = false;
      }
    };
  }
  const emailForm = document.querySelector('#email-form');
  if (emailForm) {
    const [action, token] = route.slice(1).split('/');
    bind(emailForm, async data => {
      await accountResponse('POST', { action, token, ...Object.fromEntries(data) });
      if (action === 'verify-email') update(await accountRequest());
      if (action === 'reset-password') update(null);
      status.textContent = action === 'verify-email' ? t.verified : action === 'reset-password' ? t.resetDone : t.recoverySent;
      if (action !== 'forgot-password') emailForm.hidden = true;
    });
  } else if (['#profile', '#onboarding', '#verify-account'].includes(route)) {
    bind(document.querySelector('#change-password-form'), async data => {
      await accountRequest('POST', { action: 'change-password', ...Object.fromEntries(data) });
      update(null, '#login');
    });
    const sessions = document.querySelector('#sessions');
    if (sessions) bindSessions(sessions, language, t);
    document.querySelector('#account-email').textContent = account.email;
    const verification = document.querySelector('#email-verification-form');
    verification.hidden = Boolean(account.email_verified_at || account.profile_owner_id || account.requires_email_verification === false);
    if (account.email_verified_at || account.requires_email_verification === false) {
      document.querySelector('#account-email').append(' · ' + (account.email_verified_at ? t.verified : t.verificationOptional));
    }
    if (!account.email_verified_at && !account.profile_owner_id) {
      bind(verification, async () => {
        await accountResponse('POST', { action: 'send-verification' });
        status.textContent = t.verificationSent;
      });
      if (account.requires_email_verification === false && route === '#profile') {
        fetch('/api/account?view=email-config').then(response => response.json()).then(({ enabled }) => {
          if (enabled) verification.hidden = false;
        }).catch(() => {});
      }
    }
    const push = document.querySelector('#register-push');
    if (push) push.onclick = async () => {
      const feedback = document.querySelector('#push-status');
      push.disabled = true;
      try {
        const { registerPush } = await import('./firebase-push.js');
        const token = await registerPush(message => { feedback.textContent = message; });
        await accountResponse('PUT', { action: 'register-push', token, consent: true });
        feedback.textContent = language === 'kn' ? 'ಈ ಸಾಧನದಲ್ಲಿ ಪುಶ್ ಜ್ಞಾಪನೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ.' : 'Push reminders are enabled on this device.';
      } catch (error) {
        const blocked = Notification.permission === 'denied' || error.message === 'permission_required';
        feedback.textContent = language === 'kn'
          ? blocked ? 'Chrome ಅಧಿಸೂಚನೆ ಅನುಮತಿಯನ್ನು ನಿರ್ಬಂಧಿಸಿದೆ. ಸೈಟ್ ಅನುಮತಿಯಲ್ಲಿ Notifications ಅನ್ನು Allow ಮಾಡಿ.' : 'ಪುಶ್ ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲಾಗಲಿಲ್ಲ. ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
          : blocked ? 'Chrome blocked notifications. Set Notifications to Allow in this site’s permissions.' : 'The push service could not connect. Reload the page and try again.';
      } finally {
        push.disabled = false;
      }
    };
    const form = document.querySelector('#profile-form');
    if (form) {
      bindProfilePhoto(language, account.id, async () => update(await accountRequest('GET', undefined, account.id), '#profile'));
      const workingAccount = editorAccount(account);
      form.dataset.profileId = account.id;
      form.profileDetails = workingAccount.details;
      const revealField = bindProfileEditor(form, workingAccount, language, t);
      const view = document.querySelector('#profile-view');
      const edit = document.querySelector('#edit-profile');
      const cancel = document.querySelector('#cancel-profile');
      const editProfile = () => { view.hidden = true; form.hidden = false; form.querySelector('input,select')?.focus(); };
      if (edit) {
        edit.onclick = editProfile;
        if (openProfileDrafts.has(account.id)) editProfile();
      }
      const markDirty = () => { form.dataset.dirty = 'true'; };
      const markSaved = details => {
        openProfileDrafts.delete(account.id);
        delete form.dataset.dirty;
        if (details) form.profileDetails = details;
      };
      const comparable = key => key === 'categories' ? [...(account[key] ?? [])] : account[key] ?? '';
      const persisted = { name: comparable('name'), state: comparable('state'), district: comparable('district'),
        categories: comparable('categories'), details: { ...account.details } };
      const sameValue = (key, a, b) => key === 'categories'
        ? JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
        : String(a ?? '').trim() === String(b ?? '').trim();
      function changedProfile(profile) {
        const details = {};
        for (const key of new Set([...Object.keys(persisted.details), ...Object.keys(profile.details)])) {
          if (!sameValue(key, persisted.details[key], profile.details[key])) details[key] = profile.details[key] ?? '';
        }
        const changes = { details };
        for (const key of ['name', 'state', 'district', 'categories']) {
          if (!sameValue(key, persisted[key], profile[key])) changes[key] = profile[key];
        }
        return changes;
      }
      form.saveProfilePage = async (section, step) => {
        const profile = collectProfile(form, form.profileDetails);
        const changes = { details: {} };
        const fields = new Set([...section.querySelectorAll('[name]:not(:disabled)')].map(control => control.name));
        for (const multi of section.querySelectorAll('[data-multi-key]')) fields.add(multi.dataset.multiKey);
        if (fields.has('existingBenefitStatus')) fields.add('existingBenefits');
        if (fields.has('occupationChoice') || fields.has('studyStatus')) {
          changes.categories = profile.categories;
          for (const key of ['occupationTypes', 'studyStatus', 'educationLevel', 'education']) fields.add(key);
        }
        if (fields.has('dateOfBirth')) {
          fields.add('spokenInstructions');
          fields.add('voiceAssistance');
          if (ageFromDateOfBirth(profile.details.dateOfBirth) === 0) fields.add('studyStatus');
        }
        for (const key of fields) {
          if (['name', 'state', 'district'].includes(key)) changes[key] = profile[key];
          else if (!['categories', 'occupationChoice'].includes(key) && !key.endsWith('Option')) changes.details[key] = profile.details[key] ?? '';
        }
        const patch = changedProfile(profile);
        for (const key of Object.keys(patch.details)) if (!(key in changes.details)) delete patch.details[key];
        for (const key of ['name', 'state', 'district', 'categories']) if (!(key in changes)) delete patch[key];
        status.textContent = t.busy;
        try {
          const saved = await accountRequest('PUT', { action: 'profile-step', step, ...patch }, account.id);
          if (!form.isConnected) return false;
          form.profileDetails = saved.details;
          const { details, ...properties } = patch;
          Object.assign(persisted, properties);
          Object.assign(persisted.details, details);
          update(saved);
          // Keep any edits made while the save was in flight in this tab.
          const latest = collectProfile(form, saved.details);
          const unchanged = Object.entries(changes.details).every(([key, value]) => sameValue(key, latest.details[key], value)) &&
            ['name', 'state', 'district', 'categories'].every(key => !(key in changes) || sameValue(key, latest[key], changes[key]));
          if (unchanged) {
            delete form.dataset.dirty;
            openProfileDrafts.delete(account.id);
            status.textContent = language === 'kn' ? 'ಈ ಹಂತ ಉಳಿಸಲಾಗಿದೆ.' : 'This page is saved.';
          } else {
            status.textContent = language === 'kn' ? 'ಹೊಸ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲು ಮತ್ತೆ ಮುಂದೆ ಒತ್ತಿ.' : 'Choose Next again to save your latest changes.';
          }
          return unchanged;
        } catch (error) {
          status.textContent = Object.hasOwn(t, error.message) ? t[error.message] :
            (language === 'kn' ? 'ಈ ಹಂತ ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಮುಂದೆ ಒತ್ತಿ.' : 'This page could not be saved. Choose Next to retry.');
          return false;
        }
      };
      form.addEventListener('input', markDirty);
      form.addEventListener('change', markDirty);
      if (openProfileDrafts.has(account.id)) markDirty();
      for (const button of form.querySelectorAll('[data-upload-certificate]')) button.onclick = async () => {
        const card = button.closest('details');
        const input = card.querySelector('[data-certificate-file]');
        const feedback = card.querySelector('[data-certificate-status]');
        const file = input.files[0];
        const kn = language === 'kn';
        if (!file?.size || file.size > 3_000_000) {
          feedback.textContent = kn ? '3 MB ಒಳಗಿನ PDF, JPG ಅಥವಾ PNG ಆಯ್ಕೆಮಾಡಿ.' : 'Choose a PDF, JPG or PNG up to 3 MB.';
          return;
        }
        const profile = collectProfile(form, form.profileDetails);
        if (!validDateOfBirth(profile.details.dateOfBirth)) {
          revealField('dateOfBirth');
          focusProfileField(form, 'dateOfBirth', t.invalid_date_of_birth);
          return;
        }
        const minor = ageFromDateOfBirth(profile.details.dateOfBirth) < 18;
        if (!window.confirm(minor
          ? (kn ? 'ನಾನು ಈ ಮಗುವಿನ ಪೋಷಕ ಅಥವಾ ಕಾನೂನುಬದ್ಧ ಪಾಲಕ. ಈ ದಾಖಲೆಯನ್ನು ಉಳಿಸಲು ಒಪ್ಪುತ್ತೇನೆ.' : 'I am this child’s parent or legal guardian and agree to store this document.')
          : (kn ? 'ಈ ದಾಖಲೆ ಆಯ್ದ ವ್ಯಕ್ತಿಗೆ ಸೇರಿದ್ದು, ಉಳಿಸಲು ನನಗೆ ಅನುಮತಿ ಇದೆ.' : 'This document belongs to the selected person and I have permission to store it.'))) return;
        button.disabled = true;
        feedback.textContent = t.busy;
        try {
          const saved = await accountRequest('PUT', { action: 'profile-draft', ...profile }, account.id);
          markSaved(saved.details);
          const category = button.dataset.uploadCertificate;
          const send = confirmed => fetch(profileUrl('/api/documents', account.id), { method: 'POST', body: file,
            headers: { 'Content-Type': file.type, 'X-Document-Name': encodeURIComponent(button.dataset.documentName || documentLabel(category, language)),
              'X-Document-Category': category, 'X-Document-Consent': '1', 'X-Guardian-Confirmed': minor ? '1' : '0',
              'X-Document-Academic': JSON.stringify({ stage: button.dataset.documentStage || '' }),
              'X-Document-Type-Confirmed': confirmed ? '1' : '0' } });
          let response = await send(false);
          let data = await response.json();
          if (data.error === 'document_uncertain' && window.confirm(kn
            ? 'ದಾಖಲೆಯ ವಿಧ ಖಚಿತವಾಗಲಿಲ್ಲ. ಸರಿಯಾದ ದಾಖಲೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿದ್ದೀರಾ?'
            : 'We could not identify the document type. Have you checked that this is the correct document?')) {
            response = await send(true);
            data = await response.json();
          }
          if (!response.ok && data.error !== 'duplicate_document') throw new Error(data.error);
          const reference = Object.hasOwn(certificateReferences, category) ? await fetch(profileUrl('/api/documents?view=select', account.id), { method: 'POST',
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: data.id }) })
            : null;
          if (reference && !reference.ok) throw new Error('document_selection_failed');
          input.value = '';
          feedback.textContent = kn ? 'ಉಳಿಸಲಾಗಿದೆ. ನನ್ನ ದಾಖಲೆಗಳಲ್ಲಿ ನೋಡಿ.' : 'Saved and linked. You can view it in My Documents.';
        } catch (error) {
          feedback.textContent = ({
            document_mismatch: kn ? 'ಬೇರೆ ವಿಧದ ದಾಖಲೆ ಕಂಡುಬಂದಿದೆ.' : 'This looks like a different document type.',
            unreadable: kn ? 'ಇನ್ನಷ್ಟು ಸ್ಪಷ್ಟವಾದ ಪ್ರತಿ ಆಯ್ಕೆಮಾಡಿ.' : 'Choose a clearer scan or photo.',
            document_uncertain: kn ? 'ದಾಖಲೆಯ ವಿಧ ದೃಢಪಟ್ಟಿಲ್ಲ.' : 'Document type was not confirmed.',
            vault_locked: kn ? 'ಮೊದಲು ನನ್ನ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಿರಿ.' : 'Unlock My Documents first.',
            prohibited: kn ? 'ಈ ದಾಖಲೆಯನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.' : 'This file contains information the vault cannot store.',
            document_selection_failed: kn ? 'ನನ್ನ ದಾಖಲೆಗಳಲ್ಲಿ ಫೈಲ್ ಪರಿಶೀಲಿಸಿ.' : 'Check My Documents to link the saved file.'
          })[error.message] ?? t.unavailable;
        } finally { button.disabled = false; }
      };
      for (const button of form.querySelectorAll('[data-upload-certificate]')) {
        const category = button.dataset.uploadCertificate;
        const reference = Object.hasOwn(certificateReferences, category) && certificateReferences[category];
        if (reference && workingAccount.details?.[reference]) button.closest('details').querySelector('[data-certificate-status]').textContent =
          language === 'kn' ? 'ದಾಖಲೆ ಲಿಂಕ್ ಮಾಡಲಾಗಿದೆ. ನನ್ನ ದಾಖಲೆಗಳಲ್ಲಿ ನೋಡಿ.' : 'A document is linked. View it in My Documents.';
      }
      for (const link of form.querySelectorAll('[data-profile-document]')) link.onclick = async event => {
        event.preventDefault();
        if (link.getAttribute('aria-busy') === 'true') return;
        const profile = collectProfile(form, form.profileDetails);
        if (!validDateOfBirth(profile.details.dateOfBirth)) {
          revealField('dateOfBirth');
          focusProfileField(form, 'dateOfBirth', t.invalid_date_of_birth);
          return;
        }
        link.setAttribute('aria-busy', 'true');
        try {
          const saved = await accountRequest('PUT', { action: 'profile-draft', ...profile }, account.id);
          markSaved(saved.details);
          update(saved, link.hash);
        } catch (error) {
          status.textContent = t[error.message] ?? t.unavailable;
        } finally { link.removeAttribute('aria-busy'); }
      };
      if (cancel) cancel.onclick = () => { rememberOpenProfile(); form.hidden = true; view.hidden = false; };
      const draft = document.querySelector('#save-profile-draft');
      if (draft) draft.onclick = async () => {
        const pin = form.elements.namedItem('pinCode');
        if (pin.value && !/^\d{6}$/.test(pin.value)) {
          focusProfileField(form, 'pinCode', t.invalid_pin_code);
          return;
        }
        draft.disabled = true; status.textContent = t.busy;
        try {
          const profile = collectProfile(form, form.profileDetails);
          const saved = await accountRequest('PUT', { action: 'profile-draft', ...profile }, account.id);
          markSaved(saved.details);
          update(saved);
          status.textContent = t.draftSaved;
        } catch (error) {
          status.textContent = Object.hasOwn(t, error.message) ? t[error.message] : t.unavailable;
        } finally { draft.disabled = false; }
      };
      bind(form, async data => {
        const profile = collectProfile(form, form.profileDetails);
        const error = validateProfilePayload(profile)[0];
        if (error) {
          revealField(error.field);
          focusProfileField(form, error.field, t[error.code] ?? t.invalid_request);
          if (form.elements.namedItem('spokenInstructions').value === 'yes') speak(t[error.code] ?? t.invalid_request, language);
          return;
        }
        const saved = await accountRequest('PUT', route === '#onboarding' ?
          { action: 'profile-finish', ...changedProfile(profile) } : profile, account.id);
        markSaved(saved.details);
        update(saved, route === '#onboarding' ? '#profile-complete' : '#profile');
        const currentStatus = document.querySelector('#account-status');
        if (currentStatus) currentStatus.textContent = t.saved;
      });
    }
    bind(document.querySelector('#delete-form'), async data => {
      update(await accountRequest('POST', { action: 'delete', password: data.get('password') }), '#login');
    });
    for (const intent of ['link', 'delete']) {
      const button = document.querySelector('#google-' + intent);
      if (!button) continue;
      button.onclick = async () => {
        if (intent === 'delete' && !window.confirm(t.googleConfirmDelete)) return;
        button.disabled = true;
        try {
          const { url } = await accountResponse('POST', { action: 'google-manage', intent });
          location.assign(url);
        } catch {
          status.textContent = t.googleError;
          button.disabled = false;
        }
      };
    }
  } else {
    const form = document.querySelector('#auth-form');
    const google = document.querySelector('#google-sign-in');
    const sharedDevice = form.elements.namedItem('sharedDevice');
    const remember = form.elements.namedItem('remember');
    sharedDevice.onchange = () => {
      const shared = sharedDevice.checked;
      document.querySelector('#shared-device-help').hidden = !shared;
      if (remember) {
        if (shared) remember.checked = false;
        remember.disabled = shared;
      }
      if (google) google.disabled = shared;
    };
    sharedDevice.onchange();
    if (google) google.onclick = () => {
      const register = route === '#register';
      const consent = form.elements.namedItem('consent');
      if (register && !consent.reportValidity()) return;
      if (register && !window.confirm(t.googleRegisterConfirm)) return;
      location.href = '/api/account?view=google-start&intent=' + (register ? 'register&consent=1' : 'login');
    };
    const toggle = document.querySelector('#toggle-password');
    toggle.onclick = () => {
      const visible = toggle.getAttribute('aria-pressed') === 'true';
      for (const field of form.querySelectorAll('input[autocomplete$=password]')) field.type = visible ? 'password' : 'text';
      toggle.setAttribute('aria-pressed', String(!visible));
      toggle.textContent = visible ? t.show : t.hide;
    };
    bind(form, async data => {
      const register = route === '#register';
      await accountRequest('POST', { ...Object.fromEntries(data), consent: data.has('consent'),
        remember: data.has('remember'), sharedDevice: data.has('sharedDevice'), action: register ? 'register' : 'login' });
      const next = await accountRequest('GET');
      if (!next) throw new Error('cookie_required');
      update(next, '#home');
    });
  }
}

function bindSessions(panel, language, t) {
  const result = panel.querySelector('[role=status]');
  const kn = language === 'kn';
  async function load() {
    try {
      const response = await fetch('/api/account?view=sessions');
      if (!response.ok) throw new Error();
      const { sessions, failedUnlocks } = await response.json();
      result.replaceChildren();
      if (failedUnlocks > 0) {
        const recent = document.createElement('p');
        recent.textContent = kn ? `ಕಳೆದ 24 ಗಂಟೆಗಳಲ್ಲಿ ವಿಫಲವಾದ ದಾಖಲೆ ಪ್ರವೇಶ ಪ್ರಯತ್ನಗಳು · ${failedUnlocks}`
          : `Failed vault unlocks in the last 24 hours · ${failedUnlocks}`;
        result.append(recent);
      }
      for (const session of sessions) {
        const row = document.createElement('p');
        row.textContent = new Intl.DateTimeFormat(kn ? 'kn-IN' : 'en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(session.created_at))
          + ' · ' + (session.current ? (kn ? 'ಈ ಅಧಿವೇಶನ' : 'This session') : (kn ? 'ಇನ್ನೊಂದು ಅಧಿವೇಶನ' : 'Another session'));
        result.append(row);
        if (session.current) continue;
        const button = document.createElement('button');
        button.className = 'secondary-action';
        button.textContent = kn ? 'ಅಧಿವೇಶನ ಮುಗಿಸಿ' : 'End session';
        row.append(' ', button);
        button.onclick = async () => {
          button.disabled = true;
          try { await accountResponse('POST', { action: 'revoke-session', id: session.id }); await load(); }
          catch { button.disabled = false; row.append(' ' + t.unavailable); }
        };
      }
    } catch { result.textContent = t.unavailable; }
  }
  panel.ontoggle = () => { if (panel.open) load(); };
}
