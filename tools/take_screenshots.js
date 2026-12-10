const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Load the preview page
  const previewPath = 'file://' + path.resolve(__dirname, 'preview_seasons.html');
  await page.goto(previewPath);
  
  // Take full page screenshot
  await page.screenshot({
    path: 'seasonal-decorations-preview.png',
    fullPage: true
  });
  
  console.log('✓ Screenshot saved: seasonal-decorations-preview.png');
  
  // Take screenshots of individual seasons
  const seasons = [
    'Christmas', 'Easter', 'Halloween', 'New Year', 
    'Remembrance', 'Valentines', 'St Andrew', 'Guy Fawkes'
  ];
  
  for (const season of seasons) {
    const element = await page.$(`h2:has-text("${season.toUpperCase()}")`);
    if (element) {
      const section = await element.evaluateHandle(el => el.parentElement);
      await section.screenshot({
        path: `season-${season.toLowerCase().replace(/[^a-z]+/g, '-')}.png`
      });
      console.log(`✓ Screenshot saved: season-${season.toLowerCase().replace(/[^a-z]+/g, '-')}.png`);
    }
  }
  
  await browser.close();
  console.log('\n🎮 All screenshots captured successfully!');
})();
