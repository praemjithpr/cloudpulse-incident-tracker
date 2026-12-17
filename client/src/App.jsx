import { useEffect, useState } from 'react';
import { api } from './services/api';

const STATUSES = ['Investigating', 'Identified', 'Monitoring', 'Resolved'];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function App() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({ status: '', severity: '' });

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
    loadData();
  }, [filters.status, filters.severity]);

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

  const activeIncidents = incidents.filter((i) => i.status !== 'Resolved').length;
  const criticalIncidents = incidents.filter(
    (i) => i.severity === 'Critical' && i.status !== 'Resolved'
  ).length;
  const resolvedIncidents = incidents.filter((i) => i.status === 'Resolved').length;

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>CloudPulse</h1>
          <p>Service Health &amp; Incident Status Tracker</p>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Services</div>
          <div className="stat-value">{services.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Incidents</div>
          <div className="stat-value">{activeIncidents}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Critical Active</div>
          <div className="stat-value">{criticalIncidents}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Resolved</div>
          <div className="stat-value">{resolvedIncidents}</div>
        </div>
      </section>

      <div className="main-grid">
        <section className="panel">
          <h2>Services</h2>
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
              <option value="Operational">Operational</option>
              <option value="Degraded">Degraded</option>
              <option value="Outage">Outage</option>
            </select>
            <button type="submit" className="btn-primary">
              Add Service
            </button>
          </form>

          <div className="list">
            {services.map((svc) => (
              <div key={svc._id} className="item-card">
                <div>
                  <strong>{svc.name}</strong>
                  <div className="item-meta">
                    <span className={`badge badge-${svc.status}`}>{svc.status}</span>
                    Team: {svc.ownerTeam}
                  </div>
                </div>
                <button className="btn-danger" onClick={() => handleDeleteService(svc._id)}>
                  Delete
                </button>
              </div>
            ))}
            {!loading && services.length === 0 && (
              <p className="item-meta">No services registered yet.</p>
            )}
          </div>
        </section>

        <section className="panel">
          <h2>Incidents</h2>
          <form className="form-stack" onSubmit={handleCreateIncident}>
            <input
              placeholder="Incident title"
              value={incidentForm.title}
              onChange={(e) => setIncidentForm({ ...incidentForm, title: e.target.value })}
              required
            />
            <textarea
              rows={2}
              placeholder="Describe the incident..."
              value={incidentForm.description}
              onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })}
              required
            />
            <div className="filters">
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

          <div className="filters">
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
          </div>

          <div className="list">
            {incidents.map((inc) => (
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
                  <button className="btn-danger" onClick={() => handleDeleteIncident(inc._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {!loading && incidents.length === 0 && (
              <p className="item-meta">No incidents match the current filters.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
