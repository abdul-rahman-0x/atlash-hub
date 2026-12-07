import { auth } from "@/lib/auth";
import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { isAdmin } from "./admin-config";
import { redirect } from "next/navigation";

/**
 * Centralized authorization helper used by every protected
 * server action and admin route.
 *
 * Authentication -> Better Auth
 * Authorization  -> Direct PostgreSQL user check + Admin allowlist
 */
export async function verifyAdmin() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user?.id) {
        redirect("/sign-in?callbackUrl=/admin");
    }

    const [dbUser] = await db
        .select({ id: user.id, email: user.email })
        .from(user)
        .where(eq(user.id, session.user.id))
        .limit(1);

    if (!dbUser || !isAdmin(dbUser.email)) {
        redirect("/");
    }

    return session;
}
