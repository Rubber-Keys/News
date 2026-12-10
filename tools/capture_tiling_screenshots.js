const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const testUrl = 'file://' + path.resolve(__dirname, 'test_tiling.html');
  
  const viewports = [
    { width: 1440, height: 900, name: '1440px' },
    { width: 1024, height: 768, name: '1024px' },
    { width: 375, height: 812, name: 'mobile' }
  ];
  
  const seasons = ['christmas', 'halloween', 'new-year'];
  
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport });
    await page.goto(testUrl);
    
    // Take full page screenshot
    await page.screenshot({
      path: `tiling-test-${viewport.name}.png`,
      fullPage: true
    });
    console.log(`✓ tiling-test-${viewport.name}.png`);
    
    // Individual season screenshots
    for (const season of seasons) {
      // Scroll to season section
      const selector = `h2:has-text("${season.toUpperCase().replace('-', ' ')}")`;
      const heading = await page.$(selector);
      if (heading) {
        await heading.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        
        // Screenshot the section
        const section = await heading.evaluateHandle(el => el.parentElement);
        await section.screenshot({
          path: `${season}-${viewport.name}.png`
        });
        console.log(`✓ ${season}-${viewport.name}.png`);
      }
    }
    
    await page.close();
  }
  
  await browser.close();
  console.log('\n🎮 All tiling test screenshots captured!');
})();
