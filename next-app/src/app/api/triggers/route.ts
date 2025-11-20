import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {db} from "@/lib/db"; 


// Getting the zaps for the current Clerk authenticated user
export async function GET() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const triggers = await db.availableTrigger.findMany()

  return NextResponse.json(triggers);
}
