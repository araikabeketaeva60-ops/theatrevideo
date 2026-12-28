// Печатает тайм-коды монтажа (JSON) для аудио-скрипта и SRT.
import {ALL_UP, at, DURATION, LAND4, LANDS, SEGMENTS, SUBS, T} from '../src/timeline';
console.log(JSON.stringify({DURATION, SEGMENTS, T, LAND4, LANDS, ALL_UP, subs: SUBS.map((s) => ({a: at(s.a), b: at(s.b), t: s.t, key: s.key}))}));
