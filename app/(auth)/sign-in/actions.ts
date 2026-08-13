"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { seedDemoUserData } from "@/lib/db/seed-demo-user";

export async function devSignInAction(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Dev sign-in is disabled in production");
  }

  const DEMO_EMAIL = "demo@investment-planner.local";
  const DEMO_PASSWORD = "DemoUserPassword123!";

  let existingUser = await db.query.user.findFirst({
    where: eq(user.email, DEMO_EMAIL),
  });

  const reqHeaders = await headers();

  if (existingUser) {
    try {
      await auth.api.signInEmail({
        body: {
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
        },
        headers: reqHeaders,
      });
      await seedDemoUserData(existingUser.id);
      redirect("/");
    } catch {
      await db.delete(user).where(eq(user.id, existingUser.id));
      existingUser = undefined;
    }
  }

  await auth.api.signUpEmail({
    body: {
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      name: "Demo User",
    },
    headers: reqHeaders,
  });

  const newUser = await db.query.user.findFirst({
    where: eq(user.email, DEMO_EMAIL),
  });
  if (newUser) {
    await seedDemoUserData(newUser.id);
  }

  redirect("/");
}
