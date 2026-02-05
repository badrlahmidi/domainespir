/**
 * Mappers (DB ↔ App) Tests
 */
import { describe, it, expect } from 'vitest';
import {
  mapDbClientToAppClient,
  mapAppClientToDbClient,
  mapDbProductToAppProduct,
  mapAppProductToDbProduct,
} from '../mappers';
import type { DbClient } from '../../types/client.types';
import type { DbProduct } from '../../types/product.types';

describe('mapDbClientToAppClient', () => {
  it('maps snake_case DB client to camelCase app client', () => {
    const db: DbClient = {
      id: 1,
      pv_name: 'Pharmacie Centrale',
      pv_type: 'Pharmacie',
      pv_status: 'Actif',
      city: 'Casablanca',
      creation_date: '2025-01-01T00:00:00Z',
      origin_visit_id: 'uuid-123',
    };
    const app = mapDbClientToAppClient(db);
    expect(app.id).toBe(1);
    expect(app.pvName).toBe('Pharmacie Centrale');
    expect(app.pvType).toBe('Pharmacie');
    expect(app.pvStatus).toBe('Actif');
    expect(app.city).toBe('Casablanca');
    expect(app.creationDate).toBe('2025-01-01T00:00:00Z');
    expect(app.originVisitId).toBe('uuid-123');
  });

  it('uses empty string for missing required pv_name', () => {
    const db: DbClient = { id: 2, pv_name: undefined };
    const app = mapDbClientToAppClient(db);
    expect(app.pvName).toBe('');
  });

  it('prefers pv_name over company_name', () => {
    const db: DbClient = {
      id: 3,
      pv_name: 'PV',
      company_name: 'Company',
      nom_entreprise: 'Nom',
    };
    const app = mapDbClientToAppClient(db);
    expect(app.pvName).toBe('PV');
  });
});

describe('mapAppClientToDbClient', () => {
  it('maps camelCase app client to snake_case for DB', () => {
    const app = {
      pvName: 'Test PV',
      pvType: 'Parapharmacie' as const,
      pvStatus: 'Nouveau' as const,
      city: 'Rabat',
      phone: '0612345678',
    };
    const db = mapAppClientToDbClient(app);
    expect(db.pv_name).toBe('Test PV');
    expect(db.pv_type).toBe('Parapharmacie');
    expect(db.pv_status).toBe('Nouveau');
    expect(db.city).toBe('Rabat');
    expect(db.phone).toBe('0612345678');
  });

  it('omits undefined and empty string values', () => {
    const app = { pvName: 'Only', city: 'City', phone: '' };
    const db = mapAppClientToDbClient(app);
    expect(db.pv_name).toBe('Only');
    expect(db.city).toBe('City');
    expect(db.phone).toBeUndefined();
  });
});

describe('mapDbProductToAppProduct', () => {
  it('maps snake_case DB product to camelCase app product', () => {
    const db: DbProduct = {
      id: 10,
      name: 'Produit A',
      reference: 'REF-001',
      stock: 100,
      reserved_stock: 5,
      image_url: 'https://example.com/img.png',
      stock_threshold: 10,
      tax_rate_id: 1,
    };
    const app = mapDbProductToAppProduct(db);
    expect(app.id).toBe(10);
    expect(app.name).toBe('Produit A');
    expect(app.reference).toBe('REF-001');
    expect(app.stock).toBe(100);
    expect(app.reservedStock).toBe(5);
    expect(app.imageUrl).toBe('https://example.com/img.png');
    expect(app.stockThreshold).toBe(10);
    expect(app.taxRateId).toBe(1);
  });

  it('uses nom as fallback for name', () => {
    const db: DbProduct = { id: 11, nom: 'Nom produit' };
    const app = mapDbProductToAppProduct(db);
    expect(app.name).toBe('Nom produit');
  });
});

describe('mapAppProductToDbProduct', () => {
  it('maps camelCase app product to snake_case for DB', () => {
    const app = {
      name: 'Produit B',
      reservedStock: 0,
      imageUrl: '/img.png',
      stockThreshold: 5,
      costPrice: 10,
    };
    const db = mapAppProductToDbProduct(app);
    expect(db.name).toBe('Produit B');
    expect(db.reserved_stock).toBe(0);
    expect(db.image_url).toBe('/img.png');
    expect(db.stock_threshold).toBe(5);
    expect(db.cost_price).toBe(10);
  });
});
