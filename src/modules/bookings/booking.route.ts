import { Router } from "express";
import { auth } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { USER_ROLES } from "../../types";
import { bookingController } from "./booking.controller";
import {
  bookingIdParamSchema,
  createBookingSchema,
} from "./booking.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANIZER),
  validateRequest({ body: createBookingSchema }),
  bookingController.createBooking
);

router.get(
  "/",
  auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANIZER),
  bookingController.getUserBookings
);

router.patch(
  "/:id/cancel",
  auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANIZER),
  validateRequest({ params: bookingIdParamSchema }),
  bookingController.cancelBooking
);

export const bookingRoutes = router;
