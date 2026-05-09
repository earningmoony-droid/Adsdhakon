# Security Specification for Ads Dekho

## 1. Data Invariants
- Users can only read their own data.
- User balance can only be updated if the change is verified (e.g., ad watched, task completed).
- Withdrawals must be pending upon creation and can only be approved by an Admin.
- Only Admins can modify Tasks and Notices.
- Users cannot change their own `isAdmin` status or `status` (blocked/active).

## 2. The Dirty Dozen Payloads (Rejection Tests)
1. **Balance Injection**: User attempts to set balance to 1,000,000.
2. **Self-Promotion**: User attempts to set `isAdmin: true`.
3. **Identity Spoofing**: User attempts to create a document for another UID.
4. **Referral Fraud**: User attempts to change `referredBy` after creation.
5. **Admin Lockout**: Non-admin attempts to delete the `notices` collection.
6. **Withdrawal Hijack**: User attempts to "approve" their own withdrawal request.
7. **Task Modification**: User attempts to increase the reward of a task.
8. **Shadow Fields**: User attempts to add a `verified: true` field to their profile.
9. **Spam IDs**: User attempts to create a document with a 2MB string as ID.
10. **Time Traveling**: User attempts to set `createdAt` to a future date.
11. **PII Leak**: Unauthenticated user attempts to list all user emails.
12. **Status Bypass**: Blocked user attempts to watch an ad and gain rewards.

## 3. Implementation Plan
- Use `isValidUser` helper in user writes.
- Use `isValidWithdrawal` to restrict status changes.
- Use `isAdmin` helper for restricted paths.
