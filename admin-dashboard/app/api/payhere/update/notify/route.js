//api/payhere/update/notify
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withCors } from "@/lib/cors";

export async function POST(req) {
    try {
        console.log("📥 Received PayHere notify request");

        const rawBody = await req.text();
        console.log("🧾 Raw body:", rawBody);

        const params = new URLSearchParams(rawBody);

        for (const [key, value] of params.entries()) {
            console.log(`🔑 Param - ${key}: ${value}`);
        }

        const subscriptionId = params.get("subscription_id");
        const rawData = params.get("custom_1");

        console.log("🔐 Subscription ID:", subscriptionId);
        console.log("📦 Raw custom_1 data:", rawData);

        const data = JSON.parse(rawData);
        console.log("✅ Parsed custom_1 data:", data);

        // Find the user
        const userToSave = await db.executeQuery({
            query: `SELECT * FROM user WHERE email = ?`,
            values: [data.email]
        });

        console.log("👤 Fetched user:", userToSave);

        if (!userToSave || userToSave.length === 0) {
            console.warn("⚠️ No user found for email:", data.email);
            return withCors(NextResponse.json(
                { message: "No user found" },
                { status: 400 }
            ));
        }

        const subsUpdateAt = new Date();
        let renewAt = new Date(subsUpdateAt);

        console.log("📆 Subscription update at:", subsUpdateAt);

        switch (data.subscriptionPlan) {
            case "weekly":
                renewAt.setDate(renewAt.getDate() + 7);
                break;
            case "monthly":
                renewAt.setMonth(renewAt.getMonth() + 1);
                break;
            case "quarterly":
                renewAt.setMonth(renewAt.getMonth() + 3);
                break;
            case "yearly":
                renewAt.setFullYear(renewAt.getFullYear() + 1);
                break;
            default:
                console.warn("❓ Unknown subscription plan:", data.subscriptionPlan);
                break;
        }

        console.log("📅 Calculated renewAt:", renewAt);

        const insertValues = [
            true,
            data.subscriptionPlan,
            renewAt,
            subsUpdateAt,
            subscriptionId,
            false,
            null,
            data.email
        ];

        console.log("📝 Values for UPDATE query:", insertValues);

        const updateResult = await db.executeQuery({
            query: `
                UPDATE user 
                SET subscribed = ?, subsPlan = ?, renewAt = ?, subsUpdateAt = ?, subscriptionId = ?, cancelled = ?, cancelAt = ? 
                WHERE email = ?
            `,
            values: insertValues,
        });

        console.log("✅ User record updated:", updateResult);

        const updatedUser = await db.executeQuery({
            query: `SELECT * FROM user WHERE email = ?`,
            values: [data.email]
        });

        console.log("🔁 Refetched updated user:", updatedUser[0]);

        return withCors(NextResponse.json({
            message: "User updated successfully",
            user: updatedUser[0]
        }, { status: 201 }));

    } catch (error) {
        console.error("❌ PayHere notify error:", error);
        return withCors(NextResponse.json({
            message: "Failed to process notification"
        }, { status: 500 }));
    }
}
