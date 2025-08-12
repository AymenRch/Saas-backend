import { findUserByEmail, createUser, getUserProjects } from "../models/user.js";
import bcrypt from 'bcrypt';
import jwt, { decode } from 'jsonwebtoken';
import transporter from "../midleware/mails.js";
import { getWelcomeEmail } from "../templates/welcomeEmail.js";
import { authenticateToken } from "../midleware/auth.js";
import cookieParser from "cookie-parser";


export async function login(req, res) {
    const { email, password } = req.body;

    try {
        const user = await findUserByEmail(email);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        console.log("User found:", user)

        const isPasswordValid = bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // Generate tokens
        const accessToken = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        console.log("Access Token:", accessToken);


        const refreshToken = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: '7d' }
        );
        console.log("Refresh Token:", refreshToken);
        // Set cookies
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        return res.status(200).json({
            message: "Login successful",
            user: { id: user.id, email: user.email }
        });



    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function register(req, res) {
    const { name, email, password } = req.body;

    try {
        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        const userId = await createUser({ name, email, password: hashedPassword });

        if (!userId) {
            return res.status(500).json({ message: "Failed to create user" });
        }

        // Send welcome email
        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: email,
            subject: "🎉 Welcome to Our Service!",
            html: getWelcomeEmail(name, process.env.APP_URL)
        });

        res.status(201).json({
            userId,
            message: "User registered successfully"
        });

    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function logout(req, res) {
    try {
        clearCookies(res);
        res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function refreshToken(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ message: "Refresh token required" });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        // Generate new access token
        const newAccessToken = jwt.sign(
            { id: decoded.id, email: decoded.email },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        // Set new access token cookie
        res.cookie('accessToken', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 minutes
            path: '/'
        });

        res.status(200).json({ message: "Token refreshed successfully" });

    } catch (error) {
        console.error("Token refresh error:", error);
        if (error.name === 'TokenExpiredError') {
            clearCookies(res);
            return res.status(401).json({ message: "Refresh token expired" });
        }
        res.status(403).json({ message: "Invalid refresh token" });
    }
}

export async function getProfile(req, res) {
    try {
        const user = authenticateToken(req, res);
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const projects = await getUserProjects(user.id);
        if (!projects) {
            return res.status(404).json({ message: "No projects found for this user" });
        }
        return res.status(200).json({ data: projects, message: "Profile fetched successfully" });
    } catch (error) {
        console.error("Get profile error:", error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: "Token expired" });
        }
        res.status(500).json({ message: "Internal server error" });
    }
}
