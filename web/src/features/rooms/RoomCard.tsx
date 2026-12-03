// Room UI component for displaying room information

import type { Room } from "../../types";

/**
 * RoomCardProps defines the properties for the RoomCard component.
 */
export interface RoomCardProps {
  room: Room;
}

/**
 * RoomCard is a React component that displays room information including room number, monthly rent, and rental status.
 * @param props.room - The room data to be displayed in the card.
 * @returns A JSX element representing the room card.
 */
export function RoomCard({ room }: RoomCardProps) {
  return (
    <div className="room-card">
      <h2>Room {room.roomNumber}</h2>
      <p>Monthly Rent: ${room.monthlyRent}</p>
      <p>Status: {room.isRented ? "Rented" : "Available"}</p>
    </div>
  );
}
