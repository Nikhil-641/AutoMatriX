import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await db.user.findUnique({
    where: { clerkId },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
    const url = new URL(req.url)
    const zapId = url.searchParams.get("zapId")

    if (!zapId) {
    return  NextResponse.json({error: "not a valid editor url"}, {status: 404})
    }

    const zap = await db.zap.findUnique({
        where: {id: zapId},
        include: {trigger: {include: {type: true}}, actions: {include: {type: true}}}
    })
    if (!zap) 
        return NextResponse.json({error: "Zap not found in DB"}, { status: 500} )
  

    return NextResponse.json({actions: zap.actions, trigger: zap.trigger}, {status: 200})
}