import fetch from 'node-fetch';
import db from "@/lib/db";

export async function POST() {
    try {
        const response = await fetch("https://api-charts.web.app/charts/all/0/20", {
            timeout: 10000 // 10 seconds timeout
        });

        const charts = await response.json();

        if (!Array.isArray(charts)) {
            return new Response(JSON.stringify({ error: "Invalid data format" }), { status: 500 });
        }

        for (const chart of charts) {
            await db.executeQuery({
                query: `INSERT INTO charts (catId, category, title, smallDescription, description, isPremium, imageURL, thumbURL) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                values: [
                    chart.catId || 0,
                    chart.category || '',
                    chart.title || '',
                    chart.smallDescription || '',
                    chart.description || '',
                    chart.isPremium ? 1 : 0,
                    chart.imageURL || null,
                    chart.thumbURL || null
                ]
            });
        }

        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
        console.error("Error inserting charts:", error);
        return new Response(JSON.stringify({ error: "Failed to insert charts" }), { status: 500 });
    }
}
