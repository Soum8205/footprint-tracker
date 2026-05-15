const KNOWN_TRACKERS = [
  { match: 'google-analytics.com', name: 'Google Analytics', type: 'Analytics' },
  { match: 'googletagmanager.com', name: 'Google Tag Manager', type: 'Analytics' },
  { match: 'facebook.net', name: 'Meta Pixel', type: 'Advertising' },
  { match: 'facebook.com', name: 'Facebook SDK', type: 'Advertising' },
  { match: 'hotjar.com', name: 'Hotjar', type: 'Session replay' },
  { match: 'clarity.ms', name: 'Microsoft Clarity', type: 'Session replay' },
  { match: 'doubleclick.net', name: 'Google Ads', type: 'Advertising' },
  { match: 'googlesyndication.com', name: 'Google AdSense', type: 'Advertising' },
  { match: 'twitter.com/i/adsct', name: 'Twitter Pixel', type: 'Advertising' },
  { match: 'ads.linkedin.com', name: 'LinkedIn Ads', type: 'Advertising' },
  { match: 'snap.licdn.com', name: 'LinkedIn Insight', type: 'Analytics' },
  { match: 'mixpanel.com', name: 'Mixpanel', type: 'Behavioural' },
  { match: 'segment.com', name: 'Segment', type: 'Behavioural' },
  { match: 'amplitude.com', name: 'Amplitude', type: 'Behavioural' },
  { match: 'intercom.io', name: 'Intercom', type: 'Behavioural' },
  { match: 'crisp.chat', name: 'Crisp Chat', type: 'Behavioural' },
  { match: 'cloudflare.com', name: 'Cloudflare Bot', type: 'Fingerprint' },
  { match: 'fingerprintjs.com', name: 'FingerprintJS', type: 'Fingerprint' },
  { match: 'fonts.googleapis.com', name: 'Google Fonts', type: 'CDN only' },
  { match: 'cdn.jsdelivr.net', name: 'jsDelivr CDN', type: 'CDN only' },
  { match: 'tiktok.com', name: 'TikTok Pixel', type: 'Advertising' },
  { match: 'pinterest.com', name: 'Pinterest Tag', type: 'Advertising' },
  { match: 'bing.com', name: 'Bing Ads', type: 'Advertising' },
  { match: 'newrelic.com', name: 'New Relic', type: 'Analytics' },
  { match: 'sentry.io', name: 'Sentry', type: 'Analytics' },
  { match: 'youtube.com/pagead', name: 'YouTube Ads', type: 'Advertising' },
  { match: 'googlevideo.com', name: 'Google Video Ads', type: 'Advertising' },
  { match: 'yt3.ggpht.com', name: 'YouTube Tracking', type: 'Analytics' },
  { match: 'imasdk.googleapis.com', name: 'Google IMA SDK', type: 'Advertising' },
]

const seenNames = new Set()
const foundTrackers = []
const domain = window.location.hostname

function checkElement(el) {
  const src = el.src || el.getAttribute('src') || ''
  if (!src) return
  KNOWN_TRACKERS.forEach(tracker => {
    if (src.includes(tracker.match) && !seenNames.has(tracker.name)) {
      seenNames.add(tracker.name)
      foundTrackers.push({ name: tracker.name, type: tracker.type })
    }
  })
}

function scanAndSend() {
  document.querySelectorAll('script[src], iframe[src], img[src]').forEach(checkElement)
  chrome.storage.local.get(['domainData'], (result) => {
    const data = result.domainData || {}
    data[domain] = {
      trackers: foundTrackers,
      scannedAt: Date.now(),
    }
    chrome.storage.local.set({ domainData: data })
  })
}

// Initial scan
scanAndSend()

// Watch for dynamically added scripts
const observer = new MutationObserver((mutations) => {
  let changed = false
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeName === 'SCRIPT' || node.nodeName === 'IFRAME' || node.nodeName === 'IMG') {
        const prevSize = seenNames.size
        checkElement(node)
        if (seenNames.size > prevSize) changed = true
      }
    })
  })
  if (changed) scanAndSend()
})

observer.observe(document.documentElement, { childList: true, subtree: true })

// Also scan after full page load
window.addEventListener('load', scanAndSend)