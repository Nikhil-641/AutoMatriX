import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {db} from "@/lib/db"; 


// Getting the zaps for the current Clerk authenticated user
export async function GET() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const actions = await db.availableAction.findMany()

  return NextResponse.json(actions);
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
    const url = new URL(req.url)
    const zapId = url.searchParams.get("zapId")

    if (!zapId) {
        return  NextResponse.json({error: "not a valid editor url"}, {status: 404})
    }
    const body = await req.json();
    const {name, action_id, metadata } = body;

  try {
     // find max order for this zap
        const lastAction = await db.action.findFirst({
        where: { zapId },
        orderBy: { order: "desc" },
        select: { order: true },
        });

        const nextOrder = lastAction ? lastAction.order + 1 : 1; // start at 1 if none

        // now create the new action with next order
        const action = await db.action.create({
        data: {
            zapId,
            typeId: action_id,
            metadata: metadata ? JSON.parse(metadata) : {},
            order: nextOrder,
        },
        });
   
    return NextResponse.json(action, {
      status: 200,
    });
  } catch (error) {
    console.error("Error updating database:", error);
    return new NextResponse("Error creating action in database", { status: 500 });
  }
}



export async function DELETE(req: Request){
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

  const {actionId} = await req.json();
  try{
    // Deletion should be in Transaction : WIP
    const actionToDelete = await db.action.findUnique({
    where: { id: actionId },
    select: { order: true, zapId: true },
  });

  if (!actionToDelete) throw new Error("Action not found");
    await db.action.delete({
      where: { id: actionId },
    });

    await db.action.updateMany({
    where: {
      zapId: actionToDelete.zapId,
      order: {
        gt: actionToDelete.order, // only actions after the deleted one
      },
    },
    data: {
      order: {
        decrement: 1, // shift left
      },
    },
  });

  return NextResponse.json("success", {status: 200})
  } catch(err){
    return NextResponse.json(err, {status: 500})
  }
}