# Solace Agent Mesh Studio

A polished, interactive web demo that generates customer-specific agent meshes using Solace Event Mesh. This application demonstrates how AI-powered agents can collaborate through event-driven architecture to address real business challenges.

## Overview

**Solace Agent Mesh Studio** allows you to:
1. Enter a customer name
2. Research their technology landscape (currently using mock data, with Perplexity API integration ready)
3. Validate and customize detected systems and business priorities
4. Generate a visual representation of 5 collaborating agents
5. View the LLM orchestrator prompt and JSON configuration

## Features

- 🎨 **Dark Mode Solace-Branded UI** - Beautiful gradient backgrounds with emerald/teal accents
- 🤖 **5 Intelligent Agents** - Pre-configured agents for Customer & Opportunity, Support & Case, Operations & Camera, Data Steward, and Notification & Workflow
- 📊 **Visual Mesh Representation** - Interactive visualization showing agents connected to the central Solace Event Mesh
- 🔄 **Event-Driven Topics** - Real-world topic patterns for ERP, CRM, IoT, and more
- 📝 **LLM Prompt Preview** - See exactly what an orchestrator LLM would receive
- 💾 **JSON Configuration** - Export-ready agent mesh configuration
- ✨ **Smooth Animations** - Powered by Framer Motion for polished interactions

## Tech Stack

- **Next.js 14+** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **shadcn/ui** for UI components
- **lucide-react** for icons
- **framer-motion** for animations

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, or pnpm package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd solace-agent-mesh
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
solace-agent-mesh/
├── app/
│   ├── api/
│   │   └── research/
│   │       └── route.ts          # API endpoint for customer research
│   ├── page.tsx                   # Main UI with all interactive components
│   ├── layout.tsx                 # Root layout
│   └── globals.css                # Global styles
├── lib/
│   ├── types.ts                   # TypeScript type definitions
│   ├── mesh.ts                    # Core mesh logic and agent generation
│   └── utils.ts                   # Utility functions
├── components/
│   └── ui/                        # shadcn/ui components
└── public/                        # Static assets
```

## Key Components

### Types (`lib/types.ts`)

Defines the core data structures:
- `DetectedSystem` - Represents enterprise systems (ERP, CRM, IoT, etc.)
- `Priority` - Business priorities for the customer
- `Agent` - Agent configuration with systems, topics, and use cases

### Mesh Logic (`lib/mesh.ts`)

Contains three main functions:

1. **`mockResearch(customerName)`** - Returns mock systems and priorities
   - In production, this would call the Perplexity API
   - Returns 5 systems: SAP, Salesforce, Cameras, Data Lake, ServiceNow
   - Returns 3 priorities: Order-to-Cash, Operational Resilience, Customer Experience

2. **`buildAgentsFromContext(systems, priorities)`** - Generates 5 agents:
   - Customer & Opportunity Agent
   - Support & Case Agent
   - Operations & Camera Agent
   - Data Steward Agent
   - Notification & Workflow Agent

3. **`buildPromptPreview(customerName, systems, priorities)`** - Creates the orchestrator prompt

### API Endpoint (`app/api/research/route.ts`)

POST endpoint that:
- Accepts `{ customerName: string }`
- Returns `{ systems: DetectedSystem[], priorities: Priority[] }`
- Currently uses mock data with clear TODO for Perplexity integration

## API Integration

The application now supports two AI-powered features:

### 1. Perplexity API for Customer Research

The app uses Perplexity's online search capabilities to research customer technology landscapes.

**Setup:**
1. Get your API key from [Perplexity Settings](https://www.perplexity.ai/settings/api)
2. Add it to `.env.local`:
```env
PERPLEXITY_API_KEY=your_actual_perplexity_key
```

**How it works:**
- When you enter a customer name and click "Research with Perplexity"
- The app calls `/api/research` which uses Perplexity's `llama-3.1-sonar-small-128k-online` model
- Perplexity searches the web for the customer's tech stack and business priorities
- Returns structured JSON with detected systems and priorities
- Falls back to mock data if API key is not configured

### 2. OpenAI GPT-4o-mini for Agent Generation

The app uses OpenAI's GPT-4o-mini to intelligently generate the 5 agents based on customer context.

**Setup:**
1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add it to `.env.local`:
```env
OPENAI_API_KEY=your_actual_openai_key
```

**How it works:**
- After validating the context, click "Generate Agent Mesh"
- The app calls `/api/generate-agents` which uses GPT-4o-mini
- The LLM receives the full orchestrator prompt with customer context
- Generates 5 custom agents tailored to the customer's systems and priorities
- Returns structured JSON with agent configurations
- Falls back to pre-configured agents if API key is not configured

### Complete .env.local Example

```env
# Perplexity API Configuration
PERPLEXITY_API_KEY=pplx-abc123...

# OpenAI API Configuration  
OPENAI_API_KEY=sk-proj-xyz789...
```

**Note:** The app works without API keys by using mock data and pre-configured agents. API keys enable the full AI-powered experience.

## The 5 Agents

### 1. Customer & Opportunity Agent
- **Mission**: Keep Salesforce opportunities aligned with SAP orders & inventory
- **Systems**: SAP S/4HANA, Salesforce
- **Topics**: `erp/sap/order/created`, `crm/salesforce/opportunity/update`

### 2. Support & Case Agent
- **Mission**: Convert critical events into support incidents
- **Systems**: Salesforce, ServiceNow
- **Topics**: `crm/salesforce/case/created`, `support/servicenow/incident/create`

### 3. Operations & Camera Agent
- **Mission**: Use IoT signals to detect operational issues early
- **Systems**: Cameras, SAP
- **Topics**: `iot/camera/zone/#`, `iot/anomaly/detected`

### 4. Data Steward Agent
- **Mission**: Keep master data aligned across systems
- **Systems**: SAP, Salesforce, Data Lake
- **Topics**: `erp/sap/material/changed`, `mdm/masterdata/normalized`

### 5. Notification & Workflow Agent
- **Mission**: Turn events into human-friendly notifications
- **Systems**: Slack/Teams, ServiceNow
- **Topics**: `mesh/alerts/+/+`, `notify/slack/message`

## User Flow

1. **Step 1: Identify** - Enter customer name and click "Research with Perplexity"
2. **Step 2: Validate** - Review detected systems and edit business priorities
3. **Step 3: Agent Mesh** - View the generated mesh visualization and configuration

Throughout the flow, the right panel shows:
- **Prompt Tab**: The LLM orchestrator prompt
- **JSON Tab**: The complete agent mesh configuration

## Customization

### Styling
- Colors are defined in `app/globals.css` using CSS variables
- Tailwind configuration in `tailwind.config.ts`
- Dark theme with emerald/teal accents for Solace branding

### Adding More Agents
Edit `lib/mesh.ts` and update the `buildAgentsFromContext` function to add or modify agents.

### Changing Systems
Update the `mockResearch` function in `lib/mesh.ts` to modify the default systems.

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Future Enhancements

- [ ] Real Perplexity API integration
- [ ] Live Solace telemetry metrics on agent nodes
- [ ] Export mesh configuration as downloadable JSON
- [ ] Agent editing and customization
- [ ] Multiple mesh templates
- [ ] Real-time event simulation

## License

This project is a demo application for showcasing Solace Agent Mesh capabilities.

## Support

For questions or issues, please refer to the Solace documentation or contact support.
