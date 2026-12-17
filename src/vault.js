import { vaultMarkup, mountVault } from './vault-ui.js';
import './document-library.css';

const labels = {
  en: {
    title: 'My documents', intro: 'Upload and view documents for the selected profile.',
    add: 'Add a document', saved: 'Saved documents', openLibrary: 'View all documents for this profile', cancel: 'Cancel', retry: 'Try again',
    searchHint: 'Search by name or type', clear: 'Clear filters', emptyLibrary: 'This profile has no documents yet.',
    count: (shown, total) => `${shown} of ${total} ${total === 1 ? 'document' : 'documents'}`,
    previous: 'Previous page', next: 'Next page', page: (page, total) => `Page ${page} of ${total}`,
    chooseCategory: 'Choose a document type', renew: 'Needs renewal', expiresSoon: 'Expires soon',
    notice: 'Upload a readable PDF, JPG or PNG up to 3 MB. PDFs can have up to three pages. Do not upload banking records, passbooks, card details, or banking credentials.',
    name: 'Document name', category: 'Category', issued: 'Issue date', expires: 'Expiry date', file: 'Choose a file', camera: 'Take a document photo',
    consent: 'This document is mine to upload and contains no banking information.',
    upload: 'Screen and upload', save: 'Save changes', edit: 'Edit details', search: 'Search documents', all: 'All categories',
    download: 'Download', preview: 'View document', hide: 'Close preview', remove: 'Delete', confirm: 'Permanently delete this document?',
    loading: 'Loading…', screening: 'Screening the file before storing it…', uploaded: 'Saved to this profile.',
    empty: 'No matching documents.', processing: 'Upload incomplete or deletion pending. Retry deletion in a moment.',
    invalid_file: 'Use a valid PDF, JPG or PNG, up to 3 MB.', invalid_request: 'Check the document name, category and dates.',
    prohibited: 'Banking information was detected. The file was rejected.', unreadable: 'We could not confirm the document category from readable text. Try a clearer copy.',
    unsupported_pdf: 'Use a PDF of up to three pages without attachments or scripts.',
    screening_busy: 'Screening is busy. Wait a moment and try again.', storage_unavailable: 'Private storage is temporarily unavailable.',
    vault_limit: 'Your vault has reached its document limit.', failed: 'The request could not be completed.'
  },
  kn: {
    title: 'ನನ್ನ ದಾಖಲೆಗಳು', intro: 'ಆಯ್ದ ಪ್ರೊಫೈಲ್‌ನ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ವೀಕ್ಷಿಸಿ.',
    add: 'ದಾಖಲೆ ಸೇರಿಸಿ', saved: 'ಉಳಿಸಿದ ದಾಖಲೆಗಳು', openLibrary: 'ಈ ಪ್ರೊಫೈಲ್‌ನ ಎಲ್ಲಾ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ', cancel: 'ರದ್ದುಮಾಡಿ', retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    searchHint: 'ಹೆಸರು ಅಥವಾ ವಿಧದ ಮೂಲಕ ಹುಡುಕಿ', clear: 'ಶೋಧಕಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ', emptyLibrary: 'ಈ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಇನ್ನೂ ದಾಖಲೆಗಳಿಲ್ಲ.',
    count: (shown, total) => `${total} ದಾಖಲೆಗಳಲ್ಲಿ ${shown} ತೋರಿಸಲಾಗಿದೆ`,
    previous: 'ಹಿಂದಿನ ಪುಟ', next: 'ಮುಂದಿನ ಪುಟ', page: (page, total) => `${total}ರಲ್ಲಿ ${page}ನೇ ಪುಟ`,
    chooseCategory: 'ದಾಖಲೆಯ ವಿಧ ಆಯ್ಕೆಮಾಡಿ', renew: 'ನವೀಕರಣ ಅಗತ್ಯ', expiresSoon: 'ಅವಧಿ ಶೀಘ್ರ ಮುಗಿಯಲಿದೆ',
    notice: '3 MB ವರೆಗಿನ ಓದಲು ಸಾಧ್ಯವಿರುವ PDF, JPG ಅಥವಾ PNG ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. PDF ಗರಿಷ್ಠ ಮೂರು ಪುಟಗಳಿರಲಿ. ಬ್ಯಾಂಕ್ ದಾಖಲೆಗಳು, ಪಾಸ್‌ಬುಕ್‌ಗಳು ಅಥವಾ ಬ್ಯಾಂಕಿಂಗ್ ವಿವರಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ.',
    name: 'ದಾಖಲೆಯ ಹೆಸರು', category: 'ವರ್ಗ', issued: 'ನೀಡಿದ ದಿನಾಂಕ', expires: 'ಅವಧಿ ಮುಕ್ತಾಯ', file: 'ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ', camera: 'ದಾಖಲೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    consent: 'ಈ ದಾಖಲೆಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ನನಗೆ ಹಕ್ಕಿದೆ ಮತ್ತು ಇದರಲ್ಲಿ ಬ್ಯಾಂಕಿಂಗ್ ಮಾಹಿತಿ ಇಲ್ಲ.',
    upload: 'ಪರಿಶೀಲಿಸಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ', save: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ', edit: 'ವಿವರಗಳನ್ನು ಸಂಪಾದಿಸಿ', search: 'ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ', all: 'ಎಲ್ಲ ವರ್ಗಗಳು',
    download: 'ಡೌನ್‌ಲೋಡ್', preview: 'ದಾಖಲೆ ವೀಕ್ಷಿಸಿ', hide: 'ಪೂರ್ವವೀಕ್ಷಣೆ ಮುಚ್ಚಿ', remove: 'ಅಳಿಸಿ', confirm: 'ಈ ದಾಖಲೆಯನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಬೇಕೇ?',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…', screening: 'ಸಂಗ್ರಹಿಸುವ ಮೊದಲು ಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…', uploaded: 'ಈ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.',
    empty: 'ಹೊಂದುವ ದಾಖಲೆಗಳಿಲ್ಲ.', processing: 'ಅಪ್‌ಲೋಡ್ ಅಪೂರ್ಣವಾಗಿದೆ ಅಥವಾ ಅಳಿಸುವಿಕೆ ಬಾಕಿಯಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    invalid_file: '3 MB ವರೆಗಿನ ಸರಿಯಾದ PDF, JPG ಅಥವಾ PNG ಬಳಸಿ.', invalid_request: 'ದಾಖಲೆಯ ಹೆಸರು, ವರ್ಗ ಮತ್ತು ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    prohibited: 'ಬ್ಯಾಂಕಿಂಗ್ ಮಾಹಿತಿ ಪತ್ತೆಯಾಗಿದೆ. ಫೈಲ್ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ.', unreadable: 'ದಾಖಲೆಯ ವರ್ಗವನ್ನು ದೃಢೀಕರಿಸಲು ಆಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟವಾದ ಪ್ರತಿಯನ್ನು ಬಳಸಿ.',
    unsupported_pdf: 'ಲಗತ್ತುಗಳು ಅಥವಾ ಸ್ಕ್ರಿಪ್ಟ್‌ಗಳಿಲ್ಲದ ಮೂರು ಪುಟಗಳವರೆಗಿನ PDF ಬಳಸಿ.',
    screening_busy: 'ಪರಿಶೀಲನೆ ಕಾರ್ಯನಿರತವಾಗಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', storage_unavailable: 'ಖಾಸಗಿ ಸಂಗ್ರಹ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.',
    vault_limit: 'ದಾಖಲೆ ಸಂಗ್ರಹ ಮಿತಿಯನ್ನು ತಲುಪಿದೆ.', failed: 'ವಿನಂತಿ ಪೂರ್ಣಗೊಳಿಸಲು ಆಗಲಿಲ್ಲ.'
  }
};

export const vaultTitle = language => labels[language].title;
export const vaultScreen = (language, account, params) => vaultMarkup(language, account, labels[language], params);
export const bindVault = (language, account, params) => mountVault(language, account, params, labels[language]);
