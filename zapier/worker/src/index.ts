require("dotenv").config()

import {Kafka} from 'kafkajs'
import {PrismaClient} from '@prisma/client'
import { JsonObject, JsonValue } from '@prisma/client/runtime/library'
import { SendEmail } from './email'
import { SendSol } from './solana'

const client = new PrismaClient()
const TOPIC_NAME = "zap-events"

const kafka = new Kafka({
    clientId: "outbox-processor",
    brokers: ["localhost:9092"]
})
async function main(){
        const consumer = kafka.consumer({groupId: "main-worker"})
        await consumer.connect()

        const producer = kafka.producer();  
        await producer.connect();

        await consumer.subscribe({ topics: [TOPIC_NAME], fromBeginning: true });
        await consumer.run({
            autoCommit: false,
            eachMessage: async ({topic, partition, message}) => {
                console.log({
                    partition,
                    offset: message.offset,
                    value: message.value?.toString(),
                });

                if(!message.value?.toString()) return;

                const parsedValue = JSON.parse(message.value?.toString())
                const zapRunId = parsedValue.zapRunId;
                const stage = parsedValue.stage;

                const zapRunDetails = await client.zapRun.findFirst({
                    where: {id: zapRunId},
                    include:{
                        zap: {
                            include: {
                                actions: {
                                    include: {
                                        type: true
                                    }
                                }
                            }
                        }
                    }
                }) 

                const currentAction = zapRunDetails?.zap.actions.find(x => x.order === Number(stage))
                if (!currentAction){
                    console.log("Current Action not found")
                    return;
                }
                
                const zapRunMetadata = zapRunDetails?.metadata;
                handleAction(currentAction, zapRunMetadata);
                console.log(zapRunDetails?.metadata)

            await new Promise(r => setTimeout(r, 500))   // assume processing time = 2s, if this happens then only commit offset

            const actions = zapRunDetails?.zap?.actions;

            if (!actions || actions.length === 0) {
            console.log("No actions found for this zap");
            await consumer.commitOffsets([{
                topic,
                partition,
                offset: (Number(message.offset) + 1).toString()
            }]);
            return;
            }

            const lastStage = actions.length;
            if (stage < lastStage) {
                await producer.send({
                    topic: TOPIC_NAME,
                    messages: [
                    { value: JSON.stringify({ zapRunId, stage: stage + 1 }) }
                    ]
                });
                }

                // ALWAYS commit offset
                await consumer.commitOffsets([{
                topic,
                partition,
                offset: (Number(message.offset) + 1).toString()
                }]);

        },
        });

    }
main()

function extractEmail(str: string): string | null {
  if (!str) return null;

  // 1. Try to extract from markdown link: [email](mailto:email)
  const markdownMatch = str.match(/\[([^\]]+)\]\(mailto:[^)]+\)/);
  if (markdownMatch) return markdownMatch[1];

  // 2. Try to extract any email inside the string
  const emailMatch = str.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) return emailMatch[0];

  return null;
}


function resolvePlaceholder(
  value: any,
  key: string,
  metadata: any
) {
  let field = String(value || "").trim();
  const actual = String(metadata?.[key] || "").trim();

  if (field.includes(`{${key}}`)) {
    field = field.replace(`{${key}}`, actual);
  }

  return field;
}

async function handleAction(currentAction: any, zapRunMetadata: any) {
  const metadata = currentAction.metadata as JsonObject;

  // ----------------------- EMAIL ACTION -----------------------
  if (currentAction.type.name === "email") {
    console.log("Sending out an email");

    const to = resolvePlaceholder(metadata?.email, "email", zapRunMetadata);
    const body = resolvePlaceholder(metadata?.body, "amount", zapRunMetadata);

    const email = extractEmail(to);

    if (!email) {
      console.log("Email is null, so can't send mail");
    } else {
      console.log(`sending mail to: ${email} and body: ${body}`);
      await SendEmail(email, body);
    }
  }

  // ----------------------- SOLANA ACTION -----------------------
  if (currentAction.type.name === "solana") {
    const amount = resolvePlaceholder(metadata?.amount, "amount", zapRunMetadata);
    const to = resolvePlaceholder(metadata?.address, "address", zapRunMetadata);

    console.log(`sending out ${amount} Sol to ${to}`);
    await SendSol(to, amount);
  }

  if (currentAction.type.name === "discord") {
    console.log("Sending Discord message...");

    const webhookUrl = String((currentAction.metadata as JsonObject)?.webhookUrl || "").trim();

    if (!webhookUrl) {
        console.log("❌ Discord webhook URL missing");
        return;
    }

    const message = String((currentAction.metadata as JsonObject)?.message || "").trim();

    console.log(`Discord => URL: ${webhookUrl} | Message: ${message}`);

    await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message })
    });
}
}
