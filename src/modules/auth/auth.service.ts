import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../../config";
import { pool } from "../../db";
import { AppError } from "../../utils/AppError";
import {
  LoginPayload,
  LoginResponse,
  PublicUser,
  SignupPayload,
  UserWithPassword,
} from "./auth.interface";

const BCRYPT_SALT_ROUNDS = 10;

const signup = async (payload: SignupPayload): Promise<PublicUser> => {
  const existingUser = await pool.query<{ id: number }>(
    "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
    [payload.email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, BCRYPT_SALT_ROUNDS);

  const result = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [payload.name, payload.email, hashedPassword, payload.role]
  );

  return result.rows[0];
};

const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const result = await pool.query<UserWithPassword>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [payload.email]
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"] }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
