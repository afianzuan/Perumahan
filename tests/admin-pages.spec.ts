import { test, expect } from '@playwright/test';

test.describe('Admin Pages', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate to login page and login as admin
        await page.goto('/login');
        await page.fill('input[name="email"]', 'admin@test.com');
        await page.fill('input[name="password"]', 'password');
        await page.click('button[type="submit"]');
        await page.waitForURL('**/admin/dashboard');
    });

    test('Dashboard page loads without errors', async ({ page }) => {
        await page.goto('/admin/dashboard');
        await expect(page.locator('h1')).toContainText('Dashboard');

        // Check for JavaScript errors
        const errors = await page.evaluate(() => {
            return window.console.error.toString();
        });
        expect(errors).not.toContain('TypeError');
    });

    test('Pembayaran Iuran page loads without errors', async ({ page }) => {
        await page.goto('/admin/pembayaran-iuran');
        await expect(page.locator('h1')).toContainText('Pembayaran Iuran');

        // Wait for stats to load
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });
    });

    test('Pengumuman page loads without errors', async ({ page }) => {
        await page.goto('/admin/pengumuman');
        await expect(page.locator('h1')).toContainText('Pengumuman');

        // Wait for stats to load
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });
    });

    test('Telegram Log page loads without errors', async ({ page }) => {
        await page.goto('/admin/telegram-log');
        await expect(page.locator('h1')).toContainText('Log Telegram');

        // Wait for stats to load
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });
    });

    test('Keuangan page loads without errors', async ({ page }) => {
        await page.goto('/admin/keuangan');
        await expect(page.locator('h1')).toContainText('Data Keuangan');

        // Wait for stats to load
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });
    });

    test('Sistem Config page loads without stats errors', async ({ page }) => {
        await page.goto('/admin/sistem-config');
        await expect(page.locator('h1')).toContainText('Sistem Konfigurasi');

        // Wait for stats to load and ensure they don't show undefined
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });

        // Check that stats display numbers or 0, not undefined
        const statsTexts = await page.locator('.text-2xl.font-bold').allTextContents();
        for (const statsText of statsTexts) {
            expect(statsText).not.toContain('undefined');
            expect(statsText).not.toContain('NaN');
        }
    });

    test('Jenis Iuran page loads without errors', async ({ page }) => {
        await page.goto('/admin/jenis-iuran');
        await expect(page.locator('h1')).toContainText('Manajemen Jenis Iuran');

        // Wait for stats to load
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });
    });

    test('Pengaduan page loads without errors', async ({ page }) => {
        await page.goto('/admin/pengaduan');
        await expect(page.locator('h1')).toContainText('Pengaduan');

        // Wait for stats to load
        await page.waitForSelector('.text-2xl.font-bold', { timeout: 5000 });
    });

    test('No JavaScript console errors on any admin page', async ({ page }) => {
        const errors: string[] = [];

        page.on('console', (msg) => {
            if (msg.type() === 'error') {
                errors.push(msg.text());
            }
        });

        // Test each admin page
        const pages = [
            '/admin/dashboard',
            '/admin/pembayaran-iuran',
            '/admin/pengumuman',
            '/admin/telegram-log',
            '/admin/keuangan',
            '/admin/sistem-config',
            '/admin/jenis-iuran',
            '/admin/pengaduan'
        ];

        for (const adminPage of pages) {
            await page.goto(adminPage);
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(1000); // Wait for React to render
        }

        // Filter out non-critical errors
        const criticalErrors = errors.filter(error =>
            error.includes('TypeError') ||
            error.includes('undefined') ||
            error.includes('Cannot read properties')
        );

        expect(criticalErrors).toHaveLength(0);
    });
});
