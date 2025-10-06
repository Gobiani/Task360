export interface Price {
  currency: string;
  base: number;
  taxes: number;
  total: number;
}

export interface Room {
  roomCode: string;
  board: string;
  refundable: boolean;
  freeCancellationUntil: string;
  price: Price;
}

export interface Hotel {
  hotelId: string;
  name: string;
  normalizedName: string;
  city: string;
  starRating: number;
  address: string;
  supplier: string;
  rooms: Room[];
  images: string[];
}
