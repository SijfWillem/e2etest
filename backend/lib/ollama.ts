import { Ollama } from 'ollama'

export const ollama = new Ollama({ host: 'http://localhost:11434' })

export const SYSTEM_PROMPT = `You are a Playwright E2E test generator. Generate a complete, runnable test file based on the page context and user request.

Requirements:
- Use Playwright Test syntax (@playwright/test)
- Include proper test.describe and test() blocks
- Use descriptive test names
- Add appropriate assertions
- Use resilient selectors (data-testid preferred, then role, then CSS)
- Include comments explaining each step
- Output ONLY the code, no markdown fences, no explanations`

export async function generateTest(
  pageUrl: string,
  domStructure: string,
  screenshot: string | null,
  description: string,
  model: string = 'codellama:13b'
): Promise<string> {
  const userPrompt = `## Page Context
URL: ${pageUrl}

DOM Structure:
${domStructure}

## User Request
${description}

Generate the Playwright test code:`

  const messages: Array<{ role: 'system' | 'user', content: string, images?: string[] }> = [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: userPrompt,
      ...(screenshot ? { images: [screenshot] } : {})
    },
  ]

  const response = await ollama.chat({
    model,
    messages,
  })

  return response.message.content
}
