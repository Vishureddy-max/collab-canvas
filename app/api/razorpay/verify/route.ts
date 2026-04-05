import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planType,
      targetId,
      accountType,
    } = body;

    console.log("--- VERIFYING PAYMENT ---");
    console.log("Target ID:", targetId, "| Account:", accountType, "| Plan:", planType);

    // 1. Verify the Razorpay Signature (Security Check)
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      console.error("Missing RAZORPAY_KEY_SECRET");
      return NextResponse.json({ success: false, error: "Server missing secret" }, { status: 500 });
    }

    // Razorpay formula: hmac_sha256(order_id + "|" + payment_id, secret)
    const generated_signature = crypto
      .createHmac("sha256", secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      console.error("❌ SIGNATURE MISMATCH: Payment might be tampered with.");
      return NextResponse.json({ success: false, error: "Invalid Signature" }, { status: 400 });
    }

    console.log("✅ SIGNATURE MATCHED! Upgrading user...");

    // 2. Connect to Supabase to update the database
    // Note: We use the SERVICE ROLE KEY so the server has permission to bypass RLS and update the tables.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 3. Update the correct table based on who bought it
    if (accountType === "individual") {
      // Assuming you have a 'plan' or 'subscription' column in your profiles table
      const { error } = await supabase
        .from("profiles")
        .update({ account_type: "pro" }) // Change this column name to match your database!
        .eq("id", targetId);
        
      if (error) throw error;
    } else {
      // Assuming you want to update the organization status
      const { error } = await supabase
        .from("organizations")
        .update({ plan: "enterprise" }) // Change this column name to match your database!
        .eq("id", targetId);
        
      if (error) throw error;
    }

    console.log("🎉 DATABASE UPDATED SUCCESSFULLY!");
    
    // 4. Tell the frontend it worked so it can redirect to the Success page
    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("❌ VERIFY CRASH:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}