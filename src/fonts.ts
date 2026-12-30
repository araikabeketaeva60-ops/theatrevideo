import {continueRender, delayRender, staticFile} from 'remotion';
const faces: [string, string, FontFaceDescriptors][] = [
  ['Cormorant', 'Cormorant.ttf', {weight: '300 700'}],
  ['Cormorant', 'Cormorant-Italic.ttf', {weight: '300 700', style: 'italic'}],
  ['Montserrat', 'Montserrat.ttf', {weight: '100 900'}],
];
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(faces.map(([n, f, d]) => new FontFace(n, `url(${staticFile('fonts/' + f)})`, d).load()))
    .then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); });
}
