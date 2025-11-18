import { DetectedSystem, Priority, Agent } from "./types";

/**
 * Mock research function that returns a fixed set of systems and priorities
 * In production, this would call the Perplexity API
 */
export function mockResearch(customerName: string): {
  systems: DetectedSystem[];
  priorities: Priority[];
} {
  const systems: DetectedSystem[] = [
    {
      id: "sap",
      name: "SAP S/4HANA",
      category: "ERP",
    },
    {
      id: "salesforce",
      name: "Salesforce Sales Cloud",
      category: "CRM",
    },
    {
      id: "cameras",
      name: "Edge CCTV / Cameras",
      category: "IoT",
    },
    {
      id: "datalake",
      name: "Enterprise Data Lake",
      category: "Data",
    },
    {
      id: "servicenow",
      name: "ServiceNow ITSM",
      category: "Support",
    },
  ];

  const priorities: Priority[] = [
    {
      id: "order-to-cash",
      label: "Order-to-Cash Visibility",
      description: `Improve order-to-cash visibility for ${customerName} between SAP and Salesforce to reduce delays and improve customer satisfaction.`,
    },
    {
      id: "operational-resilience",
      label: "Operational Resilience",
      description: `Enhance operational resilience for ${customerName} by connecting cameras/IoT signals to shipment tracking and proactive issue detection.`,
    },
    {
      id: "customer-experience",
      label: "Customer Experience",
      description: `Deliver exceptional customer experience for ${customerName} through proactive communication and automated support workflows.`,
    },
  ];

  return { systems, priorities };
}

/**
 * Helper function to get system display name by ID
 */
function getName(id: string): string {
  const systemNames: Record<string, string> = {
    sap: "SAP S/4HANA",
    salesforce: "Salesforce",
    cameras: "Cameras",
    datalake: "Data Lake",
    servicenow: "ServiceNow",
  };
  return systemNames[id] || id;
}

/**
 * Build 5 agents from the detected systems and priorities
 */
export function buildAgentsFromContext(
  systems: DetectedSystem[],
  priorities: Priority[]
): Agent[] {
  const agents: Agent[] = [
    {
      id: "customer-opportunity-agent",
      displayName: "Customer & Opportunity Agent",
      mission:
        "Keep Salesforce opportunities aligned with SAP orders & inventory to reduce stock-outs.",
      systems: [getName("sap"), getName("salesforce")],
      inboundTopics: [
        "erp/sap/order/created",
        "erp/sap/inventory/low",
        "crm/salesforce/opportunity/updated",
      ],
      outboundTopics: [
        "crm/salesforce/opportunity/update",
        "mesh/alerts/sales/stockout-risk",
      ],
      exampleUseCase:
        "When a high-value order is created in SAP for a low-stock material, create/update a Salesforce opportunity and raise a stock-out risk alert.",
      inputTypes: ["messages", "data"],
      outputTypes: ["messages", "data"],
    },
    {
      id: "support-case-agent",
      displayName: "Support & Case Agent",
      mission:
        "Convert critical events into support incidents and keep customers informed.",
      systems: [getName("salesforce"), getName("servicenow")],
      inboundTopics: [
        "crm/salesforce/case/created",
        "erp/sap/delivery/delayed",
        "iot/anomaly/detected",
      ],
      outboundTopics: [
        "support/servicenow/incident/create",
        "mesh/alerts/support/escalation",
      ],
      exampleUseCase:
        "When a delayed delivery affects a platinum customer, automatically create a ServiceNow incident and flag support for proactive outreach.",
      inputTypes: ["messages", "data"],
      outputTypes: ["messages", "documents"],
    },
    {
      id: "operations-camera-agent",
      displayName: "Operations & Camera Agent",
      mission:
        "Use camera/IoT signals to detect operational issues early and tie them to shipments.",
      systems: [getName("cameras"), getName("sap")],
      inboundTopics: ["iot/camera/zone/#", "erp/sap/shipment/started"],
      outboundTopics: ["iot/anomaly/detected", "erp/sap/shipment/blocked"],
      exampleUseCase:
        "When a camera detects a blocked loading bay while a shipment is starting, emit an anomaly event and temporarily block the shipment in SAP.",
      inputTypes: ["video", "images", "data"],
      outputTypes: ["messages", "data"],
    },
    {
      id: "data-steward-agent",
      displayName: "Data Steward Agent",
      mission:
        "Keep customer/material master data aligned across ERP, CRM, and data lake.",
      systems: [getName("sap"), getName("salesforce"), getName("datalake")],
      inboundTopics: [
        "erp/sap/material/changed",
        "crm/salesforce/account/updated",
      ],
      outboundTopics: ["mdm/masterdata/normalized", "mdm/masterdata/issue"],
      exampleUseCase:
        "When a material is updated in SAP but inconsistent with the data lake, raise an MDM issue and publish a normalized view.",
      inputTypes: ["data", "documents"],
      outputTypes: ["data", "documents"],
    },
    {
      id: "notification-workflow-agent",
      displayName: "Notification & Workflow Agent",
      mission:
        "Turn events into human-friendly notifications and orchestrated tasks.",
      systems: ["Slack/Teams", getName("servicenow")],
      inboundTopics: ["mesh/alerts/+/+", "support/servicenow/incident/*"],
      outboundTopics: [
        "notify/slack/message",
        "notify/teams/adaptive-card",
        "workflow/task/created",
      ],
      exampleUseCase:
        "When a high-severity incident is created, send an adaptive card to a Teams channel with action buttons and create follow-up tasks.",
      inputTypes: ["messages", "data", "documents"],
      outputTypes: ["messages", "documents"],
    },
  ];

  return agents;
}

/**
 * Build the orchestrator prompt that would be used to generate the mesh
 */
export function buildPromptPreview(
  customerName: string,
  systems: DetectedSystem[],
  priorities: Priority[]
): string {
  return `You are the Solace Agent Mesh Designer, an AI orchestrator that designs event-driven agent architectures.

CUSTOMER CONTEXT
Customer: ${customerName}

DETECTED SYSTEMS
${systems
  .map((s) => `- ${s.name} (${s.category})`)
  .join("\n")}

BUSINESS PRIORITIES
${priorities
  .map((p) => `- ${p.label}: ${p.description}`)
  .join("\n")}

YOUR TASK
Design exactly 5 collaborating agents that work together via the Solace Event Mesh to address the customer's priorities.

Each agent must have:
- id: unique identifier (kebab-case)
- display_name: human-readable name
- mission: clear purpose statement
- systems: array of system names this agent integrates with
- inbound_topics: array of Solace topics this agent subscribes to
- outbound_topics: array of Solace topics this agent publishes to
- example_use_case: 1-2 sentence narrative of a typical event flow

CONSTRAINTS
1. At least one agent must handle cameras/IoT if such systems exist
2. At least one agent must orchestrate workflows/notifications
3. Topics must follow event-driven patterns like:
   - erp/sap/order/created
   - crm/salesforce/opportunity/update
   - iot/camera/zone/loading-bay
   - mesh/alerts/sales/stockout-risk
4. Agents should complement each other and cover the full business context

OUTPUT FORMAT
Return a JSON object with this exact structure:

{
  "customer_name": "${customerName}",
  "agents": [
    {
      "id": "string",
      "display_name": "string",
      "mission": "string",
      "systems": ["string"],
      "inbound_topics": ["string"],
      "outbound_topics": ["string"],
      "example_use_case": "string"
    }
  ]
}`;
}

/**
 * Example tool definitions for the orchestrator LLM
 * These illustrate how the LLM would interact with Perplexity and Solace
 * (For documentation purposes only - not implemented in this demo)
 */
export const EXAMPLE_TOOLS = [
  {
    name: "query_perplexity",
    description:
      "Use Perplexity to research the customer's technology landscape and current priorities.",
    input_schema: {
      type: "object",
      properties: {
        customer_name: { type: "string" },
        focus: {
          type: "string",
          description:
            "What to prioritize (tech stack, supply chain, CX, etc.)",
        },
      },
      required: ["customer_name"],
    },
  },
  {
    name: "publish_event",
    description: "Publish an event to the Solace Event Mesh.",
    input_schema: {
      type: "object",
      properties: {
        topic: { type: "string", description: "Solace topic string" },
        payload: { type: "object", description: "JSON payload" },
        headers: { type: "object" },
      },
      required: ["topic", "payload"],
    },
  },
  {
    name: "invoke_rest_api",
    description:
      "Call an external system (SAP, Salesforce, ServiceNow, etc.) via a REST API.",
    input_schema: {
      type: "object",
      properties: {
        system: { type: "string" },
        method: { type: "string", enum: ["GET", "POST", "PUT", "PATCH"] },
        url: { type: "string" },
        body: { type: "object" },
        headers: { type: "object" },
      },
      required: ["system", "method", "url"],
    },
  },
];
