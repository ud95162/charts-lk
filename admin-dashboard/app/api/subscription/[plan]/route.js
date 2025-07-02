import db from "@/lib/db";
import { withCors } from "@/lib/cors";
import {getUserFromRequest} from "@/lib/utils/auth";

export async function PUT(request, { params }) {
    try {
        const { plan } = params;

        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        const subsPlan = await db.executeQuery({
            query: `SELECT * FROM subscriptions WHERE plan = ?`,
            values: [plan]
        });

        if (subsPlan.length === 0) {
            return withCors(new Response(JSON.stringify({ message: "Plan not found." }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            }));
        }

        const { amount, status } = await request.json();

        await db.executeQuery({
            query: `UPDATE subscriptions SET amount = ?, status = ?, updated_at = ? WHERE plan = ?`,
            values: [amount, status, new Date(), plan]
        });

        return withCors(new Response(JSON.stringify({ message: "Subscription plan updated successfully." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));
    } catch (error) {
        console.error("Error updating subscription plan:", error);

        return withCors(new Response(JSON.stringify({
            message: "Failed to update subscription plan.",
            error: error?.message || "Unknown error"
        }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        }));
    }
}
