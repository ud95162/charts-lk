import { withCors, handleOptions } from "@/lib/cors";
import db from "@/lib/db";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET() {
    try {
        const result = await db.executeQuery({
            query: `
                SELECT * FROM categories
                ORDER BY createdAt DESC
                    LIMIT 1
            `,
        });

        if (result.length === 0) {
            return withCors(new Response(JSON.stringify({ message: "No categories found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            }));
        }

        return withCors(new Response(JSON.stringify(result[0]), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));

    } catch (error) {
        console.error("Error fetching latest category:", error);
        return withCors(new Response(JSON.stringify({ error: "Internal server error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        }));
    }
}
