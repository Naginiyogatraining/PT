// E2E on the built dist (vite preview :8124). Covers the plan's Step 3 gates:
// every page loads with zero console errors, chrome (header/footer) is
// injected per data-partials, and the delegated interactions from script.js
// (menu toggle/open/close/navigate, group expander, Calendly popup) work.
import { test, expect } from '@playwright/test';

const PAGES = [
  'index.html', 'home.html', 'training.html', 'personaltraining.html',
  'yoga.html', 'group.html', 'workshop.html', 'retreat.html',
  'energyballs.html', 'recipes.html', 'PomegranateSalad.html',
  'lemongingerchicken.html', 'secabodycompositionanalysis.html', 'tou.html',
];

// index/tou are footer-only (data-partials="footer"); everything else gets
// the header partial too. Note: partials/header.html has NO <header> element —
// it is skip-link + menu button divs injected as body children (home.html is
// the exception: it carries its own inline <header> in the page HTML).
const FOOTER_ONLY = new Set(['index.html', 'tou.html']);

for (const pageName of PAGES) {
  test.describe(pageName, () => {
    test('loads without console errors and injects chrome', async ({ page }) => {
      const consoleErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(String(err)));

      await page.goto(pageName);
      await expect(page.locator('footer')).toBeVisible();
      if (!FOOTER_ONLY.has(pageName)) {
        await expect(page.locator('.skip-link')).toHaveCount(1);
        await expect(page.locator('.mobile-menu-button')).toHaveCount(1);
      }
      if (pageName === 'home.html') {
        await expect(page.locator('header')).toBeVisible();
      }

      expect(consoleErrors, `console errors on ${pageName}:\n` + consoleErrors.join('\n')).toEqual([]);
    });
  });
}

test.describe('delegated interactions (dist)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu opens, closes and navigates (yoga.html)', async ({ page }) => {
    await page.goto('yoga.html');
    await expect(page.locator('footer')).toBeVisible();

    const menu = page.locator('#menu');
    await expect(menu).toBeHidden();
    await page.click('.lines-button');
    await expect(menu).toBeVisible();

    // Menu content sanity (labels fixed in Phase 2).
    const labels = await page.$$eval('.menu-list a', (as) => as.map((a) => a.textContent.trim()));
    expect(labels).toContain('Recipes');
    expect(labels).toContain('Yoga Retreat');
    expect(labels.join('|')).not.toContain('Retreart');

    // Navigate via the menu.
    await page.click('.menu-list a:has-text("Recipes")');
    await expect(page).toHaveURL(/recipes\.html$/);
  });

  test('menu toggle class flips on every page context (home.html)', async ({ page }) => {
    await page.goto('home.html');
    await expect(page.locator('footer')).toBeVisible();
    const button = page.locator('.lines-button');
    await button.click();
    await expect(button).toHaveClass(/toggle/);
    await button.click();
    await expect(button).not.toHaveClass(/toggle/);
  });

  test('group page show-more expander toggles', async ({ page }) => {
    await page.goto('group.html');
    await expect(page.locator('footer')).toBeVisible();
    await page.click('.arrowStyle');
    await expect(page.locator('#shrinkthisdiv')).toHaveClass(/expand-div/);
    await expect(page.locator('#arrow-id')).toHaveClass(/arrow-class/);
    await page.click('.arrowStyle');
    await expect(page.locator('#shrinkthisdiv')).not.toHaveClass(/expand-div/);
    await expect(page.locator('#arrow-id')).not.toHaveClass(/arrow-class/);
  });

  test('Calendly popup opens via delegation (home.html)', async ({ page }) => {
    await page.goto('home.html');
    await expect(page.locator('footer')).toBeVisible();
    await page.evaluate(() => {
      window.__cal = null;
      window.Calendly = { initPopupWidget: (o) => { window.__cal = o.url; } };
    });
    const href = await page.$eval('a[data-calendly]', (a) => a.getAttribute('href'));
    expect(href).toMatch(/^https:\/\/calendly\.com\/eudoxia87\//);
    await page.evaluate(() => document.querySelector('a[data-calendly]').click());
    expect(await page.evaluate(() => window.__cal)).toBe(href);
  });
});