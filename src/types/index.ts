export const USER_ROLES = {
  ATTENDEE: "attendee",
  ORGANIZER: "organizer",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const BOOKING_STATUS = {
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
} as const;

export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

export interface JwtUserPayload {
  id: number;
  role: UserRole;
}
