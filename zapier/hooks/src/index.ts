import express from "express"
import {PrismaClient} from '@prisma/client'

const client = new PrismaClient()

const app = express();

app.use(express.json());
// zapier webhook api format
// secret logic - so that not anyone can hit it with some data

app.post("/hooks/catch/:userId/:zapId", async (req: any, res: any) => {
    const userId = req.params.userId;
    const zapId = req.params.zapId;
    const headers = req.headers;
    const body = req.body;
    const isGithub = Boolean(headers["x-github-event"])
    const isNotion = Boolean(headers["x-notion-signature"])

    if (!isGithub && !isNotion) {
        console.log("❌ Blocked unknown webhook source:", headers)
        return res.status(403).json({ error: "Forbidden" })
    }

    console.log("Webhook Source:", isGithub ? "GitHub" : "Notion")
    console.log("Body:", body)


    const zap = await client.zap.findUnique({
        where: {id: zapId}
    })
    if(!zap?.isPublished){
        console.log("Zap is OFF")
        return res.status(200).json({message: "Zap is not ON"})
    }
    //when the trigger happens => zap Runs, atomically put the zap to run in the zapRun Table and the zapRunOutbox  
    let metadata: any = {};
    if(isGithub) metadata = JSON.parse(body.comment.body);
    else if(isNotion) metadata = body;

    try{
        await client.$transaction(async tx => {
            const run =  await tx.zapRun.create({
                data: {
                    zapId: zapId,
                    metadata: metadata
                }
            })
            await tx.zapRunOutbox.create({
                data: {
                    zapRunId: run.id
                }
            })
            res.status(200).json({success: "Zap actions ready for execution now"})
        })
    }
    catch(err){
        res.status(500).json({error: "Failed to record Zap run"})
    }

    // store in db a new trigger
    // push it onto a queue (kafka/redis)
})

app.listen(5000, () => console.log("server started at 5000"))