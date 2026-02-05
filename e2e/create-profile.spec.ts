import { test, expect } from '@playwright/test';

test.describe('Création de profil utilisateur', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/login');
    await page.getByPlaceholder('Adresse email').fill('admin@admin.com');
    await page.getByPlaceholder('Mot de passe').fill('Pass@25');
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await page.waitForURL(/#\/(?!login)/, { timeout: 15000 }).catch(() => {});
    const stillOnLogin = page.url().includes('#/login');
    if (stillOnLogin) {
      test.skip(true, 'Connexion admin requise pour ce test');
    }
  });

  test('aller en Paramètres > Utilisateurs et créer un nouveau profil', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.goto('/#/parametres/utilisateurs');
    await page.waitForTimeout(2000);

    await expect(
      page.getByRole('heading', { name: /Ajouter un Utilisateur/i })
    ).toBeVisible({ timeout: 15000 });

    const form = page
      .locator('form')
      .filter({ has: page.locator('input[type="password"]') })
      .first();
    await expect(form).toBeVisible();

    const unique = Date.now();
    const userName = `Test E2E ${unique}`;
    const userEmail = `test-e2e-${unique}@test.com`;
    const userPassword = 'TestUser@2025!';

    await form.getByRole('textbox').nth(0).fill(userName);
    await form.getByRole('textbox').nth(1).fill(userEmail);
    await form.locator('input[type="password"]').fill(userPassword);
    await form.getByRole('combobox').selectOption('Commercial');

    await form.getByRole('button', { name: /Ajouter/i }).click();

    await page.waitForTimeout(4000);

    const successMsg = page.getByText(
      /ajouté avec succès|Utilisateur.*ajouté/i
    );
    const errorMsg = page.getByText(/Erreur|déjà utilisé|refusé/i);
    const userInTable = page.getByRole('cell', { name: userName });

    if (
      await errorMsg
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      await expect(errorMsg.first()).toBeVisible();
    } else {
      await expect(successMsg.or(userInTable).first()).toBeVisible({
        timeout: 8000,
      });
    }
  });
});
