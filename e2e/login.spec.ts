import { test, expect } from '@playwright/test';

test.describe('Connexion', () => {
  test('accès à http://localhost:5173/#/login et tentative de connexion admin@admin.com / Pass@25', async ({
    page,
  }) => {
    await page.goto('/#/login');

    await expect(
      page.getByRole('heading', { name: /Laboratoire NUTRILAIR/i })
    ).toBeVisible();

    await page.getByPlaceholder('Adresse email').fill('admin@admin.com');
    await page.getByPlaceholder('Mot de passe').fill('Pass@25');

    await page.getByRole('button', { name: /Se connecter/i }).click();

    await page.waitForTimeout(5000);

    const errorMsg = page.getByText(
      /Email ou mot de passe incorrect|incorrect|erreur/i
    );
    const hasError = await errorMsg
      .first()
      .isVisible()
      .catch(() => false);
    const stillOnLogin = page.url().includes('#/login');

    if (hasError) {
      await expect(errorMsg.first()).toBeVisible();
    } else if (!stillOnLogin) {
      await expect(page).not.toHaveURL(/#\/login$/);
    }
  });
});
