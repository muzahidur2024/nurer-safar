// Looks in voice/, audio/, audio/quran/ and sfx/ and writes the three list.js files, so no names are typed by hand.
import { readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const names = d => existsSync(join(root, d)) ? readdirSync(join(root, d)).filter(f => f.endsWith('.mp3') && statSync(join(root, d, f)).size > 500).map(f => f.slice(0, -4)).sort() : [];
const voice = names('voice'), sfx = names('sfx'), dua = names('audio'), quran = names('audio/quran');
const head = '/* Made by update-audio. Add mp3 files to this folder, then run update-audio.bat again. */\nwindow.NS = window.NS || {}; ';
writeFileSync(join(root, 'voice/list.js'), head + `window.NS.VOICE = '${voice.join(' ')}';\n`);
writeFileSync(join(root, 'sfx/list.js'), head + `window.NS.SFX = '${sfx.join(' ')}';\n`);
const A = {}; for (const k of dua) A[k] = `audio/${k}.mp3`; for (const k of quran) A['q-' + k] = `audio/quran/${k}.mp3`;
writeFileSync(join(root, 'audio/list.js'), head + `window.NS.AUDIO = ${JSON.stringify(A)};\n`);
console.log(`Bangla voices: ${voice.length}\nSound effects: ${sfx.length}\nArabic duas and azan: ${dua.length}\nQuran surahs: ${quran.length}\nDone.`);
