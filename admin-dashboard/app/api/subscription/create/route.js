///api/subscription/create
import {handleOptions, withCors} from "@/lib/cors";
import crypto from 'crypto';
import bcrypt from "bcrypt";
import db from "@/lib/db";

export async function OPTIONS() {
    return handleOptions();
}

export async function POST(request) {
    try {
        const body = await request.json();

        const {
            firstName,
            lastName,
            phoneNumber,
            companyName,
            address,
            city,
            country,
            countryCode,
            email = "customer@example.com",
            subscriptionPlan,
            password
        } = body;

        const userRef = crypto.randomUUID();

        const hashedPassword = await bcrypt.hash(password, 10); // hash password

        // Validation
        if (!firstName || !lastName || !phoneNumber || !address || !city || !country || !subscriptionPlan) {
            return withCors(new Response(
                JSON.stringify({success: false, message: 'Missing required fields'}),
                {status: 400, headers: {'Content-Type': 'application/json'}}
            ));
        }

        if (!subscriptionPlan.plan || !subscriptionPlan.amount) {
            return withCors(new Response(
                JSON.stringify({success: false, message: 'Invalid subscription plan data'}),
                {status: 400, headers: {'Content-Type': 'application/json'}}
            ));
        }

        await db.executeQuery({
            query: `
                INSERT INTO pending_users (user_ref,
                                           email,
                                           password_hash,
                                           first_name,
                                           last_name,
                                           phone_number,
                                           company_name,
                                           address,
                                           city,
                                           country,
                                           subscription_plan,
                                           amount)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            values: [
                userRef,
                email,
                hashedPassword,
                firstName,
                lastName,
                phoneNumber,
                companyName || null,
                address,
                city,
                country,
                subscriptionPlan.plan,
                parseFloat(subscriptionPlan.amount)
            ]
        });

        const MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID || "1231010";
        const MERCHANT_SECRET = process.env.PAYHERE_MERCHANT_SECRET || "your_merchant_secret";
        const SANDBOX = process.env.SANDBOX;
        const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL;
        const url = process.env.NEXT_PUBLIC_BASE_URL;

        const orderId = `SUBS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const formattedAmount = parseFloat(subscriptionPlan.amount).toFixed(2);

        const paymentData = {
            sandbox: SANDBOX,
            merchant_id: MERCHANT_ID,
            return_url: `${BASE_URL}/`,
            cancel_url: `${BASE_URL}/create-account`,
            notify_url: `${url}/api/payhere/notify`,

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
            custom_1: userRef
        };

        paymentData.hash = generatePayHereHash(paymentData, MERCHANT_SECRET);

        return withCors(new Response(
            JSON.stringify({
                success: true,
                paymentData: paymentData,
                orderId: orderId,
                message: 'Payment data prepared successfully'
            }),
            {status: 200, headers: {'Content-Type': 'application/json'}}
        ));

    } catch (error) {
        console.error('Subscription creation error:', error);
        return withCors(new Response(
            JSON.stringify({success: false, message: 'Internal server error'}),
            {status: 500, headers: {'Content-Type': 'application/json'}}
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
    const {merchant_id, order_id, amount, currency} = paymentData;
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

    console.log('Hash generation:', {
        hashString: hashString.replace(merchantSecretHash, '[SECRET_HASH]'),
        hash
    });

    return hash;
}
