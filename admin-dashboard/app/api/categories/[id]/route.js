import {getUserFromRequest} from "@/lib/utils/auth";
import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function DELETE(request, { params }) {
    const { id } = params;

    try {
        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 1. Get the category_order of the category to be deleted
        const [row] = await db.executeQuery({
            query: `SELECT category_order FROM categories WHERE id = ?`,
            values: [id]
        });

        if (!row) {
            return new Response(JSON.stringify({ message: "Category not found." }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            });
        }

        const deletedOrder = row.category_order;

        // 2. Delete the category
        await db.executeQuery({
            query: `DELETE FROM categories WHERE id = ?`,
            values: [id]
        });

        // 3. Shift all categories below the deleted one
        await db.executeQuery({
            query: `
                UPDATE categories 
                SET category_order = category_order - 1 
                WHERE category_order > ?
            `,
            values: [deletedOrder]
        });

        return new Response(JSON.stringify({ message: "Category deleted and order adjusted." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error deleting category:", error);
        return new Response(JSON.stringify({ message: error.message || "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}

export async function PUT(request, { params }) {
    const { id } = params;

    try {
        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        const { name, category_order, active } = await request.json();

        if (!name) {
            return new Response(JSON.stringify({ message: "Missing required 'name' field." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // Generate slug
        const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '');

        // Get current order and max order
        const [currentRow] = await db.executeQuery({
            query: `SELECT category_order FROM categories WHERE id = ?`,
            values: [id]
        });

        const currentOrder = currentRow?.category_order;

        const [maxOrderRow] = await db.executeQuery({
            query: `SELECT MAX(category_order) as maxOrder FROM categories`,
            values: []
        });

        const maxOrder = maxOrderRow?.maxOrder || 1;

        let newOrder = category_order;

        if (isNaN(newOrder) || newOrder < 1) {
            newOrder = currentOrder;
        } else if (newOrder > maxOrder) {
            newOrder = maxOrder;
        }

        // Shift orders if changed
        if (newOrder !== currentOrder) {
            if (newOrder < currentOrder) {
                // Shift down between newOrder and currentOrder
                await db.executeQuery({
                    query: `
                        UPDATE categories
                        SET category_order = category_order + 1
                        WHERE category_order >= ? AND category_order < ? AND id != ?
                    `,
                    values: [newOrder, currentOrder, id]
                });
            } else {
                // Shift up between currentOrder and newOrder
                await db.executeQuery({
                    query: `
                        UPDATE categories
                        SET category_order = category_order - 1
                        WHERE category_order <= ? AND category_order > ? AND id != ?
                    `,
                    values: [newOrder, currentOrder, id]
                });
            }
        }

        // Final update
        const result = await db.executeQuery({
            query: `
                UPDATE categories
                SET name = ?, slug = ?, category_order = ?, active = ?, updatedAt = CURRENT_TIMESTAMP
                WHERE id = ?
            `,
            values: [name, slug, newOrder, active ?? true, id]
        });

        return new Response(JSON.stringify({ message: "Category updated successfully", result }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error updating category:", error);
        return new Response(JSON.stringify({ message: error.message || "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}

export async function GET(request, { params }) {
    const {id} = await params;

    try {
        const result = await db.executeQuery({
            query: `SELECT * FROM categories WHERE id = ?`,
            values: [id],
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
