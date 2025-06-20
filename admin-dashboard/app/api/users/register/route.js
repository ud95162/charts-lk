import { NextResponse } from "next/server";
import db from "@/lib/db";
import bcrypt from "bcrypt";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const requestBody = await request.json();

        // Destructure fields
        const {
            email,
            password,
            firstname,
            lastname,
            phoneNumber,
            companyName,
            address,
            city,
            country,
            subscribed = false, // default to false if not provided
        } = requestBody;

        // Validate required fields
        if (!email || !password || !firstname || !lastname) {
            return withCors(NextResponse.json(
                { error: "Required fields missing (email, password, firstname, lastname)" },
                { status: 400 }
            ));
        }

        // Check if email already exists
        const existingUser = await db.executeQuery({
            query: "SELECT id FROM user WHERE email = ?",
            values: [email],
        });

        if (existingUser.length > 0) {
            return withCors(NextResponse.json(
                { error: "An account with this email already exists." },
                { status: 409 }
            ));
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 8);

        // Insert new user
        const result = await db.executeQuery({
            query: `
                INSERT INTO user (
                    email,
                    password,
                    firstname,
                    lastname,
                    phoneNumber,
                    companyName,
                    address,
                    city,
                    country,
                    subscribed,
                    role,
                    createdAt,
                    updatedAt
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            `,
            values: [
                email,
                hashedPassword,
                firstname,
                lastname,
                phoneNumber || null,
                companyName || null,
                address || null,
                city || null,
                country || null,
                subscribed,
                "user"
            ],
        });

        // Fetch newly created user
        const newUserQuery = await db.executeQuery({
            query: "SELECT * FROM user WHERE id = ?",
            values: [result.insertId],
        });

        const newUser = newUserQuery[0];

        if (!newUser) {
            return withCors(NextResponse.json(
                { error: "Failed to retrieve created user" },
                { status: 500 }
            ));
        }

        // Return success
        return withCors(NextResponse.json({
            message: "User created successfully",
            user: newUser
        }, { status: 201 }));

    } catch (error) {
        console.error("Error creating user:", error);
        return withCors(NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        ));
    }
}
