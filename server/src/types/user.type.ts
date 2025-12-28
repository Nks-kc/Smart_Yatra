import { email, string, z } from "zod"

export interface IUser {
    username: string
    email: string
    password: string
    role: string
    walletBalance?: number
}

export const registerSchema = z.object({
    username: string().trim(),
    email: email().trim(),
    password: string().trim().min(6, "Password length must be at least 6 characters"),
    confirmPassword: string().trim().min(6),
    role: z.enum(["driver", "passenger", "admin"]).optional().default("passenger")
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
})

export const loginSchema = z.object({
    email: string().trim(),
    password: string().min(6, "Password length must be at least 6 characters")
})


export type RegisterPayload = z.infer<typeof registerSchema>
export type LoginPayload = z.infer<typeof loginSchema>

export interface IUserResponse {
    userId: string
    username: string
    email: string
    role: string
    walletBalance?: number
}
export interface IToken {
    accessToken: string
    refreshToken?: string
}

export interface ILoginResponse {
    tokens: IToken,
    user: IUserResponse
}
