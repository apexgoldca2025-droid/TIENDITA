# Security Specification — Dulce Momento (Firestore)

## 1. Data Invariants & Access Model
- **Public Storefront (`/store/config`)**: Readable (`get`) by anyone so any phone or web link displays live cloud updates. Listing `/store` is disabled. Creating/updating/deleting requires verified Admin (`isAdmin()`). Strict key allowlist, typed nested maps (`theme`, `texts`, `pagoMovil`), bounded lists (`sizes <= 30`, `toppings <= 60`, `products <= 100`), `updatedBy == request.auth.uid`, and `updatedAt == request.time`.
- **Visitor Counter (`/analytics/visits`)**: Only Admin can `get` the visit total. Listing is disabled. Public visitors may `create` only with `count == 1` and `updatedAt == request.time`, and may `update` only with `count == existing().count + 1`, `updatedAt == request.time`, and `affectedKeys().hasOnly(['count', 'updatedAt'])`.
- **Customer Orders (`/orders/{orderId}`)**: Contains PII (`customerName`, `customerPhone`, `address`, `paymentReference`). Strictly `get`, `list`, `update`, `delete` allowed ONLY for `isAdmin()`. Public customers may `create` only with `status == 'pending_validation'`, exact 4-digit `paymentReference`, bounded `items` (1..30), valid monetary fields, and `createdAt == request.time`. Once an order reaches `validated` or `cancelled`, non-admin updates are impossible (and only admin can update `status` and `updatedAt`).
- **Admins (`/admins/{uid}`)**: Authenticated users may `get` only their own doc (`request.auth.uid == uid`). Only existing verified Admin can `list`, `create`, `update`, or `delete`.

## 2. Dirty Dozen Malicious Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated store overwrite**: `PUT /store/config` without auth.
2. **Email spoof admin**: `PUT /store/config` with `email: 'belandrialfredo@gmail.com'` and `email_verified: false`.
3. **Ghost field on store config**: Admin `PUT /store/config` with extra `isHacked: true` key.
4. **Client timestamp forgery on store config**: Admin `PUT /store/config` with `updatedAt: "2020-01-01T00:00:00Z"`.
5. **UID spoofing on store config**: Admin `PUT /store/config` with `updatedBy: "other-uid"`.
6. **Public reading of visit count**: Unauthenticated `GET /analytics/visits`.
7. **Visit counter jump attack**: Public `UPDATE /analytics/visits` with `count: existing.count + 100`.
8. **Visit counter reset/decrement**: Public `UPDATE /analytics/visits` with `count: 0`.
9. **Public listing of orders (PII leak)**: Unauthenticated or non-admin `LIST /orders`.
10. **Order status shortcutting on create**: Public `CREATE /orders/ord-1` with `status: 'validated'`.
11. **Invalid payment reference**: Public `CREATE /orders/ord-1` with `paymentReference: 'abcd'` or `'12345'`.
12. **Resource poisoning via oversized ID or list**: Public `CREATE /orders/<200-char-id>` or `items` with 500 entries, or self-assigning `/admins/{uid}` as a non-admin.
