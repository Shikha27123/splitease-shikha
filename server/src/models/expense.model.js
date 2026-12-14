import mongoose from 'mongoose'

const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, enum: ['travel', 'groceries', 'other'], default: 'other' },
  groupId: { type: String, required: true, index: true },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  spentAt: { type: Date, default: Date.now },
}, { timestamps: true })

export const Expense = mongoose.model('Expense', expenseSchema)
