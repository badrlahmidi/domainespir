# Visit Form Issues & Analysis Report

## Summary
This document outlines the current issues found in the Medical Visit form during testing and code review. Analysis was conducted on December 24, 2025.

## Issues Found

### 1. Data Display Issue - N/A Values in VisitDetailsPage

**Severity**: Medium
**Location**: `pages/visits/VisitDetailsPage.tsx`
**Status**: Active

**Description**:
When viewing visit details in read-only mode, multiple fields display "N/A" even though data exists in the database (confirmed by Notes section showing actual values).

**Affected Fields**:
- Délégué > Date: Shows "N/A"
- Décideur > Nom: Shows "N/A"
- Décideur > Disponibilité: Shows "N/A"
- Dealer > Nom: Shows "N/A"
- Dealer > Influence: Shows "N/A"
- Dealer > Motivation: Shows "N/A"

**Root Cause**: 
The component is trying to access fields that may not be properly mapped from the database or may not exist in the MedicalVisit interface.

**Recommended Fix**:
Check the field mapping between database columns and TypeScript interface properties. Ensure all expected fields are properly loaded in the fetchVisit() function.

---

### 2. City Field Not Displaying in Visit List

**Severity**: Low
**Location**: Visit list table view
**Status**: Active

**Description**:
The "Ville du PV" (City) field is not being displayed in the visits list. All entries show "-" in the Ville column.

**Evidence**:
- Tested on: Pharmacie Test Marrakech, TEST, Pharmacie Hassan, Pharmacie Atlas
- All show "-" for city value

**Expected Behavior**:
Based on STATUS.md requirements, the city field should be populated and visible in the list.

**Recommended Fix**:
Verify that:
1. City data is being saved to the database
2. The query in the visit list component includes the city field
3. The city field is properly named in the database and mapped in the interface

---

### 3. Form Field Layout - Unresolved Requirement

**Severity**: Medium
**Location**: `pages/visits/VisitEditPage.tsx` (Edit form)
**Status**: Pending Implementation

**Requirement** (from STATUS.md):
"Téléphone du PV" and "Ville du PV" fields should be moved from the bottom of the form to the top, immediately after "Type de PV" in Section 1.

**Current State**:
- Téléphone du PV is at the bottom of the form
- Ville du PV is at the bottom of the form

**Desired State**:
Section 1 should have:
1. Nom Point de Vente
2. Type de PV
3. **Téléphone du PV** ← Move to here
4. **Ville du PV** ← Move to here
5. Statut PV

**Impact**: UX - Users expect location information early in the form

---

### 4. Duplicate MedicalVisit Interface Definition

**Severity**: High
**Location**: `types.ts` (lines 182-222)
**Status**: Critical - Needs Immediate Fix

**Description**:
Two different MedicalVisit interface definitions exist in the same file:

**First Definition (Line 182-209)**:
Full interface with all medical visit fields including camelCase properties like `delegateName`, `pvName`

**Second Definition (Line 211-222)**:
Incomplete/simplified interface with different property set

**Problem**:
- Only one interface should exist
- Creates ambiguity about which definition is being used
- May cause type checking issues

**Recommended Fix**:
1. Delete the second interface definition
2. Consolidate all necessary fields into a single, well-defined interface
3. Ensure consistency with database column names

---

### 5. Snake_case Naming Inconsistency in types.ts

**Severity**: Medium
**Location**: `types.ts` - MedicalVisit interface
**Status**: Partially Fixed

**Description**:
The MedicalVisit interface has mixed naming conventions:

**CamelCase (Should be snake_case)**:
- `delegateName` → should be `delegate_name`
- `pvName` → should be `pv_name`  
- `visitDate` → should be `visit_date`
- `buyerName` → should be `buyer_name`
- `buyerFunction` → should be `buyer_function`
- `buyerPresent` → should be `buyer_present`
- `buyerAvailability` → should be `buyer_availability`
- `dealerName` → should be `dealer_name`
- `dealerSchedule` → should be `dealer_schedule`
- `dealerInfluence` → should be `dealer_influence`
- `dealerMotivation` → should be `dealer_motivation`
- `dealerHasContract` → should be `dealer_has_contract`
- `currentStock` → should be `current_stock`
- `photoTaken` → should be `photo_taken`
- `activationType` → should be `activation_type`
- `wholesalerName` → should be `wholesaler_name`
- `selectedPack` → should be `selected_pack`
- `clientId` → should be `client_id`
- `createdAt` → should be `created_at`
- `updatedAt` → should be `updated_at`

**Note**: Some fields already use correct snake_case:
- `pv_address` ✓
- `pv_quarter` ✓
- `pv_type` ✓
- `pv_status` ✓
- `dealer_influence` ✓
- `dealer_motivation` ✓

**Database Compatibility**:
The naming convention must match the database schema. If the database uses snake_case, TypeScript properties must use snake_case to avoid mapping issues.

---

## Priority Fix Order

1. **HIGH**: Fix duplicate MedicalVisit interface (types.ts)
2. **HIGH**: Standardize snake_case naming in types.ts
3. **MEDIUM**: Fix N/A value display in VisitDetailsPage
4. **MEDIUM**: Move city/phone fields to top of form
5. **LOW**: Verify city field data persistence

---

## Testing Checklist

- [ ] Create a new visit with all fields filled
- [ ] Verify all fields save correctly to database
- [ ] View visit in details page - check for N/A values
- [ ] Verify city displays in list view
- [ ] Test transfer button functionality
- [ ] Verify form field order matches requirements
- [ ] Check database schema matches TypeScript types

---

## Next Steps

1. Fix the duplicate interface and naming inconsistencies in types.ts
2. Update component code to match corrected interface
3. Test all CRUD operations on visit data
4. Reorganize form layout as specified in STATUS.md
5. Verify data persistence and display across all views
