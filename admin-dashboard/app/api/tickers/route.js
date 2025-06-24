import {getUserFromRequest} from "@/lib/utils/auth";
import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const user = await getUserFromRequest(request);
        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), { status: 403, headers: { "Content-Type": "application/json" } });
        }

        const { label, value } = await request.json();

        if (!label || !value) {
            return new Response(JSON.stringify({ message: "Label and value are required." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const result = await db.executeQuery({
            query: `INSERT INTO tickers (label, value) VALUES (?, ?)`,
            values: [label, value]
        });

        return new Response(JSON.stringify({ message: "Ticker created successfully", id: result.insertId }), {
            status: 201,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error creating ticker:", error);
        return new Response(JSON.stringify({ message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}

export async function GET() {
    try {
        const result = await db.executeQuery({
            query: `SELECT * FROM tickers ORDER BY createdAt DESC `,
            values: []
        });

        return withCors(new Response(JSON.stringify(result), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));

    } catch (error) {
        console.error("Error fetching tickers:", error);
        return withCors(new Response(JSON.stringify({ message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        }));
    }
}