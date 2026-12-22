import { z } from "zod";

const MAX_PG_INT = 2147483647;

export const bookingIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Invalid booking ID")
    .refine((value) => Number(value) <= MAX_PG_INT, "Invalid booking ID"),
});

export const createBookingSchema = z.object({
  event_id: z
    .number({
      required_error: "event_id is required",
      invalid_type_error: "event_id must be a number",
    })
    .int("event_id must be an integer")
    .min(1, "event_id must be greater than 0")
    .max(MAX_PG_INT, "event_id is too large"),
  tickets_booked: z
    .number({
      required_error: "tickets_booked is required",
      invalid_type_error: "tickets_booked must be a number",
    })
    .int("tickets_booked must be an integer")
    .min(1, "Must be at least 1")
    .max(MAX_PG_INT, "tickets_booked is too large"),
});
