# CivicPulse AI Firestore Security Specification

## 1. Data Invariants
1. Every user document in `/users/{uid}` is owned by the authenticated Firebase UID `{uid}` and cannot self-assign `role: "admin"` during creation or update.
2. Every complaint in `/complaints/{complaintId}` must belong to `request.auth.uid`, store a valid HTTPS Cloudinary/image URL (never raw base64 payloads), start with `status: "Submitted"`, `priority: "Medium"`, and `department: "Unassigned"`, and validate server timestamps (`request.time`).
3. Citizens can read (`get`/`list`) only their own complaints (`resource.data.userId == request.auth.uid`) and cannot update or delete complaints after submission.
4. Only verified administrators (`users/{request.auth.uid}.data.role == "admin"`) can list all complaints or update `status`, `priority`, `department`, and `adminNotes`.
5. `/status_history/{historyId}` entries are immutable once written; initial submission creates the first `'Submitted'` entry atomically with `/complaints/{complaintId}` (`existsAfter`), and subsequent transitions are writable only by administrators.
6. `/predictions` and `/duplicate_checks` are readable by the complaint owner or admin and writable only by administrators.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Self-privilege escalation on registration: `POST /users/{uid}` with `{ "role": "admin" }` -> `PERMISSION_DENIED`.
2. Role escalation via profile update: `PATCH /users/{uid}` changing `role` from `"citizen"` to `"admin"` -> `PERMISSION_DENIED`.
3. Cross-citizen complaint read: Citizen A `get /complaints/{complaintOfCitizenB}` -> `PERMISSION_DENIED`.
4. Blanket collection scrape: Citizen `list /complaints` without `where("userId", "==", uid)` -> `PERMISSION_DENIED`.
5. Citizen tampering with complaint status: Citizen A `update /complaints/{ownId}` with `{ "status": "Resolved" }` -> `PERMISSION_DENIED`.
6. Identity spoofing on complaint creation: Citizen A creates complaint with `userId: "citizenB"` -> `PERMISSION_DENIED`.
7. Shadow ghost field injection: Citizen creates complaint with extra key `isAdminApproved: true` -> `PERMISSION_DENIED`.
8. Oversized document ID poisoning: Create `/complaints/` with 200-char or invalid ID -> `PERMISSION_DENIED`.
9. Client timestamp forgery: Create complaint with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
10. Orphaned status history write: Create `/status_history/{id}` referencing a non-existent `complaintId` -> `PERMISSION_DENIED`.
11. Status history tampering: Citizen or admin attempting `update` or `delete` on `/status_history/{id}` -> `PERMISSION_DENIED`.
12. Citizen forging AI predictions: Citizen creates `/predictions/{id}` -> `PERMISSION_DENIED`.
