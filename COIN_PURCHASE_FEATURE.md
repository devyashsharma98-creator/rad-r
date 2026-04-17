# Coin Purchase Feature

## Overview

The coin purchase flow now runs entirely on Appwrite. Customers create a pending purchase document, admins approve it from the dashboard, and both sides stay in sync through Appwrite realtime plus the shared frontend service layer.

## Customer Flow

1. The customer opens `BuyCoinsDialog` from the dashboard.
2. The UI offers four predefined packages:
   - 100 coins for Rs. 100
   - 500 coins for Rs. 450 plus 50 bonus
   - 1000 coins for Rs. 850 plus 150 bonus
   - 2500 coins for Rs. 2000 plus 500 bonus
3. The customer confirms the "pay at the counter" flow.
4. The frontend creates a new document in the Appwrite `coin_purchases` collection with status `pending`.
5. The dialog subscribes to the same collection and updates automatically when staff approves the request.

## Admin Flow

1. `src/pages/admin/Overview.tsx` loads pending purchases through `listPendingCoinPurchases()`.
2. The page subscribes to Appwrite realtime updates for the `coin_purchases` collection.
3. When an admin clicks `Approve`, the frontend service:
   - marks the purchase as approved
   - updates the user's profile coin balance
   - creates a transaction document
4. The pending list refreshes and the customer receives the approved state without a manual reload.

## Files

- `src/components/customer/BuyCoinsDialog.tsx`
  - package selection, request creation, pending state, and approval listener
- `src/pages/admin/Overview.tsx`
  - pending purchase dashboard card and approval action
- `src/services/coinPurchaseService.ts`
  - Appwrite collection reads, writes, approval workflow, and realtime subscription helper

## Appwrite Collections

The feature relies on these collections:

- `coin_purchases`
- `profiles`
- `transactions`

Expected purchase document fields:

```text
user_id
amount
coins_to_add
payment_method
payment_reference
status
approved_by
approved_at
rejection_reason
created_at
updated_at
```

## Realtime Behavior

- Customers listen for updates to their purchase document and close the dialog after approval.
- Admins listen for collection-level changes so new purchases appear automatically.
- Profile balance changes are reflected through both realtime collection updates and the local `profile:coin-balance-updated` event used by the customer layout.

## Verification

1. Sign in as a customer and create a purchase request.
2. Sign in as an admin in another session and approve the same request.
3. Confirm the purchase disappears from the pending list.
4. Confirm the customer balance increases and a transaction record is created.

## Future Work

- Add online payment gateway integration
- Add a rejection workflow with staff notes
- Add purchase history and reporting views
