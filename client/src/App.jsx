import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from './services/api';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function decodeJwtPayload(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(base64));
}

const STATUSES = ['Investigating', 'Identified', 'Monitoring', 'Resolved'];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const SERVICE_STATUSES = ['Operational', 'Degraded', 'Outage'];

const SEVERITY_COLORS = {
  Critical: '#dc2626',
  High: '#ea580c',
  Medium: '#ca8a04',
  Low: '#0284c7'
};

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.59H1.27a12 12 0 0 0 0 10.82l4.01-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.59l4.01 3.11c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const googleBtnRef = useRef(null);

  const persistUser = async (profile) => {
    try {
      setAuthError('');
      await api.login(profile);
    } catch {
      // Allow UI sign-in even if backend DB is temporarily unreachable
    }
    onAuth(profile);
  };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleBtnRef.current) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          try {
            const payload = decodeJwtPayload(response.credential);
            persistUser({
              name: payload.name || payload.email,
              email: payload.email,
              picture: payload.picture || '',
              provider: 'Google'
            });
          } catch {
            setAuthError('Failed to verify Google sign-in response.');
          }
        }
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 356,
        text: 'continue_with'
      });
      return true;
    };

    if (initGoogle()) return;
    const timer = setInterval(() => {
      if (initGoogle()) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const displayName =
      mode === 'signup' && name.trim()
        ? name.trim()
        : email.split('@')[0] || 'Engineer';
    persistUser({
      name: displayName,
      email: email.trim(),
      picture: '',
      provider: 'Email & Password'
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="brand-mark">
          <span className="brand-dot" />
          CloudPulse
        </div>

        <div>
          <h1>Modern Cloud Service &amp; Incident Operations</h1>
          <p>
            Track service health, log operational incidents with severity levels,
            and coordinate resolution workflows from one unified dashboard.
          </p>
          <div className="feature-list">
            <div className="feature-item">
              <span className="feature-check">✓</span>
              Real-time service health &amp; uptime metrics
            </div>
            <div className="feature-item">
              <span className="feature-check">✓</span>
              Severity-based incident lifecycle tracking
            </div>
            <div className="feature-item">
              <span className="feature-check">✓</span>
              Backed by MongoDB, Express.js, React &amp; Node.js
            </div>
          </div>
        </div>

        <div className="auth-hero-footer">
          CloudPulse • Built for Cloud &amp; DevOps Reliability
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Sign in to access your CloudPulse workspace.'
              : 'Get started with service health & incident monitoring.'}
          </p>

          {authError && <div className="error-banner">{authError}</div>}

          {GOOGLE_CLIENT_ID ? (
            <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center' }} />
          ) : (
            <button
              type="button"
              className="btn-google"
              onClick={() =>
                persistUser({
                  name: 'Demo Engineer',
                  email: 'demo@cloudpulse.dev',
                  picture: '',
                  provider: 'Google'
                })
              }
            >
              <GoogleIcon />
              Continue with Google
            </button>
          )}

          <div className="divider">or continue with email</div>

          <form className="form-stack" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              placeholder="Work email (e.g. you@company.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            <button type="submit" className="btn-primary">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="auth-toggle">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?
                <button type="button" onClick={() => setMode('signup')}>
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?
                <button type="button" onClick={() => setMode('login')}>
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cloudpulse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastSynced, setLastSynced] = useState('');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('cloudpulse_theme') === 'dark');
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    localStorage.setItem('cloudpulse_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleCopyIncident = async (inc) => {
    const text = `[${inc.severity}] ${inc.title} — Status: ${inc.status} | Service: ${inc.service?.name || 'Unknown'} | ${inc.description}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(inc._id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // ignore clipboard failures
    }
  };

  const [filters, setFilters] = useState({ status: '', severity: '' });
  const [serviceSearch, setServiceSearch] = useState('');
  const [incidentSearch, setIncidentSearch] = useState('');

  const [serviceForm, setServiceForm] = useState({
    name: '',
    ownerTeam: '',
    description: '',
    status: 'Operational'
  });

  const [incidentForm, setIncidentForm] = useState({
    title: '',
    description: '',
    service: '',
    severity: 'Medium'
  });

  const handleAuth = (profile) => {
    setUser(profile);
    localStorage.setItem('cloudpulse_user', JSON.stringify(profile));
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem('cloudpulse_user');
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [svcRes, incRes] = await Promise.all([
        api.getServices(),
        api.getIncidents(filters)
      ]);
      setServices(svcRes.data);
      setIncidents(incRes.data);
      setLastSynced(new Date().toLocaleTimeString());
      if (!incidentForm.service && svcRes.data.length > 0) {
        setIncidentForm((prev) => ({ ...prev, service: svcRes.data[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, filters.status, filters.severity]);

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.createService(serviceForm);
      setServiceForm({ name: '', ownerTeam: '', description: '', status: 'Operational' });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateServiceStatus = async (id, status) => {
    try {
      setError('');
      await api.updateService(id, { status });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteService = async (id) => {
    try {
      setError('');
      await api.deleteService(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateIncident = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.createIncident(incidentForm);
      setIncidentForm((prev) => ({ ...prev, title: '', description: '' }));
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateIncidentStatus = async (id, status) => {
    try {
      setError('');
      await api.updateIncident(id, { status });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteIncident = async (id) => {
    try {
      setError('');
      await api.deleteIncident(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const metrics = useMemo(() => {
    const operationalCount = services.filter((s) => s.status === 'Operational').length;
    const healthPct =
      services.length > 0 ? Math.round((operationalCount / services.length) * 100) : 100;
    const active = incidents.filter((i) => i.status !== 'Resolved').length;
    const criticalActive = incidents.filter(
      (i) => i.severity === 'Critical' && i.status !== 'Resolved'
    ).length;
    const resolved = incidents.filter((i) => i.status === 'Resolved').length;

    const bySeverity = SEVERITIES.map((sev) => ({
      severity: sev,
      count: incidents.filter((i) => i.severity === sev).length
    }));
    const maxSev = Math.max(1, ...bySeverity.map((b) => b.count));

    const resolvedWithTime = incidents.filter((i) => i.status === 'Resolved' && i.resolvedAt && i.createdAt);
    const avgMttrMinutes =
      resolvedWithTime.length > 0
        ? Math.round(
            resolvedWithTime.reduce(
              (sum, i) => sum + Math.max(0, new Date(i.resolvedAt) - new Date(i.createdAt)),
              0
            ) /
              resolvedWithTime.length /
              60000
          )
        : 0;

    return {
      operationalCount,
      healthPct,
      active,
      criticalActive,
      resolved,
      bySeverity,
      maxSev,
      avgMttrMinutes
    };
  }, [services, incidents]);

  const handleExportCSV = () => {
    const header = ['Title', 'Service', 'Severity', 'Status', 'Created At', 'Resolved At'];
    const rows = filteredIncidents.map((i) => [
      `"${(i.title || '').replace(/"/g, '""')}"`,
      `"${(i.service?.name || 'Unknown').replace(/"/g, '""')}"`,
      i.severity,
      i.status,
      i.createdAt ? new Date(i.createdAt).toISOString() : '',
      i.resolvedAt ? new Date(i.resolvedAt).toISOString() : ''
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cloudpulse-incidents.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredServices = services.filter(
    (s) =>
      s.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      s.ownerTeam.toLowerCase().includes(serviceSearch.toLowerCase())
  );

  const filteredIncidents = incidents.filter(
    (i) =>
      i.title.toLowerCase().includes(incidentSearch.toLowerCase()) ||
      i.description.toLowerCase().includes(incidentSearch.toLowerCase())
  );

  if (!user) {
    return <AuthPage onAuth={handleAuth} />;
  }

  return (
    <div
      className="app-shell"
      style={darkMode ? { backgroundColor: '#0b1120', color: '#e2e8f0' } : undefined}
    >
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <span className="brand-dot" />
            CloudPulse
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span>Overview</span>
          </button>
          <button
            className={`nav-btn ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            <span>Services</span>
            <span className="nav-pill">{services.length}</span>
          </button>
          <button
            className={`nav-btn ${activeTab === 'incidents' ? 'active' : ''}`}
            onClick={() => setActiveTab('incidents')}
          >
            <span>Incidents</span>
            <span className="nav-pill">{metrics.active}</span>
          </button>
          <button
            className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <span>Analytics</span>
          </button>
          <button
            className={`nav-btn ${activeTab === 'runbooks' ? 'active' : ''}`}
            onClick={() => setActiveTab('runbooks')}
          >
            <span>Runbooks</span>
          </button>
          <button
            className={`nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span>Settings</span>
          </button>
        </nav>

        <div className="sidebar-user">
          <div className="user-row">
            <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div className="user-meta">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <button
            className="btn-signout"
            onClick={() => setDarkMode((d) => !d)}
          >
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button className="btn-signout" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>
              {activeTab === 'overview' && 'Operations Overview'}
              {activeTab === 'services' && 'Service Registry'}
              {activeTab === 'incidents' && 'Incident Management'}
              {activeTab === 'analytics' && 'Reliability Analytics'}
              {activeTab === 'runbooks' && 'DevOps Runbooks'}
              {activeTab === 'settings' && 'Workspace Settings'}
            </h1>
            <p>
              {activeTab === 'overview' && 'Live health metrics and incident breakdown across your services.'}
              {activeTab === 'services' && 'Register, monitor, and update cloud service health.'}
              {activeTab === 'incidents' && 'Log, filter, and resolve active incidents.'}
              {activeTab === 'analytics' && 'Status distribution and resolution rate computed from MongoDB.'}
              {activeTab === 'runbooks' && 'Standard operating procedures for rapid incident response.'}
              {activeTab === 'settings' && 'Manage your account and inspect API connectivity.'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {lastSynced && (
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Synced: {lastSynced}
              </span>
            )}
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '6px 12px', fontSize: '0.82rem' }}
              onClick={loadData}
            >
              Refresh
            </button>
            <div className="status-chip">
              <span className="status-dot" />
              {metrics.healthPct}% Operational
            </div>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {activeTab === 'overview' && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Services</div>
                <div className="stat-value">{services.length}</div>
                <div className="stat-hint">{metrics.operationalCount} operational</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Active Incidents</div>
                <div className="stat-value">{metrics.active}</div>
                <div className="stat-hint">Across all severities</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Critical Active</div>
                <div className="stat-value" style={{ color: '#dc2626' }}>
                  {metrics.criticalActive}
                </div>
                <div className="stat-hint">Requires immediate triage</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Resolved</div>
                <div className="stat-value" style={{ color: '#16a34a' }}>
                  {metrics.resolved}
                </div>
                <div className="stat-hint">Completed lifecycle</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Avg MTTR</div>
                <div className="stat-value">{metrics.avgMttrMinutes}m</div>
                <div className="stat-hint">Mean time to resolve</div>
              </div>
            </section>

            <div className="grid-2">
              <section className="panel">
                <h2>Incidents by Severity</h2>
                <div className="bar-list">
                  {metrics.bySeverity.map((item) => (
                    <div key={item.severity} className="bar-row">
                      <div className="bar-label">
                        <span>{item.severity}</span>
                        <span>{item.count}</span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${(item.count / metrics.maxSev) * 100}%`,
                            backgroundColor: SEVERITY_COLORS[item.severity]
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="panel">
                <h2>Service Health Snapshot</h2>
                <div className="list">
                  {services.slice(0, 5).map((svc) => (
                    <div key={svc._id} className="item-card">
                      <div>
                        <strong>{svc.name}</strong>
                        <div className="item-meta">Team: {svc.ownerTeam}</div>
                      </div>
                      <span className={`badge badge-${svc.status}`}>{svc.status}</span>
                    </div>
                  ))}
                  {!loading && services.length === 0 && (
                    <p className="item-meta">No services yet. Add one in the Services tab.</p>
                  )}
                </div>
              </section>
            </div>
          </>
        )}

        {activeTab === 'services' && (
          <div className="grid-2">
            <section className="panel">
              <h2>Register New Service</h2>
              <form className="form-stack" onSubmit={handleCreateService}>
                <input
                  placeholder="Service name (e.g. Auth API)"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  required
                />
                <input
                  placeholder="Owner team (e.g. Platform)"
                  value={serviceForm.ownerTeam}
                  onChange={(e) => setServiceForm({ ...serviceForm, ownerTeam: e.target.value })}
                  required
                />
                <select
                  value={serviceForm.status}
                  onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })}
                >
                  {SERVICE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn-primary">
                  Add Service
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Registered Services ({filteredServices.length})</h2>
              <div className="filters">
                <input
                  placeholder="Search services or teams..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                />
              </div>
              <div className="list">
                {filteredServices.map((svc) => (
                  <div key={svc._id} className="item-card">
                    <div>
                      <strong>{svc.name}</strong>
                      <div className="item-meta">
                        <span className={`badge badge-${svc.status}`}>{svc.status}</span>
                        Team: {svc.ownerTeam}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <select
                        value={svc.status}
                        onChange={(e) => handleUpdateServiceStatus(svc._id, e.target.value)}
                      >
                        {SERVICE_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button className="btn-danger" onClick={() => handleDeleteService(svc._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {!loading && filteredServices.length === 0 && (
                  <p className="item-meta">No matching services found.</p>
                )}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="grid-2">
            <section className="panel">
              <h2>Log New Incident</h2>
              <form className="form-stack" onSubmit={handleCreateIncident}>
                <input
                  placeholder="Incident title"
                  value={incidentForm.title}
                  onChange={(e) => setIncidentForm({ ...incidentForm, title: e.target.value })}
                  required
                />
                <textarea
                  rows={3}
                  placeholder="Describe impact and symptoms..."
                  value={incidentForm.description}
                  onChange={(e) =>
                    setIncidentForm({ ...incidentForm, description: e.target.value })
                  }
                  required
                />
                <div className="row-2">
                  <select
                    value={incidentForm.service}
                    onChange={(e) => setIncidentForm({ ...incidentForm, service: e.target.value })}
                    required
                  >
                    <option value="">Select service...</option>
                    {services.map((svc) => (
                      <option key={svc._id} value={svc._id}>
                        {svc.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={incidentForm.severity}
                    onChange={(e) => setIncidentForm({ ...incidentForm, severity: e.target.value })}
                  >
                    {SEVERITIES.map((sev) => (
                      <option key={sev} value={sev}>
                        {sev}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn-primary" disabled={services.length === 0}>
                  Log Incident
                </button>
              </form>
            </section>

            <section className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h2 style={{ marginBottom: 0 }}>Active &amp; Past Incidents ({filteredIncidents.length})</h2>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={handleExportCSV}
                  disabled={filteredIncidents.length === 0}
                >
                  Export CSV
                </button>
              </div>
              <div className="filters">
                <input
                  placeholder="Search incidents..."
                  value={incidentSearch}
                  onChange={(e) => setIncidentSearch(e.target.value)}
                />
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">All Statuses</option>
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.severity}
                  onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                >
                  <option value="">All Severities</option>
                  {SEVERITIES.map((sev) => (
                    <option key={sev} value={sev}>
                      {sev}
                    </option>
                  ))}
                </select>
                {(filters.status || filters.severity || incidentSearch) && (
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => {
                      setFilters({ status: '', severity: '' });
                      setIncidentSearch('');
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
              <div className="list">
                {filteredIncidents.map((inc) => (
                  <div key={inc._id} className="item-card">
                    <div style={{ flex: 1 }}>
                      <strong>{inc.title}</strong>
                      <p className="item-meta">{inc.description}</p>
                      <div className="item-meta" style={{ marginTop: 8 }}>
                        <span className={`badge badge-${inc.severity}`}>{inc.severity}</span>
                        <span className={`badge badge-${inc.status}`}>{inc.status}</span>
                        Service: {inc.service?.name || 'Unknown'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <select
                        value={inc.status}
                        onChange={(e) => handleUpdateIncidentStatus(inc._id, e.target.value)}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                        onClick={() => handleCopyIncident(inc)}
                      >
                        {copiedId === inc._id ? 'Copied!' : 'Copy'}
                      </button>
                      <button className="btn-danger" onClick={() => handleDeleteIncident(inc._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {!loading && filteredIncidents.length === 0 && (
                  <p className="item-meta">No incidents match the current filters.</p>
                )}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid-2">
            <section className="panel">
              <h2>Incidents by Status</h2>
              <div className="bar-list">
                {STATUSES.map((st) => {
                  const count = incidents.filter((i) => i.status === st).length;
                  const pct = incidents.length > 0 ? Math.round((count / incidents.length) * 100) : 0;
                  return (
                    <div key={st} className="bar-row">
                      <div className="bar-label">
                        <span>{st}</span>
                        <span>
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor:
                              st === 'Resolved' ? '#16a34a' : st === 'Monitoring' ? '#ca8a04' : '#2563eb'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <section className="panel">
              <h2>Resolution Summary</h2>
              <div className="list">
                <div className="item-card">
                  <div>
                    <strong>Resolution Rate</strong>
                    <div className="item-meta">Resolved vs. total logged incidents</div>
                  </div>
                  <strong style={{ fontSize: '1.25rem', color: '#16a34a' }}>
                    {incidents.length > 0
                      ? Math.round((metrics.resolved / incidents.length) * 100)
                      : 0}
                    %
                  </strong>
                </div>
                <div className="item-card">
                  <div>
                    <strong>Average MTTR</strong>
                    <div className="item-meta">Computed from MongoDB timestamps</div>
                  </div>
                  <strong style={{ fontSize: '1.25rem' }}>{metrics.avgMttrMinutes}m</strong>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'runbooks' && (
          <div className="grid-2">
            <section className="panel">
              <h2>Critical Service Outage</h2>
              <div className="list">
                <div className="item-card">1. Verify service health endpoint &amp; container logs.</div>
                <div className="item-card">2. Log a Critical incident linked to the affected service.</div>
                <div className="item-card">3. Roll back the latest deployment if regression is detected.</div>
                <div className="item-card">4. Move status to Monitoring, then Resolved once stable.</div>
              </div>
            </section>
            <section className="panel">
              <h2>Database Connection Failure</h2>
              <div className="list">
                <div className="item-card">1. Confirm MONGODB_URI and Atlas IP Access List (0.0.0.0/0).</div>
                <div className="item-card">2. Inspect connection pool limits and slow query metrics.</div>
                <div className="item-card">3. Restart the API service and verify /api/health returns 200.</div>
                <div className="item-card">4. Export the incident CSV for post-mortem review.</div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'settings' && (
          <section className="panel" style={{ maxWidth: 520 }}>
            <h2>Account Profile</h2>
            <div className="list">
              <div className="item-card">
                <div>
                  <strong>{user.name}</strong>
                  <div className="item-meta">{user.email}</div>
                </div>
                <span className="badge badge-Operational">{user.provider}</span>
              </div>
              <div className="item-card">
                <div>
                  <strong>API Endpoint</strong>
                  <div className="item-meta">{import.meta.env.VITE_API_URL || '/api (local proxy)'}</div>
                </div>
                <span className="badge badge-Operational">Connected</span>
              </div>
            </div>
            <button
              className="btn-danger"
              style={{ marginTop: 16, padding: '10px 16px' }}
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
