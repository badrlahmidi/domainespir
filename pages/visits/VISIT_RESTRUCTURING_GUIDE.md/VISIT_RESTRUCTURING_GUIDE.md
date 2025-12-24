# Visit DPD Form Restructuring Guide

## Overview
Renaming "Nouvelle Visite Médicale" to "Nouvelle Visite DPD" (Dealer visits)
Reorganizing form structure to better separate Client and Dealer information

## Changes Required

### 1. Title Change
- **Old**: "Nouvelle Visite Médicale"
- **New**: "Nouvelle Visite DPD"
- **Status**: ✅ DONE in CreateVisitPage.tsx

### 2. Dealer Selection Restructuring
- **Current**: Hard-coded dealer field
- **New**: Load dealers from `users` table (users with specific role/permission)
- **Implementation**:
  - Add `useEffect` to fetch dealers from users table
  - Create `<DealerSelector>` component
  - Load from: `supabase.from('users').select()` with dealer filter

### 3. Form Field Reorganization
**Client Section (LEFT):**
- Client Name (delegateName)
- City (NEW - moved here)
- Phone (NEW - moved here)
- Buyer Name (buyerName)
- Buyer Availability (buyerAvailability)

**Dealer Section (RIGHT):**
- Dealer Selection (dropdown from users table)
- Dealer Motivation (dealerMotivation)
- Dealer Influence (dealerInfluence)

**Visit Details (BOTTOM):**
- Visit Type (pvType)
- Status (pvStatus)
- Current Stock (currentStock)
- Activation Type (activationType)
- Notes

### 4. Quick Transfer to Client Form Feature
**Implementation**:
- Add "Transfer to Client Form" button in form
- Clicking button opens a modal with prefilled client form
- Client form auto-fills with:
  - Client Name (from delegateName)
  - City
  - Phone
  - Buyer Name (buyerName)
  - Buyer Availability (buyerAvailability)
- User can then submit to create/update client record

**Code Pattern**:
```typescript
const handleTransferToClientForm = () => {
  // Open modal with ClientForm component
  // Pass prefilled data:
  const clientData = {
    delegate_name: formData.delegateName,
    city: formData.city,
    phone: formData.phone,
    buyer_name: formData.buyerName,
    buyer_availability: formData.buyerAvailability
  };
  setShowClientFormModal(true);
  setClientFormData(clientData);
};
```

## Pages to Update
1. **CreateVisitPage.tsx** - Main implementation
2. **EditVisitPage.tsx** - Apply same changes
3. **VisitDetailsPage.tsx** - Show page with transfer button
4. **DeleteVisitPage.tsx** - If needed
5. **VisitForm.tsx** - Component structure

## Database Queries

### Fetch Dealers from Users
```typescript
const { data: dealers, error } = await supabase
  .from('users')
  .select('id, user_metadata->name')
  .eq('role', 'dealer') // or appropriate filter
  .order('user_metadata->name');
```

### Update City and Phone Handling
- Move from visit_details to client data
- Keep in visit form but map to client on transfer

## Supabase Considerations
- May need to add `role` or `user_type` field to users table
- Or filter by specific criteria to identify dealers

## Testing Checklist
- [ ] Dealers load from users table
- [ ] City/Phone fields visible and functional
- [ ] Transfer to client button works
- [ ] Prefilled data appears in client form
- [ ] Client form submission creates client record
- [ ] Edit page shows same structure
- [ ] Delete/View pages work correctly

## Next Steps
1. Implement dealer loading in CreateVisitPage
2. Move city/phone fields
3. Add ClientFormModal component
4. Add transfer button logic
5. Apply to Edit page
6. Test and deploy to Netlify
