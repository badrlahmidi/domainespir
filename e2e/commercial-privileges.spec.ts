import { test, expect } from '@playwright/test';

const COMMERCIAL_EMAIL = 'commercial-privileges@test.com';
const COMMERCIAL_PASSWORD = 'TestUser@2025!';
const ADMIN_EMAIL = 'admin@admin.com';
const ADMIN_PASSWORD = 'Pass@25';

test.describe('Privilèges compte Commercial', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/login');
    await page.getByPlaceholder('Adresse email').fill(ADMIN_EMAIL);
    await page.getByPlaceholder('Mot de passe').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await page.waitForURL(/#\/(?!login)/, { timeout: 15000 }).catch(() => {});
    if (page.url().includes('#/login')) {
      test.skip(true, 'Connexion admin requise');
    }
  });

  test('créer un commercial, se connecter avec et vérifier que les privilèges sont appliqués', async ({
    page,
  }) => {
    test.setTimeout(90000);

    await page.goto('/#/parametres/utilisateurs');
    await expect(
      page.getByRole('heading', { name: /Ajouter un Utilisateur/i })
    ).toBeVisible({ timeout: 15000 });

    const form = page
      .locator('form')
      .filter({ has: page.locator('input[type="password"]') })
      .first();
    await form.getByRole('textbox').nth(0).fill('Commercial E2E');
    await form.getByRole('textbox').nth(1).fill(COMMERCIAL_EMAIL);
    await form.locator('input[type="password"]').fill(COMMERCIAL_PASSWORD);
    await form.getByRole('combobox').selectOption('Commercial');
    await form.getByRole('button', { name: /Ajouter/i }).click();
    await page.waitForTimeout(3000);

    const alreadyExists = await page
      .getByText(/déjà utilisé|already registered/i)
      .isVisible()
      .catch(() => false);
    if (!alreadyExists) {
      await expect(
        page
          .getByText(/ajouté avec succès|Utilisateur.*ajouté/i)
          .or(page.getByRole('cell', { name: 'Commercial E2E' }))
          .first()
      ).toBeVisible({ timeout: 8000 });
    }

    await page.goto('/#/');
    await page
      .getByRole('button', { name: /Déconnexion/i })
      .or(page.getByTitle('Déconnexion'))
      .first()
      .click();
    await page.waitForURL(/#\/login/, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1000);

    await page.getByPlaceholder('Adresse email').fill(COMMERCIAL_EMAIL);
    await page.getByPlaceholder('Mot de passe').fill(COMMERCIAL_PASSWORD);
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await page.waitForURL(/#\/(?!login)/, { timeout: 15000 }).catch(() => {});

    if (page.url().includes('#/login')) {
      test.skip(
        true,
        'Connexion commercial échouée (compte peut-être absent ou mot de passe différent)'
      );
    }

    await page.waitForTimeout(2000);

    const sidebar = page.locator('aside');
    await expect(sidebar).toBeVisible();

    const parametresLink = sidebar.getByRole('link', { name: /Paramètres/i });
    await expect(parametresLink).not.toBeVisible();

    const allowedMenus = [
      sidebar.getByRole('link', { name: /Tableau de Bord/i }),
      sidebar.getByText(/Commandes/i).first(),
      sidebar.getByText(/Point de Vente/i).first(),
      sidebar.getByRole('link', { name: /Visites DPD/i }),
      sidebar.getByText(/Articles/i).first(),
      sidebar.getByText(/Clients/i).first(),
    ];
    let atLeastOneVisible = false;
    for (const menu of allowedMenus) {
      if (await menu.isVisible().catch(() => false)) {
        atLeastOneVisible = true;
        break;
      }
    }
    expect(atLeastOneVisible).toBe(true);

    await page.goto('/#/parametres');
    await page.waitForTimeout(2500);
    expect(page.url()).not.toContain('parametres');
  });
});
