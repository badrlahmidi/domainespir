# Migration pour les Notes de Commande

Ce fichier contient les instructions pour migrer la base de données Supabase afin de supporter les notes de commande dans le système POS.

## Migration SQL à exécuter

Exécutez cette commande SQL dans votre console Supabase :

```sql
-- Ajout de la colonne order_note à la table orders
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS order_note JSONB;

-- Ajout d'un commentaire pour décrire la colonne
COMMENT ON COLUMN public.orders.order_note IS 'Contient les informations de note de commande: modes de paiement, date de livraison souhaitée, et notes supplémentaires';
```

## Structure des données de la note de commande

La colonne `order_note` stocke un objet JSON avec la structure suivante :

```json
{
  "paymentMethods": ["Espèces", "Virement", "Chèque", "Chèque contre espèces"],
  "desiredDeliveryDate": "2025-11-15",
  "additionalNotes": "Livraison urgent, client préfère le matin"
}
```

### Champs :

- **paymentMethods** (array) : Liste des modes de paiement acceptés
  - Valeurs possibles : "Espèces", "Virement", "Chèque", "Chèque contre espèces"
  - Peut être vide si aucun mode spécifique n'est sélectionné

- **desiredDeliveryDate** (string, optionnel) : Date de livraison souhaitée au format ISO (YYYY-MM-DD)
  - Doit être supérieure ou égale à la date actuelle

- **additionalNotes** (string) : Notes supplémentaires du commercial
  - Peut être vide

## Fonctionnalités ajoutées

### Dans le POS :

1. **Bouton "Ajouter une Note"** : Disponible quand un client est sélectionné et que le panier n'est pas vide
2. **Modal de saisie** avec :
   - Cases à cocher pour les modes de paiement
   - Sélecteur de date pour la livraison souhaitée
   - Zone de texte pour les notes supplémentaires
3. **Aperçu de la note** : Affichage résumé de la note avant validation
4. **Validation de commande** : La note est enregistrée avec la commande

### Workflow :

1. Le commercial ajoute des produits au panier
2. Il clique sur "Ajouter une Note" (optionnel)
3. Il remplit les informations de paiement, livraison et notes
4. Il clique sur "Enregistrer la Note"
5. Il peut modifier la note avant validation finale
6. Il clique sur "Valider la Commande" pour créer la commande avec la note

## Fichiers modifiés

- `types.ts` : Ajout des types `OrderNote` et `PaymentMethod`
- `pages/pos/OrderNoteModal.tsx` : Nouveau composant modal pour saisir les notes
- `pages/pos/OrderSummary.tsx` : Ajout du bouton et de l'aperçu des notes
- `pages/pos/POS.tsx` : Mise à jour pour passer les notes à la validation
- `context/OrderContext.tsx` : Support des notes dans la création et mise à jour des commandes
- `database.types.ts` : Ajout du champ `order_note` dans le schéma

## Compatibilité

La migration est rétrocompatible :
- Les commandes existantes sans notes continuent de fonctionner
- La colonne `order_note` accepte les valeurs NULL
- L'interface affiche uniquement les informations disponibles

## Test de la fonctionnalité

Après la migration :

1. Accédez au POS (/commandes/pos)
2. Ajoutez des produits au panier
3. Sélectionnez un client
4. Cliquez sur "Ajouter une Note"
5. Remplissez les champs et enregistrez
6. Vérifiez l'aperçu dans le récapitulatif
7. Validez la commande
8. Vérifiez que la note est sauvegardée en base de données