const puppeteer = require('puppeteer-core')

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = 'http://localhost:3000'

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function getHeading (page) {
  return page.evaluate(() => {
    const h = document.querySelector('h1, h2.title')
    return h ? h.innerText.replace(/\n/g, ' | ') : '(no heading)'
  })
}

async function playLevel (page) {
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('ArrowLeft')
    await sleep(40)
  }
  await sleep(300)
}

async function run (mode) {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new'
  })
  const page = await browser.newPage()
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate(() => localStorage.setItem('user_id', 'test-user'))

  console.log(`\n=== MODE: ${mode} ===`)
  console.log('start:', await getHeading(page))

  // leave the initial welcome screen
  await page.keyboard.press('Enter')
  await sleep(300)

  // play through phase 1 (12 levels) and into phase 2
  for (let level = 1; level <= 14; level++) {
    const before = await getHeading(page)
    await playLevel(page)
    const complete = await getHeading(page)
    if (mode === 'held') {
      // simulate holding Enter: keydown repeats before keyup
      await page.keyboard.down('Enter')
      await sleep(60)
      await page.keyboard.down('Enter') // key-repeat keydown
      await sleep(60)
      await page.keyboard.up('Enter')
    } else {
      await page.keyboard.press('Enter')
    }
    await sleep(400)
    const after = await getHeading(page)
    console.log(
      `level ${level}: playing="${before}" complete="${complete}" afterEnter="${after}"`
    )
    if (after.includes('Knowable')) {
      console.log(`--> WELCOME SCREEN SHOWN after level ${level}`)
      await page.keyboard.press('Enter')
      await sleep(400)
    }
  }
  await browser.close()
}

;(async () => {
  await run('single')
  await run('held')
})().catch(e => {
  console.error(e)
  process.exit(1)
})
