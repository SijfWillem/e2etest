# E2E Test Generator

Generate Playwright E2E test code from natural language descriptions using a Chrome extension and local LLM.

## Prerequisites

- Node.js 18+
- [Ollama](https://ollama.ai/) installed and running
- Chrome browser

## Setup

### 1. Install Ollama and Pull Model

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama
ollama serve

# Pull the code generation model (in another terminal)
ollama pull codellama:13b
```

### 2. Start the Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

The backend runs at http://localhost:3000

### 3. Load the Chrome Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select the `extension` folder

## Usage

1. **Create a Project**
   - Click the extension icon
   - Click "+ New" next to the project dropdown
   - Enter project name, base URL, and output folder path
   - Click "Save Project"

2. **Generate a Test**
   - Navigate to the page you want to test
   - Click "Capture Page" to capture the DOM structure
   - Describe your test in natural language (e.g., "Test that clicking the submit button shows a success message")
   - Click "Generate Test"
   - Review the generated Playwright code
   - Click "Save to Project" to save the file

## Example Test Description

Good test descriptions:
- "Test that a user can login with valid credentials and sees the dashboard"
- "Test that the search form returns results when submitting a query"
- "Test that clicking 'Add to Cart' increases the cart count"

## Project Structure

```
e2e-test-generator/
├── backend/          # Next.js API server
│   ├── app/api/      # REST endpoints
│   ├── lib/          # Database & Ollama clients
│   └── prisma/       # Database schema
└── extension/        # Chrome extension
    ├── popup/        # Extension UI
    └── manifest.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | List all projects |
| POST | /api/projects | Create a project |
| GET | /api/projects/:id | Get project details |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| POST | /api/generate | Generate test code |
| GET | /api/projects/:id/tests | List tests for project |
| POST | /api/tests/:id/save | Save test to file |

## Troubleshooting

**"Failed to load projects"**
- Make sure the backend is running on http://localhost:3000

**"Generation failed"**
- Make sure Ollama is running (`ollama serve`)
- Make sure you've pulled the model (`ollama pull codellama:13b`)

**Extension not working**
- Reload the extension in chrome://extensions/
- Check the console for errors (right-click extension icon → Inspect)
