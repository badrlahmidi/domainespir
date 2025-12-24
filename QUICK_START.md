# 🚀 QUICK START - Apply Changes in 5 Minutes

## Prerequisites
You must have git CLI installed and the repo cloned locally.

## Step 1: Clone/Pull Latest Code
```bash
cd domainespir
git pull origin main
```

## Step 2: Run the sed Commands to Update VisitForm.tsx

Copy-paste this entire block into your terminal:

```bash
# Fix all field names in VisitForm.tsx
sed -i 's/delegateName/delegate_name/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvName/pv_name/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvType/pv_type/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvStatus/pv_status/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvAddress/pv_address/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvQuarter/pv_quarter/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvPhone/pv_phone/g' pages/visits/components/VisitForm.tsx
sed -i 's/pvCity/pv_city/g' pages/visits/components/VisitForm.tsx
sed -i 's/buyerAvailability/buyer_availability/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerName/dealer_name/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerPhone/dealer_phone/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerSchedule/dealer_schedule/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerInfluence/dealer_influence/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerMotivation/dealer_motivation/g' pages/visits/components/VisitForm.tsx
sed -i 's/dealerHasContract/dealer_has_contract/g' pages/visits/components/VisitForm.tsx
```

## Step 3: Manual Edit - Move pv_phone and pv_city Fields

Open `pages/visits/components/VisitForm.tsx` in your editor and:

1. Find the section with `{/* Section 4: Stock Actuel */}`
2. Find the pv_phone field (should be around line 205)
3. Find the pv_city field (should be around line 215)
4. **CUT** both sections
5. Find Section 1 ({/* Section 1: Point de Vente */})
6. Find the "Type de PV" field
7. **PASTE** pv_phone and pv_city right after Type de PV field

The order should be:
- Nom Point de Vente
- Type de PV
- **Ville du PV (pv_city)** ← paste here
- **Téléphone du PV (pv_phone)** ← paste here
- Statut PV

## Step 4: Add Delete & Transfer Features (Optional but Recommended)

See **FIELD_CHANGES_PATCH.md** for the exact code to add:
- Delete functionality in VisitDetailsPage.tsx
- Transfer button enhancement in TransferToClientButton.tsx

## Step 5: Test Locally
```bash
npm install
npm run dev
```

Check:
- ✅ App compiles without TypeScript errors
- ✅ Visit form loads
- ✅ Can create/edit visits
- ✅ pv_phone and pv_city appear in Section 1

## Step 6: Commit & Push
```bash
git add .
git commit -m "feat: Apply snake_case field changes to VisitForm and move location fields

- Convert all camelCase field names to snake_case
- Move pv_phone and pv_city to Section 1 (Point de Vente)
- Synchronize component fields with types.ts changes"
git push origin main
```

## Step 7: Verify Deployment

Go to: https://app.netlify.com/projects/domaine-spiruline/deploys

Wait for the build to complete. It should show **Published** with a green checkmark.

## Troubleshooting

### Build Error: Cannot find property 'xyz'
This means you missed a field. Search for the camelCase name in the file and replace it.

### Form doesn't load
Make sure all field names in the form exactly match the types.ts interface.

### Deploy Failed
Check the Netlify build logs. Likely reason: TypeScript errors due to field name mismatch.

## Documentation Files

- **IMPLEMENTATION_GUIDE.md** - Complete step-by-step guide
- **FIELD_CHANGES_PATCH.md** - Copy-paste ready code blocks
- **QUICK_START.md** - This file (fastest path)

## Questions?

Refer to FIELD_CHANGES_PATCH.md for detailed explanations of each change.
