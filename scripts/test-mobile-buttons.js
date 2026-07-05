// Verifies on mobile viewports that:
//  1. The Replay/Next Level buttons are fully visible on the level-complete screen
//  2. The background image (SVG <image>) sits inside the chart's axes
//  3. The advice menu button renders (phase > 1) without overlapping the title
const puppeteer = require('puppeteer-core')

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = process.env.URL || 'http://localhost:3100'
const OUT = '/tmp/knowable-shots'
const sleep = ms => new Promise(r => setTimeout(r, ms))

const devices = [
  { name: 'small-360x640', width: 360, height: 640 },
  { name: 'iphoneSE-375x667', width: 375, height: 667 },
  { name: 'iphone14-390x844', width: 390, height: 844 },
  { name: 'proMax-430x932', width: 430, height: 932 }
]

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

async function checkComplete (page, label) {
  const m = await page.evaluate(() => {
    const rect = el => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height),
        bottom: Math.round(r.bottom)
      }
    }
    const buttons = [...document.querySelectorAll('.button-container button')].map(b => ({
      text: b.innerText,
      rect: rect(b),
      visible:
        b.getBoundingClientRect().bottom <= window.innerHeight &&
        b.getBoundingClientRect().top >= 0 &&
        b.getBoundingClientRect().height > 0
    }))
    // SVG background image vs axes
    const img = document.querySelector('.recharts-surface image')
    const xAxisLine = document.querySelector('.recharts-xAxis .recharts-cartesian-axis-line')
    const yAxisLine = document.querySelector('.recharts-yAxis .recharts-cartesian-axis-line')
    return {
      innerHeight: window.innerHeight,
      buttons,
      img: rect(img),
      xAxis: rect(xAxisLine),
      yAxis: rect(yAxisLine)
    }
  })
  const btnOk = m.buttons.length > 0 && m.buttons.every(b => b.visible)
  let imgOk = 'n/a (no image)'
  if (m.img) {
    imgOk =
      m.img.x >= m.yAxis.x - 1 && // image starts right of the y axis
      m.img.bottom <= m.xAxis.y + 1 // image ends above the x axis
  }
  console.log(
    `  [${label}] viewport=${m.innerHeight} buttons=${JSON.stringify(m.buttons.map(b => ({ t: b.text, bottom: b.rect.bottom, visible: b.visible })))}`
  )
  console.log(
    `  [${label}] img=${JSON.stringify(m.img)} yAxis.x=${m.yAxis && m.yAxis.x} xAxis.y=${m.xAxis && m.xAxis.y} -> buttonsVisible=${btnOk} imageInsideAxes=${imgOk}`
  )
  return { btnOk, imgOk }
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

  // welcome -> game
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b =>
      /start|continue/i.test(b.innerText)
    )
    btn.click()
  })
  await sleep(500)

  // advice menu button check (game screen, phase 1 has no panel — just report)
  const menu = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x =>
      /advice/i.test(x.innerText)
    )
    if (!b) return null
    const r = b.getBoundingClientRect()
    const title = document.querySelector('h2.title')?.getBoundingClientRect()
    return {
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      overlapsTitle: title ? !(r.right < title.left || r.left > title.right || r.bottom < title.top) : false,
      styles: (({ background, border, boxShadow }) => ({ background, border, boxShadow }))(getComputedStyle(b))
    }
  })
  console.log(`  advice button: ${JSON.stringify(menu)}`)
  await page.screenshot({ path: `${OUT}/${device.name}-game.png` })

  // play 12 swipes to finish the level
  for (let i = 0; i < 12; i++) {
    await swipe(page, i % 2 ? 'left' : 'right')
    await sleep(120)
  }
  await sleep(700)

  await page.screenshot({ path: `${OUT}/${device.name}-complete.png` })
  const res = await checkComplete(page, 'level-complete')
  await browser.close()
  return res
}

;(async () => {
  let failed = false
  for (const d of devices) {
    const r = await run(d)
    if (!r.btnOk || r.imgOk === false) failed = true
  }
  console.log(failed ? '\nFAIL' : '\nPASS')
  process.exit(failed ? 1 : 0)
})().catch(e => {
  console.error(e)
  process.exit(1)
})
