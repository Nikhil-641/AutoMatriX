import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Getting the zaps for the current Clerk authenticated user
export async function GET() {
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

  const zaps = await db.zap.findMany({
    where: { userId: user.id },
    include: {
      trigger: { include: { type: true } },
      actions: { include: { type: true } },
    },
    orderBy:{createdAt: "asc"}
  });

  return NextResponse.json(zaps);
}

export async function POST(req: Request) {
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

  const body = await req.json();
  const { name, description, trigger_id } = body;

  try {
    const result = await db.$transaction(async (tx) => {
      const zap = await tx.zap.create({
        data: {
          name,
          description,
          userId: user.id,
        },
      });

      const trigger = await tx.trigger.create({
        data: {
          zapId: zap.id,
          typeId: trigger_id,
        },
      });

      return { zap, trigger };
    });

    return NextResponse.json(result, {
      status: 200,
    });
  } catch (error) {
    console.error("Error updating database:", error);
    return new NextResponse("Error creating zap in database", { status: 500 });
  }
}


export async function PUT(req: Request){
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

  const {zapId, isPublished} = await req.json();
  try{
  const zap = await db.zap.update({
    where: {id: zapId},
    data: {
      isPublished: isPublished
    }
  })
  return NextResponse.json(zap, {status: 200})
  } catch(err){
    return NextResponse.json(err, {status: 500})
  }
}
