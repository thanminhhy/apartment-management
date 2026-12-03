// Root component of the web app: shows the list of rooms.

import { RoomList } from "./features/rooms/RoomList";
import type { Room } from "./types";
import "./App.css";

// Temporary fake data until the web app is connected to the real API
const fakeRooms: Room[] = [
  { id: 1, roomNumber: "101", monthlyRent: 500, isRented: true },
  { id: 2, roomNumber: "102", monthlyRent: 600, isRented: false },
  { id: 3, roomNumber: "103", monthlyRent: 550, isRented: false },
];

/**
 * App is the root component of the web app.
 * @returns A JSX element showing the list of rooms.
 */
function App() {
  return (
    <div className="App">
      <RoomList rooms={fakeRooms} />
    </div>
  );
}

export default App;
