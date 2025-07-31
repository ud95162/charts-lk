import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET(request) {
    try {
        const url = new URL(request.url);
        const page = parseInt(url.searchParams.get("page")) || 1;
        const limit = parseInt(url.searchParams.get("limit")) || 10;
        const offset = (page - 1) * limit;
        const search = url.searchParams.get("search") || "";

        let countQuery = `SELECT COUNT(*) as total FROM charts`;
        let dataQuery = `SELECT charts.catId,charts.id,charts.description,charts.title,charts.smallDescription,charts.imageURL,charts.thumbURL,charts.createdAt,charts.category, categories.slug FROM charts left join categories on charts.catId= categories.id`;
        const countValues = [];
        const dataValues = [];

        if (search.trim()) {
            countQuery += ` WHERE charts.title LIKE ?`;
            dataQuery += ` WHERE charts.title LIKE ?`;
            countValues.push(`%${search}%`);
            dataValues.push(`%${search}%`);
        }

        // DESCENDING order
        dataQuery += ` ORDER BY charts.createdAt DESC LIMIT ${limit} OFFSET ${offset}`;

        const countResult = await db.executeQuery({
            query: countQuery,
            values: countValues,
        });

        const total = countResult[0]?.total || 0;

        const dataResult = await db.executeQuery({
            query: dataQuery,
            values: dataValues,
        });

        // 🔐 Encrypt description
        const encryptedData = dataResult.map(item => ({
            ...item,
            description: item.description ? Buffer.from(item.description).toString('base64') : null,
        }));

        return withCors(new Response(
            JSON.stringify({
                page,
                limit,
                total,
                search,
                data: encryptedData,
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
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
