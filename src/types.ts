export type EventCategory = 'concert' | 'seminar' | 'workshop' | 'sports';

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  date: string;
  location: string;
  price: number;
  image: string;
  totalSeats: number;
  seatMap: {
    rows: number;
    cols: number;
    bookedSeats: string[];
  };
  status: 'upcoming' | 'active' | 'sold_out' | 'completed';
  organizer: string;
}

export interface Booking {
  id: string;
  eventId: string;
  userId: string;
  seats: string[];
  totalPrice: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  bookingDate: string;
  ticketCode: string;
  eventTitle?: string; // For listing
  eventDate?: string; // For listing
}

export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  createdAt: string;
}
