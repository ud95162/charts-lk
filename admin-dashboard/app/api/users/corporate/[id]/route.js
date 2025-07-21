import db from "@/lib/db";
import { getUserFromRequest } from "@/lib/utils/auth";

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

        const { status } = await request.json(); // ✅ Await this

        const userResult = await db.executeQuery({
            query: `SELECT * FROM user WHERE id = ? AND type = 'corporate'`,
            values: [id]
        });

        if (userResult.length === 0) {
            return new Response(JSON.stringify({ message: "User not found." }), {
                status: 404,
                headers: { "Content-Type": "application/json" }
            });
        }

        const subscribed = status === 'active';

        await db.executeQuery({
            query: `UPDATE user SET subscribed = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND type = 'corporate'`,
            values: [subscribed, id]
        });

        return new Response(JSON.stringify({ message: "User status updated successfully." }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        console.error("Error updating user:", error);
        return new Response(JSON.stringify({ message: "Internal server error." }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
