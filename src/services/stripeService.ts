
import { supabase } from "@/integrations/supabase/client";
import { loadStripe } from "@stripe/stripe-js";

// Replace with your publishable key
const stripePromise = loadStripe("pk_test_YOUR_PUBLISHABLE_KEY");

export async function getCustomer() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const { data, error } = await supabase.functions.invoke("stripe", {
      body: { action: "getCustomer", userId: user.id },
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error getting customer:", error);
    throw error;
  }
}

export async function getSubscription() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const { data, error } = await supabase.functions.invoke("stripe", {
      body: { action: "getSubscription", userId: user.id },
    });

    if (error) throw error;
    return data.subscription;
  } catch (error) {
    console.error("Error getting subscription:", error);
    throw error;
  }
}

export async function createCheckoutSession(priceId: string, successUrl: string, cancelUrl: string) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const { data, error } = await supabase.functions.invoke("stripe", {
      body: {
        action: "createCheckoutSession",
        userId: user.id,
        priceId,
        successUrl,
        cancelUrl
      },
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error creating checkout session:", error);
    throw error;
  }
}

export async function createCustomerPortalSession(returnUrl: string) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const { data, error } = await supabase.functions.invoke("stripe", {
      body: {
        action: "createPortalSession",
        userId: user.id,
        returnUrl
      },
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error creating portal session:", error);
    throw error;
  }
}

export async function reportCallUsage(callId: string, callLength: number) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("User not authenticated");

    const { data, error } = await supabase.functions.invoke("stripe", {
      body: {
        action: "reportUsage",
        userId: user.id,
        callId,
        callLength
      },
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error reporting usage:", error);
    throw error;
  }
}
