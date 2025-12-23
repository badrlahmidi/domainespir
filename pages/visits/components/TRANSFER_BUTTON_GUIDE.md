# Guide d'Intégration : Bouton Transferer en Fiche Client

## Vue d'ensemble

Le composant `TransferToClientButton` offre une fonctionnalité pour transférer les coordonnées de visite vers la fiche client en un seul clic. Cela permet de synchroniser rapidement les informations du point de vente sans avoir à ressaisir les données.

## Fichiers Créés

1. **Hook**: `pages/visits/hooks/useTransferToClientFile.ts`
   - Gère la logique de transfert des coordonnées
   - Effectue l'appel Supabase pour mettre à jour la fiche client
   - Gère les états (loading, error, success)

2. **Composant**: `pages/visits/components/TransferToClientButton.tsx`
   - Affiche le bouton de transfert
   - Gère la confirmation avant le transfert
   - Affiche les messages de feedback

## Utilisation du Composant

### Import

```typescript
import { TransferToClientButton } from './components/TransferToClientButton';
```

### Props

```typescript
interface TransferToClientButtonProps {
  visitData: Partial<MedicalVisit>;      // Les donnees de visite a transferer
  clientId: string;                       // L'ID du client cible
  pvName: string;                         // Le nom du point de vente (pour confirmation)
  onSuccess?: () => void;                 // Callback apres transfert reussi
}
```

### Exemple d'Utilisation dans VisitDetailsPage

```typescript
import { TransferToClientButton } from './components/TransferToClientButton';

const VisitDetailsPage: React.FC = () => {
  const [visit, setVisit] = useState<MedicalVisit | null>(null);
  const [client, setClient] = useState<Client | null>(null);

  const handleTransferSuccess = () => {
    // Optionnel: actualiser les donnees ou rediriger
    console.log('Transfert reussi!');
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1>Details de Visite</h1>
      
      {/* Afficher les details de visite */}
      {visit && (
        <div>
          <h2>{visit.pvName}</h2>
          <p>Decideur: {visit.buyerName}</p>
          <p>Distributeur: {visit.dealerName}</p>
        </div>
      )}

      {/* Bouton de transfert */}
      {visit && client && (
        <TransferToClientButton
          visitData={visit}
          clientId={client.id}
          pvName={visit.pvName || ''}
          onSuccess={handleTransferSuccess}
        />
      )}
    </div>
  );
};
```

## Flux de Transfert

1. **Affichage du bouton**: L'utilisateur voit le bouton "Transferer en Fiche Client"
2. **Clic**: L'utilisateur clique sur le bouton
3. **Confirmation**: Un dialogue affiche les donnees a transferer avec options pour confirmer ou annuler
4. **Transfert**: En cas de confirmation, les donnees sont envoyees a Supabase
5. **Feedback**: Un message de succes ou d'erreur est affiche

## Donnees Transferees

Les champs suivants sont transferes vers la fiche client (s'ils existent):
- `buyer_name` (Decideur)
- `buyer_availability` (Disponibilite)
- `dealer_name` (Distributeur)
- `dealer_motivation` (Motivation)
- `dealer_influence` (Influence)
- `current_stock` (Stock actuel)
- `last_visit_date` (Date de derniere mise a jour)

## Intégration avec la Base de Donnees

Le composant s'attend a ce que:

1. **Table `clients`** contienne les colonnes correspondantes
2. **Permissions Supabase RLS** permettent la mise a jour des enregistrements clients
3. **Identifiants clients** soient correctement mappes entre les tables

## Gestion des Erreurs

- Si le transfert echoue, un message d'erreur est affiche
- L'utilisateur peut cliquer "Reessayer" pour renvoyer la requete
- Les erreurs sont loggees dans la console du navigateur

## Personnalisation

Vous pouvez personnaliser:

- **Couleurs**: Modifier les classes Tailwind dans le composant
- **Donnees transferees**: Editer la fonction `mapFormDataToDatabase` dans le hook
- **Textes**: Changer les messages en francais ou dans une autre langue

## Notes Importantes

1. Le transfert est **unidirectionnel** (visite -> client)
2. Les donnees **existantes du client ne sont pas supprimees**, seulement mises a jour
3. La date de derniere visite est **automatiquement enregistree**
4. Une **confirmation est obligatoire** avant le transfert

## Support

Pour toute question ou probleme, consultez:
- Hook: `pages/visits/hooks/useTransferToClientFile.ts`
- Composant: `pages/visits/components/TransferToClientButton.tsx`
