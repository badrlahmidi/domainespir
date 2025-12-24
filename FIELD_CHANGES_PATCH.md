# Field Changes Patch - Copy/Paste Ready

## ⚠️ IMPORTANT
The snake_case conversion commit (a68cbbc) changed types.ts field names but didn't update the components that use them.
This file provides all the exact changes needed.

---

## File 1: pages/visits/components/VisitForm.tsx

### Lines 10-20: Update the formData initialization

REPLACE THIS:
```typescript
const [formData, setFormData] = useState({
  delegateName: '',
  pvName: '',
  pvType: 'Pharmacie' as const,
  pvStatus: 'Nouveau' as const,
  delegateName: '',
  buyerAvailability: 'Immédiate' as const,
  dealerName: '',
  dealerInfluence: 'Moyenne' as const,
  dealerMotivation: 'Tiède' as const,
```

WITH THIS:
```typescript
const [formData, setFormData] = useState({
  delegate_name: '',
  pv_name: '',
  pv_type: 'Pharmacie' as const,
  pv_status: 'Nouveau' as const,
  delegate_name: '',
  buyer_availability: 'Immédiate' as const,
  dealer_name: '',
  dealer_influence: 'Moyenne' as const,
  dealer_motivation: 'Tiède' as const,
```

### Throughout the file: Replace all field references

Do a FIND & REPLACE for:
- `delegateName` → `delegate_name`
- `pvName` → `pv_name`
- `pvType` → `pv_type`
- `pvStatus` → `pv_status`
- `pvAddress` → `pv_address`
- `pvQuarter` → `pv_quarter`
- `pvPhone` → `pv_phone`
- `pvCity` → `pv_city`
- `buyerAvailability` → `buyer_availability`
- `dealerName` → `dealer_name`
- `dealerPhone` → `dealer_phone`
- `dealerSchedule` → `dealer_schedule`
- `dealerInfluence` → `dealer_influence`
- `dealerMotivation` → `dealer_motivation`
- `dealerHasContract` → `dealer_has_contract`

### CRITICAL: Move pv_phone and pv_city fields to Section 1

Find the section that currently has:
```
{/* Section 4: Stock Actuel */}
```

And the fields for pv_phone and pv_city that come AFTER this section.

CUT those fields and PASTE them into Section 1 (Point de Vente), right after the Type de PV field.

The order in Section 1 should be:
1. Nom Point de Vente
2. Type de PV
3. **Ville du PV (pv_city)**
4. **Téléphone du PV (pv_phone)**
5. Statut PV

---

## File 2: context/VisitContext.tsx (if exists)

Search for any references to the old camelCase field names and replace with snake_case versions listed above.

---

## File 3: Implement Delete Functionality

Find the visit list component and add this code for the delete button:

```typescript
const handleDelete = async (visitId: string) => {
  if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette visite?')) {
    return;
  }
  
  try {
    await supabaseClient.from('medical_visits').delete().eq('id', visitId);
    // Refresh the list
    const { data } = await supabaseClient
      .from('medical_visits')
      .select('*')
      .order('created_at', { ascending: false });
    setVisits(data || []);
  } catch (error) {
    console.error('Delete failed:', error);
    alert('Failed to delete visit');
  }
};
```

---

## File 4: Enhance TransferToClientButton.tsx

Update the transfer logic to pre-fill client data:

```typescript
const handleTransfer = async (visit: MedicalVisit) => {
  const newClient = {
    name: visit.pv_name,
    phone: visit.pv_phone,
    city: visit.pv_city,
    address: visit.pv_address,
  };
  
  try {
    const { data, error } = await supabaseClient
      .from('clients')
      .insert([newClient])
      .select();
    
    if (error) throw error;
    
    // Navigate to the new client or success page
    window.location.href = `/clients/${data[0].id}`;
  } catch (error) {
    console.error('Transfer failed:', error);
    alert('Failed to transfer to client');
  }
};
```

---

## Testing Checklist After Changes

- [ ] Visit form loads without TypeScript errors
- [ ] Create new visit works with snake_case fields
- [ ] Edit existing visit preserves data
- [ ] Ville du PV and Téléphone du PV appear in Section 1
- [ ] Delete button appears and works (with confirmation)
- [ ] Transfer button pre-fills client form
- [ ] No "N/A" values in UI
- [ ] Application compiles without errors
- [ ] Netlify deploys successfully

---

## Command Line Quick Fix

If you have git CLI access, you can use this command to replace all instances:

```bash
# Replace in VisitForm.tsx
sed -i 's/delegateName/delegate_name/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvName/pv_name/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvType/pv_type/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvStatus/pv_status/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvAddress/pv_address/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvQuarter/pv_quarter/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvPhone/pv_phone/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvCity/pv_city/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerName/dealer_name/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerPhone/dealer_phone/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerSchedule/dealer_schedule/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerInfluence/dealer_influence/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerMotivation/dealer_motivation/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerHasContract/dealer_has_contract/g' pages/visits/components/VisitForm.tsx
```
