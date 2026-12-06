# Smart Era Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` contains `email` and private account state. Only `request.auth.uid == userId` with `email_verified == true` may read or write it; `allow list` is forbidden.
2. **Public Profile Safety**: `/publicProfiles/{userId}` contains zero PII. `uid` is immutable and must equal `userId` and `request.auth.uid`. `ownedUsernames.size()` may never exceed `100` or the user's private `usernameSlotLimit`.
3. **Unique Username Registry**: `/usernames/{handle}` enforces `handle` format `^[a-z0-9_]{3,20}$` matching the document ID, `ownerUid == request.auth.uid`, `allow list: if false` (prevents enumeration), and only the `ownerUid` may delete a released handle.
4. **Immutable Match Logs**: `/publicProfiles/{userId}/matches/{matchId}` records cannot be updated or deleted once created; `eloDelta` is strictly bounded to `[-50, 50]` and `ownerUid == userId`.
5. **Strict Key Allowlisting & Size Bounds**: Every create validates `hasAll` + `hasOnly`; every update validates `isValidEntity` + `affectedKeys().hasOnly(...)`; every string has `.size()` limits and timestamps use `request.time`.
6. **Real-Time Duel Rooms (`/duelRooms/{roomCode}`)**: Room code matches `^[A-Z0-9]{6}$`. Only authenticated, verified users may create rooms (`hostUid == request.auth.uid`), join a waiting room as `guestUid == request.auth.uid` (when `guestUid == '' && request.auth.uid != hostUid`), or update their own participant score/progress fields (`host*` for `hostUid`, `guest*` for `guestUid`). `list` requires the caller to be `hostUid` or `guestUid`. `delete` is forbidden.
7. **Error Notebook, Bookmarks & Streak Calendar**: Stored on `/users/{userId}` with bounded sizes (`mistakeBank <= 60`, `favoriteBank <= 60`, `streakDays <= 400`), strictly owner-only.
8. **Biweekly Season Snapshots & Reward Claims (`/seasonResults/{seasonId}`)**: Immutable once sealed after `endMs <= request.time.toMillis()`. Users may claim each `seasonId` at most once (`claimedSeasonIds`), bounded to `<= 10000` coins, `<= 10000` XP, and `<= 2` exclusive items per claim.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **PII Snooping**: User B calls `get(/users/userA)` -> DENIED (owner-only).
2. **User Enumeration**: Any user calls `list(/users)` -> DENIED (`allow list: if false`).
3. **Shadow Field Injection on Profile**: Create `/publicProfiles/userA` with extra `isAdmin: true` -> DENIED (`hasOnly`).
4. **Identity Spoofing**: User B creates `/publicProfiles/userA` with `uid: "userA"` -> DENIED (`uid == request.auth.uid && userId == request.auth.uid`).
5. **Unverified Email Write**: User with `email_verified: false` tries to create `/users/userA` -> DENIED.
6. **Username Slot Limit Bypass**: Update `/users/userA` with `usernameSlotLimit: 150` -> DENIED (`1..100` bound).
7. **Invalid Handle Format / Oversized ID**: Create `/usernames/A!` or 200-char doc ID -> DENIED (`^[a-z0-9_]{3,20}$`).
8. **Handle Hijack**: User B deletes `/usernames/taken_name` owned by User A -> DENIED (`existing().ownerUid == request.auth.uid`).
9. **Handle Scraping**: User calls `list(/usernames)` -> DENIED (`allow list: if false`).
10. **Match ELO Tampering (>50)**: Create `/publicProfiles/userA/matches/m1` with `eloDelta: 250` -> DENIED (`-50 <= eloDelta <= 50`).
11. **Match History Mutation**: Update or delete an existing match document -> DENIED (`allow update, delete: if false`).
12. **Client Timestamp Forgery**: Create `/users/userA` with backdated `createdAt` != `request.time` -> DENIED.
13. **Duel Opponent Tampering**: Guest tries to update `hostScore` or `questions` on `/duelRooms/ABC123` -> DENIED (`affectedKeys().hasOnly(...)`).
14. **Duel Room Scraping**: User calls `list(/duelRooms)` without filtering to own participant UID -> DENIED.
15. **Premature Season Sealing**: User creates `/seasonResults/s1` with `endMs > request.time.toMillis()` -> DENIED.
16. **Duplicate or Over-Cap Season Claim**: User claims the same `seasonId` twice or adds `coins > existing().coins + 10000` -> DENIED.

