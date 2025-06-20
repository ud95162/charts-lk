import {getUserFromRequest} from "@/lib/utils/auth";
import db from "@/lib/db";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function DELETE(request, { params }) {
    const {id} = await params;

    try {
        const user = await getUserFromRequest(request);

        if (user.role !== 'admin') {
            return new Response(JSON.stringify({ message: "Access denied. Admins only." }), {
                status: 403,
                headers: { "Content-Type": "application/json" }
            });
        }

        await db.executeQuery({
            query: `DELETE FROM charts WHERE id = ?`,
            values: [id]
        });

        return new Response(JSON.stringify({ message: "Chart deleted successfully." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error deleting chart:", error);
        return new Response(JSON.stringify({ message: error.message || "Internal Server Error" }), {
            status: 401,
            headers: { "Content-Type": "application/json" }
        });
    }
}

export async function PUT(request, { params }) {
    const {id} = await params;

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

        await db.executeQuery({
            query: `
                UPDATE charts
                SET catId = ?, category = ?, title = ?, smallDescription = ?, description = ?, isPremium = ?, imageURL = ?, thumbURL = ?, updatedAt = CURRENT_TIMESTAMP
                WHERE id = ?
            `,
            values: [catId, category, title, smallDescription, description, isPremium, imageURL, thumbURL, id]
        });

        return new Response(JSON.stringify({ message: "Chart updated successfully." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error updating chart:", error);
        return new Response(JSON.stringify({ message: error.message || "Internal Server Error" }), {
            status: 401,
            headers: { "Content-Type": "application/json" }
        });
    }
}

export async function GET(request, { params }) {
    const {id} = await params;

    try {
        const result = await db.executeQuery({
            query: `SELECT * FROM charts WHERE id = ?`,
            values: [id]
        });

        if (result.length === 0) {
            return withCors(new Response(JSON.stringify({ message: "Chart not found." }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            }));
        }

        return withCors(new Response(JSON.stringify(result[0]), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        }));

    } catch (error) {
        console.error("Error fetching chart:", error);
        return withCors(new Response(JSON.stringify({ message: "Internal Server Error" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        }));
    }
}