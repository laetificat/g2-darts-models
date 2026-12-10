// Downloads the Vosk models from alphacephei.com and repacks them as .tar.gz into site/,
// the format vosk-browser expects. alphacephei.com only serves .zip and sends no CORS
// headers, so the app cannot load them from there.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Keep in sync with MODELS in g2-darts (src/speech/vosk.ts). The file name is part of the
// app's cache key, so a new model version gets a new file instead of replacing one.
const MODELS = ['vosk-model-small-en-us-0.15', 'vosk-model-small-nl-0.22']

const root = join(import.meta.dirname, '..')
const site = join(root, 'site')
rmSync(site, { recursive: true, force: true })
mkdirSync(site)

const rows = []
for (const model of MODELS) {
  const work = mkdtempSync(join(tmpdir(), 'vosk-'))
  try {
    const url = `https://alphacephei.com/vosk/models/${model}.zip`
    console.log(`Downloading: ${url}`)
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
    writeFileSync(join(work, 'model.zip'), Buffer.from(await res.arrayBuffer()))
    execFileSync('unzip', ['-q', 'model.zip'], { cwd: work })
    const target = join(site, `${model}.tar.gz`)
    execFileSync('tar', ['-czf', target, model], { cwd: work })
    const mb = (statSync(target).size / 1e6).toFixed(1)
    rows.push(`<li><a href="${model}.tar.gz">${model}.tar.gz</a> (${mb} MB)</li>`)
    console.log(`Done: ${target} (${mb} MB)`)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

for (const file of ['LICENSE', 'NOTICE']) copyFileSync(join(root, file), join(site, file))
writeFileSync(
  join(site, 'index.html'),
  `<!DOCTYPE html>
<meta charset="utf-8">
<title>Vosk models for G2 Darts</title>
<h1>Vosk models for G2 Darts</h1>
<p>Small Vosk models by Alpha Cephei Inc, repacked as .tar.gz. Apache License 2.0: see <a href="LICENSE">LICENSE</a> and <a href="NOTICE">NOTICE</a>.</p>
<ul>
${rows.join('\n')}
</ul>
`,
)
