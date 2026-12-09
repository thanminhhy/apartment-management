// Root component of the web app: keeps the list of rooms in state, shows the room form and the list.

import { useState } from "react";
import { RoomForm } from "./features/rooms/RoomForm";
import { RoomList } from "./features/rooms/RoomList";
import type { NewRoomInput, Room } from "./types";
import "./App.css";

// Temporary fake data until the web app is connected to the real API
const fakeRooms: Room[] = [
  { id: 1, roomNumber: "101", monthlyRent: 500, isRented: true },
  { id: 2, roomNumber: "102", monthlyRent: 600, isRented: false },
  { id: 3, roomNumber: "103", monthlyRent: 550, isRented: false },
];

/**
 * Finds the id for a new room.
 * @param rooms - Rooms already in the list.
 * @returns The highest id + 1, or 1 when the list is empty.
 */
function getNextRoomId(rooms: Room[]): number {
  if (rooms.length === 0) {
    return 1;
  }
  return Math.max(...rooms.map((room) => room.id)) + 1;
}

/**
 * App is the root component of the web app.
 * It owns the room list as state, starting from the fake rooms,
 * so the room form can add rooms to it.
 * @returns A JSX element showing the room form above the list of rooms.
 */
function App() {
  const [rooms, setRooms] = useState<Room[]>(fakeRooms);

  /**
   * Adds a new room to the end of the list and gives it an id.
   * @param input - Room data from the form, without an id.
   */
  function handleAddRoom(input: NewRoomInput) {
    // Use the latest list from React, so the id is right even if two adds run close together
    setRooms((currentRooms) => [
      ...currentRooms,
      { id: getNextRoomId(currentRooms), ...input },
    ]);
  }

  return (
    <div className="App">
      <RoomForm existingRooms={rooms} onAddRoom={handleAddRoom} />
      <RoomList rooms={rooms} />
    </div>
  );
}

export default App;
