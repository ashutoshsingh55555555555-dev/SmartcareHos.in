const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = global.db.jobs.map(job => {
      const hospital = global.db.hospitals.find(h => h._id === job.hospital);
      return {
        ...job,
        hospitalName: hospital?.name || 'Unknown Hospital',
        applicants: global.db.jobApplications?.filter(a => a.jobId === job._id).length || 0
      };
    });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Post a new job
router.post('/post', auth, async (req, res) => {
  try {
    const { title, description, hospital } = req.body;
    
    if (!title || !hospital) {
      return res.status(400).json({ message: 'Title and hospital are required' });
    }

    const job = {
      _id: global.generateId('jobs'),
      title,
      description,
      hospital,
      postedBy: req.user?.id || null,
      createdAt: new Date()
    };

    global.db.jobs.push(job);
    res.json({ message: 'Job posted', job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Apply for a job
router.post('/apply/:id', auth, async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Login required to apply' });
    }

    const job = global.db.jobs.find(j => j._id === req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Initialize jobApplications if it doesn't exist
    if (!global.db.jobApplications) {
      global.db.jobApplications = [];
    }

    // Check if already applied
    const alreadyApplied = global.db.jobApplications.some(
      a => a.jobId === req.params.id && a.userId === req.user.id
    );
    
    if (alreadyApplied) {
      return res.status(400).json({ message: 'Already applied for this job' });
    }

    const application = {
      _id: global.generateId('jobApplications'),
      jobId: req.params.id,
      userId: req.user.id,
      appliedAt: new Date()
    };

    global.db.jobApplications.push(application);
    res.json({ message: 'Application submitted (demo)', application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's job applications
router.get('/my-applications', auth, async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Login required' });
    }
    if (!global.db.jobApplications) {
      global.db.jobApplications = [];
    }
    const apps = global.db.jobApplications.filter(a => a.userId === req.user.id).map(app => {
      const job = global.db.jobs.find(j => j._id === app.jobId);
      return { ...app, jobTitle: job?.title || 'Unknown Job' };
    });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
