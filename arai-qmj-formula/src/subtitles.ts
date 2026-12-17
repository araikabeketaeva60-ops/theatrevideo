// Pure subtitle paging (shared by the video and the .srt exporter).
// Rules: 4–6 words per line max, never more than 2 lines, never split a word.
export type Cue = {start: number; end: number; text: string; gold: string[]};
export type Page = {start: number; end: number; lines: string[][]; gold: string[]};

const MAX_WORDS = 5;
const MAX_CHARS = 27; // ≈ 900 px at 50 px Noto Sans SemiBold

const toLines = (words: string[]): string[][] => {
  const lines: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    const len = [...cur, w].join(' ').length;
    if (cur.length && (cur.length >= MAX_WORDS || len > MAX_CHARS)) {
      lines.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines;
};

const balance = (lines: string[][]): string[][] => {
  // two lines: move words so the lines are visually even, a dash never starts a line
  if (lines.length !== 2) return lines;
  const all = [...lines[0], ...lines[1]];
  let best = lines;
  let bestDiff = Infinity;
  for (let k = 1; k < all.length; k++) {
    const a = all.slice(0, k);
    const b = all.slice(k);
    if (a.length > MAX_WORDS || b.length > MAX_WORDS) continue;
    if (a.join(' ').length > MAX_CHARS || b.join(' ').length > MAX_CHARS) continue;
    if (b[0] === '—') continue;
    const diff = Math.abs(a.join(' ').length - b.join(' ').length);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = [a, b];
    }
  }
  return best;
};

export const paginate = (cues: Cue[], offset = 0): Page[] => {
  const pages: Page[] = [];
  for (const c of cues) {
    // keep fixed phrases together (no awkward line breaks)
    const words = c.text.replace(/кез келген/g, 'кез\u00a0келген').split(/ +/);
    const n = Math.ceil(toLines(words).length / 2);
    // split into n pages of roughly equal length (no orphan words), then balance each page
    const groups: string[][][] = [];
    const total = c.text.length;
    let cur: string[] = [];
    let acc = 0;
    words.forEach((w, i) => {
      cur.push(w);
      acc += w.length + 1;
      const left = words.length - i - 1;
      if (groups.length < n - 1 && acc >= (total * (groups.length + 1)) / n && left > 0 && words[i + 1] !== '—') {
        groups.push(balance(toLines(cur)));
        cur = [];
      }
    });
    if (cur.length) groups.push(balance(toLines(cur)));
    const chars = groups.map((g) => g.flat().join(' ').length);
    const tot = chars.reduce((a, b) => a + b, 0);
    let t = c.start;
    groups.forEach((g, i) => {
      const d = ((c.end - c.start) * chars[i]) / tot;
      pages.push({start: t + offset, end: t + d + offset, lines: g, gold: c.gold});
      t += d;
    });
  }
  // keep each page on screen until the next one starts if the gap is short (no flicker)
  for (let i = 0; i < pages.length - 1; i++) {
    const gap = pages[i + 1].start - pages[i].end;
    if (gap > 0 && gap < 0.45) pages[i].end = pages[i + 1].start;
  }
  return pages;
};

const ts = (t: number) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n: number, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

export const toSrt = (pages: Page[]) =>
  pages.map((p, i) => `${i + 1}\n${ts(p.start)} --> ${ts(p.end)}\n${p.lines.map((l) => l.join(' ').replace(/\u00a0/g, ' ')).join('\n')}\n`).join('\n');
