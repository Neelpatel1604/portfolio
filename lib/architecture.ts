// ─── Architecture Data ────────────────────────────────────────────────────────
// Edit this file to update the diagrams on /architecture.
// Nodes are positioned by their CENTRE on a free canvas; edges are straight arrows between node centres.
import type { AwsIconKey } from "@/lib/aws-icons";

// Every claim here was checked against the project's Terraform / Lambda source (see each `notes`).

/** AWS service tiles come from lib/aws-icons.ts; "user" is the one non-AWS glyph (browser / end user). */
export type IconName = AwsIconKey | "user";

export type DiagramNode = {
  id: string;
  label: string;
  /** One or two short lines under the label. */
  sub?: string[];
  icon: IconName;
  x: number;
  y: number;
};

export type DiagramEdge = {
  from: string;
  to: string;
  label?: string;
  /** Async / event-driven hops are dashed. */
  dashed?: boolean;
  /** Where the label sits along the arrow, 0 to 1 (default 0.5). Use it to keep labels off crossings. */
  t?: number;
};

export type DiagramZone = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type Diagram = {
  width: number;
  height: number;
  zones: DiagramZone[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
};

export type ArchitectureProject = {
  id: string;
  /** Must match a title in lib/projects.ts so links stay in sync. */
  projectTitle: string;
  tagline: string;
  /** Source link for projects that are not in lib/projects.ts. */
  github?: string;
  summary: string;
  /** Numbered walkthrough shown under the diagram. */
  steps: { title: string; body: string }[];
  services: string[];
  /** Small honest caveats shown under the services (what the diagram deliberately leaves out). */
  notes?: string[];
  diagram: Diagram;
};

export const architectures: ArchitectureProject[] = [
  // ─── MoveMean ───────────────────────────────────────────────────────────────
  {
    id: "movemean",
    projectTitle: "MoveMean",
    tagline: "Event-driven video analysis",
    summary:
      "Upload a video and two workers analyse it in parallel, one for speech and one for movement. A coordinator merges the results, and a chat endpoint answers questions about the video with Amazon Nova Pro. Everything is serverless and deployed with Terraform.",
    steps: [
      {
        title: "Sign in",
        body: "Cognito user and identity pools. The app calls the API with a JWT and uploads videos straight to S3 using temporary identity-pool credentials.",
      },
      {
        title: "Upload",
        body: "A new .mp4 in S3 fires an object-created notification that starts the transcribe Lambda.",
      },
      {
        title: "Fan out",
        body: "That Lambda starts an Amazon Transcribe job and asynchronously invokes a container-image Lambda that detects motion with TwelveLabs Marengo 2.7 on Bedrock.",
      },
      {
        title: "Report",
        body: "Both workers push results to SQS (each queue has a dead-letter queue) and tell a progress-tracker Lambda, which records status per video in DynamoDB.",
      },
      {
        title: "Coordinate",
        body: "A coordinator Lambda reads the queues, waits for both results, merges transcript and motion data in S3, and marks the video completed.",
      },
      {
        title: "Ask",
        body: "The chat Lambda, behind API Gateway, sends the question plus the transcript and motion data to Amazon Nova Pro on Bedrock and returns the answer.",
      },
    ],
    services: [
      "Cognito",
      "API Gateway",
      "Lambda",
      "S3",
      "Transcribe",
      "Bedrock",
      "SQS + DLQ",
      "DynamoDB",
      "ECR",
      "SSM",
      "CloudWatch",
      "Terraform Cloud",
    ],
    notes: [
      "Also in the stack, not drawn: a Cognito-triggered user-handler Lambda, an async job handler that publishes to SNS, SSM parameters for config, and CloudWatch log groups.",
    ],
    diagram: {
      width: 1350,
      height: 640,
      zones: [
        { label: "Request path", x: 272, y: 18, w: 776, h: 212 },
        { label: "Async video pipeline", x: 272, y: 262, w: 1056, h: 348 },
      ],
      nodes: [
        { id: "cognito", label: "Cognito", sub: ["User + identity pools"], icon: "auth", x: 100, y: 70 },
        { id: "client", label: "Client", sub: ["Browser app"], icon: "user", x: 100, y: 310 },
        { id: "apigw", label: "API Gateway", sub: ["REST", "Cognito authorizer"], icon: "api", x: 380, y: 190 },
        { id: "chat", label: "chat", sub: ["Lambda", "POST /chat"], icon: "lambda", x: 660, y: 70 },
        { id: "nova", label: "Bedrock", sub: ["Amazon Nova Pro"], icon: "ai", x: 940, y: 70 },
        { id: "yt", label: "ytfetcher", sub: ["Lambda (container)", "YouTube transcripts"], icon: "lambda", x: 660, y: 190 },
        { id: "s3", label: "S3", sub: ["Videos + results"], icon: "storage", x: 380, y: 430 },
        { id: "transcribe-fn", label: "transcribe", sub: ["Lambda", "S3 trigger (.mp4)"], icon: "lambda", x: 660, y: 430 },
        { id: "transcribe", label: "Transcribe", sub: ["Speech to text"], icon: "audio", x: 940, y: 330 },
        { id: "motion-fn", label: "motion-detection", sub: ["Lambda (container)", "ECR image"], icon: "lambda", x: 660, y: 550 },
        { id: "marengo", label: "Bedrock", sub: ["TwelveLabs", "Marengo 2.7"], icon: "ai", x: 940, y: 550 },
        { id: "sqs", label: "SQS", sub: ["Result queues + DLQs"], icon: "queue", x: 940, y: 440 },
        { id: "coordinator", label: "coordinator", sub: ["Lambda", "Merges results"], icon: "lambda", x: 1220, y: 440 },
        { id: "progress", label: "progress-tracker", sub: ["Lambda"], icon: "lambda", x: 1220, y: 330 },
        { id: "dynamo", label: "DynamoDB", sub: ["Users +", "video progress"], icon: "database", x: 1220, y: 190 },
      ],
      edges: [
        { from: "client", to: "cognito", label: "sign in" },
        { from: "client", to: "apigw", label: "HTTPS + JWT" },
        { from: "apigw", to: "chat", label: "POST /chat" },
        { from: "chat", to: "nova", label: "InvokeModel" },
        { from: "apigw", to: "yt", label: "/ytfetcher" },
        { from: "client", to: "s3", label: "upload video" },
        { from: "s3", to: "transcribe-fn", label: "ObjectCreated", dashed: true },
        { from: "transcribe-fn", to: "transcribe", label: "start job" },
        { from: "transcribe-fn", to: "motion-fn", label: "async invoke", dashed: true },
        { from: "motion-fn", to: "marengo" },
        { from: "transcribe-fn", to: "sqs" },
        { from: "motion-fn", to: "sqs" },
        { from: "sqs", to: "coordinator", label: "event source", dashed: true },
        { from: "coordinator", to: "progress", label: "invoke" },
        { from: "progress", to: "dynamo", label: "status" },
      ],
    },
  },

  // ─── NovaBuddy ──────────────────────────────────────────────────────────────
  {
    id: "novabuddy",
    projectTitle: "NovaBuddy",
    tagline: "Serverless study companion",
    summary:
      "Students upload lecture slides or PDFs. A Lambda sends the document to Amazon Nova on Bedrock to extract the text and generate a summary, quiz and key concepts, and a chat endpoint answers questions about the lecture. Seven Lambdas sit behind one authenticated HTTP API, and all of it is Terraform.",
    steps: [
      {
        title: "Sign in",
        body: "Amazon Cognito user pool (email and password). The frontend, hosted on Amplify, sends the JWT with every request.",
      },
      {
        title: "Authorise",
        body: "An HTTP API in API Gateway validates the JWT against Cognito, then routes to one of seven Lambdas.",
      },
      {
        title: "Upload",
        body: "get_presigned returns a presigned URL so the file goes straight to the uploads bucket. An object-created event can also trigger processing.",
      },
      {
        title: "Process",
        body: "process_lecture reads the file from S3, calls Nova through the Bedrock Converse API to extract the text and generate the study aids, then saves everything to DynamoDB.",
      },
      {
        title: "Chat",
        body: "chat_lecture loads the lecture from DynamoDB and asks Nova to answer the student's question, with the earlier conversation passed in.",
      },
      {
        title: "Manage",
        body: "list_lectures and get_lecture read DynamoDB. delete_lecture removes the uploaded file and its record. A health route is open without auth.",
      },
    ],
    services: [
      "Cognito",
      "API Gateway (HTTP API)",
      "Lambda (Python 3.12)",
      "S3 ×2",
      "DynamoDB",
      "Bedrock (Nova Lite)",
      "Amplify",
      "Terraform",
    ],
    notes: [
      "The repo's own diagram also lists Polly and Nova Reel as Bedrock outputs that land asynchronously in the generated bucket.",
    ],
    diagram: {
      width: 1340,
      height: 640,
      zones: [
        { label: "API & auth", x: 272, y: 18, w: 216, h: 604 },
        { label: "Compute", x: 552, y: 18, w: 216, h: 604 },
        { label: "Storage", x: 832, y: 18, w: 216, h: 604 },
        { label: "AI & data", x: 1112, y: 18, w: 216, h: 604 },
      ],
      nodes: [
        { id: "user", label: "Student", sub: ["Next.js on Amplify"], icon: "web", x: 100, y: 330 },
        { id: "cognito", label: "Cognito", sub: ["User pool", "Email + password"], icon: "auth", x: 380, y: 540 },
        { id: "apigw", label: "API Gateway", sub: ["HTTP API", "JWT authorizer"], icon: "api", x: 380, y: 330 },
        { id: "presign", label: "get_presigned", sub: ["Lambda"], icon: "lambda", x: 660, y: 80 },
        { id: "process", label: "process_lecture", sub: ["Lambda", "Extract + generate"], icon: "lambda", x: 660, y: 200 },
        { id: "chat", label: "chat_lecture", sub: ["Lambda", "Q&A"], icon: "lambda", x: 660, y: 330 },
        { id: "crud", label: "list / get / delete", sub: ["3 Lambdas"], icon: "lambda", x: 660, y: 450 },
        { id: "health", label: "health", sub: ["Lambda"], icon: "lambda", x: 660, y: 580 },
        { id: "uploads", label: "S3", sub: ["Uploads bucket"], icon: "storage", x: 940, y: 84 },
        { id: "generated", label: "S3", sub: ["Generated bucket"], icon: "storage", x: 940, y: 500 },
        { id: "bedrock", label: "Bedrock", sub: ["Nova Lite", "Converse API"], icon: "ai", x: 1220, y: 110 },
        { id: "dynamo", label: "DynamoDB", sub: ["Lectures table"], icon: "database", x: 1220, y: 330 },
      ],
      edges: [
        { from: "user", to: "cognito", label: "sign in" },
        { from: "user", to: "apigw", label: "HTTPS + JWT" },
        { from: "apigw", to: "cognito", label: "validate" },
        { from: "apigw", to: "presign" },
        { from: "apigw", to: "process" },
        { from: "apigw", to: "chat" },
        { from: "apigw", to: "crud" },
        { from: "apigw", to: "health" },
        { from: "presign", to: "uploads", label: "presigned URL" },
        { from: "uploads", to: "process", label: "ObjectCreated", dashed: true },
        { from: "process", to: "bedrock", label: "extract + generate" },
        { from: "process", to: "dynamo", label: "save", t: 0.7 },
        { from: "chat", to: "bedrock", label: "Converse", t: 0.7 },
        { from: "chat", to: "dynamo", label: "load" },
        { from: "crud", to: "dynamo", label: "records" },
        { from: "bedrock", to: "generated", label: "async output", dashed: true, t: 0.8 },
      ],
    },
  },

  // ─── AI Task Tracker (AWS workshop) ─────────────────────────────────────────
  {
    id: "task-tracker",
    projectTitle: "AI Task Tracker",
    tagline: "Autonomous agent workshop",
    github: "https://github.com/awsccsheridan/autonomous-agent",
    summary:
      "Built as a beginner workshop on agentic AI. You type a task in plain English and an Amazon Bedrock Agent decides which tool to call: create a task, list tasks, or update one. The tools run in a Lambda that reads and writes DynamoDB, and the whole backend is deployed with AWS CDK.",
    steps: [
      {
        title: "Chat",
        body: "A Next.js app on Amplify sends the message and a session ID to POST /chat. The same app reads, updates and deletes tasks through /tasks.",
      },
      {
        title: "Route",
        body: "A REST API in API Gateway sends every route to one proxy Lambda (Node.js 22), which is the only thing the browser talks to.",
      },
      {
        title: "Invoke the agent",
        body: "The proxy calls InvokeAgent on the Bedrock Agent and reads the streamed reply. The session ID gives the agent memory of the conversation.",
      },
      {
        title: "Reason",
        body: "The agent runs on Amazon Nova 2 Lite through a global inference profile. Its instructions say to call listTasks first when you refer to a task loosely, like \"I finished that one\".",
      },
      {
        title: "Act",
        body: "createTask, listTasks and updateTask are defined in an OpenAPI schema as an action group. Bedrock invokes the action-group Lambda, which writes to the DynamoDB tasks table.",
      },
      {
        title: "Reply",
        body: "The agent answers in plain English. The proxy cleans up any tool markup the model leaks, and the dashboard refreshes from GET /tasks, served straight from DynamoDB.",
      },
    ],
    services: [
      "Amplify",
      "API Gateway (REST)",
      "Lambda ×2 (Node.js 22)",
      "Bedrock Agents",
      "Bedrock (Nova 2 Lite)",
      "DynamoDB",
      "AWS CDK",
      "CloudWatch Logs",
    ],
    notes: [
      "The proxy Lambda also has simple local fallbacks, for example marking a task done when the model replies with tool markup instead of calling the tool.",
    ],
    diagram: {
      width: 1340,
      height: 600,
      zones: [
        { label: "API layer", x: 552, y: 236, w: 496, h: 128 },
        { label: "Bedrock Agent", x: 1112, y: 18, w: 216, h: 564 },
      ],
      nodes: [
        { id: "user", label: "Student", sub: ["Types a task"], icon: "user", x: 100, y: 300 },
        { id: "app", label: "Next.js app", sub: ["Hosted on Amplify"], icon: "web", x: 380, y: 300 },
        { id: "apigw", label: "API Gateway", sub: ["REST API"], icon: "api", x: 660, y: 300 },
        { id: "proxy", label: "proxy", sub: ["Lambda", "Chat + task routes"], icon: "lambda", x: 940, y: 300 },
        { id: "agent", label: "Bedrock Agent", sub: ["Picks the tool"], icon: "ai", x: 1220, y: 300 },
        { id: "nova", label: "Nova 2 Lite", sub: ["Foundation model"], icon: "ai", x: 1220, y: 110 },
        { id: "action", label: "action group", sub: ["Lambda", "create / list / update"], icon: "lambda", x: 1220, y: 490 },
        { id: "dynamo", label: "DynamoDB", sub: ["Tasks table"], icon: "database", x: 940, y: 490 },
      ],
      edges: [
        { from: "user", to: "app", label: "message" },
        { from: "app", to: "apigw", label: "HTTPS" },
        { from: "apigw", to: "proxy" },
        { from: "proxy", to: "agent", label: "InvokeAgent" },
        { from: "agent", to: "nova", label: "reason" },
        { from: "agent", to: "action", label: "tool call" },
        { from: "action", to: "dynamo", label: "put / scan" },
        { from: "proxy", to: "dynamo", label: "list / update / delete" },
      ],
    },
  },];
