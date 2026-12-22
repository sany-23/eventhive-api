import { pool } from "../../db";
import { BOOKING_STATUS } from "../../types";
import { AppError } from "../../utils/AppError";
import {
  BookingRecord,
  CreateBookingPayload,
  UserBookingResponse,
} from "./booking.interface";

interface BookingEventLockRow {
  id: number;
  organizer_id: number;
  date: Date;
  available_seats: number;
  price: string;
}

interface BookingWithEventRow {
  id: number;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
  tickets_booked: number;
  total_price: string;
  status: BookingRecord["status"];
  created_at: Date;
}

interface BookingCancelLockRow extends BookingRecord {
  event_date: Date;
}

const createBooking = async (
  attendeeId: number,
  payload: CreateBookingPayload
): Promise<BookingRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<BookingEventLockRow>(
      `SELECT id, organizer_id, date, available_seats, price
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [payload.event_id]
    );

    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "Organizers cannot book tickets for their own events");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book tickets for an event that has already passed");
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [payload.tickets_booked, event.id]
    );

    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3::INTEGER, ROUND($4::NUMERIC * $3::INTEGER, 2), $5)
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [
        event.id,
        attendeeId,
        payload.tickets_booked,
        event.price,
        BOOKING_STATUS.CONFIRMED,
      ]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getUserBookings = async (userId: number): Promise<UserBookingResponse[]> => {
  const result = await pool.query<BookingWithEventRow>(
    `SELECT
       b.id,
       b.event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (
  bookingId: number,
  userId: number
): Promise<BookingRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query<BookingCancelLockRow>(
      `SELECT
         b.id, b.event_id, b.attendee_id, b.tickets_booked,
         b.total_price, b.status, b.created_at, b.updated_at,
         e.date AS event_date
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE OF b, e`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== userId) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    if (booking.status === BOOKING_STATUS.CANCELLED) {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot cancel booking after the event has started");
    }

    const updatedBookingResult = await client.query<BookingRecord>(
      `UPDATE bookings
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [BOOKING_STATUS.CANCELLED, bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
