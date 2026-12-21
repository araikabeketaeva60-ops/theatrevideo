// Downloads the Cormorant Garamond + Montserrat subsets used by the teaser into
// public/fonts and writes src/fontfaces.json, so rendering never needs network.
const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');
const want = [
  ['CormorantGaramond', 'normal', ['500', '600', '700']],
  ['CormorantGaramond', 'italic', ['500', '600']],
  ['Montserrat', 'normal', ['400', '500', '600']],
];
const subsets = ['cyrillic-ext', 'cyrillic', 'latin-ext', 'latin'];
const faces = [];
for (const [name, style, weights] of want) {
  const info = require(`@remotion/google-fonts/${name}`).getInfo();
  for (const w of weights) {
    for (const s of subsets) {
      const url = info.fonts[style][w][s];
      const file = `${name}-${style}-${w}-${s}.woff2`;
      const dest = path.join('public/fonts', file);
      if (!fs.existsSync(dest)) execFileSync('curl', ['-sSfL', '-o', dest, url]);
      faces.push({family: info.fontFamily, style, weight: w, file, unicodeRange: info.unicodeRanges[s]});
    }
  }
}
fs.writeFileSync('src/fontfaces.json', JSON.stringify(faces, null, 1));
console.log(faces.length, 'faces');
