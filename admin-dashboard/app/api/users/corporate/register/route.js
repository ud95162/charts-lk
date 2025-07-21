import {withCors} from "@/lib/cors";
import {NextResponse} from "next/server";
import db from "@/lib/db";
import bcrypt from "bcrypt";
import {getUserFromRequest} from "@/lib/utils/auth";

export async function POST(request) {
    try {
        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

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
            country
        } = requestBody;

        // Validate required fields
        if (!email || !password || !firstname || !lastname) {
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

        const existingUserByPhoneNumber = await db.executeQuery({
            query: "SELECT * FROM user WHERE phoneNumber = ?",
            values: [phoneNumber],
        })

        if (existingUser.length > 0) {
            return withCors(NextResponse.json(
                { error: "An account with this email already exists." },
                { status: 409 }
            ));
        }

        if(existingUserByPhoneNumber.length > 0) {
            return withCors(NextResponse.json(
                {error: "An account with this phone number already exists." },
                {status: 409}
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
                    type,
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
                true,
                "user",
                "corporate"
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
