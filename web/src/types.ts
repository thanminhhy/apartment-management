// Shared data types of the web app

/** A room for rent */
export interface Room {
  id: number;
  roomNumber: string;
  monthlyRent: number;
  isRented: boolean;
}

/** Detail information of a person who rents a room */
export interface Tenant {
  id: number;
  fullName: string;
  phoneNumber: string;
  email?: string;
  note?: string;
}
