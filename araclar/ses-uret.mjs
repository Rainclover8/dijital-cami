// Türkçe seslendirme dosyalarını üretir (macOS "say" + "afconvert"): npm run ses
import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
import fs from 'node:fs/promises'; import os from 'node:os'; import path from 'node:path';
import { tumParcalar, anahtar, sesMetni } from '../js/seslendirme.js';
const calis = promisify(execFile), KLASOR = new URL('../ses/', import.meta.url).pathname, gecici = await fs.mkdtemp(path.join(os.tmpdir(), 'ses-'));
await fs.mkdir(KLASOR, { recursive: true });
const hepsi = tumParcalar(), gerek = new Map(hepsi.map(t => [anahtar(t), t]));
if (gerek.size !== hepsi.length) throw new Error('Anahtar çakışması');
const var_ = new Set((await fs.readdir(KLASOR)).filter(f => f.endsWith('.m4a')).map(f => f.slice(0, -4)));
const is = [...gerek].filter(([k]) => !var_.has(k)); let i = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (i < is.length) { const [k, t] = is[i++], a = path.join(gecici, k + '.aiff'); await calis('say', ['-v', 'Yelda', '-r', '165', '-o', a, sesMetni(t)]); await calis('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '40000', '-c', '1', '-r', '127', a, KLASOR + k + '.m4a']); await fs.rm(a); } }));
for (const k of var_) if (!gerek.has(k)) await fs.rm(KLASOR + k + '.m4a');
await fs.writeFile(KLASOR + 'manifest.json', JSON.stringify([...gerek.keys()].sort()));
await fs.rm(gecici, { recursive: true }); console.log(`${gerek.size} parça, ${is.length} yeni`);
