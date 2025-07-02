import { handleOptions, withCors } from "@/lib/cors";
import crypto from 'crypto';

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        console.log("📥 Received subscription create-again request");

        const body = await request.json();
        console.log("📦 Request body:", body);

        const {
            firstName,
            lastName,
            phoneNumber,
            address,
            city,
            country,
            email,
            subscriptionPlan,
            id
        } = body;

        // Validation
        if (!firstName || !lastName || !phoneNumber || !address || !city || !country || !subscriptionPlan) {
            console.warn("❗ Missing required fields");
            return withCors(new Response(
                JSON.stringify({ success: false, message: 'Missing required fields' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            ));
        }

        if (!subscriptionPlan.plan || !subscriptionPlan.amount) {
            console.warn("❗ Invalid subscription plan data");
            return withCors(new Response(
                JSON.stringify({ success: false, message: 'Invalid subscription plan data' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            ));
        }

        console.log("✅ All required fields present");

        const MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID || "1231010";
        const MERCHANT_SECRET = process.env.PAYHERE_MERCHANT_SECRET || "your_merchant_secret";
        const SANDBOX = process.env.SANDBOX;
        const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL;
        const url = process.env.NEXT_PUBLIC_BASE_URL;

        console.log("🔐 Loaded PayHere credentials");
        console.log("🟢 ENV", { SANDBOX, BASE_URL, url });

        const orderId = `SUBS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const formattedAmount = parseFloat(subscriptionPlan.amount).toFixed(2);

        console.log("🆔 Generated order ID:", orderId);
        console.log("💰 Formatted amount:", formattedAmount);

        const custom1 = {
            email: email,
            subscriptionPlan: subscriptionPlan.plan,
            amount: parseFloat(subscriptionPlan.amount),
        };

        console.log("📤 custom_1 payload:", custom1);

        const paymentData = {
            sandbox: SANDBOX,
            merchant_id: MERCHANT_ID,
            return_url: `${BASE_URL}/`,
            cancel_url: `${BASE_URL}/profile/${id}`,
            notify_url: `${url}/api/payhere/update/notify`,

            first_name: firstName,
            last_name: lastName,
            email: email,
            phone: phoneNumber,
            address: address,
            city: city,
            country: country,

            order_id: orderId,
            items: `${subscriptionPlan.plan.charAt(0).toUpperCase() + subscriptionPlan.plan.slice(1)} Subscription`,
            currency: "LKR",
            amount: formattedAmount,

            recurrence: getRecurrenceType(subscriptionPlan.plan),
            duration: "Forever",
            startup_fee: "0.00",
            custom_1: JSON.stringify(custom1),
        };

        console.log("📝 Constructed paymentData (before hash):", paymentData);

        paymentData.hash = generatePayHereHash(paymentData, MERCHANT_SECRET);

        console.log("✅ Final paymentData with hash:", paymentData);

        return withCors(new Response(
            JSON.stringify({
                success: true,
                paymentData: paymentData,
                orderId: orderId,
                message: 'Payment data prepared successfully'
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        ));

    } catch (error) {
        console.error('❌ Subscription creation error:', error);
        return withCors(new Response(
            JSON.stringify({ success: false, message: 'Internal server error' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        ));
    }
}

// Helper functions
function getRecurrenceType(plan) {
    const recurrenceMap = {
        'weekly': '1 Week',
        'monthly': '1 Month',
        'quarterly': '3 Month',
        'yearly': '1 Year'
    };
    return recurrenceMap[plan] || '1 Month';
}

function generatePayHereHash(paymentData, merchantSecret) {
    const { merchant_id, order_id, amount, currency } = paymentData;
    const merchantSecretHash = crypto
        .createHash('md5')
        .update(merchantSecret)
        .digest('hex')
        .toUpperCase();

    const hashString = `${merchant_id}${order_id}${amount}${currency}${merchantSecretHash}`;

    const hash = crypto
        .createHash('md5')
        .update(hashString)
        .digest('hex')
        .toUpperCase();

    console.log('🔒 Hash generation:', {
        hashString: hashString.replace(merchantSecretHash, '[SECRET_HASH]'),
        hash
    });

    return hash;
}
