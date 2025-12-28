import { Request, Response } from "express";
import { asyncHandler } from "../../../utils/asyncHandler";
import { ILoginResponse, IUserResponse, LoginPayload, RegisterPayload } from "../../../types/user.type";
import AuthService from "./auth.service";
import { sendSuccess } from "../../../utils/responseHelper";

const AuthController = {

    register: (asyncHandler(async (req: Request, res: Response) => {
        const payload: RegisterPayload = req.body

        const data: IUserResponse = await AuthService.register(payload)
        sendSuccess(res, data, "Registered Successfully", 201)
    })),
    
    login: (asyncHandler(async (req: Request, res: Response) => {
        const payload: LoginPayload = req.body

        const { tokens, user }: ILoginResponse = await AuthService.login(payload)

        // Set refresh token in httpOnly cookie with proper settings
        res.cookie("refreshToken", tokens.refreshToken, {
            httpOnly: true,
            secure: false, // Set to false for localhost
            sameSite: 'lax', // Changed from 'strict' for better compatibility
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })
        
        const response: ILoginResponse = {
            tokens: {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken // Also send in response
            },
            user
        }
        
        sendSuccess(res, response, "Login successful", 200)
    })),
    
    refresh: (asyncHandler(async (req: Request, res: Response) => {
        const refreshToken = req.cookies.refreshToken || req.body.refreshToken

        console.log("Refresh token received:", refreshToken ? "Yes" : "No")

        const data = await AuthService.refresh(refreshToken)
        sendSuccess(res, data, "Refreshed successfully", 200)
    }))
}

export default AuthController
