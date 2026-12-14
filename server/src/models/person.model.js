import mongoose from 'mongoose'

const personSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  groupIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }],
}, { timestamps: true })

personSchema.index({ ownerId: 1, email: 1 }, { unique: true })
export const Person = mongoose.model('Person', personSchema)
