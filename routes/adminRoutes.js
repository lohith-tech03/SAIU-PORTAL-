const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, adminOnly);

// @route   GET /api/admin/stats
// @desc    Get portal statistics for admin dashboard
// @access  Admin
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, lostItems, foundItems, resolvedItems, pendingClaims, totalClaims] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Item.countDocuments({ type: 'lost' }),
        Item.countDocuments({ type: 'found' }),
        Item.countDocuments({ status: 'resolved' }),
        Claim.countDocuments({ status: 'pending' }),
        Claim.countDocuments()
      ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        lostItems,
        foundItems,
        totalItems: lostItems + foundItems,
        resolvedItems,
        pendingClaims,
        totalClaims
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load statistics.' });
  }
});

// @route   GET /api/admin/items
// @desc    Get all listings for admin management
// @access  Admin
router.get('/items', async (req, res) => {
  try {
    const items = await Item.find()
      .populate('reportedBy', 'name email studentId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch items.' });
  }
});

// @route   PUT /api/admin/items/:id/status
// @desc    Update item status (open, claimed, resolved)
// @access  Admin
router.put('/items/:id/status', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid item ID format.' });
    }

    const { status } = req.body;
    if (!['open', 'claimed', 'resolved'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be open, claimed, or resolved.'
      });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Item status updated to ${status}.`,
      item
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update item status.' });
  }
});

// @route   GET /api/admin/claims
// @desc    Get all claims for admin review
// @access  Admin
router.get('/claims', async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('item', 'title type category location date status')
      .populate('claimant', 'name email studentId')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch claims.' });
  }
});

// @route   PUT /api/admin/claims/:id
// @desc    Approve or reject a claim
// @access  Admin
router.put('/claims/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid claim ID format.' });
    }

    const { status, adminRemarks } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Claim status must be approved or rejected.'
      });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found.' });
    }

    claim.status = status;
    claim.adminRemarks = adminRemarks ? adminRemarks.trim() : '';
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = new Date();
    await claim.save();

    // Update associated item status when claim is approved
    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.item, { status: 'claimed' });
    }

    const updatedClaim = await Claim.findById(claim._id)
      .populate('item', 'title type category location date status')
      .populate('claimant', 'name email studentId')
      .populate('reviewedBy', 'name email');

    res.status(200).json({
      success: true,
      message: `Claim ${status} successfully.`,
      claim: updatedClaim
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update claim.' });
  }
});

module.exports = router;
