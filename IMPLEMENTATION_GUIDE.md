# Implementation Guide for Visit Enhancements

This guide documents the changes requested to the Domaine Spiruline Visit management system.

## Status
- ⚠️ **NOTE**: The snake_case conversion commit (a68cbbc) caused a build failure. This guide documents how to properly implement the changes across all affected files.

## Changes Required

### 1. Convert Types to snake_case (types.ts)

Change the following fields in the `MedicalVisit` interface from camelCase to snake_case:

```typescript
// BEFORE
pvAddress?: string;
pvQuarter?: string;
pvType: PVType;
pvStatus: PVStatus;
pvPhone?: string;
pvCity?: string;
dealerName?: string;
dealerPhone?: string;
dealerSchedule?: string;
dealerInfluence?: InfluenceLevel;
dealerMotivation?: MotivationLevel;
dealerHasContract?: boolean;

// AFTER
pv_address?: string;
pv_quarter?: string;
pv_type: PVType;
pv_status: PVStatus;
pv_phone?: string;
pv_city?: string;
dealer_name?: string;
dealer_phone?: string;
dealer_schedule?: string;
dealer_influence?: InfluenceLevel;
dealer_motivation?: MotivationLevel;
dealer_has_contract?: boolean;
```

### 2. Update VisitForm.tsx

Update all form field references from camelCase to snake_case:
- `pvName` → `pv_name` (if applicable)
- `pvType` → `pv_type`
- `pvStatus` → `pv_status`
- `pvPhone` → `pv_phone`
- `pvCity` → `pv_city`
- etc.

**Additionally, move `pv_phone` and `pv_city` fields from the end of the form to Section 1 (Point de Vente), after the "Type de PV" field.**

### 3. Implement Delete Functionality with Page Refresh

In `VisitDetailsPage.tsx` or `VisitListPage.tsx`, add a delete button that:
1. Shows a confirmation dialog
2. Calls the DELETE API endpoint: `DELETE /api/visits/{id}`
3. Refreshes the visit list after deletion
4. Redirects to `/visits` page

```typescript
const handleDelete = async (visitId: string) => {
  if (confirm('Êtes-vous sûr de vouloir supprimer cette visite?')) {
    try {
      await supabaseClient.from('medical_visits').delete().eq('id', visitId);
      navigate('/visits'); // Redirect to list
    } catch (error) {
      console.error('Delete failed:', error);
    }
  }
};
```

### 4. Enhance Transfer Button

In `TransferToClientButton.tsx`, pre-fill client data from the visit:

```typescript
const handleTransfer = async (visit: MedicalVisit) => {
  const newClient = {
    name: visit.pv_name,
    phone: visit.pv_phone,
    city: visit.pv_city,
    address: visit.pv_address,
  };
  
  // Either:
  // Option A: Create client and redirect
  const response = await supabaseClient
    .from('clients')
    .insert(newClient);
  
  if (response.data) {
    navigate(`/clients/${response.data[0].id}`);
  }
  
  // OR Option B: Pre-fill create form
  navigate('/clients/create', { state: { formData: newClient } });
};
```

### 5. Fix N/A Values

Replace all hardcoded `'N/A'` strings with empty strings `''` or appropriate null values in:
- API response mapping
- Form initialization
- Data display components

## Implementation Steps

1. **Start with types.ts**: Update the MedicalVisit interface with snake_case field names
2. **Update all components** that reference these fields:
   - `pages/visits/components/VisitForm.tsx`
   - `pages/visits/components/VisitDetailsPage.tsx`
   - `context/VisitContext.tsx`
   - `services/visitService.ts` (if exists)
3. **Update VisitForm.tsx layout**: Move pv_phone and pv_city to Section 1
4. **Implement delete functionality**: Add delete button with confirmation
5. **Enhance transfer button**: Pre-fill client data
6. **Test thoroughly**: 
   - Create/edit/delete visits
   - Transfer to client
   - Check form layout
7. **Commit and deploy** via Netlify

## Testing Checklist

- [ ] Visit creation works with new field names
- [ ] Visit editing works with new field names
- [ ] Visit deletion shows confirmation and refreshes list
- [ ] Transfer button pre-fills client form
- [ ] Form layout shows pv_phone and pv_city in Section 1
- [ ] No "N/A" values appear in UI
- [ ] Application builds without errors
- [ ] Netlify deployment succeeds

## Notes

- The snake_case conversion requires synchronization across ALL files that use these field names
- Ensure TypeScript interfaces and API mappings are updated consistently
- Test in dev environment before deploying
- Consider creating a migration script if database schema needs updating
