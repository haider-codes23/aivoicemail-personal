
# Cheslin - AI Voicemail Assistant Platform

## Project Overview

**URL**: usecheslin.com (to be replaced with aani)

Cheslin is a comprehensive AI-powered voicemail assistant platform that transforms traditional voicemail systems into intelligent call handling solutions. The platform allows businesses to deploy AI assistants that can handle customer calls, provide support, take bookings, and deliver personalized experiences through advanced conversational AI.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Backend, Database, Authentication)
- React Query (@tanstack/react-query)
- React Router
- Framer Motion

## Core Features & Functionality

### AI Assistant Types
The platform supports three distinct AI assistant configurations:

#### 1. Standard AI Agent (`src/components/ai-config/StandardAICard.tsx`)
- **Basic Capabilities**: Customizable greeting and AI prompt configuration (`src/components/ai-config/BasicCapabilitiesForm.tsx`)
- **Booking Management**: Service descriptions, required information, and opening hours (`src/components/ai-config/booking-form/`)
- **Customer Support**: Knowledge base with key-value pairs and file uploads (`src/components/ai-config/CustomerSupportForm.tsx`)

#### 2. Normal Voicemail (`src/components/ai-config/NormalVoicemailCard.tsx`)
- Traditional voicemail functionality with custom greeting messages

#### 3. Advanced AI Agent (`src/components/ai-config/AdvancedAICard.tsx`)
- Complex conversation pathways with branching logic
- Visual pathway editor (`src/components/ai-config/PathwayViewer.tsx`)
- CRM integrations (OpenTable, HubSpot, CargoWise)

### User Management & Authentication
- **Authentication System**: Supabase Auth integration (`src/contexts/AuthContext.tsx`)
- **User Settings**: Comprehensive settings management (`src/hooks/useUserSettings.tsx`, `src/types/ai-config.ts`)
- **User Roles**: Admin and regular user role system (`src/components/AdminRoute.tsx`)

### Dashboard & Analytics
- **Main Dashboard** (`src/pages/MainDashboard.tsx`): Call analytics, revenue tracking, and call history
- **Call Management** (`src/components/dashboard/CallsList.tsx`): Detailed call logs with transcripts and summaries
- **Charts & Visualization** (`src/components/dashboard/CallsChart.tsx`, `src/components/dashboard/RevenueCard.tsx`)

### Account & Billing Management
- **Account Settings** (`src/pages/Account.tsx`): Personal information, phone number setup, usage tracking
- **Stripe Integration** (`src/hooks/useStripeBilling.tsx`, `src/hooks/useStripeCustomer.tsx`): Subscription and billing management
- **Usage Tracking** (`src/hooks/useCallUsage.ts`): Real-time call minute tracking and credit management

### Help & Support System
- **Help Center** (`src/pages/Help.tsx`): Comprehensive FAQ system, quick start guides, and video tutorials
- **Expert Booking**: Direct integration with scheduling system for personalized onboarding

## Backend Architecture & Services

### Supabase Integration
The application uses Supabase as its primary backend service, providing:

#### Database Tables
- **`calls`**: Call records with transcripts, summaries, and metadata
- **`user_settings`**: User configurations for AI behavior, notifications, and integrations
- **`webhook_calls`**: Webhook data processing for real-time call updates
- **`profiles`**: User profile information
- **`user_roles`**: Role-based access control

#### Edge Functions
Located in `supabase/functions/`, these handle:
- **`webhook-receiver`**: Processes incoming call webhooks from Bland AI (`supabase/functions/webhook-receiver/`)
- **`update-bland-pathway`**: Updates AI conversation pathways (`supabase/functions/update-bland-pathway/`)
- **`bland-ai-toggle`**: Manages AI assistant activation/deactivation
- **`sms-call-notification`**: Sends SMS notifications for new calls

### External Integrations

#### Bland AI Integration
- **Pathway Management**: Visual conversation flow editor with custom nodes and edges
- **Knowledge Base**: File uploads and key-value pair management for AI training
- **Real-time Webhooks**: Live call processing and data synchronization

#### Twilio SMS Service
- **Notification System**: SMS alerts for new calls and important events
- **Phone Number Management**: Integration with Twilio for phone number provisioning

#### Stripe Payment Processing
- **Subscription Management**: Usage-based billing for call minutes
- **Customer Portal**: Self-service billing and subscription management

## Key Components & File Structure

### Configuration Management (`src/components/ai-config/`)
- **`ConfigTabs.tsx`**: Tab navigation for different AI configuration options
- **`TabContentDisplay.tsx`**: Dynamic content rendering based on selected configuration
- **`KeyValuePairInput.tsx`**: Interactive form for knowledge base management
- **`support-form/`**: Modular components for customer support configuration

### AI Pathway Management
- **`PathwayViewer.tsx`**: Main pathway visualization component
- **`CustomNode.tsx`**: Individual conversation node editor
- **`hooks/usePathwayFlow.tsx`**: State management for pathway editing
- **`components/FlowControls.tsx`**: Pathway editing controls and actions

### Data Management
- **`hooks/useCallsData.ts`**: Call data fetching and processing
- **`hooks/useUserSettings.tsx`**: User settings synchronization
- **`utils/chartDataUtils.ts`**: Data transformation for analytics charts

### UI Components (`src/components/ui/`)
- Built on shadcn/ui library with custom extensions
- Responsive design with mobile-first approach
- Consistent design system across all components

## Business Logic & Workflows

### Call Processing Workflow
1. **Incoming Call**: Call received on user's Cheslin phone number
2. **AI Processing**: Bland AI processes call using configured pathway or standard AI
3. **Webhook Processing**: Call data sent to `webhook-receiver` edge function
4. **Data Storage**: Call details stored in `calls` table with user association
5. **Notifications**: SMS/email notifications sent if enabled
6. **Usage Tracking**: Call minutes deducted from user credits
7. **Stripe Reporting**: Usage reported to Stripe for billing

### AI Configuration Workflow
1. **Type Selection**: User chooses between Standard AI, Voicemail, or Advanced AI
2. **Configuration**: Customize greetings, prompts, knowledge base, and pathways
3. **Knowledge Base Updates**: Files and Q&A pairs processed and uploaded to Bland AI
4. **Pathway Deployment**: AI configuration deployed to user's phone number
5. **Testing & Validation**: Real-time testing of AI behavior and responses

### User Onboarding Workflow
1. **Registration**: Account creation with Supabase Auth
2. **Profile Setup**: Basic information and company details
3. **Phone Number Assignment**: Cheslin voicemail number provisioning
4. **AI Configuration**: Initial AI assistant setup and customization
5. **Call Forwarding Setup**: Instructions for conditional call forwarding
6. **Testing**: Test calls to verify configuration
7. **Go Live**: AI assistant activated for production use

### Notification System Workflow
1. **Call Completion**: AI call processing finished
2. **User Lookup**: Find user based on Cheslin phone number
3. **Notification Check**: Verify user notification preferences
4. **Message Formatting**: Create SMS/email content with call details
5. **Delivery**: Send notifications via Twilio (SMS) or Resend (email)
6. **Logging**: Track notification delivery status

### Billing & Usage Workflow
1. **Call Completion**: Call length calculated and recorded
2. **Credit Deduction**: Minutes deducted from user account
3. **Stripe Reporting**: Usage data sent to Stripe for billing
4. **Subscription Management**: Automatic billing based on usage
5. **Usage Analytics**: Real-time usage tracking and reporting
6. **Billing Portal**: Customer self-service for billing management

### Advanced AI Pathway Workflow
1. **Pathway Design**: Visual conversation flow creation
2. **Node Configuration**: Individual conversation steps and logic
3. **Edge Definition**: Conversation transitions and conditions
4. **Knowledge Integration**: Embedding support documentation
5. **Testing & Iteration**: Live testing with real conversations
6. **Production Deployment**: Pathway activation for live calls

### Administrative Functions
- **User Management**: Admin dashboard for user oversight (`src/pages/Admin.tsx`)
- **System Monitoring**: Webhook processing and call analytics
- **Support Tools**: Direct access to user configurations and call logs
- **Billing Oversight**: Subscription and usage monitoring across all users

## Security & Data Protection
- **Row Level Security (RLS)**: Database-level access control
- **JWT Authentication**: Secure API access with Supabase Auth
- **API Key Management**: Secure handling of third-party service credentials
- **Data Encryption**: End-to-end encryption for sensitive data
- **CORS Configuration**: Proper cross-origin resource sharing setup

## Scalability Features
- **Edge Function Architecture**: Serverless scaling for webhook processing
- **React Query Caching**: Optimized data fetching and caching
- **Modular Component Design**: Easily extensible component architecture
- **Database Optimization**: Efficient queries and indexing strategies
- **CDN Integration**: Fast global content delivery
