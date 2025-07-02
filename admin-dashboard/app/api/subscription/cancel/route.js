import { NextResponse } from "next/server";
import { withCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
    return handleOptions();
}

const PAYHERE_OAUTH_URL = process.env.SANDBOX === "true"
    ? "https://sandbox.payhere.lk/merchant/v1/oauth/token"
    : "https://www.payhere.lk/merchant/v1/oauth/token";

const PAYHERE_CANCEL_URL = process.env.SANDBOX === "true"
    ? "https://sandbox.payhere.lk/merchant/v1/subscription/cancel"
    : "https://www.payhere.lk/merchant/v1/subscription/cancel";

async function getAccessToken() {
    const appId = process.env.PAYHERE_APP_ID;
    const appSecret = process.env.PAYHERE_APP_SECRET;

    console.log("getAccessToken: Starting token fetch");
    console.log("getAccessToken: PAYHERE_MERCHANT_ID present?", !!appId);
    console.log("getAccessToken: PAYHERE_MERCHANT_SECRET present?", !!appSecret);

    if (!appId || !appSecret) {
        throw new Error("Missing PAYHERE_APP_ID or PAYHERE_APP_SECRET in env");
    }

    const basicAuth = Buffer.from(`${appId}:${appSecret}`).toString("base64");

    const res = await fetch(PAYHERE_OAUTH_URL, {
        method: "POST",
        headers: {
            Authorization: `Basic ${basicAuth}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            grant_type: "client_credentials",
        }),
    });

    console.log("getAccessToken: OAuth response status:", res.status);

    if (!res.ok) {
        const errText = await res.text();
        console.error("getAccessToken: Failed response text:", errText);
        throw new Error(`Failed to get access token: ${errText}`);
    }

    const data = await res.json();
    console.log("getAccessToken: Access token received");
    return data.access_token;
}

export async function POST(request) {
    try {
        console.log("POST: Request received");

        const { subscription_id } = await request.json();
        console.log("POST: subscription_id received:", subscription_id);

        if (!subscription_id) {
            console.warn("POST: subscription_id missing in request");
            return withCors(NextResponse.json(
                { error: "subscription_id is required" },
                { status: 400 }
            ));
        }

        const accessToken = await getAccessToken();
        console.log("POST: Access token acquired");

        const cancelRes = await fetch(PAYHERE_CANCEL_URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ subscription_id }),
        });

        console.log("POST: Cancel subscription response status:", cancelRes.status);

        const cancelData = await cancelRes.json();
        console.log("POST: Cancel subscription response data:", cancelData);

        if (!cancelRes.ok || cancelData.status !== 1) {
            console.error("POST: Cancel subscription failed:", cancelData.msg);
            return withCors(NextResponse.json(
                { error: cancelData.msg || "Failed to cancel subscription" },
                { status: 400 }
            ));
        }
        console.log("POST: Subscription cancelled successfully");
        return withCors(NextResponse.json({ message: cancelData.msg || "Subscription cancelled" }));
    } catch (error) {
        console.error("POST: Cancel subscription error:", error);
        return withCors(NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 }));
    }
}
