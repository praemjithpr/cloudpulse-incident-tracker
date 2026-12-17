const Incident = require('../models/Incident');

// @desc    Create a new incident
// @route   POST /api/incidents
const createIncident = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.status === 'Resolved' && !payload.resolvedAt) {
      payload.resolvedAt = new Date();
    }
    const incident = await Incident.create(payload);
    const populated = await incident.populate('service', 'name status');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all incidents (with optional status, severity, service filters)
// @route   GET /api/incidents
const getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.service) filter.service = req.query.service;

    const incidents = await Incident.find(filter)
      .populate('service', 'name status')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: incidents.length, data: incidents });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single incident by ID
// @route   GET /api/incidents/:id
const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id).populate('service', 'name status');
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }
    res.status(200).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

// @desc    Update an incident
// @route   PUT /api/incidents/:id
const updateIncident = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.status === 'Resolved') {
      updates.resolvedAt = new Date();
    } else if (updates.status && updates.status !== 'Resolved') {
      updates.resolvedAt = null;
    }

    const incident = await Incident.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('service', 'name status');

    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }
    res.status(200).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete an incident
// @route   DELETE /api/incidents/:id
const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }
    res.status(200).json({ success: true, message: 'Incident deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident
};
