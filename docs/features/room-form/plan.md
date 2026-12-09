# Room form – Plan

Based on `requirement.md` and `spec.md`. Branch: `feat/room-form`.
Tailwind CSS is already set up, so there is no install step.

Rules for every step:

- Verify every step: do not start the next step before the check of this step passes.
- Commit one logical unit, not one step. Steps 1-10 make 4 commits:
  1. Steps 1-3 → `feat: add room form validation`
  2. Step 4 → `refactor: move room list into App state`
  3. Steps 5-7 → `feat: add room form`
  4. Steps 8-10 → `feat: add room form success message` (also holds the ticks of the "Manual test checklist")
- If Step 10 finds a bug: see Step 10 for when to fix it inside commit 4 and when to use a separate `fix: ...` commit.
- Each step says **Commit: not yet** (keep the change, commit later) or **Commit: now** (commit all steps of the group).
- Tick a step's checkbox in the commit that contains that step (for example, tick Steps 1, 2 and 3 in the `feat: add room form validation` commit).
- Run commands inside `web/`.
- "lint + build" means: `npm run lint` shows no errors, and `npm run build` (type-check + vite build) passes.
- Each new file starts with a one-line purpose comment. Every function, component, props and type has JSDoc.

## Steps

### - [x] Step 1. Add the `NewRoomInput` type

- **Do:** add `NewRoomInput = Omit<Room, "id">` with JSDoc (room data that has no `id` yet).
- **Files:** change `web/src/types.ts`.
- **Check:** lint + build pass. `npm run dev`: the page still shows the 3 rooms, nothing changed.
- **Commit: not yet.** Goes into commit 1 (after Step 3).

### - [x] Step 2. Create `validateRoomForm` with the room number rules

- **Do:**
  - Create the types `RoomFormValues` (`roomNumber: string`, `monthlyRent: string`, `isRented: boolean`) and `RoomFormErrors` (`roomNumber?: string`, `monthlyRent?: string`).
  - Create the pure function `validateRoomForm(values, existingRooms): RoomFormErrors`.
  - Room number checks, in this order, stop at the first error:
    1. Empty after trim → `Room number is required.`
    2. Not only letters and digits (regex `^[A-Za-z0-9]+$`) → `Room number may contain only letters and digits.`
    3. Duplicate (trim + lowercase both sides) → `Room <number> already exists.`
  - Put the room number checks in a small helper (e.g. `validateRoomNumber`) so each function has one job.
  - No errors → return `{}`.
- **Files:** create `web/src/features/rooms/validateRoomForm.ts`.
- **Check:** lint + build pass. The function is not used by the UI yet, so `npm run dev` shows no change. Read the code once against the table "Handling special cases" in `spec.md`.
- **Commit: not yet.** Goes into commit 1 (after Step 3).

### - [x] Step 3. Add the monthly rent rules to `validateRoomForm`

- **Do:** add a helper (e.g. `validateMonthlyRent`) and call it from `validateRoomForm`. Checks, in this order, stop at the first error:
  1. Empty after trim, or not a valid number (`Number.isFinite` is false) → `Monthly rent is required and must be greater than 0.`
  2. `<= 0` → same message as above.
  3. Not a whole number (`Number.isInteger` is false) → `Monthly rent must be a whole number.`
- **Files:** change `web/src/features/rooms/validateRoomForm.ts`.
- **Check:** lint + build pass. Both inputs can return an error at the same time (the result can have both keys).
- **Commit: now.** Commit 1 = Steps 1-3: `feat: add room form validation`. Tick Steps 1, 2, 3 in this commit.

### - [x] Step 4. Move the room list into `App` state

- **Do:** keep `fakeRooms` as the initial value and create `const [rooms, setRooms] = useState<Room[]>(fakeRooms)`. Pass `rooms` to `RoomList`. Update the file comment and the JSDoc of `App`.
- **Files:** change `web/src/App.tsx`.
- **Check:** lint + build pass. `npm run dev`: the page still shows the same 3 rooms (101, 102, 103). Nothing looks different: this is a refactor.
- **Commit: now.** Commit 2 = Step 4: `refactor: move room list into App state`. Tick Step 4 in this commit.

### - [x] Step 5. Create the `RoomForm` UI and show it above the list

- **Do:**
  - Create `RoomForm` (named export) and `RoomFormProps` (`existingRooms: Room[]`, `onAddRoom: (input: NewRoomInput) => void`).
  - Controlled inputs, state kept as `RoomFormValues` (rent is a `string`): room number (`text`, placeholder `e.g. 101A`), monthly rent (`number`), rented (`checkbox`, unchecked), "Add room" button (`submit`).
  - `<form noValidate>`; on submit only call `event.preventDefault()` for now. No `required`/`min`/`pattern` attributes.
  - Each input has a `<label>`. Style with Tailwind classes only.
  - In `App`: add `handleAddRoom(input)` (new `id` = highest `id` + 1, or `1` if the list is empty; append to the end with `setRooms`). Render `<RoomForm existingRooms={rooms} onAddRoom={handleAddRoom} />` above `RoomList`.
- **Files:** create `web/src/features/rooms/RoomForm.tsx`; change `web/src/App.tsx`.
- **Check:** lint + build pass. `npm run dev`:
  - The form shows above the list, the checkbox is unchecked.
  - You can type in both inputs and tick the checkbox.
  - Clicking "Add room" or pressing Enter does **not** reload the page (what you typed is still there) and adds nothing yet.
- **Commit: not yet.** Goes into commit 3 (after Step 7).

### - [x] Step 6. Show errors under the inputs on submit

- **Do:** on submit call `validateRoomForm(values, existingRooms)`. If there are errors: save them in an `errors` state and show each one in red text **under** its input. Keep what the admin typed. Do not add the room.
- **Files:** change `web/src/features/rooms/RoomForm.tsx`.
- **Check:** lint + build pass. `npm run dev`: submit an empty form → both errors show under the inputs; the list still has 3 rooms. (Full error list: see "Manual test checklist".)
- **Commit: not yet.** Goes into commit 3 (after Step 7).

### - [x] Step 7. Add the room on a valid submit and clear the form

- **Do:** if there are no errors: call `onAddRoom({ roomNumber: trimmed, monthlyRent: Number(rent), isRented })`, then reset the inputs to their defaults (empty, checkbox unchecked) and clear `errors`.
- **Files:** change `web/src/features/rooms/RoomForm.tsx`.
- **Check:** lint + build pass. `npm run dev`: enter ` 104A `, `700`, tick rented → submit → room `104A` (no spaces) shows at the end of the list as rented, with rent 700; the form is empty again and the checkbox unchecked. Reload the page → only the 3 original rooms are left.
- **Commit: now.** Commit 3 = Steps 5-7: `feat: add room form`. Tick Steps 5, 6, 7 in this commit.

### - [ ] Step 8. Show the success popup that closes after 5 seconds

- **Do:** add a `successMessage` state. After a valid submit set it to `Room <number> added.` Show it as a green popup. In `useEffect`: when there is a message, start a 5-second `setTimeout` that clears it; the cleanup function calls `clearTimeout`.
- **Files:** change `web/src/features/rooms/RoomForm.tsx`.
- **Check:** lint + build pass. `npm run dev`: add a room → popup `Room 104A added.` shows, then disappears after about 5 seconds. Add two rooms fast (less than 5 seconds apart) → the second popup stays a full 5 seconds (the old timer did not close it early).
- **Commit: not yet.** Goes into commit 4 (after Step 10).

### - [ ] Step 9. Clear messages when the admin edits an input

- **Do:** in the change handlers:
  - Editing room number → clear only `errors.roomNumber`.
  - Editing monthly rent → clear only `errors.monthlyRent`.
  - Editing any input (including the checkbox) → clear `successMessage`.
- **Files:** change `web/src/features/rooms/RoomForm.tsx`.
- **Check:** lint + build pass. `npm run dev`: submit empty → 2 errors; type in room number → only the room number error goes away, the rent error stays. Add a room → popup shows; tick the checkbox before 5 seconds → popup closes right away.
- **Commit: not yet.** Goes into commit 4 (after Step 10).

### - [ ] Step 10. Final check

- **Do:** before commit 4, run the whole "Manual test checklist" below. Re-read the new code against `CLAUDE.md` (file comments, JSDoc, no `console.log`, no `any`, no commented-out code). If something fails:
  - Bug in Steps 8-10 → fix it inside commit 4.
  - Bug from an earlier commit (1-3), in a file that also has uncommitted changes (for example `RoomForm.tsx`) → fix it inside commit 4 too.
  - Bug from an earlier commit (1-3), in a file with no uncommitted changes (for example `validateRoomForm.ts`) → fix it in a separate `fix: ...` commit.
- **Files:** `docs/features/room-form/plan.md` (ticks), plus any file that needs a fix.
- **Check:** lint + build pass; every line of the checklist passes.
- **Commit: now.** Commit 4 = Steps 8-10: `feat: add room form success message`. Tick Steps 8, 9, 10 and every line of the "Manual test checklist" in this commit.

## Manual test checklist

Run `npm run dev` in `web/`. Start each case from a fresh page (reload) unless it says otherwise. The starting list is rooms `101`, `102`, `103`.

### Room number errors

- [ ] Room number empty, rent `500` → `Room number is required.` under room number; no room added.
- [ ] Room number only spaces (`   `), rent `500` → `Room number is required.`
- [ ] `101 A` (space in the middle) → `Room number may contain only letters and digits.`
- [ ] `101-A` → `Room number may contain only letters and digits.`
- [ ] `P.101` → `Room number may contain only letters and digits.`
- [ ] `101` (already exists) → `Room 101 already exists.`
- [ ] ` 101 ` (spaces at both ends, already exists) → `Room 101 already exists.`
- [ ] Add `104A`, then type `104a` → `Room 104a already exists.` (case-insensitive)
- [ ] A room number with both a bad character and a duplicate-looking value (e.g. `101!`) shows only **one** error: the invalid-character one.

### Monthly rent errors

- [ ] Rent empty → `Monthly rent is required and must be greater than 0.`
- [ ] Rent `0` → `Monthly rent is required and must be greater than 0.`
- [ ] Rent `-100` → `Monthly rent is required and must be greater than 0.`
- [ ] Rent `500.5` → `Monthly rent must be a whole number.`
- [ ] Rent `-0.5` → `Monthly rent is required and must be greater than 0.` (only one error per input, in table order)
- [ ] Rent typed as `e` or `-` only (browser gives `""`) → treated as empty: `Monthly rent is required and must be greater than 0.`

### Both inputs and form state on error

- [ ] Empty form → both errors show at the same time, each under its own input.
- [ ] On any error: what the admin typed stays in the inputs; the list does not change.
- [ ] Clicking "Add room" and pressing Enter both work the same way, and the page never reloads.
- [ ] No browser error bubble shows (the form uses `noValidate`).

### Clearing messages

- [ ] Submit empty → edit room number → only the room number error disappears; the rent error stays.
- [ ] Then edit rent → the rent error disappears too.
- [ ] Submit again with errors → errors show again.

### Successful add

- [ ] ` 104A `, `700`, rented ticked → room `104A` (trimmed, case kept) appears at the end of the list, rented, rent 700.
- [ ] After adding: inputs are empty and the checkbox is unchecked.
- [ ] Popup `Room 104A added.` shows and closes by itself after about 5 seconds.
- [ ] Add a room, then edit any input (including only ticking the checkbox) before 5 seconds → popup closes right away.
- [ ] Add two rooms less than 5 seconds apart → the second popup still stays a full 5 seconds.
- [ ] Reload the page → the new rooms are gone; only `101`, `102`, `103` are left (no database yet).
