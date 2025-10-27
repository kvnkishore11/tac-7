# Chore: Remove Project Structure Dependencies and Implement TAC-7 Compatible ADW Creation

## Metadata
issue_number: `001`
adw_id: `tac7`
issue_json: `{"title": "Remove project structure dependencies", "body": "Remove the dependency of having a specific type of project structure for the client project i.e agentics, .claude etc/ since right now we just create a new adw and then pass it to our websocket connection at ws://localhost:8002/ws/trigger. Reference @tac-7 for ADW implementation patterns. Enhance image support to include copy/paste functionality alongside drag/drop."}`

## Chore Description

The current AgenticKanban application requires projects to have specific directory structures (agentics/ and .claude/ directories) to be considered valid for ADW workflows. This chore aims to remove this dependency by implementing TAC-7 compatible ADW creation patterns where we create new ADWs dynamically and pass them directly to the WebSocket connection at ws://localhost:8002/ws/trigger. Additionally, enhance the task creation interface to support image copy/paste functionality alongside the existing drag/drop feature.

## Relevant Files

Use these files to resolve the chore:

### Core Application Files
- `src/components/ProjectSelector.jsx` - Currently enforces agentics/ and .claude/ directory requirements, needs to be modified to remove these dependencies
- `src/components/TaskInput.jsx` - Contains task creation logic and image upload functionality, needs enhancement for copy/paste support
- `src/stores/kanbanStore.js` - Contains project validation logic and task creation flow, needs updates to remove structure dependencies
- `src/services/websocketService.js` - Handles WebSocket communication for ADW triggers, already supports the required functionality

### State Management Files
- `src/stores/kanbanStore.js` - Contains validateProject method that currently requires hasAgentics and hasClaude properties
- `src/services/adwService.js` - May need updates to support dynamic ADW creation without project structure dependencies

### UI Enhancement Files
- `src/components/TaskInput.jsx` - Needs enhancement to support image paste functionality using clipboard API

### New Files
- `src/services/adwCreationService.js` - New service to handle dynamic ADW creation following TAC-7 patterns
- `src/hooks/useClipboard.js` - Custom hook for handling clipboard operations for image paste functionality

## Step by Step Tasks

### Remove Project Structure Dependencies

#### Update Project Validation Logic
- Remove the hasAgentics and hasClaude requirements from the validateProject method in kanbanStore.js
- Simplify project validation to only check for name and path requirements
- Update project selection logic to accept any valid directory path

#### Modify ProjectSelector Component
- Remove validation checks for agentics/ and .claude/ directories in ProjectSelector.jsx
- Update the UI to remove references to these directory requirements
- Simplify the project validation status display
- Update help text to reflect the new requirements

#### Update Simulated Projects
- Modify the simulatedProjects array in ProjectSelector.jsx to remove hasAgentics and hasClaude properties
- Update project validation logic to not depend on these directory structures

### Implement TAC-7 Compatible ADW Creation

#### Create ADW Creation Service
- Create new service file `src/services/adwCreationService.js` following TAC-7 patterns
- Implement dynamic ADW creation that generates ADW configurations based on task requirements
- Include support for state.json management instead of task_data.json as per TAC-7 reference
- Implement worktree architecture support for isolated workflow execution

#### Update Task Creation Flow
- Modify the createTask method in kanbanStore.js to use the new ADW creation service
- Ensure task data includes proper ADW metadata for WebSocket trigger
- Update task creation to generate appropriate adw_id values dynamically

#### Enhance WebSocket Integration
- Verify websocketService.js supports the TAC-7 ADW trigger patterns
- Ensure proper handling of dynamically created ADW configurations
- Test WebSocket communication with ws://localhost:8002/ws/trigger endpoint

### Enhance Image Support

#### Implement Clipboard Support
- Create custom hook `src/hooks/useClipboard.js` for handling clipboard operations
- Add support for detecting and handling pasted images from clipboard
- Implement image data conversion from clipboard to file objects

#### Update TaskInput Component
- Integrate clipboard support into the TaskInput component
- Add paste event listeners to detect image paste operations
- Update the dropzone area to indicate support for both drag/drop and paste
- Ensure pasted images are processed the same way as dropped images
- Add visual feedback when images are pasted successfully

#### Enhance User Experience
- Update UI text to indicate "Drag & drop or paste images here"
- Add keyboard shortcuts (Ctrl+V/Cmd+V) documentation
- Ensure proper error handling for unsupported clipboard content
- Maintain existing drag/drop functionality while adding paste support

### Update Documentation and Help

#### Update Help Section
- Modify the help section in ProjectSelector.jsx to reflect new requirements
- Remove references to required agentics/ and .claude/ directories
- Update project requirements documentation to focus on ADW compatibility

#### Update UI Messages
- Update error messages to remove references to missing directory structures
- Modify validation feedback to reflect simplified project requirements
- Update tooltips and help text throughout the application

## Validation Commands

Execute every command to validate the chore is complete with zero regressions.

- `npm run dev` - Start the development server to test the application functionality
- `npm run build` - Build the application to ensure no TypeScript or build errors
- `npm run lint` - Run linting to ensure code quality standards are maintained
- `npm run test` - Run unit tests to verify no existing functionality is broken
- `node server.js` - Start the Express server for command file operations (if needed)

## Notes

- Reference the TAC-7 implementation patterns from `/Users/kvnkishore/WebstormProjects/AgenticEngineer/tac-7 copy/agentics/` for ADW creation patterns
- Ensure WebSocket connection to `ws://localhost:8002/ws/trigger` remains functional for ADW workflow triggering
- Maintain backward compatibility for existing projects while removing strict structure requirements
- The clipboard API may require HTTPS in production environments, consider this for deployment
- Test image paste functionality across different browsers for compatibility
- Ensure the new ADW creation service follows the worktree architecture and state management patterns from TAC-7
- Verify that task creation generates appropriate metadata for WebSocket communication
- Test both success and error scenarios for project validation and task creation