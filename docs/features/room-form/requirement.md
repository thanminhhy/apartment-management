# Room form

## Requirement
- Who uses it: the admin who manages the rental rooms.
- What they need to do: Add a new room by entering the room number, the monthly rent and whether it is rented.
- Expected result: This is a form for entering room information, used to show rooms to customers who visit the system. If the room is added successfully, a success popup appears on the page and disappears after 5 seconds, the form is cleared, and the new room appears in the list. Reloading the page loses the new room, because there is no database to store it yet.

## Analysis
- Related data: `roomNumber` (type `string`), `monthlyRent` (type `number`), `isRented` (type `boolean`) and `id`. For now `id` is faked; later the database will auto-increment `id`.
- Business rules:
	+ `roomNumber` is a room code made only of letters and digits (e.g. `101A`, `Suite2`), with no spaces or special characters. Extra whitespace at both ends is trimmed before checking. The stored and displayed value stays exactly as the admin typed it.
	+ The duplicate `roomNumber` check is case-insensitive (`101a` is a duplicate of `101A`).
	+ The rent must be a whole number greater than 0 (not empty, not 0, not negative, no decimals).
	+ The "rented" checkbox is unchecked by default when the form opens (and after a room is added, the form is cleared back to its defaults).
	+ Error messages under the inputs and the success message disappear when the admin edits an input or starts typing again.
- Special cases / errors (shown under the input when the form is submitted):
	+ Room number is empty: say the room number is required.
	+ Room number contains spaces or special characters: say the room number may contain only letters and digits, no other characters.
	+ Room number already exists: say the room number already exists.
	+ Rent is empty, 0 or negative: say the rent is required and must be greater than 0.
	+ Rent has decimals: say the rent must be a whole number.

- Open questions: None.

## Out of scope
- Separate admin/user pages, hiding rented rooms from users.
- Saving rooms to a database or calling an API.
- Editing or deleting rooms.
