import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { eventService } from "./event.service";

const parseParamId = (rawParam: string | string[] | undefined): number => {
  const value = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  return Number(value);
};

const createEvent = async (req: Request, res: Response): Promise<void> => {
  const event = await eventService.createEvent(req.user!.id, req.body);

  sendResponse(res, {
    statusCode: 201,
    message: "Event created successfully",
    data: event,
  });
};

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const search =
    typeof req.query.search === "string" ? req.query.search.trim() : "";

  const events = await eventService.getAllEvents(search || undefined);

  sendResponse(res, {
    statusCode: 200,
    message: "Events retrieved successfully",
    data: events,
  });
};

const getEventById = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseParamId(req.params.id);
  const event = await eventService.getEventById(eventId);

  sendResponse(res, {
    statusCode: 200,
    message: "Event retrieved successfully",
    data: event,
  });
};

const updateEvent = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseParamId(req.params.id);
  const event = await eventService.updateEvent(eventId, req.user!, req.body);

  sendResponse(res, {
    statusCode: 200,
    message: "Event updated successfully",
    data: event,
  });
};

const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  const eventId = parseParamId(req.params.id);
  await eventService.deleteEvent(eventId, req.user!);

  sendResponse(res, {
    statusCode: 200,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
