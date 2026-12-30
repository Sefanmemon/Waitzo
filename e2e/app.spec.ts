import { expect, type Locator, test } from '@playwright/test';

async function fillIonInput(locator: Locator, value: string): Promise<void> {
  const input = locator.locator('input').first();
  await input.fill(value);
}

for (const viewport of [
  { name: 'desktop-wide', width: 1920, height: 1080 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'small-laptop', width: 1024, height: 768 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small-mobile', width: 320, height: 568 },
]) {
  test(`verifies role auth, customer PWA, business admin, and logout on ${viewport.name}`, async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    // Unauthenticated protected routes redirect to /sign-in
    await page.goto('/overview');
    await expect(page).toHaveURL(/\/sign-in$/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await page.goto('/customer');
    await expect(page).toHaveURL(/\/sign-in$/);

    // Invalid credentials show error alert and stay on /sign-in
    await fillIonInput(page.locator('#signin-email'), 'sefanimemon@gmail.com');
    await fillIonInput(page.locator('#signin-password'), 'WrongPass');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Invalid email or password')).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in$/);

    // Test 1: Customer login via Enter key -> Customer PWA
    await fillIonInput(page.locator('#signin-password'), 'Sefan@9799');
    await page.locator('#signin-password input').first().press('Enter');
    await expect(page).toHaveURL(/\/customer$/);

    const joinPage = page.locator('app-customer-join');
    await expect(joinPage.getByRole('heading', { name: 'Join queue via QR' })).toBeVisible();

    // Language switch (English -> Hindi -> Gujarati -> English)
    await joinPage.getByLabel('Language selection').selectOption('hi');
    await expect(joinPage.getByRole('heading', { name: 'QR से कतार में जुड़ें' })).toBeVisible();
    await joinPage.getByLabel('Language selection').selectOption('gu');
    await expect(joinPage.getByRole('heading', { name: 'QR દ્વારા કતારમાં જોડાઓ' })).toBeVisible();
    await joinPage.getByLabel('Language selection').selectOption('en');

    // Customer flow: Services -> Details -> Token -> Track -> Book -> Check-in -> Reschedule -> Feedback
    await joinPage.getByRole('button', { name: 'Select service' }).first().click();
    await expect(page).toHaveURL(/\/customer\/services$/);
    const servicesPage = page.locator('app-customer-services');
    await servicesPage.getByRole('button', { name: 'Continue' }).first().click();
    await expect(page).toHaveURL(/\/customer\/details$/);
    const detailsPage = page.locator('app-customer-details');
    await detailsPage.getByRole('button', { name: 'Get queue token' }).click();
    await expect(page).toHaveURL(/\/customer\/token$/);
    const tokenPage = page.locator('app-customer-token');
    await expect(tokenPage.getByText('A-028')).toBeVisible();

    await tokenPage.getByRole('link', { name: 'Queue status' }).last().click();
    await expect(page).toHaveURL(/\/customer\/status$/);
    const statusPage = page.locator('app-customer-status');
    await statusPage.getByRole('link', { name: 'Check-in' }).last().click();
    await expect(page).toHaveURL(/\/customer\/check-in$/);
    const checkinPage = page.locator('app-customer-checkin');
    await checkinPage.getByRole('button', { name: 'Check in now' }).click();
    await checkinPage.getByRole('link', { name: 'Reschedule' }).last().click();
    await expect(page).toHaveURL(/\/customer\/reschedule$/);

    const reschedulePage = page.locator('app-customer-reschedule');
    if (viewport.width < 992) {
      await reschedulePage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await reschedulePage.getByRole('link', { name: 'Book slot' }).click();
    await expect(page).toHaveURL(/\/customer\/book$/);
    const bookPage = page.locator('app-customer-book');
    await bookPage.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(bookPage.getByText('Go to check-in')).toBeVisible();

    if (viewport.width < 992) {
      await bookPage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await bookPage.getByRole('link', { name: 'Feedback' }).click();
    await expect(page).toHaveURL(/\/customer\/feedback$/);
    const feedbackPage = page.locator('app-customer-feedback');
    await feedbackPage.getByRole('button', { name: 'Submit feedback' }).click();
    await expect(feedbackPage.getByText('Thank you for rating us 5 / 5.')).toBeVisible();

    // Role isolation & refresh for Customer
    await page.goto('/overview');
    await expect(page).toHaveURL(/\/customer$/);
    await page.reload();
    await expect(page).toHaveURL(/\/customer$/);

    const customerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(customerOverflow).toBe(false);

    // Customer Logout
    const activeJoinPage = page.locator('app-customer-join');
    if (viewport.width < 992) {
      await activeJoinPage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await activeJoinPage.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in$/);

    // Test 2: Business Admin login -> /overview
    const signInPage = page.locator('app-sign-in');
    await fillIonInput(signInPage.locator('#signin-email'), 'sefan.jilani.tech.solution@gmail.com');
    await fillIonInput(signInPage.locator('#signin-password'), 'Sefan@9799');
    await signInPage.locator('.signin-checkbox').click();
    await signInPage.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/overview$/);
    await expect(page.locator('app-overview').getByRole('heading', { name: 'Business overview' })).toBeVisible();

    // Role isolation & refresh for Business Admin
    await page.goto('/customer');
    await expect(page).toHaveURL(/\/overview$/);
    await page.reload();
    await expect(page).toHaveURL(/\/overview$/);

    const ovPage = page.locator('app-overview');
    const ovOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(ovOverflow).toBe(false);

    // Navigate key Business Admin routes & test Live Queue flow
    if (viewport.width < 992) {
      await ovPage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await ovPage.getByRole('link', { name: 'Appointments' }).click();
    await expect(page).toHaveURL(/\/appointments$/);

    const apPage = page.locator('app-appointments');
    if (viewport.width < 992) {
      await apPage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await apPage.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/\/settings$/);

    const stPage = page.locator('app-settings');
    if (viewport.width < 992) {
      await stPage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await stPage.getByRole('link', { name: 'Live queue' }).click();
    await expect(page).toHaveURL(/\/queue-control$/);

    const qcPage = page.locator('app-queue-control');
    await qcPage.getByRole('link', { name: 'Manage' }).first().click();
    await expect(page).toHaveURL(/\/live-queue\?service=General$/);

    const lqPage = page.locator('app-live-queue');
    await lqPage.getByRole('link', { name: 'Focus view' }).click();
    await expect(page).toHaveURL(/\/counter-console$/);

    // Business Admin sidebar logout button
    const ccPage = page.locator('app-counter-console');
    if (viewport.width < 992) {
      await ccPage.getByRole('button', { name: 'Open navigation menu' }).click();
    }
    await ccPage.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in$/);

    // Verify cannot revisit protected Business Admin route after logout
    await page.goto('/overview');
    await expect(page).toHaveURL(/\/sign-in$/);

    expect(consoleErrors).toEqual([]);
  });
}
