import db from "@/lib/db";
import {handleOptions, withCors} from "@/lib/cors";


export async function OPTIONS() {
    return handleOptions();
}

export async function GET(request, { params }) {
    const {slug} = await params;

    try {
        const result = await db.executeQuery({
            query: `SELECT * FROM categories WHERE slug = ?`,
            values: [slug],
        });

        if (result.length === 0) {
            return withCors(new Response(JSON.stringify({ message: "Category not found." }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            }));
        }

        return withCors(new Response(JSON.stringify(result[0]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        }));
    } catch (error) {
        console.error("Error fetching category:", error);
        return withCors(new Response(
            JSON.stringify({ message: "Internal Server Error" }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        ));
    }
}
