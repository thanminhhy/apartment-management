// Shared data types of the web app

/** A room for rent */
export interface Room {
  id: number;
  roomNumber: string;
  monthlyRent: number;
  isRented: boolean;
}
