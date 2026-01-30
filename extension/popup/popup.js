const API_BASE = 'http://localhost:3000/api'

// State
let currentProject = null
let capturedData = null
let currentTestId = null

// DOM Elements
const projectSelect = document.getElementById('project-select')
const newProjectBtn = document.getElementById('new-project-btn')
const newProjectForm = document.getElementById('new-project-form')
const projectNameInput = document.getElementById('project-name')
const projectUrlInput = document.getElementById('project-url')
const projectFolderInput = document.getElementById('project-folder')
const saveProjectBtn = document.getElementById('save-project-btn')
const cancelProjectBtn = document.getElementById('cancel-project-btn')
const currentUrlDiv = document.getElementById('current-url')
const captureBtn = document.getElementById('capture-btn')
const captureStatus = document.getElementById('capture-status')
const testDescriptionInput = document.getElementById('test-description')
const generateBtn = document.getElementById('generate-btn')
const loadingDiv = document.getElementById('loading')
const codeSection = document.getElementById('code-section')
const generatedCodePre = document.getElementById('generated-code')
const copyBtn = document.getElementById('copy-btn')
const saveBtn = document.getElementById('save-btn')
const fileNameInput = document.getElementById('file-name')
const messageDiv = document.getElementById('message')

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadProjects()
  await loadCurrentTab()

  // Load saved project selection
  const saved = await chrome.storage.local.get('selectedProject')
  if (saved.selectedProject) {
    projectSelect.value = saved.selectedProject
    currentProject = saved.selectedProject
    updateButtonStates()
  }
})

// Load projects from API
async function loadProjects() {
  try {
    const response = await fetch(`${API_BASE}/projects`)
    const projects = await response.json()

    projectSelect.innerHTML = '<option value="">Select project...</option>'
    projects.forEach(project => {
      const option = document.createElement('option')
      option.value = project.id
      option.textContent = project.name
      option.dataset.folder = project.outputFolder
      projectSelect.appendChild(option)
    })
  } catch (error) {
    showMessage('Failed to load projects. Is the backend running?', 'error')
  }
}

// Load current tab URL
async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) {
    currentUrlDiv.textContent = tab.url
  }
}

// Event Listeners
projectSelect.addEventListener('change', async (e) => {
  currentProject = e.target.value
  await chrome.storage.local.set({ selectedProject: currentProject })
  updateButtonStates()
})

newProjectBtn.addEventListener('click', () => {
  newProjectForm.classList.remove('hidden')
})

cancelProjectBtn.addEventListener('click', () => {
  newProjectForm.classList.add('hidden')
  projectNameInput.value = ''
  projectUrlInput.value = ''
  projectFolderInput.value = ''
})

saveProjectBtn.addEventListener('click', async () => {
  const name = projectNameInput.value.trim()
  const baseUrl = projectUrlInput.value.trim()
  const outputFolder = projectFolderInput.value.trim()

  if (!name || !baseUrl || !outputFolder) {
    showMessage('Please fill in all fields', 'error')
    return
  }

  try {
    const response = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, baseUrl, outputFolder })
    })

    const project = await response.json()
    await loadProjects()
    projectSelect.value = project.id
    currentProject = project.id
    await chrome.storage.local.set({ selectedProject: project.id })

    newProjectForm.classList.add('hidden')
    projectNameInput.value = ''
    projectUrlInput.value = ''
    projectFolderInput.value = ''

    showMessage('Project created!', 'success')
    updateButtonStates()
  } catch (error) {
    showMessage('Failed to create project', 'error')
  }
})

captureBtn.addEventListener('click', async () => {
  captureBtn.disabled = true
  captureStatus.classList.remove('hidden')
  captureStatus.textContent = 'Capturing...'
  captureStatus.className = 'status'

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

    // Inject content script and extract DOM
    const [{ result: domData }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractDomStructure
    })

    // Capture screenshot
    const screenshot = await chrome.tabs.captureVisibleTab(null, { format: 'png' })

    capturedData = {
      pageUrl: tab.url,
      domStructure: JSON.stringify(domData, null, 2),
      screenshot: screenshot.split(',')[1] // Remove data:image/png;base64, prefix
    }

    captureStatus.textContent = `Captured ${domData.elements.length} elements`
    captureStatus.classList.add('success')
    updateButtonStates()
  } catch (error) {
    captureStatus.textContent = 'Failed to capture: ' + error.message
    captureStatus.classList.add('error')
  }

  captureBtn.disabled = false
})

generateBtn.addEventListener('click', async () => {
  const description = testDescriptionInput.value.trim()
  if (!description) {
    showMessage('Please describe the test', 'error')
    return
  }

  generateBtn.disabled = true
  loadingDiv.classList.remove('hidden')
  codeSection.classList.add('hidden')

  try {
    const response = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: currentProject,
        pageUrl: capturedData.pageUrl,
        domStructure: capturedData.domStructure,
        screenshot: capturedData.screenshot,
        description
      })
    })

    const data = await response.json()

    if (data.error) {
      throw new Error(data.error)
    }

    currentTestId = data.test.id
    generatedCodePre.textContent = data.generatedCode
    codeSection.classList.remove('hidden')

    // Suggest filename
    const safeName = description.substring(0, 30).replace(/[^a-z0-9]/gi, '-').toLowerCase()
    fileNameInput.value = `${safeName}.spec.ts`

  } catch (error) {
    showMessage('Generation failed: ' + error.message, 'error')
  }

  loadingDiv.classList.add('hidden')
  generateBtn.disabled = false
})

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(generatedCodePre.textContent)
  showMessage('Copied to clipboard!', 'success')
})

saveBtn.addEventListener('click', async () => {
  const fileName = fileNameInput.value.trim()
  if (!fileName) {
    showMessage('Please enter a filename', 'error')
    return
  }

  try {
    const response = await fetch(`${API_BASE}/tests/${currentTestId}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName })
    })

    const data = await response.json()
    if (data.error) {
      throw new Error(data.error)
    }

    showMessage(`Saved to ${data.filePath}`, 'success')
  } catch (error) {
    showMessage('Failed to save: ' + error.message, 'error')
  }
})

// Helper functions
function updateButtonStates() {
  captureBtn.disabled = !currentProject
  generateBtn.disabled = !currentProject || !capturedData
}

function showMessage(text, type) {
  messageDiv.textContent = text
  messageDiv.className = `message ${type}`
  messageDiv.classList.remove('hidden')
  setTimeout(() => messageDiv.classList.add('hidden'), 3000)
}

// DOM extraction function (injected into page)
function extractDomStructure() {
  const elements = []

  document.querySelectorAll('form').forEach((form) => {
    const formData = {
      type: 'form',
      id: form.id || null,
      action: form.action || null,
      method: form.method || 'get',
      inputs: []
    }

    form.querySelectorAll('input, select, textarea, button').forEach((input) => {
      formData.inputs.push({
        tag: input.tagName.toLowerCase(),
        type: input.type || null,
        name: input.name || null,
        id: input.id || null,
        placeholder: input.placeholder || null,
        'data-testid': input.dataset?.testid || null,
        text: input.textContent?.trim().substring(0, 50) || null
      })
    })

    elements.push(formData)
  })

  document.querySelectorAll('button:not(form button), [role="button"]').forEach((btn) => {
    elements.push({
      type: 'button',
      id: btn.id || null,
      'data-testid': btn.dataset?.testid || null,
      text: btn.textContent?.trim().substring(0, 50) || null
    })
  })

  document.querySelectorAll('a[href]').forEach((link) => {
    elements.push({
      type: 'link',
      href: link.href,
      id: link.id || null,
      text: link.textContent?.trim().substring(0, 50) || null
    })
  })

  document.querySelectorAll('nav, [role="navigation"]').forEach((nav) => {
    elements.push({
      type: 'navigation',
      id: nav.id || null,
      items: Array.from(nav.querySelectorAll('a')).map(a => ({
        text: a.textContent?.trim().substring(0, 30),
        href: a.href
      })).slice(0, 10)
    })
  })

  return {
    url: window.location.href,
    title: document.title,
    elements: elements
  }
}
