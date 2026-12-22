import { Router } from "express";
import { auth } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { USER_ROLES } from "../../types";
import { eventController } from "./event.controller";
import {
  createEventSchema,
  eventIdParamSchema,
  updateEventSchema,
} from "./event.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLES.ORGANIZER),
  validateRequest({ body: createEventSchema }),
  eventController.createEvent
);

router.get("/", eventController.getAllEvents);

router.get(
  "/:id",
  validateRequest({ params: eventIdParamSchema }),
  eventController.getEventById
);

router.patch(
  "/:id",
  auth(),
  validateRequest({ params: eventIdParamSchema, body: updateEventSchema }),
  eventController.updateEvent
);

router.delete(
  "/:id",
  auth(),
  validateRequest({ params: eventIdParamSchema }),
  eventController.deleteEvent
);

export const eventRoutes = router;
