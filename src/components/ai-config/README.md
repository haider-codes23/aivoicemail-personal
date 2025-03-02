
# AI Configuration Components

This directory contains components used for configuring AI functionalities in the Cheslin application.

## Directory Structure

The components in this directory are organized as follows:

```
ai-config/
├── support-form/        # Components for customer support AI configuration
├── services/            # Services for interacting with knowledge base and other APIs
├── utils/               # Utility functions
└── ...                  # Individual components
```

## Main Components

### Configuration Tabs and Display

- `ConfigTabs.tsx` - Tab navigation for different AI configuration options
- `TabContentDisplay.tsx` - Renders the appropriate content based on selected tab
- `AIConfigHeader.tsx` - Header component for the AI configuration page
- `SMSTestingPanel.tsx` - Panel for testing SMS notifications

### AI Systems

- `StandardAICard.tsx` - Component for configuring the standard AI system
- `NormalVoicemailCard.tsx` - Component for configuring normal voicemail
- `AIStatus.tsx` - Displays and controls AI system status (active/inactive)
- `AdvancedAICard.tsx` - Component for accessing advanced AI configuration options

### Form Components

- `BasicCapabilitiesForm.tsx` - Form for configuring basic AI capabilities
- `BookingSettingsForm.tsx` - Form for configuring booking-related AI settings
- `CustomerSupportForm.tsx` - Main component for customer support configuration
- `KeyValuePairInput.tsx` - Input component for key-value pairs used in AI training

### Support Form Components (in `support-form/` subdirectory)

- `CustomerSupportFormContent.tsx` - Main content for the customer support form
- `FormActions.tsx` - Action buttons for the customer support form
- `ValidationContext.tsx` - Context for form validation

### Services (in `services/` subdirectory)

- `knowledgeBaseService.ts` - Service for interacting with the knowledge base API

## Usage

These components are primarily used in the AIConfig page (`src/pages/AIConfig.tsx`), which allows users to configure various aspects of the AI assistant, including:

1. Basic capabilities like greeting and prompt text
2. Booking settings for service description and required information
3. Customer support knowledge base with key-value pairs and file uploads
4. Testing SMS notifications
5. Toggling between normal voicemail and AI assistant

## Data Flow

1. User settings are fetched using the `useUserSettings` hook
2. Changes are saved to the Supabase database
3. Bland AI pathways and knowledge bases are updated through edge functions
4. SMS notifications can be tested through a dedicated panel

## Important Concepts

- **AI System States**:
  - `standard`: AI assistant is handling calls
  - `normal`: Regular voicemail system is active

- **Knowledge Base**:
  - Consists of key-value pairs for AI training
  - Can include file uploads for more comprehensive information

- **Validation**:
  - Forms use validation contexts to ensure proper input
  - Success/error messages are displayed using toast notifications
