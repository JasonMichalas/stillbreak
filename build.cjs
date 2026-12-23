const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/\r\n/g, '\n')
const asData = (file, type) => 'data:' + type + ';base64,' +
  fs.readFileSync(path.join(__dirname, 'art', file)).toString('base64')

// The order is significant. The scene modules share one lexical scope.
const modules = [
  'intro', 'port/base', 'atmosphere', 'kai', 'bikeDetail', 'flight',
  'port/architecture', 'port/city', 'port/fx', 'port/hydro', 'port/features',
  'rain', 'sound', 'fracture', 'port/current', 'port/game'
]
const contents = 'const isSky=false;' + modules.map(file => read('src/' + file + '.js')).join('\n')
let code = esbuild.buildSync({
  stdin: { contents, resolveDir: __dirname },
  bundle: true, minify: true, write: false, target: 'es2020'
}).outputFiles[0].text
for (const name of ['cloud', 'metal', 'stone', 'surf', 'chop']) {
  code = code.replace('__ART_' + name + '__', () => asData(name + '.webp', 'image/webp'))
}
code = code.replace(/__ART_(rock|stars|deep)__/g, '')
  .replace('__THEME__', () => asData('seaChange.ogg', 'audio/ogg'))
  .replaceAll('</script', '<\\/script')
if (/__ART_\w+__|__THEME__/.test(code)) throw Error('A media placeholder was not replaced')
const html = read('src/port/shell.html')
  .replace('</head>', () => '<!-- ' + read('Three-LICENSE.txt') + ' -->\n</head>')
  .replace('/*CODE*/', () => code)
fs.writeFileSync(path.join(__dirname, 'index.html'), html)
console.log('Built index.html (' + Buffer.byteLength(html) + ' bytes)')
