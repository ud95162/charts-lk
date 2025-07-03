import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET() {
    try {
        const result = await db.executeQuery({
            query: `SELECT * FROM subscriptions WHERE status = 1`,
            values: []
        });

        return withCors(
            new Response(JSON.stringify(result), {
                status: 200,
                headers: { "Content-Type": "application/json" }
            })
        );
    } catch (error) {
        console.error("Error fetching subscriptions:", error);

        return withCors(
            new Response(
                JSON.stringify({
                    message: "Failed to fetch subscriptions",
                    error: error?.message || "Unknown error"
                }),
                {
                    status: 500,
                    headers: { "Content-Type": "application/json" }
                }
            )
        );
    }
}
