const express = require('express');
const mongoose = require('mongoose');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/items
// @desc    Get all lost & found items with search, filters, and date sorting
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, location, type, status, sort, limit } = req.query;

    const query = {};

    if (type && ['lost', 'found'].includes(type.toLowerCase())) {
      query.type = type.toLowerCase();
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (location && location !== 'all') {
      query.location = { $regex: location, $options: 'i' };
    }

    if (status && ['open', 'claimed', 'resolved'].includes(status.toLowerCase())) {
      query.status = status.toLowerCase();
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { category: regex }
      ];
    }

    // Custom feature: Date sorting (supports newest/date_desc or oldest/date_asc)
    let sortOption = { date: -1, createdAt: -1 };
    if (sort === 'oldest' || sort === 'date_asc') {
      sortOption = { date: 1, createdAt: 1 };
    }

    let dbQuery = Item.find(query)
      .populate('reportedBy', 'name email studentId')
      .sort(sortOption);

    const parsedLimit = parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      dbQuery = dbQuery.limit(parsedLimit);
    }

    const items = await dbQuery;

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve items.' });
  }
});

// @route   GET /api/items/my
// @desc    Get items reported by the logged-in user
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const items = await Item.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch your listings.' });
  }
});

// @route   GET /api/items/:id
// @desc    Get single item by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid item ID format.' });
    }

    const item = await Item.findById(req.params.id).populate('reportedBy', 'name email studentId');
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    res.status(200).json({
      success: true,
      item
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve item.' });
  }
});

// @route   POST /api/items
// @desc    Report a new lost or found item
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, type, category, description, location, date, imageUrl } = req.body;

    if (!title || !type || !category || !description || !location || !date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide item name, type, category, description, location, and date.'
      });
    }

    let resolvedImageUrl = '';
    if (req.file) {
      resolvedImageUrl = `/uploads/${req.file.filename}`;
    } else if (imageUrl && imageUrl.trim()) {
      resolvedImageUrl = imageUrl.trim();
    }

    const item = await Item.create({
      title: title.trim(),
      type: type.toLowerCase(),
      category,
      description: description.trim(),
      location: location.trim(),
      date: new Date(date),
      imageUrl: resolvedImageUrl,
      reportedBy: req.user._id
    });

    const populatedItem = await Item.findById(item._id).populate('reportedBy', 'name email studentId');

    res.status(201).json({
      success: true,
      message: `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully.`,
      item: populatedItem
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(' ') });
    }
    res.status(500).json({ success: false, message: 'Failed to create item listing.' });
  }
});

// @route   PUT /api/items/:id
// @desc    Update an item listing (owner or admin only)
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid item ID format.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this listing.'
      });
    }

    const updatableFields = ['title', 'type', 'category', 'description', 'location', 'date', 'status', 'imageUrl'];
    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        item[field] = field === 'date' ? new Date(req.body[field]) : req.body[field];
      }
    });

    const updatedItem = await item.save();

    res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      item: updatedItem
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(' ') });
    }
    res.status(500).json({ success: false, message: 'Failed to update item.' });
  }
});

// @route   DELETE /api/items/:id
// @desc    Delete an item listing (owner or admin only)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid item ID format.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this listing.'
      });
    }

    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Item listing deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete item.' });
  }
});

module.exports = router;
