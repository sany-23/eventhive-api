import { z } from "zod";
import { USER_ROLES } from "../../types";

export const signupSchema = z.object({
  name: z
    .string({
      required_error: "Name is required",
      invalid_type_error: "Name must be a string",
    })
    .trim()
    .min(1, "Name is required")
    .max(255, "Name must not exceed 255 characters"),
  email: z
    .string({
      required_error: "Email is required",
      invalid_type_error: "Email must be a string",
    })
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(255, "Email must not exceed 255 characters"),
  password: z
    .string({
      required_error: "Password is required",
      invalid_type_error: "Password must be a string",
    })
    .min(6, "Password must be at least 6 characters long"),
  role: z
    .enum([USER_ROLES.ATTENDEE, USER_ROLES.ORGANIZER], {
      errorMap: () => ({
        message: "Role must be either 'attendee' or 'organizer'",
      }),
    })
    .default(USER_ROLES.ATTENDEE),
});

export const loginSchema = z.object({
  email: z
    .string({
      required_error: "Email is required",
      invalid_type_error: "Email must be a string",
    })
    .trim()
    .toLowerCase()
    .email("Invalid email address"),
  password: z
    .string({
      required_error: "Password is required",
      invalid_type_error: "Password must be a string",
    })
    .min(1, "Password is required"),
});
