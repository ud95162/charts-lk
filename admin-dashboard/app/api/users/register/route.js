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
            subscribed = true,
            subsPlan,
        } = requestBody;

        // Validate required fields
        if (!email || !password || !firstname || !lastname || !subsPlan) {
            return withCors(NextResponse.json(
                { error: "Required fields missing (email, password, firstname, lastname, subsPlan)" },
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

        const subsUpdateAt = new Date();
        let renewAt;

        if(subsPlan === "weekly"){
            renewAt = new Date(subsUpdateAt.getTime() + 7 * 24 * 60 * 60 * 1000);
        }
        if(subsPlan === "monthly"){
            renewAt = new Date(subsUpdateAt.getTime() + 30 * 24 * 60 * 60 * 1000);
        }
        if(subsPlan === "annually"){
            renewAt = new Date(subsUpdateAt.getTime() + 365 * 24 * 60 * 60 * 1000);
        }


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
                    subsPlan,
                    renewAt,
                    subsUpdateAt,
                    role,
                                  type,
                    createdAt,
                    updatedAt
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?, NOW(), NOW())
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
                subsPlan,
                renewAt,
                subsUpdateAt,
                "user",
                "individual"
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
