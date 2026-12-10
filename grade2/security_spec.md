# Security Specification — MATH & VIETNAMESE ADVENTURE

## 1. Data Invariants
1. **Owner-Only Private Progress**: `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId` (verified email) or a verified admin. No blanket `isSignedIn()` reads or lists.
2. **Master Gate for Subcollections**: `/users/{userId}/readingLogs/{logId}` and `/users/{userId}/parentConfirmations/{confirmId}` verify parent `/users/{userId}` exists via `exists()` and enforce `userId == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `uid`, `userId`, `authorId`, and `createdAt` can never be mutated after creation. All `createdAt`/`updatedAt` timestamps must strictly equal `request.time`.
4. **Strict Bilingual Schema Validation**: Every write to `teacherLessons` and `teacherAssignments` validates string lengths, enums, bounded arrays, and exact allowed keys via `hasAll`/`hasOnly` and `affectedKeys().hasOnly(...)`.
5. **Terminal State Locking**: Once a `TeacherAssignment` transitions to `status == 'completed'`, non-admin users cannot re-open or mutate it.
6. **Secure List Queries**: `allow list` on `teacherLessons` and `teacherAssignments` strictly enforces `resource.data.authorId == request.auth.uid || isAdmin()`.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/users/u1` without auth.
2. **Cross-User PII/Progress Read**: User B reading `/users/userA`.
3. **Identity Spoofing on Create**: User A creating `/teacherLessons/l1` with `authorId: "userB"`.
4. **Shadow Field Injection**: Creating `/users/userA` with an extra `isAdmin: true` ghost key.
5. **Path ID Poisoning**: Creating `/teacherLessons/` with a 200-char ID or invalid symbols (`../bad$id`).
6. **Client Timestamp Forgery**: Creating `/teacherLessons/l1` with `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time`.
7. **Unbounded Array Flood**: Updating `/users/userA` with 500 items in `completedMathLessons` (> 50 cap).
8. **Type Poisoning on Whitelisted Update Key**: Updating `stars: "one million"` (string instead of number).
9. **Immutable Field Hijack**: Updating `/teacherLessons/l1` to change `authorId` or `createdAt`.
10. **Terminal State Bypass**: Updating a `TeacherAssignment` whose `existing().status == 'completed'` back to `'active'`.
11. **Orphaned Subcollection Record**: Creating `/users/userA/readingLogs/log1` when `/users/userA` does not exist.
12. **Unverified Admin Email Spoof**: Accessing admin-gated data with admin email but `email_verified: false`.
