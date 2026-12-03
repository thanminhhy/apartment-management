// RoomList UI component for displaying a list of rooms

import type { Room } from "../../types";
import { RoomCard } from "./RoomCard";

/**
 * RoomListProps defines the properties for the RoomList component.
 */
export interface RoomListProps {
  rooms: Room[];
}

/**
 * RoomList is a React component that displays a list of rooms using the RoomCard component.
 * @param props.rooms - An array of room data to be displayed in the list.
 * @returns A JSX element representing the list of rooms.
 */
export function RoomList({ rooms }: RoomListProps) {
  return (
    <div className="room-list">
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} />
      ))}
    </div>
  );
}
