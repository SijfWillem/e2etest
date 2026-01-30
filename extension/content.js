// Extract relevant DOM structure for test generation
function extractDomStructure() {
  const elements = []

  // Extract forms
  document.querySelectorAll('form').forEach((form, i) => {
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
        'data-testid': input.dataset.testid || null,
        role: input.getAttribute('role') || null,
        text: input.textContent?.trim().substring(0, 50) || null
      })
    })

    elements.push(formData)
  })

  // Extract buttons outside forms
  document.querySelectorAll('button:not(form button), [role="button"]').forEach((btn) => {
    elements.push({
      type: 'button',
      id: btn.id || null,
      'data-testid': btn.dataset.testid || null,
      text: btn.textContent?.trim().substring(0, 50) || null,
      role: btn.getAttribute('role') || null
    })
  })

  // Extract links
  document.querySelectorAll('a[href]').forEach((link) => {
    elements.push({
      type: 'link',
      href: link.href,
      id: link.id || null,
      'data-testid': link.dataset.testid || null,
      text: link.textContent?.trim().substring(0, 50) || null
    })
  })

  // Extract navigation elements
  document.querySelectorAll('nav, [role="navigation"]').forEach((nav) => {
    elements.push({
      type: 'navigation',
      id: nav.id || null,
      'data-testid': nav.dataset.testid || null,
      items: Array.from(nav.querySelectorAll('a')).map(a => ({
        text: a.textContent?.trim().substring(0, 30),
        href: a.href
      })).slice(0, 10)
    })
  })

  // Extract inputs outside forms
  document.querySelectorAll('input:not(form input), select:not(form select), textarea:not(form textarea)').forEach((input) => {
    elements.push({
      type: 'input',
      tag: input.tagName.toLowerCase(),
      inputType: input.type || null,
      name: input.name || null,
      id: input.id || null,
      placeholder: input.placeholder || null,
      'data-testid': input.dataset.testid || null
    })
  })

  return {
    url: window.location.href,
    title: document.title,
    elements: elements
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractDom') {
    const domStructure = extractDomStructure()
    sendResponse(domStructure)
  }
  return true
})
