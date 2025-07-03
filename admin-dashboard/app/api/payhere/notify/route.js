import { NextResponse } from "next/server";
import db from "@/lib/db";
import {withCors} from "@/lib/cors";

export async function POST(req) {
    try {
        const rawBody = await req.text();
        const params = new URLSearchParams(rawBody);

        for (const [key, value] of params.entries()) {
            console.log(` - ${key}: ${value}`);
        }
        const subscriptionId = params.get("subscription_id");
        const userRef = params.get("custom_1");

        const userToSave = await db.executeQuery({
            query: `SELECT * FROM pending_users WHERE user_ref = ?`,
            values: [userRef]
        })

        if (!userToSave || userToSave.length === 0) {
            return withCors(NextResponse.json(
                { message: "No user to save" },
                { status: 400 }
            ));
        }

        const user = userToSave[0];

        // Debug: Log the entire user object to see what we're working with
        console.log("🔍 Retrieved user from pending_users:", JSON.stringify(user, null, 2));

        const subsUpdateAt = new Date();

        let renewAt = new Date(subsUpdateAt);
        if (user.subscription_plan === "weekly") {
            renewAt.setDate(renewAt.getDate() + 7);
        } else if (user.subscription_plan === "monthly") {
            renewAt.setMonth(renewAt.getMonth() + 1);
        } else if (user.subscription_plan === "quarterly") {
            renewAt.setMonth(renewAt.getMonth() + 3);
        } else if (user.subscription_plan === "yearly") {
            renewAt.setFullYear(renewAt.getFullYear() + 1);
        }

        // Prepare values with explicit null checking
        const insertValues = [
            user.email,
            user.password_hash,
            user.first_name,
            user.last_name,
            user.phone_number ?? null,
            user.company_name ?? null,
            user.address ?? null,
            user.city ?? null,
            user.country ?? null,
            true,
            user.subscription_plan,
            renewAt,
            subsUpdateAt,
            "user",
            "individual",
            subscriptionId
        ];

        // Debug: Log each value with its index to identify undefined values
        console.log("🔍 Insert values debug:");
        insertValues.forEach((value, index) => {
            const fieldNames = [
                'email', 'password_hash', 'firstname', 'lastname', 'phone_number',
                'company_name', 'address', 'city', 'country', 'subscribed',
                'subscription_plan', 'renewAt', 'subsUpdateAt', 'role', 'type', 'subscriptionId'
            ];
            console.log(`  [${index}] ${fieldNames[index]}: ${value} (type: ${typeof value})`);
            if (value === undefined) {
                console.error(`❌ FOUND UNDEFINED VALUE at index ${index} (${fieldNames[index]})`);
            }
        });

        console.log("🔍 subscriptionId from params:", subscriptionId, "(type:", typeof subscriptionId, ")");
        console.log("🔍 userRef from params:", userRef, "(type:", typeof userRef, ")");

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
                    subscriptionId,
                    createdAt,
                    updatedAt
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?, NOW(), NOW())
            `,
            values: insertValues,
        });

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

        // Delete the user from pending_users table after successful creation
        await db.executeQuery({
            query: "DELETE FROM pending_users WHERE user_ref = ?",
            values: [userRef]
        });

        // Return success
        return withCors(NextResponse.json({
            message: "User created successfully",
            user: newUser
        }, { status: 201 }));

    } catch (error) {
        console.error("❌ PayHere notify error:", error);
        return withCors(NextResponse.json({
            message: "Failed to process notification"
        }, { status: 500 }));
    }
}