import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.type(), msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText));

  try {
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    console.log('Page loaded.');
    
    // Dismiss onboarding
    try {
      await page.waitForSelector('button', { timeout: 2000 });
      const buttons = await page.$$('button');
      for (const btn of buttons) {
        const text = await page.evaluate(el => el.textContent, btn);
        if (text && text.includes('Let\'s Start')) {
          await btn.click();
          console.log('Dismissed onboarding');
          break;
        }
      }
    } catch (e) {
      console.log('No onboarding found');
    }

    // Click FCFS
    const algoButtons = await page.$$('button');
    for (const btn of algoButtons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('FCFS')) {
        await btn.click();
        console.log('Selected FCFS');
        break;
      }
    }

    // Click RUN
    for (const btn of algoButtons) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('RUN')) {
        await btn.click();
        console.log('Clicked RUN');
        break;
      }
    }

    console.log('Waiting 15 seconds...');
    await new Promise(r => setTimeout(r, 15000));
    console.log('Done waiting.');
  } catch (err) {
    console.error('Script error:', err);
  } finally {
    await browser.close();
  }
})();
