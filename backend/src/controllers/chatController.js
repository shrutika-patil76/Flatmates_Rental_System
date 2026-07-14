const Message = require('../models/Message');
const Interest = require('../models/Interest');

// Verify the user belongs to this chat (interest must be accepted)
async function verifyAccess(interestId, userId) {
  const interest = await Interest.findById(interestId);
  if (!interest || interest.status !== 'accepted') return false;
  const id = userId.toString();
  return interest.tenant.toString() === id || interest.owner.toString() === id;
}

exports.getMessages = async (req, res) => {
  try {
    const { interestId } = req.params;
    const hasAccess = await verifyAccess(interestId, req.user._id);
    if (!hasAccess) return res.status(403).json({ message: 'Access denied' });

    const messages = await Message.find({ interest: interestId })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
