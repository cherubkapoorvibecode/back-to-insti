// Exercise the source edition with a new profile. Only loopback GETs are allowed.
const assert = require('node:assert/strict')
const {readFile} = require('node:fs/promises')
const {chromium} = require('playwright')
const base = process.env.BASE || 'http://127.0.0.1:4196/'
assert(/^http:\/\/(?:127\.0\.0\.1|localhost):\d+\/$/.test(base),'local preview only')

function silentWave() {
  const data = Buffer.alloc(44 + 16000)
  data.write('RIFF')
  data.writeUInt32LE(data.length - 8,4)
  data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16)
  data.writeUInt16LE(1,20)
  data.writeUInt16LE(1,22)
  data.writeUInt32LE(8000,24)
  data.writeUInt32LE(16000,28)
  data.writeUInt16LE(2,32)
  data.writeUInt16LE(16,34)
  data.write('data',36)
  data.writeUInt32LE(data.length - 44,40)
  return data
}

async function run(browser, phone) {
  const page = await browser.newPage({
    viewport: phone ? {width:375, height:740} : {width:1280,height:800},
    hasTouch:phone, isMobile:phone, acceptDownloads:true, serviceWorkers:'block'
  })
  const label = phone ? 'phone' : 'desktop'
  const errors = []
  const click = id => phone ? page.tap(id) : page.click(id)
  page.setDefaultTimeout(45000)
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await page.route('**/*', route => {
    const req = route.request()
    if (req.method() !== 'GET' || !req.url().startsWith(base)) {
      errors.push(req.method()+' '+req.url())
      return route.abort()
    }
    return route.continue()
  })
  await page.goto(base+'?place=h2')
  await page.waitForSelector('#ui')
  assert.equal(await page.getAttribute('#player','src'),null)
  await click('#music')
  await page.setInputFiles('#audioFile', {name:'silence.wav', mimeType:'audio/wav',buffer:silentWave()})
  await page.waitForFunction(()=> document.querySelector('#player').currentTime > .05)
  assert(await page.locator('#player').evaluate(el => el.loop && el.src.startsWith('blob:')))
  await click('#clearTrack')
  assert.equal(await page.getAttribute('#player','src'),null)
  await click('#credits .close')
  for (const withPhoto of [false,true]) {
    await click('#report')
    await page.selectOption('#reportPlace','h2')
    await page.fill('#correctionNote','Sample correction')
    if (withPhoto) {
      await page.setInputFiles('#reportPhoto', 'public/references/walk-classroom.jpg')
      await page.waitForSelector('#photoPreview')
    }
    const [download] = await Promise.all([page.waitForEvent('download'),click('#sendReport')])
    assert.equal(download.suggestedFilename(),'campus-note.json')
    const data = await readFile(await download.path(),'utf8')
    const note = JSON.parse(data)
    assert.equal(note.key,'h2')
    assert.equal(note.note,'Sample correction')
    assert.equal(!!note.picture,withPhoto)
    if (withPhoto) {
      assert.match(note.picture,/^data:image\/jpeg;base64,/)
      const bytes=Buffer.from(note.picture.split(',')[1],'base64')
      assert(bytes.length > 200 && bytes.length <= 450 * 1024)
      assert(!bytes.includes(Buffer.from('Exif\0\0')))
      assert(!data.includes('walk-classroom'))
    }
    assert.match(await page.innerText('#reportSummary'),/Nothing was sent/)
    await download.delete()
    await click('#backToGame')
  }
  await page.goto(base+'directory.html')
  await page.waitForSelector('#catalog .entry')
  assert.equal(await page.locator('#catalog .entry').count(),35)
  await page.fill('#search','Paneer Tagda Frankie')
  assert.match(await page.innerText('#catalog'),/H2 Canteen/)
  await page.fill('#search','Mysore Sada Dosa')
  assert.match(await page.innerText('#catalog'),/Gulmohar/)
  await page.goto(base+'?place=h2&menu')
  await page.waitForSelector('#food')
  await page.getByText('Paneer Tagda Frankie',{exact:true}).first().click()
  await click('#placeOrder')
  assert.match(await page.innerText('#receipt'),/Paneer Tagda Frankie/)
  assert.deepEqual(errors,[])
  await page.close()
  console.log('PASS', label, 'local track, note and photo, directory, simulated H2 order, loopback GETs only')
}

;(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']})
  try { for (const mobile of [false,true]) await run(browser,mobile) }
  finally { await browser.close() }
})().catch(err=>{console.error(err);process.exitCode=1})
