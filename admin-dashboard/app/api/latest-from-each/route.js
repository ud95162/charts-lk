import { handleOptions, withCors } from "@/lib/cors";
import db from "@/lib/db";

export async function OPTIONS() {
    return handleOptions();
}

export async function GET() {
    try {
        const categories = await db.executeQuery({
            query: `SELECT id FROM categories`,
            values: []
        });

        const charts = [];

        for (const category of categories) {
            const chartsInCategory = await db.executeQuery({
                query: `SELECT charts.catId,charts.id,charts.description,charts.title,charts.smallDescription,charts.imageURL,charts.thumbURL,charts.createdAt,charts.category, categories.slug FROM charts left join categories on charts.catId= categories.id  WHERE charts.catId = ? ORDER BY charts.createdAt DESC LIMIT 1`,
                values: [category.id]
            });

            if (chartsInCategory.length > 0) {
                const chart = chartsInCategory[0];

                // Base64 encode the description
                const encodedDescription = Buffer.from(chart.description || "").toString('base64');

                const chartWithEncoded = {
                    ...chart,
                    description: encodedDescription,
                };

                charts.push(chartWithEncoded);
            }
        }

        return withCors(
            new Response(JSON.stringify(charts), {
                headers: {
                    "Content-Type": "application/json"
                }
            })
        );
    } catch (error) {
        console.error("Error fetching latest charts by category:", error);
        return withCors(
            new Response(JSON.stringify({ error: "Internal Server Error" }), {
                status: 500,
                headers: {
                    "Content-Type": "application/json"
                }
            })
        );
    }
}