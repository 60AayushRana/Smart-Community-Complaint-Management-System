const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

// Get all complaints
// Public for users, filtered for staff/admin
router.get('/', protect, async (req, res) => {
  try {
    let query;

    if (req.user.role === 'admin') {
      query = Complaint.find();
    } else if (req.user.role === 'staff') {
      query = Complaint.find({ assignedTo: req.user.id });
    } else {
      query = Complaint.find({ user: req.user.id });
    }

    // Add filters
    if (req.query.category) {
      query = query.where('category').equals(req.query.category);
    }
    if (req.query.status) {
      query = query.where('status').equals(req.query.status);
    }
    if (req.query.priority) {
      query = query.where('priority').equals(req.query.priority);
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Complaint.countDocuments(query);

    query = query.skip(startIndex).limit(limit);

    // Populate user and assigned staff details
    query = query.populate('user', 'name email')
                 .populate('assignedTo', 'name email');

    const complaints = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.json({
      success: true,
      count: complaints.length,
      pagination,
      data: complaints
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single complaint
router.get('/:id', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email')
      .populate('assignedTo', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Make sure user owns complaint or is staff/admin
    if (complaint.user._id.toString() !== req.user.id && 
        req.user.role === 'user' &&
        complaint.assignedTo?._id.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(complaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create complaint
router.post('/',
  [
    protect,
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').isIn(['maintenance', 'security', 'cleanliness', 'noise', 'parking', 'others'])
      .withMessage('Invalid category'),
    body('priority').isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
    body('location').trim().notEmpty().withMessage('Location is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const complaint = await Complaint.create({
        ...req.body,
        user: req.user.id
      });

      res.status(201).json(complaint);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Update complaint
router.put('/:id', protect, async (req, res) => {
  try {
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Make sure user owns complaint or is staff/admin
    if (complaint.user.toString() !== req.user.id && 
        req.user.role === 'user' &&
        complaint.assignedTo?.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Update fields based on user role
    if (req.user.role === 'user') {
      // Users can only update certain fields
      const allowedUpdates = ['title', 'description', 'category', 'priority', 'location'];
      Object.keys(req.body).forEach(key => {
        if (allowedUpdates.includes(key)) {
          complaint[key] = req.body[key];
        }
      });
    } else {
      // Staff and admin can update all fields
      complaint = await Complaint.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
    }

    await complaint.save();
    res.json(complaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment to complaint
router.post('/:id/comments', 
  [
    protect,
    body('text').trim().notEmpty().withMessage('Comment text is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const complaint = await Complaint.findById(req.params.id);

      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      // Add comment
      complaint.comments.unshift({
        text: req.body.text,
        user: req.user.id
      });

      await complaint.save();
      res.json(complaint.comments);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Add rating to complaint
router.post('/:id/rating',
  [
    protect,
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const complaint = await Complaint.findById(req.params.id);

      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      // Only complaint owner can add rating
      if (complaint.user.toString() !== req.user.id) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      // Only resolved complaints can be rated
      if (complaint.status !== 'resolved') {
        return res.status(400).json({ message: 'Only resolved complaints can be rated' });
      }

      complaint.rating = req.body.rating;
      await complaint.save();

      res.json(complaint);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Delete complaint
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    await complaint.remove();
    res.json({ message: 'Complaint removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;