import { JwtUserPayload } from "../types";

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload;
    }
  }
}
