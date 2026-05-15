import { useState, useEffect, useMemo } from 'react'
import { Shield, Activity, Cookie, AlertTriangle, Lock } from 'lucide-react'

const TABS = [
  { id: 'trackers', label: 'Trackers', icon: Activity },
  { id: 'overview', label: 'Overview', icon: Shield },
  { id: 'cookies', label: 'Cookies', icon: Cookie },
  { id: 'breaches', label: 'Breaches', icon: AlertTriangle },
  { id: 'perms', label: 'Perms', icon: Lock },
]

const getRiskColor = (risk) => {
  if (risk === 'High') return 'text-red-500 bg-red-50'
  if (risk === 'Medium') return 'text-amber-500 bg-amber-50'
  return 'text-green-500 bg-green-50'
}

const getDotColor = (type) => {
  if (type === 'Advertising' || type === 'Behavioural') return 'bg-red-500'
  if (type === 'Analytics' || type === 'Fingerprint' || type === 'Session replay') return 'bg-amber-500'
  return 'bg-green-500'
}

const getTagStyle = (type) => {
  if (type === 'Advertising' || type === 'Behavioural') return 'bg-red-50 text-red-700'
  if (type === 'Analytics' || type === 'Fingerprint' || type === 'Session replay') return 'bg-amber-50 text-amber-700'
  return 'bg-green-50 text-green-700'
}

function TrackersTab({ trackers }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Active on this page</p>
      {trackers.map((t) => (
        <div key={t.name} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getDotColor(t.type)}`} />
            <span className="text-sm text-gray-800">{t.name}</span>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${getTagStyle(t.type)}`}>{t.type}</span>
        </div>
      ))}
    </div>
  )
}

function OverviewTab({ stats, topSites }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className="text-xl font-medium text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-400">{s.sub}</p>
          </div>
        ))}
      </div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Most tracked today</p>
      {topSites.map((s, i) => (
        <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getDotColor(s.level)}`} />
            <span className="text-sm text-gray-800">{s.site}</span>
          </div>
          <span className="text-xs text-gray-500">{s.count} trackers</span>
        </div>
      ))}
    </div>
  )
}

function CookiesTab({ cookies }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
        Cookies on this site ({cookies.length})
      </p>
      <div className="divide-y divide-gray-100">
        {cookies.map((c, i) => (
          <div key={i} className="flex items-center justify-between py-2 text-sm">
            <span className="text-gray-800 font-mono text-xs">{c.name}</span>
            <span className="text-xs text-gray-400">{c.type} · {c.expiry}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function BreachesTab() {
  const [email, setEmail] = useState('')
  const [breaches, setBreaches] = useState([])
  const [loading, setLoading] = useState(false)
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState('')

  const checkBreaches = async () => {
    if (!email) return
    setLoading(true)
    setError('')
    setChecked(false)
    try {
      const res = await fetch(
        `https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`,
        {
          headers: {
            'hibp-api-key': 'YOUR_API_KEY_HERE',
            'User-Agent': 'FootprintTracker'
          }
        }
      )
      if (res.status === 404) {
        setBreaches([])
      } else if (res.status === 401) {
        setError('API key required. Get one at haveibeenpwned.com')
      } else if (res.ok) {
        const data = await res.json()
        setBreaches(data)
      }
    } catch {
      setError('Could not check. Try again later.')
    }
    setChecked(true)
    setLoading(false)
  }

  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Check your email for breaches</p>
      <div className="flex gap-2 mb-3">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && checkBreaches()}
          placeholder="Enter your email"
          className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-purple-400"
        />
        <button
          onClick={checkBreaches}
          disabled={loading}
          className="text-xs bg-purple-600 text-white px-3 py-2 rounded-lg font-medium disabled:opacity-50"
        >
          {loading ? '...' : 'Check'}
        </button>
      </div>

      {error && <p className="text-xs text-red-500 mb-2">{error}</p>}

      {checked && breaches.length === 0 && !error && (
        <div className="bg-green-50 rounded-lg p-3 text-xs text-green-700 font-medium">
          ✅ No breaches found for this email!
        </div>
      )}

      <div className="space-y-2">
        {breaches.map((b) => (
          <div key={b.Name} className="border border-gray-100 rounded-lg p-3">
            <p className="text-sm font-medium text-gray-900">{b.Name} ({b.BreachDate?.slice(0,4)})</p>
            <p className="text-xs text-gray-400 mt-0.5">{Number(b.PwnCount).toLocaleString()} accounts affected</p>
            <p className="text-xs text-red-600 mt-1">Exposed: {b.DataClasses?.slice(0,3).join(', ')}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-300 mt-3">Powered by Have I Been Pwned</p>
    </div>
  )
}

function PermsTab({ domain }) {
  const [perms, setPerms] = useState([
    { name: 'Location', icon: '📍', key: 'geolocation', status: 'checking' },
    { name: 'Camera', icon: '📷', key: 'camera', status: 'checking' },
    { name: 'Microphone', icon: '🎙️', key: 'microphone', status: 'checking' },
    { name: 'Notifications', icon: '🔔', key: 'notifications', status: 'checking' },
    { name: 'Clipboard Read', icon: '📋', key: 'clipboard-read', status: 'checking' },
  ])

  useEffect(() => {
    const checkPerms = async () => {
      const updated = await Promise.all(
        perms.map(async (p) => {
          try {
            const result = await navigator.permissions.query({ name: p.key })
            return { ...p, status: result.state }
          } catch {
            return { ...p, status: 'unavailable' }
          }
        })
      )
      setPerms(updated)
    }
    checkPerms()
  }, [])

  const getStatusStyle = (status) => {
    if (status === 'granted') return 'bg-green-50 text-green-700'
    if (status === 'denied') return 'bg-red-50 text-red-700'
    if (status === 'prompt') return 'bg-amber-50 text-amber-700'
    return 'bg-gray-50 text-gray-400'
  }

  const getStatusLabel = (status) => {
    if (status === 'granted') return 'Allowed'
    if (status === 'denied') return 'Blocked'
    if (status === 'prompt') return 'Not set'
    if (status === 'checking') return '...'
    return 'N/A'
  }

  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
        Browser permissions
      </p>
      <p className="text-xs text-gray-400 mb-3">{domain}</p>
      <div className="divide-y divide-gray-100">
        {perms.map((p) => (
          <div key={p.name} className="flex items-center gap-3 py-2.5">
            <span className="text-base">{p.icon}</span>
            <span className="text-sm text-gray-800 flex-1">{p.name}</span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusStyle(p.status)}`}>
              {getStatusLabel(p.status)}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-300 mt-4">
        To change permissions go to Chrome Settings → Site Settings
      </p>
    </div>
  )
}

export default function Popup() {
  const [lastScanned, setLastScanned] = useState('just now')
  const [scanning, setScanning] = useState(false)
  const [activeTab, setActiveTab] = useState('trackers')
  const [currentDomain, setCurrentDomain] = useState('loading...')

  const [trackers, setTrackers] = useState([])

  const [stats, setStats] = useState([
    { label: 'Trackers today', value: '0', sub: 'across 0 sites' },
    { label: 'Cookies stored', value: '0', sub: '0 third-party' },
    { label: 'Data brokers', value: '6', sub: 'have your profile' },
    { label: 'Breach exposure', value: '2', sub: 'emails leaked' },
  ])

  const [topSites, setTopSites] = useState([])

  const [cookies, setCookies] = useState([])

  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.url) {
          try {
            const domain = new URL(tabs[0].url).hostname
            setCurrentDomain(domain)

            chrome.storage.local.get(['domainData'], (result) => {
              const data = result.domainData || {}

              // real trackers for current domain
              if (data[domain]) {
                setTrackers(data[domain].trackers || [])
              } else {
                setTrackers([])
              }

              // overview stats across all domains
              const allDomains = Object.keys(data)
              let totalTrackers = 0
              const topSitesList = []

              allDomains.forEach(d => {
                const count = data[d].trackers?.length || 0
                totalTrackers += count
                if (count > 0) {
                  const topType = data[d].trackers[0]?.type || 'Analytics'
                  topSitesList.push({ site: d, count, level: topType })
                }
              })

              topSitesList.sort((a, b) => b.count - a.count)

              setTopSites(topSitesList.slice(0, 5))

              // real cookies for current domain
              chrome.cookies.getAll({ url: tabs[0].url }, (cookies) => {
                const thirdParty = cookies.filter(c => !c.domain.includes(domain))
                setStats([
                  { label: 'Trackers today', value: String(totalTrackers), sub: `across ${allDomains.length} sites` },
                  { label: 'Cookies stored', value: String(cookies.length), sub: `${thirdParty.length} third-party` },
                  { label: 'Data brokers', value: '6', sub: 'have your profile' },
                  { label: 'Breach exposure', value: '2', sub: 'emails leaked' },
                ])
                const categorized = cookies.map(c => {
                  const name = c.name.toLowerCase()
                  let type = 'Functional'
                  if (name.includes('_ga') || name.includes('utm') || name.includes('analytics')) type = 'Analytics'
                  else if (name.includes('_fb') || name.includes('ads') || name.includes('gcl')) type = 'Advertising'
                  else if (name.includes('_hj') || name.includes('hotjar')) type = 'Session replay'
                  else if (name.includes('cf_') || name.includes('sec')) type = 'Security'

                  let expiry = 'session'
                  if (c.expirationDate) {
                    const days = Math.round((c.expirationDate * 1000 - Date.now()) / (1000 * 60 * 60 * 24))
                    if (days > 365) expiry = `${Math.round(days / 365)}yr`
                    else if (days > 30) expiry = `${Math.round(days / 30)}mo`
                    else expiry = `${days}d`
                  }

                  return { name: c.name, type, expiry }
                })

setCookies(categorized)
              })
            })
          } catch {
            setCurrentDomain(tabs[0].url)
          }
        }
      })
    } else {
      setTimeout(() => setCurrentDomain('example.com'), 0)
    }
  }, [])
  const rescan = () => {
    setScanning(true)
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url) {
        const domain = new URL(tabs[0].url).hostname
        chrome.storage.local.get(['domainData'], (result) => {
          const data = result.domainData || {}
          if (data[domain]) {
            setTrackers(data[domain].trackers || [])
          }
          const allDomains = Object.keys(data)
          let totalTrackers = 0
          const topSitesList = []
          allDomains.forEach(d => {
            const count = data[d].trackers?.length || 0
            totalTrackers += count
            if (count > 0) {
              topSitesList.push({ site: d, count, level: data[d].trackers[0]?.type || 'Analytics' })
            }
          })
          topSitesList.sort((a, b) => b.count - a.count)
          setTopSites(topSitesList.slice(0, 5))
          const now = new Date()
          setLastScanned(`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`)
          setScanning(false)
        })
      } else {
        setScanning(false)
      }
    })
  }

  const risk = useMemo(() => {
    console.log('trackers:', trackers)
    console.log('cookies:', cookies)
    const trackerCount = trackers.length
    const hasAdTrackers = trackers.some(t => t.type === 'Advertising' || t.type === 'Behavioural')
    const hasSessionReplay = trackers.some(t => t.type === 'Session replay')
    const hasFingerprint = trackers.some(t => t.type === 'Fingerprint')
    const cookieCount = cookies.length

    let score = 0
    score += trackerCount * 2
    if (hasAdTrackers) score += 10
    if (hasSessionReplay) score += 15
    if (hasFingerprint) score += 15
    score += Math.floor(cookieCount / 5)

    if (score >= 30) return 'High'
    if (score >= 10) return 'Medium'
    return 'Low'
  }, [trackers, cookies])

  return (
    <div className="w-[380px] bg-white font-sans">
      <div className="px-4 pt-3 pb-0 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-purple-600" />
            <span className="text-sm font-medium text-gray-900">Footprint Tracker</span>
          </div>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getRiskColor(risk)}`}>
            Risk: {risk}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
          <Activity size={12} />
          {currentDomain}
        </div>
        <div className="flex">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-xs border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-600 text-purple-600 font-medium'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="p-4 min-h-[260px]">
        {activeTab === 'trackers' && <TrackersTab trackers={trackers} />}
        {activeTab === 'overview' && <OverviewTab stats={stats} topSites={topSites} />}
        {activeTab === 'cookies' && <CookiesTab cookies={cookies} />}
        {activeTab === 'breaches' && <BreachesTab />}
        {activeTab === 'perms' && <PermsTab domain={currentDomain} />}
      </div>

      <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
        <span className="text-xs text-gray-400">
          {lastScanned ? `Scanned: ${lastScanned}` : 'Not scanned yet'}
        </span>
        <button
          onClick={rescan}
          disabled={scanning}
          className="text-xs text-purple-600 font-medium disabled:opacity-50"
        >
          {scanning ? 'Scanning...' : '🔄 Rescan'}
        </button>
      </div>
    </div>
  )
}