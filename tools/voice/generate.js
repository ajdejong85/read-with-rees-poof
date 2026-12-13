// Makes mp3 clips for the lines in lines.json with ElevenLabs and writes
//   voice/<lang>/<id>.mp3  and  voice/<lang>/index.json (the ids the app can play).
// The API key comes ONLY from the ELEVENLABS_API_KEY environment variable (a GitHub secret).
// Usage: node generate.js <estimate|voices|sample|all> [en|nl|all] [force]
const fs = require('fs');
const path = require('path');
const { clipId } = require('./norm');

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice.config.json'), 'utf8'));
const ROOT = path.resolve(process.env.VOICE_ROOT || path.join(__dirname, '../..'));
const OUT = path.join(ROOT, 'voice');
const [mode = 'estimate', langArg = 'all', forceArg = ''] = process.argv.slice(2);
const force = forceArg === 'force' || forceArg === 'true';
const KEY = process.env.ELEVENLABS_API_KEY;
const API = process.env.ELEVENLABS_API_URL || 'https://api.elevenlabs.io/v1'; // override only for local tests
const langs = langArg === 'all' ? cfg.languages : [langArg];
const settingsTag = JSON.stringify([cfg.voice_id, cfg.model_id, cfg.voice_settings, cfg.output_format]);

function readIndex(l) {
  try { return JSON.parse(fs.readFileSync(path.join(OUT, l, 'index.json'), 'utf8')); }
  catch (e) { return { settings: '', clips: {} }; }
}
function writeIndex(l, ix) {
  fs.mkdirSync(path.join(OUT, l), { recursive: true });
  const clips = Object.fromEntries(Object.entries(ix.clips).sort());
  fs.writeFileSync(path.join(OUT, l, 'index.json'), JSON.stringify({ settings: ix.settings, clips }) + '\n');
}

async function api(p, opt = {}) {
  const r = await fetch(API + p, { ...opt, headers: { 'xi-api-key': KEY, ...(opt.headers || {}) } });
  if (!r.ok) {
    const t = await r.text();
    const e = new Error(`ElevenLabs ${r.status} on ${p.split('?')[0]}: ${t.slice(0, 400)}`);
    e.status = r.status;
    throw e;
  }
  return r;
}

async function tts(text, lang) {
  const body = { text, model_id: cfg.model_id, voice_settings: cfg.voice_settings };
  if (cfg.send_language_code) body.language_code = lang;
  for (let a = 0; ; a++) {
    try {
      const r = await api(`/text-to-speech/${cfg.voice_id}?output_format=${cfg.output_format}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (a < 4 && (e.status === 429 || e.status >= 500)) { await new Promise(r => setTimeout(r, 2000 * 2 ** a)); continue; }
      throw e;
    }
  }
}

(async () => {
  if (mode === 'voices') {
    if (!KEY) throw new Error('ELEVENLABS_API_KEY is not set. Add it as a GitHub secret.');
    const v = await (await api('/voices')).json();
    v.voices.forEach(x => console.log([x.voice_id, x.name, x.labels && Object.values(x.labels).join(', ')].join(' | ')));
    return;
  }

  if (mode === 'compare') {
    if (!KEY) throw new Error('ELEVENLABS_API_KEY is not set. Add it as a GitHub secret.');
    try { const v = await (await api('/voices')).json(); v.voices.forEach(x => console.log([x.voice_id, x.name, x.labels && Object.values(x.labels).join(', ')].join(' | '))); } catch (e) { console.log(e.message); }
    const cmp = cfg.compare, dir = path.join(ROOT, 'voice-compare');
    for (const [name, vv] of Object.entries(cmp.voices)) {
      const id = typeof vv === 'string' ? vv : vv.id, vs = (typeof vv === 'object' && vv.settings) || cmp.settings;
      for (const [i, s] of cmp.lines.entries()) {
        try {
          const r = await api(`/text-to-speech/${id}?output_format=${cfg.output_format}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: s, model_id: cfg.model_id, voice_settings: vs }) });
          fs.mkdirSync(path.join(dir, name), { recursive: true });
          fs.writeFileSync(path.join(dir, name, `${i}.mp3`), Buffer.from(await r.arrayBuffer()));
        } catch (e) { console.log(`${name}: ${e.message}`); break; }
      }
      console.log(`${name} done`);
    }
    return;
  }
  const lines = JSON.parse(fs.readFileSync(path.join(__dirname, 'lines.json'), 'utf8'));
  let total = 0;
  const plan = {};
  for (const l of langs) {
    const ix = readIndex(l);
    const stale = Object.keys(ix.clips).length && ix.settings !== settingsTag;
    if (stale && !force) console.log(`[${l}] The voice settings changed since these clips were made. Run with force to remake them all.`);
    const want = mode === 'sample' ? (cfg.sample_lines[l] || []) : (lines[l] || []);
    plan[l] = [...new Set(want)].filter(s => force || !ix.clips[clipId(l, s)]);
    const ch = plan[l].join('').length;
    total += ch;
    console.log(`[${l}] ${want.length} lines, ${plan[l].length} still to make, ${ch} characters`);
  }
  console.log(`Total to make: ${total} characters.`);
  if (mode === 'estimate') return;
  if (!KEY) throw new Error('ELEVENLABS_API_KEY is not set. Add it as a GitHub secret.');
  if (!total) { console.log('Nothing to make.'); return; }

  try {
    const s = await (await api('/user/subscription')).json();
    const left = s.character_limit - s.character_count;
    console.log(`Plan "${s.tier}": ${left} characters left this month.`);
    if (left < total) {
      // lines.json is most-heard first: make as many as fit, keeping a small margin.
      let room = left - 300;
      if (room <= 0) throw new Error(`Not enough characters left (${left}). Nothing was made.`);
      for (const l of langs) plan[l] = plan[l].filter(s => (room -= s.length) >= 0);
      console.log(`Only ${left} characters left: making the first ${langs.map(l => plan[l].length).join('+')} lines, most-heard first.`);
    }
  } catch (e) {
    if (/Not enough/.test(e.message)) throw e;
    console.log('Could not read the plan (' + e.message.slice(0, 160) + '). Carrying on.');
  }

  let made = 0;
  for (const l of langs) {
    const ix = readIndex(l);
    if (force || !Object.keys(ix.clips).length) ix.settings = settingsTag;
    for (const s of plan[l]) {
      const id = clipId(l, s);
      const buf = await tts(s, l);
      fs.mkdirSync(path.join(OUT, l), { recursive: true });
      fs.writeFileSync(path.join(OUT, l, id + '.mp3'), buf);
      ix.clips[id] = s;
      made++;
      if (made % 25 === 0) { writeIndex(l, ix); console.log(`  ${made} clips made`); }
    }
    writeIndex(l, ix);
  }
  console.log(`Done: ${made} clips made.`);
})().catch(e => { console.error(e.message); process.exit(1); });
