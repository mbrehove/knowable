const puppeteer = require('puppeteer-core')

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = 'http://localhost:3000'
const OUT = '/tmp/knowable-shots'
const sleep = ms => new Promise(r => setTimeout(r, ms))

const devices = [
  { name: 'iphoneSE-375x667', width: 375, height: 667 },
  { name: 'pixel7-412x915', width: 412, height: 915 }
]

function makeScores (wins, total) {
  const scores = []
  for (let i = 1; i <= total; i++) {
    scores.push({
      level_ind: i - 1,
      level: i,
      score: i <= wins ? 20 : 10,
      version: 0,
      user_id: 'test-user',
      percent: i <= wins ? 80 : 40,
      phase: 1,
      accuracy: 0.5,
      timestamp: new Date().toISOString()
    })
  }
  return scores
}

async function overflow (page, label) {
  const m = await page.evaluate(() => ({
    y: document.documentElement.scrollHeight - window.innerHeight,
    x: document.documentElement.scrollWidth - window.innerWidth
  }))
  console.log(`  [${label}] overflowY=${m.y} overflowX=${m.x}`)
}

async function swipe (page, dir) {
  const { width, height } = page.viewport()
  const cx = width / 2
  const cy = height / 2
  const dx = dir === 'left' ? -80 : 80
  await page.touchscreen.touchStart(cx, cy)
  await page.touchscreen.touchMove(cx + dx / 2, cy)
  await page.touchscreen.touchMove(cx + dx, cy)
  await page.touchscreen.touchEnd()
}

async function clickByText (page, re) {
  await page.evaluate(pattern => {
    const btn = [...document.querySelectorAll('button')].find(b =>
      new RegExp(pattern, 'i').test(b.innerText)
    )
    if (btn) btn.click()
  }, re)
}

async function run (device) {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new'
  })
  const page = await browser.newPage()
  await page.setViewport({
    width: device.width,
    height: device.height,
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1
  })
  console.log(`\n=== ${device.name} (phase 2) ===`)
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate(scores => {
    localStorage.clear()
    localStorage.setItem('user_id', 'test-user')
    localStorage.setItem('knowable_scores', JSON.stringify(scores))
  }, makeScores(8, 12))
  await page.reload({ waitUntil: 'networkidle0' })
  await sleep(300)

  // skip to phase 2 welcome (shows phase-win congratulations)
  await clickByText(page, 'skip')
  await sleep(600)
  await page.screenshot({ path: `${OUT}/${device.name}-p2-1welcome.png` })
  await overflow(page, 'phase2-welcome')

  // start level 13
  await clickByText(page, 'start|continue')
  await sleep(500)
  await page.screenshot({ path: `${OUT}/${device.name}-p2-2game.png` })
  await overflow(page, 'phase2-game')

  // open advice menu
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b =>
      (b.className || '').toString().includes('menuButton')
    )
    if (btn) btn.click()
    else console.log('NO MENU BUTTON FOUND')
  })
  await sleep(500)
  await page.screenshot({ path: `${OUT}/${device.name}-p2-3advice.png` })
  await overflow(page, 'phase2-advice-open')
  // close it
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b =>
      (b.className || '').toString().includes('closeButton')
    )
    if (btn) btn.click()
  })
  await sleep(400)

  // play the level with swipes
  for (let i = 0; i < 12; i++) {
    await swipe(page, i % 2 ? 'left' : 'right')
    await sleep(120)
  }
  await sleep(600)
  await page.screenshot({ path: `${OUT}/${device.name}-p2-4complete.png` })
  await overflow(page, 'phase2-complete')
  const heading = await page.evaluate(
    () => document.querySelector('h1, h2.title')?.innerText.replace(/\n/g, ' ') || '(none)'
  )
  console.log(`  final heading: "${heading}"`)

  await browser.close()
}

;(async () => {
  for (const d of devices) {
    await run(d)
  }
})().catch(e => {
  console.error(e)
  process.exit(1)
})
