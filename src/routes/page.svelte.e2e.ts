import { expect, test } from '@playwright/test';

test('has expected h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('h1')).toBeVisible();
});

for (const [locale, heading] of [
	['fr-FR', 'Bienvenue sur SvelteKit'],
	['es-ES', 'Welcome to SvelteKit']
]) {
	test.describe(locale, () => {
		test.use({ locale });
		test('uses the selected locale or English fallback', async ({ page }) => {
			await page.goto('/');
			await expect(page.getByRole('heading', { name: heading })).toBeVisible();
		});
	});
}
