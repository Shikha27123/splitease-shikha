import mongoose from 'mongoose'

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  category: { type: String, enum: ['travel', 'groceries', 'other'], default: 'other' },
  budget: { type: Number, default: 0, min: 0 },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Person' }],
  members: [{
    personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    respondedAt: Date,
  }],
}, { timestamps: true })

export const Group = mongoose.model('Group', groupSchema)
