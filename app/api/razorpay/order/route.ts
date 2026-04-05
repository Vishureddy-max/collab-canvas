import Razorpay from "razorpay";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, receipt } = body;

    // DEBUG LOGS - Check your terminal after clicking 'Upgrade'
    console.log("--- RAZORPAY DEBUG START ---");
    console.log("ID:", process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
    console.log("SECRET EXISTS:", !!process.env.RAZORPAY_KEY_SECRET);
    console.log("AMOUNT RECEIVED:", amount);

    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: "API Keys are missing in .env.local" }, { status: 500 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Ensure the receipt is NEVER more than 40 characters
    const safeReceipt = (receipt || `rcpt_${Date.now()}`).substring(0, 40);

    const options = {
      amount: Math.round(Number(amount) * 100), 
      currency: "INR",
      receipt: safeReceipt,
    };

    const order = await razorpay.orders.create(options);
    console.log("ORDER CREATED:", order.id);
    return NextResponse.json(order);

  } catch (error: any) {
    console.error("--- RAZORPAY ERROR ---");
    console.error(error); // This prints the EXACT reason (e.g. "Invalid Key")
    return NextResponse.json({ error: error.message || "Order failed" }, { status: 500 });
  }
}