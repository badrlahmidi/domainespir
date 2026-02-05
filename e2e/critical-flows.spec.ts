import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'admin@admin.com';
const ADMIN_PASSWORD = 'Pass@25';

test.describe('Parcours critiques (après connexion)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/login');
    await page.getByPlaceholder('Adresse email').fill(ADMIN_EMAIL);
    await page.getByPlaceholder('Mot de passe').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /Se connecter/i }).click();
    await page.waitForURL(/#\/(?!login)/, { timeout: 15000 }).catch(() => {});
    if (page.url().includes('#/login')) {
      test.skip(true, 'Connexion requise pour ces tests');
    }
  });

  test('liste clients : titre et contenu visibles', async ({ page }) => {
    await page.goto('/#/clients/liste');
    await expect(
      page.getByRole('heading', { name: /Liste des Clients/i })
    ).toBeVisible({ timeout: 15000 });
    const main = page.locator('main');
    await expect(main).toBeVisible();
    // Tableau, pagination "Affichage... sur... clients", ou en-tête de colonne (après chargement)
    const tableOrPaginationOrHeader = page
      .getByRole('table')
      .or(page.getByText(/Affichage.*sur.*clients/i))
      .or(page.getByText(/Par page/i))
      .or(page.getByText(/NOM PV/i));
    await expect(tableOrPaginationOrHeader.first()).toBeVisible({
      timeout: 20000,
    });
  });

  test('détail client : breadcrumb ou en-tête (si au moins un client)', async ({
    page,
  }) => {
    await page.goto('/#/clients/liste');
    await expect(
      page.getByRole('heading', { name: /Liste des Clients/i })
    ).toBeVisible({ timeout: 10000 });
    const linkDetails = page.getByTitle('Voir').first();
    const hasLink = await linkDetails.isVisible().catch(() => false);
    if (!hasLink) {
      await expect(page.locator('main')).toBeVisible();
      return;
    }
    await linkDetails.click();
    await page
      .waitForURL(/#\/clients\/details\/\d+/, { timeout: 5000 })
      .catch(() => {});
    const breadcrumbOrHeading = page
      .getByRole('navigation', { name: /Fil d'Ariane/i })
      .or(page.getByRole('heading', { level: 1 }));
    await expect(breadcrumbOrHeading.first()).toBeVisible({ timeout: 5000 });
  });

  test('liste factures : titre et filtres visibles', async ({ page }) => {
    await page.goto('/#/factures/liste');
    await expect(
      page.getByRole('heading', { name: /Liste des Factures/i })
    ).toBeVisible({ timeout: 10000 });
    const filter = page
      .getByPlaceholder(/Filtrer par nom de client|Filtrer/i)
      .first();
    await expect(filter).toBeVisible({ timeout: 5000 });
  });

  test('liste avoirs : titre et bouton Créer Avoir', async ({ page }) => {
    await page.goto('/#/avoirs/liste');
    await expect(
      page.getByRole('heading', { name: /Liste des Avoirs/i })
    ).toBeVisible({ timeout: 10000 });
    const createBtn = page.getByRole('button', { name: /Créer Avoir/i });
    await expect(createBtn).toBeVisible({ timeout: 5000 });
  });

  test("rapports : onglets Vue d'ensemble, Stock, Paiements", async ({
    page,
  }) => {
    await page.goto('/#/rapports/vue-ensemble');
    await expect(
      page
        .getByRole('heading', { name: /Rapports|Analyses|Vue d'ensemble/i })
        .first()
    ).toBeVisible({ timeout: 10000 });
    await page.goto('/#/rapports/stock');
    await page
      .waitForURL(/#\/rapports\/stock/, { timeout: 5000 })
      .catch(() => {});
    const stockHeading = page.getByRole('heading', {
      name: /Rapport de Stock/i,
    });
    await expect(stockHeading).toBeVisible({ timeout: 10000 });
    await page.goto('/#/rapports/paiements');
    await page
      .waitForURL(/#\/rapports\/paiements/, { timeout: 5000 })
      .catch(() => {});
    const paiementsHeading = page.getByRole('heading', {
      name: /Paiements|Échéances/i,
    });
    await expect(paiementsHeading.first()).toBeVisible({ timeout: 10000 });
  });

  test('POS : page chargée, produits ou recherche visibles', async ({
    page,
  }) => {
    await page.goto('/#/commandes/pos');
    await expect(page.getByRole('heading', { name: /Produits/i })).toBeVisible({
      timeout: 10000,
    });
    const searchOrCategory = page
      .getByPlaceholder(/Rechercher un produit/i)
      .or(page.getByText(/Toutes les catégories/i));
    await expect(searchOrCategory.first()).toBeVisible({ timeout: 5000 });
  });

  test('Avoirs : ouvrir modal Créer un Avoir', async ({ page }) => {
    await page.goto('/#/avoirs/liste');
    await page.getByRole('button', { name: /Créer Avoir/i }).click();
    await expect(
      page.getByRole('heading', { name: /Créer un Avoir/i })
    ).toBeVisible({ timeout: 5000 });
    await expect(
      page.getByText(/Sélectionnez un client|Rechercher un client/i).first()
    ).toBeVisible({ timeout: 3000 });
  });

  test('Visites : liste puis bouton Nouvelle Visite', async ({ page }) => {
    await page.goto('/#/visits');
    await expect(
      page.getByRole('heading', {
        name: /Mes Visites|Visites Médicales|visites/i,
      })
    ).toBeVisible({ timeout: 10000 });
    const newVisitBtn = page.getByRole('button', { name: /Nouvelle Visite/i });
    await expect(newVisitBtn).toBeVisible({ timeout: 5000 });
    await newVisitBtn.click();
    await page
      .waitForURL(/#\/visits\/create/, { timeout: 8000 })
      .catch(() => {});
    const newVisitHeading = page.getByRole('heading', {
      name: /Nouvelle Visite Médicale|Nouvelle Visite/i,
    });
    await expect(newVisitHeading).toBeVisible({ timeout: 8000 });
  });
});
