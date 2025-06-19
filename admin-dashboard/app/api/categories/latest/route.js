import { NextResponse } from "next/server";
import db from "/lib/db";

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
            return NextResponse.json({ message: "No categories found" }, { status: 404 });
        }

        return NextResponse.json(result[0], { status: 200 });

    } catch (error) {
        console.error("Error fetching latest category:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
