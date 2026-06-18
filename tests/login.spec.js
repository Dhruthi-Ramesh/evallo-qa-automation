const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://staging.app.evallo.org/signin';
const VALID_EMAIL = 'dhruthirameshwork@gmail.com';
const VALID_PASSWORD = 'evalloDhruthi@2026';

// TC-01: Valid login with registered credentials
test('TC-01: Valid login with correct credentials', async ({ page }) => {
  await page.goto(BASE_URL);

  // Verify login page loaded
  await expect(page).toHaveTitle(/Evallo/i);
  await expect(page.locator('text=Welcome to Evallo')).toBeVisible();

  // Clear and fill credentials
  await page.locator('input[type="email"]').clear();
  await page.locator('input[type="email"]').fill(VALID_EMAIL);
  await page.locator('input[type="password"]').clear();
  await page.locator('input[type="password"]').fill(VALID_PASSWORD);

  // Verify fields filled correctly
  await expect(page.locator('input[type="email"]')).toHaveValue(VALID_EMAIL);

  // Click Sign in
  await page.locator('button[type="submit"]').click();

  // Wait for navigation away from signin
  await page.waitForURL(url => !url.toString().includes('signin'), { timeout: 20000 });

  // Verify no longer on login page
  await expect(page).not.toHaveURL(/signin/);

  // Verify dashboard loaded
  await expect(page.locator('text=Dashboard').first()).toBeVisible({ timeout: 10000 });

  console.log('Current URL:', page.url());
  console.log('TC-01 PASS: Login successful');
});

// TC-02: Login with incorrect password
test('TC-02: Login with incorrect password shows generic error', async ({ page }) => {
  await page.goto(BASE_URL);

  // Clear and fill fields
  await page.locator('input[type="email"]').clear();
  await page.locator('input[type="email"]').fill(VALID_EMAIL);
  await page.locator('input[type="password"]').clear();
  await page.locator('input[type="password"]').fill('wrongpassword123');

  // Click Sign in
  await page.locator('button[type="submit"]').click();

  // Verify generic error appears
  await expect(
    page.getByText('Invalid email or password')
  ).toBeVisible({ timeout: 5000 });

  // Verify still on login page
  await expect(page).toHaveURL(/signin/);

  console.log('TC-02 PASS: Invalid password shows generic error without revealing which field failed');
});

// TC-07: Brute force - multiple consecutive failed login attempts
test('TC-07: No brute force protection on multiple failed attempts', async ({ page }) => {
  await page.goto(BASE_URL);

  let rateLimitDetected = false;
  let captchaDetected = false;

  for (let attempt = 1; attempt <= 7; attempt++) {
    await page.locator('input[type="email"]').clear();
    await page.locator('input[type="email"]').fill(VALID_EMAIL);
    await page.locator('input[type="password"]').clear();
    await page.locator('input[type="password"]').fill(`wrongpassword${attempt}`);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    // Check if CAPTCHA appeared
    const captcha =
      (await page.locator('iframe[src*="recaptcha"]').count()) +
      (await page.locator('text=/captcha/i').count());

    if (captcha > 0) {
      captchaDetected = true;
      console.log(`Attempt ${attempt}: CAPTCHA detected`);
      break;
    }

    // Check if account locked or rate limited
    const locked =
      (await page.locator('text=/locked/i').count()) +
      (await page.locator('text=/too many attempts/i').count()) +
      (await page.locator('text=/temporarily/i').count());

    if (locked > 0) {
      rateLimitDetected = true;
      console.log(`Attempt ${attempt}: Rate limiting detected`);
      break;
    }

    const errorVisible = await page
      .getByText('Invalid email or password')
      .isVisible();

    console.log(`Attempt ${attempt}: Error visible = ${errorVisible}, Rate limited = ${rateLimitDetected}`);
  }

  if (!rateLimitDetected && !captchaDetected) {
    console.log('TC-07 FAIL: No rate limiting or CAPTCHA after 7 failed attempts - SECURITY RISK');
    console.log('Platform is vulnerable to brute force attacks');
  } else {
    console.log('TC-07 PASS: Rate limiting or CAPTCHA detected');
  }

  // Intentionally documents security bug — TC-07 expected to FAIL
  expect(rateLimitDetected || captchaDetected).toBeFalsy();
});