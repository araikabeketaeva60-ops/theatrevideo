/**
 * All on-screen copy lives here.
 *
 * SCRIPT: the play's script document was not supplied with the footage, so
 * nothing is invented. When you have it, fill in `scriptTitle` (exactly as
 * written on the document) and up to three real lines in `scriptExcerpts`,
 * then re-render: they will appear on the script cover and on the pages.
 * Leave them empty and the pages render as softly-focused, unreadable text.
 */
export const content = {
  scriptTitle: '' as string, // e.g. the title from the script's cover page
  scriptExcerpts: [] as string[], // real lines from the script, verbatim

  hook: ['Бүгін — алғашқы дайындық.', 'Ертең — үлкен сахна!'],
  story: 'Әр қойылым бір парақтан басталады…',
  firsts: ['Алғашқы оқылым.', 'Алғашқы эмоция.', 'Алғашқы қадам.'],
  character: [
    'Олар жай ғана мәтін оқып жатқан жоқ…',
    'Олар кейіпкердің өмірін сезіне бастады.',
  ],
  words: ['Ізденіс', 'Еңбек', 'Сезім', 'Сенім'],
  climax: [
    'Бүгін олар дайындалып жатыр.',
    'Бір күні сіз олардың өнеріне қол соғасыз.',
  ],
  premiere: 'ПРЕМЬЕРАҒА ДАЙЫНДЫҚ',
  soon: 'ЖУЫРДА',
  tagline: 'Бұл — үлкен оқиғаның бастамасы…',
  theatre: 'QARSAQBAEV THEATRE',
  scriptWord: 'СЦЕНАРИЙ',
};
