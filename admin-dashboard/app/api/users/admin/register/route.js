//api/users/admin/register/routes.js
import {NextResponse} from "next/server";
import bcrypt from "bcrypt";
import db from "@/lib/db";


export async function POST(request) {
    try {
        const requestBody = await request.json();

        // Check required fields
        if (!requestBody.email || !requestBody.password) {
            return NextResponse.json(
                {error: "Required fields missing"},
                {status: 400}
            );
        }

        // Check if email already exists
        const emailCheck = await db.executeQuery({
            query: "SELECT id FROM user WHERE email = ?",
            values: [requestBody.email]
        });

        if (emailCheck.length > 0) {
            return NextResponse.json(
                {error: "An account with this email already exists."},
                {status: 409} // Conflict
            );
        }


        // Hash password and format date
        const hashedPassword = await bcrypt.hash(requestBody.password, 8);

        const result = await db.executeQuery({
            query: `
                INSERT INTO user (
                                   email,
                                   password,
                                   role,
                                  type,
                                   createdAt,
                                   updatedAt)
                VALUES (?, ?, ?,?,  NOW(), NOW())
            `,
            values: [
                requestBody.email,
                hashedPassword,
                "admin",
                "corporate"
            ]
        });


        // Get the newly created user
        const newUserQuery = await db.executeQuery({
            query: "SELECT * FROM user WHERE id = ?",
            values: [result.insertId]
        });

        const newUser = newUserQuery[0];

        if (!newUser) {
            return NextResponse.json(
                {error: "Failed to retrieve created user"},
                {status: 500}
            );
        }

        // Return success response immediately
        return NextResponse.json({
            message: "User created successfully",
            user: {newUser}
        }, {status: 201});

    } catch (error) {
        console.error("Error creating user:", error);
        return NextResponse.json(
            {error: "Internal server error"},
            {status: 500}
        );
    }
}