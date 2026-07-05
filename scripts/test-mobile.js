const puppeteer = require('puppeteer-core')

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = 'http://localhost:3000'
const OUT = '/tmp/knowable-shots'
const sleep = ms => new Promise(r => setTimeout(r, ms))

const devices = [
  { name: 'small-360x640', width: 360, height: 640 },
  { name: 'iphoneSE-375x667', width: 375, height: 667 },
  { name: 'iphone14-390x844', width: 390, height: 844 },
  { name: 'pixel7-412x915', width: 412, height: 915 },
  { name: 'proMax-430x932', width: 430, height: 932 }
]

async function metrics (page, label) {
  const m = await page.evaluate(() => {
    const doc = document.documentElement
    const overflowY = doc.scrollHeight - window.innerHeight
    const overflowX = doc.scrollWidth - window.innerWidth
    const plot = document.querySelector('.plot-section')
    const img = document.querySelector('.image-background-container img')
    const rect = el => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height)
      }
    }
    // find elements that stick out below the viewport
    const below = [...document.querySelectorAll('button, .plot-section, .score-text, .level-description, .win-message')]
      .filter(el => el.getBoundingClientRect().bottom > window.innerHeight + 1)
      .map(el => el.className || el.tagName)
    return {
      overflowY,
      overflowX,
      plot: rect(plot),
      img: rect(img),
      below
    }
  })
  console.log(`  [${label}] overflowY=${m.overflowY} overflowX=${m.overflowX} plot=${JSON.stringify(m.plot)} img=${JSON.stringify(m.img)} below=${JSON.stringify(m.below)}`)
  return m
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
  console.log(`\n=== ${device.name} ===`)
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('user_id', 'test-user')
  })
  await page.reload({ waitUntil: 'networkidle0' })
  await sleep(300)

  // 1. welcome screen
  await page.screenshot({ path: `${OUT}/${device.name}-1welcome.png` })
  await metrics(page, 'welcome')

  // 2. tap start
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b =>
      /start|continue/i.test(b.innerText)
    )
    btn.click()
  })
  await sleep(500)
  await page.screenshot({ path: `${OUT}/${device.name}-2game.png` })
  await metrics(page, 'game-start')

  // 3. play with swipes
  for (let i = 0; i < 6; i++) {
    await swipe(page, i % 2 ? 'left' : 'right')
    await sleep(120)
  }
  await sleep(300)
  await page.screenshot({ path: `${OUT}/${device.name}-3game-mid.png` })
  const mid = await metrics(page, 'game-mid')
  const steps = await page.evaluate(
    () => document.querySelector('.score-display')?.innerText || '(no score display)'
  )
  console.log(`  swipes registered: ${steps}`)

  for (let i = 0; i < 6; i++) {
    await swipe(page, i % 2 ? 'left' : 'right')
    await sleep(120)
  }
  await sleep(600)

  // 4. level complete
  await page.screenshot({ path: `${OUT}/${device.name}-4complete.png` })
  await metrics(page, 'level-complete')

  // 5. tap to advance (tap on main content, not a button)
  await page.tap('.title')
  await sleep(500)
  const heading = await page.evaluate(
    () => document.querySelector('h1, h2.title')?.innerText.replace(/\n/g, ' ') || '(none)'
  )
  console.log(`  after tap-to-advance: "${heading}"`)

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
