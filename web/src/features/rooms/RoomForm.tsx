// RoomForm UI component: a form where the admin types a new room's data

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { NewRoomInput, Room } from "../../types";
import { validateRoomForm } from "./validateRoomForm";
import type { RoomFormErrors, RoomFormValues } from "./validateRoomForm";

/**
 * RoomFormProps defines the properties for the RoomForm component.
 */
export interface RoomFormProps {
  /** Rooms already in the list, used to find duplicate room numbers */
  existingRooms: Room[];
  /** Called with the new room data when the form is valid */
  onAddRoom: (input: NewRoomInput) => void;
}

/** Values of an empty form: what the admin sees first */
const EMPTY_FORM_VALUES: RoomFormValues = {
  roomNumber: "",
  monthlyRent: "",
  isRented: false,
};

/** How long the success popup stays on screen, in milliseconds */
const SUCCESS_MESSAGE_DURATION_MS = 5000;

/**
 * RoomForm is a React component with inputs for room number, monthly rent and rented status.
 * @param props.existingRooms - Rooms already in the list.
 * @param props.onAddRoom - Called with the new room data on a valid submit.
 * @returns A JSX element representing the room form.
 */
export function RoomForm({ existingRooms, onAddRoom }: RoomFormProps) {
  const [values, setValues] = useState<RoomFormValues>(EMPTY_FORM_VALUES);
  const [errors, setErrors] = useState<RoomFormErrors>({});
  const [successMessage, setSuccessMessage] = useState("");

  // Close the popup by itself after a few seconds.
  // The cleanup stops the old timer when a new message comes, so a new popup always stays the full time.
  useEffect(() => {
    if (successMessage === "") {
      return;
    }
    const timerId = setTimeout(() => {
      setSuccessMessage("");
    }, SUCCESS_MESSAGE_DURATION_MS);
    //Cleanup: stop the old timer when a new message comes or the component goes away, so a new popup always stays the full time
    //It means clearTimeout will be called before the useEffect runs again. Or anything inside return() => .... will be called before useEffect runs again.
    return () => clearTimeout(timerId); 
  }, [successMessage]); //Run again when the message changes, so a new popup stays the full time

  /**
   * Stores the typed room number, clears only the room number error and closes the success popup.
   * @param event - Change event of the room number input.
   */
  function handleRoomNumberChange(event: ChangeEvent<HTMLInputElement>) {
    const roomNumber = event.target.value;
    setValues((current) => ({ ...current, roomNumber }));
    // The admin is fixing this input, so its old error no longer helps; other errors stay
    setErrors((current) => ({ ...current, roomNumber: undefined }));
    setSuccessMessage("");
  }

  /**
   * Stores the typed monthly rent as text (it is checked later, on submit),
   * clears only the monthly rent error and closes the success popup.
   * @param event - Change event of the monthly rent input.
   */
  function handleMonthlyRentChange(event: ChangeEvent<HTMLInputElement>) {
    const monthlyRent = event.target.value;
    setValues((current) => ({ ...current, monthlyRent }));
    setErrors((current) => ({ ...current, monthlyRent: undefined }));
    setSuccessMessage("");
  }

  /**
   * Stores whether the rented checkbox is ticked and closes the success popup.
   * @param event - Change event of the rented checkbox.
   */
  function handleIsRentedChange(event: ChangeEvent<HTMLInputElement>) {
    const isRented = event.target.checked;
    setValues((current) => ({ ...current, isRented }));
    // Any edit means the admin started a new room, so the old success popup is closed
    setSuccessMessage("");
  }

  /**
   * Handles the form submit: stops the page reload and checks the values.
   * Invalid: shows errors and keeps the typed values, so the admin only fixes what is wrong.
   * Valid: sends the new room to the parent, clears the form and shows a success popup.
   * @param event - Submit event of the form.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formErrors = validateRoomForm(values, existingRooms);
    const hasErrors = Object.keys(formErrors).length > 0;
    if (hasErrors) {
      setErrors(formErrors);
      return;
    }

    const roomNumber = values.roomNumber.trim();
    onAddRoom({
      roomNumber,
      monthlyRent: Number(values.monthlyRent),
      isRented: values.isRented,
    });
    setValues(EMPTY_FORM_VALUES);
    setErrors({});
    setSuccessMessage(`Room ${roomNumber} added.`);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mx-auto my-6 flex w-full max-w-md flex-col gap-4 rounded-lg border border-gray-300 p-6 text-left"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="room-number" className="font-medium">
          Room number
        </label>
        <input
          id="room-number"
          type="text"
          placeholder="e.g. 101A"
          value={values.roomNumber}
          onChange={handleRoomNumberChange}
          className="rounded border border-gray-400 px-3 py-2"
        />
        {errors.roomNumber && (
          <p className="text-sm text-red-600">{errors.roomNumber}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="monthly-rent" className="font-medium">
          Monthly rent
        </label>
        <input
          id="monthly-rent"
          type="number"
          value={values.monthlyRent}
          onChange={handleMonthlyRentChange}
          className="rounded border border-gray-400 px-3 py-2"
        />
        {errors.monthlyRent && (
          <p className="text-sm text-red-600">{errors.monthlyRent}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="is-rented"
          type="checkbox"
          checked={values.isRented}
          onChange={handleIsRentedChange}
          className="h-4 w-4"
        />
        <label htmlFor="is-rented">Rented</label>
      </div>

      <button
        type="submit"
        className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        Add room
      </button>

      {successMessage && (
        <div
          role="status"
          className="fixed top-4 right-4 rounded-lg bg-green-600 px-4 py-3 text-white shadow-lg"
        >
          {successMessage}
        </div>
      )}
    </form>
  );
}
