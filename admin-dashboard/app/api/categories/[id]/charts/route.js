import { withCors, handleOptions } from "@/lib/cors";
import db from "@/lib/db";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET(request, { params }) {
    const { id } = await params;
    try {
        const url = new URL(request.url);
        const page = parseInt(url.searchParams.get("page")) || 1;
        const limit = parseInt(url.searchParams.get("limit")) || 10;
        const offset = (page - 1) * limit;
        const search = url.searchParams.get("search") || "";

        const baseCondition = [`catId = ?`];
        const values = [id];

        if (search.trim()) {
            baseCondition.unshift(`title LIKE ?`);
            values.unshift(`%${search}%`);
        }

        const whereClause = baseCondition.length ? `WHERE ${baseCondition.join(' AND ')}` : '';

        const countQuery = `SELECT COUNT(*) as total FROM charts ${whereClause}`;
        const dataQuery = `SELECT * FROM charts ${whereClause} ORDER BY createdAt DESC LIMIT ${limit} OFFSET ${offset}`;

        const countResult = await db.executeQuery({
            query: countQuery,
            values,
        });

        const total = countResult[0]?.total || 0;

        const dataResult = await db.executeQuery({
            query: dataQuery,
            values,
        });

        const encryptedData = dataResult.map(item => ({
            ...item,
            description: item.description
                ? Buffer.from(item.description).toString('base64')
                : null,
        }));

        return withCors(new Response(
            JSON.stringify({ page, limit, total, search, data: encryptedData }),
            { status: 200, headers: { "Content-Type": "application/json" } }
        ));

    } catch (error) {
        console.error("Error fetching charts:", error);
        return withCors(new Response(
            JSON.stringify({
                message: "Internal Server Error",
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        ));
    }
}
