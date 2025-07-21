//api/charts/route.js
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
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        const {
            catId,
            category,
            title,
            smallDescription,
            description,
            isPremium,
            imageURL,
            thumbURL
        } = await request.json();

        if (!catId || !title) {
            return new Response(JSON.stringify({ message: "catId and title are required." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const result = await db.executeQuery({
            query: `
                INSERT INTO charts
                    (catId, category, title, smallDescription, description, isPremium, imageURL, thumbURL)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            values: [
                catId,
                category || null,
                title,
                smallDescription || null,
                description || null,
                isPremium ?? false,
                imageURL || null,
                thumbURL || null
            ]
        });

        return new Response(JSON.stringify({ message: "Chart created successfully", result }), {
            status: 201,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error creating chart:", error);
        return new Response(JSON.stringify({ message: error.message || "Internal Server Error" }), {
            status: 401,
            headers: { "Content-Type": "application/json" }
        });
    }
}


export async function GET(request) {
    try {
        const url = new URL(request.url);
        const page = parseInt(url.searchParams.get("page")) || 1;
        const limit = parseInt(url.searchParams.get("limit")) || 10;
        const offset = (page - 1) * limit;
        const search = url.searchParams.get("search") || "";

        // Queries
        let countQuery = `SELECT COUNT(*) as total FROM charts`;
        let dataQuery = `SELECT * FROM charts`;
        const countValues = [];
        const dataValues = [];

        // If search is present
        if (search.trim()) {
            countQuery += ` WHERE title LIKE ?`;
            dataQuery += ` WHERE title LIKE ?`;
            countValues.push(`%${search}%`);
            dataValues.push(`%${search}%`);
        }

        // MySQL doesn't support placeholders for LIMIT and OFFSET in prepared statements
        dataQuery += ` ORDER BY createdAt DESC LIMIT ${limit} OFFSET ${offset}`;
        // Don't push limit and offset to dataValues since we're using string interpolation

        // Debug logs
        console.debug("[DEBUG] Count Query:", countQuery);
        console.debug("[DEBUG] Count Values:", countValues);
        console.debug("[DEBUG] Data Query:", dataQuery);
        console.debug("[DEBUG] Data Values:", dataValues);
        console.debug("[DEBUG] Data Values Types:", dataValues.map(v => typeof v));

        // Count
        const countResult = await db.executeQuery({
            query: countQuery,
            values: countValues,
        });
        const total = countResult[0]?.total || 0;

        // Data
        const dataResult = await db.executeQuery({
            query: dataQuery,
            values: dataValues,
        });

        return withCors(new Response(
            JSON.stringify({
                page,
                limit,
                total,
                search,
                data: dataResult,
            }),
            {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }
        ));

    } catch (error) {
        console.error("Error fetching charts:", error);
        console.error("Stack trace:", error.stack);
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