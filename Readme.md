## About
AutomatriX is an automation builder that allows users to connect triggers and actions to build custom workflows.

### KEEPING IT VERY SHORT AND CRISP:

## Brief Architecture and Data Flow
```
[next-app] ──> Frontend, Database & Clerk 
│
│ Users create workflows / triggers / actions
▼
[zapier/hooks] ──> Webhook Server
│
│ Receives external webhook events (e.g., Clerk)
▼
[zapier/processor] ──> Kafka Producer
│
│ Polls DB for pending zapRuns and pushes them to Kafka topics
▼
[zapier/worker] ──> Kafka Consumer
│
│ Listens to Kafka topics, executes actions, updates DB
▼
[Database] ← worker updates action statuses/results
```
## Brief Setup

### First of all, start your PostgreSQL server and Kafka broker server(localhost:9092) and topic 'zap-events' on Docker or whatever. And fill in the required credentials in .env. 

### Create account on Clerk and UploadCare, and allow Clerk to do Signup/Signin using Google Account. And similarly fill in the required credentials in .env file.

### Create Phantom Account too to get Devnet Key and see AirDrops, and on Brevo to set up Mail service.


1. Go to 'next-app' and run :
    ```bash 
    npm run dev 
    ```
    This starts the (self-certified) https server at port 3000.

2. Then start ngrok service:
    ```bash
    ngrok http https://localhost:3000
    ```
    This will give a temporary public url. Paste `{$url}/app/api/clerk-webhook on your Clerk webhook section for 'user-created' session.
    This hits the next-app's /src/app/api/clerk-webhook route and puts the entry in the Postgres DB.

    NOTE: Do this whenever you create the user.

3. Also add in DB before hand, some AvailableActions and AvailableTriggers, and Create Zaps.
4. Then, start the zapier/hooks server and the zapier/processor and zapier/worker.
5. Start ngrok to get the public url for the hooks server and paste in Github.
6. Now, get ready to FIRE EVENTS !

## Action Creation Note
When you create action, then enter email as {email}, amount as {amount}, address as {address}, and for email body, whenever you want to include any of the 3 parameters, mention in this format only.

## Github Comment Structure to test and Output 
Should contain three fields at least these: amount(to be sent), address(receiver's for airdrop), email(receiver's for sending mail)

- Github fires webhook ![Github comment on Issue](image.png)

- Solana in Action: ![Output for Solana Action](image-1.png)
