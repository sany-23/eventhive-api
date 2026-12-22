import { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const parseParamId = (rawParam: string | string[] | undefined): number => {
  const value = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  return Number(value);
};

const createBooking = async (req: Request, res: Response): Promise<void> => {
  const booking = await bookingService.createBooking(req.user!.id, req.body);

  sendResponse(res, {
    statusCode: 201,
    message: "Tickets booked successfully",
    data: booking,
  });
};

const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  const bookings = await bookingService.getUserBookings(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  const bookingId = parseParamId(req.params.id);
  const booking = await bookingService.cancelBooking(bookingId, req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    message: "Booking cancelled successfully",
    data: booking,
  });
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
