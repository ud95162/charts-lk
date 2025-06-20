import {NextResponse} from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { withCors, handleOptions } from "@/lib/cors";
import db from "@/lib/db";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const req = await request.json();

        if (!req.email || !req.password) {
            return withCors(new Response(JSON.stringify({ error: "User ID and password are required" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            }));
        }

        const user = await db.executeQuery({
            query: `SELECT * FROM user WHERE email = ?`,
            values: [req.email]
        });

        if (user.length === 0) {
            return withCors(new Response(JSON.stringify({ error: "User not found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            }));
        }

        const isPasswordCorrect = await bcrypt.compare(req.password, user[0].password);

        if (!isPasswordCorrect) {
            return withCors(new Response(JSON.stringify({ error: "Invalid password" }), {
                status: 401,
                headers: { "Content-Type": "application/json" }
            }));
        }

        const token = jwt.sign({
            username: user[0].name,
            email: user[0].email,
            role: user[0].role,
        }, process.env.JWT_SECRET, { expiresIn: "7d" });

        return withCors(new Response(JSON.stringify({
            message: "Login success",
            token: token,
            user: user[0]
        }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));

    } catch (error) {
        console.error("Login error:", error);
        return withCors(new Response(JSON.stringify({ error: "Something went wrong" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        }));
    }
}
