import { z } from "zod";

const MAX_PG_INT = 2147483647;

export const eventIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Invalid event ID")
    .refine((value) => Number(value) <= MAX_PG_INT, "Invalid event ID"),
});

const dateStringSchema = z
  .string({
    required_error: "Date is required",
    invalid_type_error: "Date must be a string",
  })
  .trim()
  .min(1, "Date is required")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date format");

const totalSeatsSchema = z
  .number({
    required_error: "total_seats is required",
    invalid_type_error: "total_seats must be a number",
  })
  .int("total_seats must be an integer")
  .min(1, "total_seats must be greater than 0")
  .max(MAX_PG_INT, "total_seats is too large");

const priceSchema = z
  .number({
    required_error: "Price is required",
    invalid_type_error: "Price must be a number",
  })
  .finite("Price must be a valid finite number")
  .min(0, "Price must be 0 or greater");

export const createEventSchema = z.object({
  title: z
    .string({
      required_error: "Title is required",
      invalid_type_error: "Title must be a string",
    })
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must not exceed 255 characters"),
  description: z
    .string({
      required_error: "Description is required",
      invalid_type_error: "Description must be a string",
    })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({
      required_error: "Category is required",
      invalid_type_error: "Category must be a string",
    })
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must not exceed 100 characters"),
  date: dateStringSchema,
  location: z
    .string({
      required_error: "Location is required",
      invalid_type_error: "Location must be a string",
    })
    .trim()
    .min(1, "Location is required")
    .max(255, "Location must not exceed 255 characters"),
  total_seats: totalSeatsSchema,
  price: priceSchema,
});

export const updateEventSchema = z
  .object({
    title: z
      .string({ invalid_type_error: "Title must be a string" })
      .trim()
      .min(1, "Title cannot be empty")
      .max(255, "Title must not exceed 255 characters")
      .optional(),
    description: z
      .string({ invalid_type_error: "Description must be a string" })
      .trim()
      .min(1, "Description cannot be empty")
      .optional(),
    category: z
      .string({ invalid_type_error: "Category must be a string" })
      .trim()
      .min(1, "Category cannot be empty")
      .max(100, "Category must not exceed 100 characters")
      .optional(),
    date: dateStringSchema.optional(),
    location: z
      .string({ invalid_type_error: "Location must be a string" })
      .trim()
      .min(1, "Location cannot be empty")
      .max(255, "Location must not exceed 255 characters")
      .optional(),
    total_seats: totalSeatsSchema.optional(),
    price: priceSchema.optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    "At least one updatable field is required"
  );
