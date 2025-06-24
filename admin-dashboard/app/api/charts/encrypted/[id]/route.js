import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET(request, { params }) {
    const { id } = await params;

    try {
        const result = await db.executeQuery({
            query: `SELECT * FROM charts WHERE id = ?`,
            values: [id]
        });

        if (result.length === 0) {
            return withCors(new Response(JSON.stringify({ message: "Chart not found." }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            }));
        }

        const chart = result[0];

        // Base64 encode the description
        const encodedDescription = Buffer.from(chart.description || "").toString('base64');

        const chartWithEncoded = {
            ...chart,
            description: encodedDescription,
        };

        return withCors(new Response(JSON.stringify(chartWithEncoded), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));

    } catch (error) {
        console.error("Error fetching chart:", error);
        return withCors(new Response(JSON.stringify({ message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        }));
    }
}
