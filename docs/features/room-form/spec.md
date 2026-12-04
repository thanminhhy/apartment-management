# Room form – Spec

Based on `requirement.md`. Open points were answered by Hy (see "Decisions made").

## What we will build

Add an "Add room" form **above** the room list, with:

| Input | Input type | Default value | Placeholder |
|---|---|---|---|
| Room number (`roomNumber`) | `text` | empty | `e.g. 101A` |
| Monthly rent (`monthlyRent`) | `number` | empty | |
| Rented (`isRented`) | `checkbox` | unchecked | |
| "Add room" button | `submit` | | |

Flow when the admin clicks "Add room" (or presses Enter):

1. Stop the page from reloading (`event.preventDefault()`).
2. Call `validateRoomForm(values, existingRooms)` (this function trims the room number itself, then checks it as described in "Handling special cases").
3. If there are errors: show each error **under the input** that is wrong, do not add the room, keep what the admin typed.
4. If valid:
   - Call `onAddRoom({ roomNumber, monthlyRent, isRented })` with the trimmed room number and the rent converted to `number`.
   - `App` creates the new room with a fake `id` = highest existing `id` + 1 (`id = 1` if the list is empty) and adds it to the list → the new room shows up in `RoomList` right away.
   - Show a success **popup** on the page (e.g. `Room 104 added.`), which closes itself after **5 seconds**.
   - Clear the form back to its defaults (checkbox unchecked).

The data lives only in React state: reloading the page loses the new room (as the requirement says).

### Decisions made

- **Room number is a room code**: letters and digits only (`A-Z`, `a-z`, `0-9`), e.g. `101A`, `Suite2`. No spaces or special characters.
- **Trim**: remove whitespace at both ends before checking and before saving. A space **in the middle** (e.g. `101 A`) is still an invalid-character error.
- **Case-insensitive duplicate check**: convert both sides to lowercase, then compare. The stored and displayed value stays as the admin typed it (after trimming). E.g. if `"101A"` exists, typing `" 101a "` → duplicate error; typing `" 102B "` → saves `"102B"`.
- **Monthly rent**: a whole number greater than 0.
- **When messages disappear**:
  - Error under an input: disappears when the admin edits that input.
  - Success message: disappears after 5 seconds, or earlier when the admin edits any input (including the checkbox) to enter the next room.
- **Location**: `web/src/features/rooms/RoomForm.tsx`, placed above `RoomList` in `App`.

## Why we do it this way

- **The room list moves into `useState` in `App`**: `RoomForm` and `RoomList` are "sibling" components that both need the same room list. Putting the state in their common parent (`App`) is what React calls *lifting state up*: `App` owns `rooms`, passes `rooms` down to `RoomList` and `RoomForm`, and passes the `onAddRoom` function down to `RoomForm`.
- **`RoomForm` does not create the `id` or add to the list itself**: the form only handles the UI and its state, then calls `onAddRoom(...)`. `App` (the owner of the list) creates the `id`. Later, with an API/database, only the place where `App` calls the API needs to change; the form stays almost the same.
- **Validation logic is split into `validateRoomForm.ts`, a pure function**: it takes the form values + the existing rooms and returns errors per input. It does not touch React or read/write state, so it is easy to read, easy to test later, and follows the "one job per function" rule. `RoomForm.tsx` only handles the UI and state.
- **Input state is kept as `string`**: an empty `number` input returns `""`. Keeping `string` lets us tell "left empty" apart from "typed 0", and we only convert to `number` when the submit is valid.
- **The popup closes itself with `setTimeout` inside `useEffect`**: when there is a success message, set a 5-second timer to clear it; the `useEffect` cleanup function cancels the old timer when the message changes or the component unmounts, so a new message is not closed by mistake.
- **The UI uses Tailwind classes**: Tailwind CSS is already set up in `web/` (see `CLAUDE.md`). No separate CSS file for the form.
- **UI text is in English**: to match the current `RoomCard` ("Monthly Rent", "Rented").

## Files to create or change

| File | Create/Change | Content |
|---|---|---|
| `web/src/features/rooms/validateRoomForm.ts` | Create | Pure function `validateRoomForm(values: RoomFormValues, existingRooms: Room[]): RoomFormErrors`. Types `RoomFormValues` (`{ roomNumber: string; monthlyRent: string; isRented: boolean }`) and `RoomFormErrors` (`{ roomNumber?: string; monthlyRent?: string }`). No errors → returns an empty object. |
| `web/src/features/rooms/RoomForm.tsx` | Create | `RoomForm` component + `RoomFormProps` interface (`existingRooms: Room[]`, `onAddRoom: (input: NewRoomInput) => void`). Holds the state of the inputs, errors and success message; calls `validateRoomForm` on submit. Styled with Tailwind classes (red error text under inputs, green success popup). |
| `web/src/types.ts` | Change | Add `NewRoomInput = Omit<Room, "id">` (room data without an `id` yet). |
| `web/src/App.tsx` | Change | Turn `fakeRooms` into the initial value of `useState`. Add `handleAddRoom` (creates `id` = max + 1, appends to the end of the list). Render `RoomForm` above `RoomList`. |

Call order on submit:

```
RoomForm (onSubmit)
  → validateRoomForm(values, existingRooms)
  → has errors: setErrors(...) and stop
  → valid: onAddRoom(input) ──► App.handleAddRoom → setRooms([...rooms, newRoom])
           → reset form + show success popup (closes after 5 seconds)
```

## Handling special cases

All errors show **under the matching input** on submit. Both inputs can show an error at the same time. Each input shows only **one** error, checked in the order of the table (stop at the first error found).

| Case | Input with error | Message |
|---|---|---|
| Room number empty or only whitespace | Room number | `Room number is required.` |
| Room number has a space in the middle or a special character (e.g. `101 A`, `101-A`, `P.101`) | Room number | `Room number may contain only letters and digits.` |
| Duplicate room number (after trim, case-insensitive) | Room number | `Room 101 already exists.` |
| Rent empty | Monthly rent | `Monthly rent is required and must be greater than 0.` |
| Rent = 0 or negative | Monthly rent | (same as above) |
| Rent has decimals (e.g. `500.5`) | Monthly rent | `Monthly rent must be a whole number.` |
| Rent is not a valid number (the browser allows typing `e`, `-` into a number input → gives `""`) | Monthly rent | Treated as empty |

Other behavior:

- The duplicate check runs only when the room number is not empty and contains only letters and digits.
- On error: do not clear what the admin typed, so they can fix it.
- Editing one input → clears only that input's error; the other input's error stays until it is edited or the form is submitted again.
- Editing any input → closes the success popup (if shown).
- Empty list → the first room gets `id = 1`.
- Do not use the HTML `required`/`min`/`pattern` attributes to block submit, because the browser would show its own error bubble instead of the error under the input that the requirement asks for (the form uses `noValidate`).

## Out of scope

- Saving to a database or calling an API (reloading the page loses the new room).
- Separate admin/user pages, hiding rented rooms from users.
- Editing or deleting rooms.
- Maximum rent limit, currency formatting (VND/$).
- Automated tests for web (web has no test tool set up yet); verify manually with `npm run dev`.
