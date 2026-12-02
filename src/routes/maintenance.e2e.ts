import { expect, test } from '@playwright/test';

for (const mode of ['technical', 'functional']) {
	test('Front detects ' + mode + ' maintenance without a business API', async ({ page }) => {
		let active = true;
		await page.route('**/api/health', (route) =>
			route.fulfill({
				status: active && mode === 'technical' ? 503 : 200,
				json: active
					? { maintenance: true, maintenance_mode: mode }
					: { maintenance: false, data: { status: 'ok' } },
				headers: {
					'X-SymSvel-Maintenance': active ? 'true' : 'false',
					...(active ? { 'X-SymSvel-Maintenance-Mode': mode } : {})
				}
			})
		);
		await page.route('**/apiopen/project', (route) => route.fulfill({ status: 503 }));
		await page.goto('/');
		await expect(page).toHaveURL(/\/maintenance\/?$/);
		await expect(page.getByRole('heading', { name: 'Maintenance in progress' })).toBeVisible();
		active = false;
		await expect(page).toHaveURL(/\/$/, { timeout: 15000 });
		await expect(page.getByRole('heading', { name: 'Welcome to SvelteKit' })).toBeVisible();
	});
}

test.describe('French local maintenance page', () => {
	test.use({ locale: 'fr-FR' });
	test('renders without Back or remote branding', async ({ page }) => {
		await page.route('**/api/health', (route) => route.abort());
		await page.route('**/apiopen/project', (route) => route.abort());
		await page.goto('/maintenance');
		await expect(page.getByRole('heading', { name: 'Maintenance en cours' })).toBeVisible();
	});
});
