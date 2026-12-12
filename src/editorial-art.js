export function editorialPhoto(language, placement) {
  const alt = language === 'kn'
    ? 'ಬೆಂಗಳೂರಿನ ರಾಜ್ಯ ಕೇಂದ್ರ ಗ್ರಂಥಾಲಯದ ಒಳಗೆ ಬಾಗಿದ ಮರದ ಪುಸ್ತಕದ ಕಪಾಟುಗಳು ಮತ್ತು ಓದುವ ಮೇಜುಗಳು.'
    : 'Curved wooden bookshelves and reading tables inside Bengaluru’s State Central Library.';
  const auth = placement === 'auth';
  return `<img class="editorial-photo" src="/state-central-library-640.webp"
    srcset="/state-central-library-640.webp 640w, /state-central-library-1200.webp 1200w"
    sizes="(max-width: 760px) 100vw, ${auth ? '52vw' : '48vw'}"
    width="1200" height="675" alt="${alt}" decoding="async" fetchpriority="${auth ? 'high' : 'auto'}">`;
}

export function editorialPhotoCredit(language) {
  const caption = language === 'kn' ? 'ರಾಜ್ಯ ಕೇಂದ್ರ ಗ್ರಂಥಾಲಯ, ಬೆಂಗಳೂರು' : 'State Central Library, Bengaluru';
  return `<span class="editorial-photo-credit"><a href="https://commons.wikimedia.org/wiki/File:State_Central_Library_in_Cubbon_Park,_Bangalore_(Indoor).jpg">${caption} · Elisachang</a>
    <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></span>`;
}
