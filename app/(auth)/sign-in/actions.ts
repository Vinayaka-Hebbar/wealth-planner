"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";

export async function devSignInAction(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Dev sign-in is disabled in production");
  }

  const DEMO_EMAIL = "demo@investment-planner.local";

  let existingUser = await db.query.user.findFirst({
    where: eq(user.email, DEMO_EMAIL),
  });

  if (!existingUser) {
    const [created] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: "Demo User",
        email: DEMO_EMAIL,
        emailVerified: true,
      })
      .returning();
    existingUser = created;
  }

  await auth.api.impersonateUser({
    body: {
      userId: existingUser.id,
    },
    headers: await headers(),
  });

  redirect("/");
}
