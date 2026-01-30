// Service worker for handling extension events

chrome.runtime.onInstalled.addListener(() => {
  console.log('E2E Test Generator extension installed')
})

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureScreenshot') {
    chrome.tabs.captureVisibleTab(null, { format: 'png' }, (dataUrl) => {
      sendResponse({ screenshot: dataUrl })
    })
    return true // Keep channel open for async response
  }
})
