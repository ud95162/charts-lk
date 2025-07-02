import db from "@/lib/db";
import {getUserFromRequest} from "@/lib/utils/auth";


export async function GET(request) {
    try {

        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        const plans = await db.executeQuery({
            query: `SELECT * FROM subscriptions`,
            values: []
        });

        return new Response(JSON.stringify(plans), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        console.error("Error fetching subscription plans:", error);

        return new Response(JSON.stringify({
            message: "Failed to fetch subscription plans",
            error: error?.message || "Unknown error"
        }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
