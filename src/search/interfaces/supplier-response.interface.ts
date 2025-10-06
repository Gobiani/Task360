export interface SupplierAResponse {
  hotels: Array<{
    id: string;
    title: string;
    city: string;
    stars: number;
    addr: string;
    gallery: string[];
    rooms: Array<{
      code: string;
      board: string;
      ref: boolean;
      freeCancelUntil: string;
      price: {
        currency: string;
        base: number;
        taxes: number;
        total: number;
      };
    }>;
  }>;
  requestId: string;
}

export interface SupplierBResponse {
  items: Array<{
    hotelCode: string;
    name: string;
    cityCode: string;
    rating: string;
    address: string;
    images: string[];
    offers: Array<{
      room: string;
      meal: string;
      cancellable: boolean;
      cancelUntil: string;
      amount: {
        cur: string;
        net: number;
        tax: number;
        gross: number;
      };
    }>;
  }>;
  trace: string;
}
