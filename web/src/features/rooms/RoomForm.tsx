// RoomForm UI component: a form where the admin types a new room's data

import { useState } from "react";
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

/**
 * RoomForm is a React component with inputs for room number, monthly rent and rented status.
 * @param props.existingRooms - Rooms already in the list.
 * @param props.onAddRoom - Called with the new room data on a valid submit.
 * @returns A JSX element representing the room form.
 */
export function RoomForm({ existingRooms, onAddRoom }: RoomFormProps) {
  const [values, setValues] = useState<RoomFormValues>(EMPTY_FORM_VALUES);
  const [errors, setErrors] = useState<RoomFormErrors>({});

  /**
   * Stores the typed room number.
   * @param event - Change event of the room number input.
   */
  function handleRoomNumberChange(event: ChangeEvent<HTMLInputElement>) {
    const roomNumber = event.target.value;
    setValues((current) => ({ ...current, roomNumber }));
  }

  /**
   * Stores the typed monthly rent as text (it is checked later, on submit).
   * @param event - Change event of the monthly rent input.
   */
  function handleMonthlyRentChange(event: ChangeEvent<HTMLInputElement>) {
    const monthlyRent = event.target.value;
    setValues((current) => ({ ...current, monthlyRent }));
  }

  /**
   * Stores whether the rented checkbox is ticked.
   * @param event - Change event of the rented checkbox.
   */
  function handleIsRentedChange(event: ChangeEvent<HTMLInputElement>) {
    const isRented = event.target.checked;
    setValues((current) => ({ ...current, isRented }));
  }

  /**
   * Handles the form submit: stops the page reload and checks the values.
   * Invalid: shows errors and keeps the typed values, so the admin only fixes what is wrong.
   * Valid: sends the new room to the parent and clears the form.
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

    onAddRoom({
      roomNumber: values.roomNumber.trim(),
      monthlyRent: Number(values.monthlyRent),
      isRented: values.isRented,
    });
    setValues(EMPTY_FORM_VALUES);
    setErrors({});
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
    </form>
  );
}
