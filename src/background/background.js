chrome.runtime.onInstalled.addListener(() => {
  console.log('Footprint Tracker installed')
})

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'TRACKERS_FOUND') {
    chrome.storage.local.get(['domainData'], (result) => {
      const data = result.domainData || {}
      data[message.domain] = {
        trackers: message.trackers,
        scannedAt: Date.now(),
      }
      chrome.storage.local.set({ domainData: data })
    })
  }

  if (message.type === 'RESCAN') {
    chrome.tabs.executeScript(message.tabId, { file: 'content.js' })
  }
})