// /api/payhere/notify.js or .ts
import db from "@/lib/db";
import {NextResponse} from "next/server";
import {withCors} from "@/lib/cors";

export async function POST(req) {
    try {
        const rawBody = await req.text();
        console.log("📨 Raw PayHere POST Body:\n", rawBody);

        const params = new URLSearchParams(rawBody);

        const subscriptionId = params.get("subscription_id");
        const userRef = params.get("custom_1");
        const statusCode = params.get("status_code");
        const recurring = params.get("recurring");
        const messageType = params.get("message_type");
        const nextDate = params.get("item_rec_date_next");
        const itemRecStatus = params.get("item_rec_status");

        console.log("📩 PayHere Webhook Received");
        console.log("🔐 Status Code:", statusCode);
        console.log("🔁 Recurring:", recurring);
        console.log("🧾 Message Type:", messageType);
        console.log("🧠 userRef:", userRef);
        console.log("📬 subscriptionId:", subscriptionId);
        console.log("📅 next billing date:", nextDate);
        console.log("📉 item_rec_status:", itemRecStatus);


        // ❌ Handle failed payment
        if (
            messageType === "RECURRING_INSTALLMENT_FAILED" &&
            itemRecStatus === "-1"
        ){
            console.warn("❌ Payment failed. Updating subscription as inactive...");
            await db.executeQuery({
                query: `UPDATE user SET subscribed = false, subsUpdateAt = NOW() WHERE subscriptionId = ?`,
                values: [subscriptionId]
            });
            return withCors(NextResponse.json({ message: "Subscription payment failed" }, { status: 200 }));
        }

        // Helper function to create renewAt with PayHere date but current time
        const createRenewAtDate = (nextDateString) => {
            if (!nextDateString) {
                return new Date();
            }

            const now = new Date();
            const nextDateObj = new Date(nextDateString);

            // Create new date with PayHere's date but current time
            return new Date(
                nextDateObj.getFullYear(),
                nextDateObj.getMonth(),
                nextDateObj.getDate(),
                now.getHours(),
                now.getMinutes(),
                now.getSeconds(),
                now.getMilliseconds()
            );
        };

        // ✅ Check if user exists (already subscribed before)
        const user = await db.executeQuery({
            query: "SELECT * FROM user WHERE subscriptionId = ?",
            values: [subscriptionId]
        });

        if (user.length > 0) {
            console.log("🔁 Existing user found. Updating subscription renewal info...");
            const plan = user[0].subsPlan;
            const subsUpdateAt = new Date();
            let renewAt = createRenewAtDate(nextDate);

            console.log("🔄 Plan:", plan);
            console.log("🕓 Renew At:", renewAt);
            console.log("📆 subsUpdateAt:", subsUpdateAt);

            await db.executeQuery({
                query: `
                    UPDATE user
                    SET subscribed = true, subsUpdateAt = NOW(), renewAt = ?
                    WHERE subscriptionId = ?
                `,
                values: [renewAt, subscriptionId]
            });

            return withCors(NextResponse.json({ message: "Subscription updated" }, { status: 200 }));
        } else {
            console.log("🆕 First-time payment detected. Creating new user from pending_users...");

            const pending = await db.executeQuery({
                query: `SELECT * FROM pending_users WHERE user_ref = ?`,
                values: [userRef]
            });

            if (pending.length === 0) {
                console.warn("🚫 No matching pending user found for userRef:", userRef);
                return withCors(NextResponse.json({ message: "Pending user not found" }, { status: 404 }));
            }

            const u = pending[0];
            console.log("🧑 Creating user:", u.email);

            const subsUpdateAt = new Date();
            let renewAt = createRenewAtDate(nextDate);

            const insertValues = [
                u.email,
                u.password_hash,
                u.first_name,
                u.last_name,
                u.phone_number,
                u.company_name,
                u.address,
                u.city,
                u.country,
                true,
                u.subscription_plan,
                renewAt,
                subsUpdateAt,
                "user",
                "individual",
                subscriptionId
            ];

            console.log("📥 Insert Values:", insertValues);

            const result = await db.executeQuery({
                query: `
                    INSERT INTO user (
                        email, password, firstname, lastname, phoneNumber, companyName,
                        address, city, country, subscribed, subsPlan, renewAt, subsUpdateAt,
                        role, type, subscriptionId, createdAt, updatedAt
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
                `,
                values: insertValues
            });

            console.log("✅ User inserted. ID:", result.insertId);

            await db.executeQuery({
                query: `DELETE FROM pending_users WHERE user_ref = ?`,
                values: [userRef]
            });

            console.log("🧹 Deleted user from pending_users:", userRef);

            return withCors(NextResponse.json({ message: "User created from first payment" }, { status: 201 }));
        }
    } catch (err) {
        console.error("❌ PayHere notify error:", err);
        return withCors(NextResponse.json({ message: "Webhook handler error" }, { status: 500 }));
    }
}
