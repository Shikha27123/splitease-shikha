import { ApiError } from '../utils/ApiError.js'
import { Expense } from '../models/expense.model.js'
import { Group } from '../models/group.model.js'
import { Person } from '../models/person.model.js'

async function acceptedGroup(userId, groupId) {
  const group = await Group.findOne({ _id: groupId, 'members': { $elemMatch: { userId, status: 'accepted' } } })
  if (!group) throw new ApiError(403, 'You must accept the group invitation before using its expenses')
  return group
}

export async function listExpenses(userId, groupId) { await acceptedGroup(userId, groupId); return Expense.find({ groupId }).populate('paidBy', 'name email').populate('addedBy', 'name email').sort({ spentAt: -1 }) }

export async function createExpense(userId, data) {
  const group = await acceptedGroup(userId, data.groupId)
  const member = group.members.find((item) => item.userId?.toString() === userId.toString() && item.status === 'accepted')
  const person = member?.personId ? await Person.findById(member.personId) : null
  if (!person) throw new ApiError(404, 'Your member profile is not available in this group')
  return Expense.create({ ...data, paidBy: person._id, ownerId: userId, addedBy: userId })
}

export async function updateExpense(userId, id, data) { const expense = await Expense.findOne({ _id: id }); if (!expense) throw new ApiError(404, 'Expense not found'); await acceptedGroup(userId, expense.groupId); if (expense.addedBy?.toString() !== userId.toString()) throw new ApiError(403, 'You can only edit your own expenses'); return Expense.findByIdAndUpdate(id, data, { new: true, runValidators: true }) }
export async function deleteExpense(userId, id) { const expense = await Expense.findOne({ _id: id }); if (!expense) throw new ApiError(404, 'Expense not found'); await acceptedGroup(userId, expense.groupId); if (expense.addedBy?.toString() !== userId.toString()) throw new ApiError(403, 'You can only delete your own expenses'); return Expense.findByIdAndDelete(id) }
export async function createPerson(ownerId, data) { return Person.create({ ...data, ownerId }) }
export async function listPeople(ownerId) { return Person.find({ ownerId }).sort({ name: 1 }) }
