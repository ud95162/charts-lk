import db from "@/lib/db";
import { handleOptions, withCors } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

export async function PUT(request, { params }) {
    const { id } = params;
    console.log("🔧 PUT /api/users/:id/cancel-subscription - Request received");
    console.log("🆔 User ID:", id);

    try {
        // First, fetch the user to get current subscription details
        const userResult = await db.executeQuery({
            query: `SELECT * FROM user WHERE id = ?`,
            values: [id],
        });

        console.log("📥 User query result:", userResult);

        if (userResult.length === 0) {
            console.warn("❗User not found for ID:", id);
            return withCors(
                new Response(JSON.stringify({ error: "User not found" }), {
                    status: 404,
                    headers: { "Content-Type": "application/json" },
                })
            );
        }

        const user = userResult[0];
        console.log("👤 Current user data:", {
            id: user.id,
            email: user.email,
            subscribed: user.subscribed,
            subsPlan: user.subsPlan,
            renewAt: user.renewAt,
            cancelled: user.cancelled
        });

        // Update the user's subscription status
        const currentDate = new Date().toISOString();
        const cancelAtDate = user.renewAt || currentDate; // Use renewAt if available, otherwise current date

        const updateResult = await db.executeQuery({
            query: `UPDATE user SET 
                cancelAt = ?, 
                cancelled = 1, 
                updatedAt = CURRENT_TIMESTAMP
                WHERE id = ?`,
            values: [cancelAtDate, id],
        });

        console.log("✅ Database update result:", updateResult);

        // Verify the update was successful
        if (updateResult.affectedRows === 0) {
            console.error("❌ No rows were updated");
            return withCors(
                new Response(JSON.stringify({ error: "Failed to update user subscription" }), {
                    status: 500,
                    headers: { "Content-Type": "application/json" },
                })
            );
        }

        console.log("✅ Successfully updated user subscription cancellation");

        return withCors(
            new Response(JSON.stringify({
                message: "Subscription cancelled successfully",
                cancelAt: cancelAtDate,
                cancelled: true
            }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            })
        );

    } catch (error) {
        console.error("❌ Error updating subscription cancellation:", error);
        return withCors(
            new Response(JSON.stringify({
                error: "Internal server error",
                details: error.message
            }), {
                status: 500,
                headers: { "Content-Type": "application/json" },
            })
        );
    }
}