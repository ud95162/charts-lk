import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET(request) {
    try {
        const url = new URL(request.url);
        const search = url.searchParams.get("search")?.trim();

        let dataQuery = `SELECT * FROM categories`;
        const dataValues = [];

        if (search) {
            dataQuery += ` WHERE name LIKE ?`;
            dataValues.push(`%${search}%`);
        }

        dataQuery += ` ORDER BY category_order ASC`;

        console.log("[DEBUG] Data Query:", dataQuery);
        console.log("[DEBUG] Data Values:", dataValues);

        // Run query
        const dataResult = await db.executeQuery({
            query: dataQuery,
            values: dataValues,
        });

        return withCors(
            new Response(
                JSON.stringify({
                    search,
                    total: dataResult.length,
                    data: dataResult,
                }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            )
        );
    } catch (error) {
        console.error("Error fetching categories:", error);
        return withCors(
            new Response(
                JSON.stringify({ message: "Internal Server Error" }),
                {
                    status: 500,
                    headers: { "Content-Type": "application/json" },
                }
            )
        );
    }
}
