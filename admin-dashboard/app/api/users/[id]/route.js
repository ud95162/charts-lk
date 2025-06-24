import db from "@/lib/db";
import { handleOptions, withCors } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET(request, { params }) {
    try {
        const { id } = await params;

        if (!id) {
            return withCors(new Response(
                JSON.stringify({ error: "User ID is required" }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" }
                }
            ));
        }

        const result = await db.executeQuery({
            query: `SELECT * FROM user WHERE id = ?`,
            values: [id]
        });

        if (result.length === 0) {
            return withCors(new Response(
                JSON.stringify({ error: "User not found" }),
                {
                    status: 404,
                    headers: { "Content-Type": "application/json" }
                }
            ));
        }

        const user = result[0];
        delete user.password;

        return withCors(new Response(
            JSON.stringify({ user }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" }
            }
        ));

    } catch (error) {
        console.error("Error fetching user:", error);
        return withCors(new Response(
            JSON.stringify({ error: "Internal Server Error" }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" }
            }
        ));
    }
}
