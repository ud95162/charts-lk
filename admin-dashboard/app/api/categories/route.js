//api/categories/route.js
import db from "@/lib/db";
import {getUserFromRequest} from "@/lib/utils/auth";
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

        const { name, active, category_order } = await request.json();

        if (!name) {
            return new Response(JSON.stringify({ message: "Missing required 'name' field." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // Generate slug
        const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');

        // Get max category_order
        const maxOrderResult = await db.executeQuery({
            query: `SELECT MAX(category_order) as maxOrder FROM categories`,
            values: []
        });
        const maxOrder = maxOrderResult[0]?.maxOrder || 0;

        let finalOrder;

        if (category_order !== undefined && !isNaN(category_order) && category_order <= maxOrder + 1) {
            // If provided order is valid (within the range), shift existing
            await db.executeQuery({
                query: `
                    UPDATE categories
                    SET category_order = category_order + 1
                    WHERE category_order >= ?
                        ORDER BY category_order DESC
                `,
                values: [category_order]
            });
            finalOrder = category_order;
        } else {
            // If no valid category_order provided or it's too high
            finalOrder = maxOrder + 1;
        }

        // Insert the new category
        const result = await db.executeQuery({
            query: `
                INSERT INTO categories (slug, name, category_order, active)
                VALUES (?, ?, ?, ?)
            `,
            values: [slug, name, finalOrder, active ?? true]
        });

        return new Response(JSON.stringify({ message: "Category created successfully", result }), {
            status: 201,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("POST error:", error.message);
        return new Response(JSON.stringify({ message: error.message }), {
            status: 500,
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
        const search = url.searchParams.get("search")?.trim();

        let countQuery = `SELECT COUNT(*) as total FROM categories`;
        let dataQuery = `SELECT * FROM categories`;
        const countValues = [];
        const dataValues = [];

        if (search) {
            countQuery += ` WHERE name LIKE ?`;
            dataQuery += ` WHERE name LIKE ?`;
            countValues.push(`%${search}%`);
            dataValues.push(`%${search}%`);
        }

        // Inject limit and offset directly into query (not as ? values)
        dataQuery += ` ORDER BY category_order ASC LIMIT ${limit} OFFSET ${offset}`;

        console.log("[DEBUG] Count Query:", countQuery);
        console.log("[DEBUG] Count Values:", countValues);
        console.log("[DEBUG] Data Query:", dataQuery);
        console.log("[DEBUG] Data Values:", dataValues);

        // Run count query
        const countResult = await db.executeQuery({
            query: countQuery,
            values: countValues,
        });

        const total = countResult[0]?.total || 0;

        // Run data query
        const dataResult = await db.executeQuery({
            query: dataQuery,
            values: dataValues,
        });

        return withCors( new Response(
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
        console.error("Error fetching categories:", error);
        return withCors(new Response(
            JSON.stringify({ message: "Internal Server Error" }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        ));
    }
}
