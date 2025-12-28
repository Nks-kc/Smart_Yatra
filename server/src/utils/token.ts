import jwt from "jsonwebtoken";
import { IAccessTokenPayload, IRefreshTokenPayload } from "../types/token.type";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_here_change_in_production";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your_refresh_secret_key_here_change_in_production";

export const generateAccessToken = (payload: IAccessTokenPayload): string => {
    return jwt.sign(payload, JWT_SECRET, { 
        expiresIn: "1h" // Changed from 15m to 1h
    });
};

export const generateRefreshToken = (payload: IRefreshTokenPayload): string => {
    return jwt.sign(payload, JWT_REFRESH_SECRET, { 
        expiresIn: "7d" // 7 days
    });
};

export const verifyToken = (token: string): any => {
    try {
        return jwt.verify(token, JWT_REFRESH_SECRET);
    } catch (error) {
        return jwt.verify(token, JWT_SECRET);
    }
};
