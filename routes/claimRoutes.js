const express = require('express');
const mongoose = require('mongoose');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/claims
// @desc    Submit a claim for a found item
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { itemId, proofDescription, contactInfo } = req.body;

    if (!itemId || !proofDescription) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and ownership proof description are required.'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ success: false, message: 'Invalid item ID format.' });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    if (item.type !== 'found') {
      return res.status(400).json({
        success: false,
        message: 'Claims can only be submitted for found items.'
      });
    }

    if (item.status === 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'This item has already been resolved.'
      });
    }

    if (item.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot submit a claim on your own reported item.'
      });
    }

    const existingClaim = await Claim.findOne({
      item: itemId,
      claimant: req.user._id,
      status: 'pending'
    });

    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending claim for this item.'
      });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user._id,
      proofDescription: proofDescription.trim(),
      contactInfo: contactInfo ? contactInfo.trim() : req.user.email
    });

    const populatedClaim = await Claim.findById(claim._id)
      .populate('item', 'title type category location date status')
      .populate('claimant', 'name email studentId');

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully and is pending admin review.',
      claim: populatedClaim
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(' ') });
    }
    res.status(500).json({ success: false, message: 'Failed to submit claim.' });
  }
});

// @route   GET /api/claims/my
// @desc    Get all claims submitted by the logged-in user
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate('item', 'title type category location date status imageUrl')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load your claims.' });
  }
});

module.exports = router;
