// Validation rules for the "add room" form: turns form values into error messages

import type { Room } from "../../types";

/** Raw values of the room form, as the admin typed them (rent is still text) */
export interface RoomFormValues {
  roomNumber: string;
  monthlyRent: string;
  isRented: boolean;
}

/** Error message for each input of the room form; a missing key means that input is valid */
export interface RoomFormErrors {
  roomNumber?: string;
  monthlyRent?: string;
}

/** Only letters and digits, at least one character */
const ROOM_NUMBER_PATTERN = /^[A-Za-z0-9]+$/;

/**
 * Checks the room number and returns the first error found.
 * @param roomNumber - Room number as typed in the form.
 * @param existingRooms - Rooms already in the list, used to find duplicates.
 * @returns The error message, or `undefined` if the room number is valid.
 */
function validateRoomNumber(
  roomNumber: string,
  existingRooms: Room[],
): string | undefined {
  const trimmedNumber = roomNumber.trim();

  if (trimmedNumber === "") {
    return "Room number is required.";
  }

  if (!ROOM_NUMBER_PATTERN.test(trimmedNumber)) {
    return "Room number may contain only letters and digits.";
  }

  // "104A" and "104a" are the same room for the admin, so compare without case
  const lowerNumber = trimmedNumber.toLowerCase();
  const isDuplicate = existingRooms.some(
    (room) => room.roomNumber.trim().toLowerCase() === lowerNumber,
  );
  if (isDuplicate) {
    return `Room ${trimmedNumber} already exists.`;
  }

  return undefined;
}

/** Shown when the rent is missing, not a number, or not above 0 */
const RENT_REQUIRED_MESSAGE =
  "Monthly rent is required and must be greater than 0.";

/**
 * Checks the monthly rent and returns the first error found.
 * @param monthlyRent - Rent as typed in the form (text from the number input).
 * @returns The error message, or `undefined` if the rent is valid.
 */
function validateMonthlyRent(monthlyRent: string): string | undefined {
  const trimmedRent = monthlyRent.trim();
  // Number("") is 0, not NaN: check empty on its own so the "required" rule is explicit
  const rent = Number(trimmedRent);

  if (trimmedRent === "" || !Number.isFinite(rent)) {
    return RENT_REQUIRED_MESSAGE;
  }

  if (rent <= 0) {
    return RENT_REQUIRED_MESSAGE;
  }

  // The spec allows only whole numbers for rent, so decimals are an error
  if (!Number.isInteger(rent)) {
    return "Monthly rent must be a whole number.";
  }

  return undefined;
}

/**
 * Checks all inputs of the room form. Does not change its arguments.
 * @param values - Raw values of the form.
 * @param existingRooms - Rooms already in the list.
 * @returns One error message per invalid input; `{}` when the form is valid.
 */
export function validateRoomForm(
  values: RoomFormValues,
  existingRooms: Room[],
): RoomFormErrors {
  const errors: RoomFormErrors = {};

  const roomNumberError = validateRoomNumber(values.roomNumber, existingRooms);
  if (roomNumberError) {
    errors.roomNumber = roomNumberError;
  }

  // Each input is checked on its own, so both errors can show at the same time
  const monthlyRentError = validateMonthlyRent(values.monthlyRent);
  if (monthlyRentError) {
    errors.monthlyRent = monthlyRentError;
  }

  return errors;
}
