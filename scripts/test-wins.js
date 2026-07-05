const puppeteer = require('puppeteer-core')

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = 'http://localhost:3000'
const sleep = ms => new Promise(r => setTimeout(r, ms))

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

async function checkPhaseWelcome (browser, wins) {
  const page = await browser.newPage()
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate(scores => {
    localStorage.clear()
    localStorage.setItem('user_id', 'test-user')
    localStorage.setItem('knowable_scores', JSON.stringify(scores))
  }, makeScores(wins, 12))
  await page.reload({ waitUntil: 'networkidle0' })
  // click "Skip to Training" -> jumps to the phase 2 welcome screen
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(b =>
      b.innerText.includes('Skip')
    )
    btn.click()
  })
  await sleep(600)
  const text = await page.evaluate(
    () => document.querySelector('.welcome-container')?.innerText || '(none)'
  )
  console.log(`\n--- phase welcome with ${wins}/12 level wins ---`)
  console.log(text.replace(/\n+/g, ' | '))
  await page.close()
}

async function playLevelAndCheck (browser, key) {
  const page = await browser.newPage()
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('user_id', 'test-user')
  })
  await page.reload({ waitUntil: 'networkidle0' })
  await page.keyboard.press('Enter')
  await sleep(400)
  // level 1 is "fixed": one key gives +2 every step, so spamming the good
  // key scores a perfect 24/24
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(key)
    await sleep(40)
  }
  await sleep(500)
  const result = await page.evaluate(() => {
    const score = document.querySelector('.score-text')?.innerText
    const win = document.querySelector('.win-message')?.innerText || '(no win message)'
    return { score, win }
  })
  console.log(`\n--- level complete screen (${key} spam) ---`)
  console.log('score:', (result.score || '').replace(/\n+/g, ' | '))
  console.log('win-message:', result.win)
  await page.close()
  return result.win !== '(no win message)'
}

;(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new'
  })
  await checkPhaseWelcome(browser, 8) // should congratulate
  await checkPhaseWelcome(browser, 7) // should not
  // the good key is random each run; retry until we hit a winning run
  for (let i = 0; i < 8; i++) {
    const win = await playLevelAndCheck(
      browser,
      i % 2 ? 'ArrowRight' : 'ArrowLeft'
    )
    if (win) break
  }
  await browser.close()
})().catch(e => {
  console.error(e)
  process.exit(1)
})
