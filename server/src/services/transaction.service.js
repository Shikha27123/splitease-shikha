import { ApiError } from '../utils/ApiError.js'
import { Expense } from '../models/expense.model.js'
import { Group } from '../models/group.model.js'
import { Person } from '../models/person.model.js'

async function acceptedGroup(userId, groupId) {
  const group = await Group.findOne({ _id: groupId, 'members': { $elemMatch: { userId, status: 'accepted' } } })
  if (!group) throw new ApiError(404, 'Group not found')
  return group
}

export async function listExpenses(userId, groupId) {
  let groupIds
  if (groupId) {
    await acceptedGroup(userId, groupId)
    groupIds = [groupId]
  } else {
    const groups = await Group.find({ $or: [{ ownerId: userId }, { members: { $elemMatch: { userId, status: 'accepted' } } }] }).select('_id')
    groupIds = groups.map((group) => group._id.toString())
  }

  return Expense.find({ groupId: { $in: groupIds } })
    .populate('paidBy', 'name email')
    .populate('addedBy', 'name email')
    .sort({ spentAt: -1 })
}

export async function createExpense(userId, data) {
  const group = await acceptedGroup(userId, data.groupId)
  const member = group.members.find((item) => item.userId?.toString() === userId.toString() && item.status === 'accepted')
  const person = member?.personId ? await Person.findById(member.personId) : null
  if (!person) throw new ApiError(404, 'Your member profile is not available in this group')
  return Expense.create({ ...data, paidBy: person._id, ownerId: userId, addedBy: userId })
}

export async function updateExpense(userId, id, data, groupId) { const expense = await Expense.findOne({ _id: id }); if (!expense) throw new ApiError(404, 'Expense not found'); if (groupId && expense.groupId !== groupId) throw new ApiError(404, 'Expense not found'); await acceptedGroup(userId, groupId || expense.groupId); if (expense.addedBy?.toString() !== userId.toString()) throw new ApiError(403, 'You can only edit your own expenses'); return Expense.findByIdAndUpdate(id, data, { new: true, runValidators: true }) }
export async function deleteExpense(userId, id, groupId) { const expense = await Expense.findOne({ _id: id }); if (!expense) throw new ApiError(404, 'Expense not found'); if (groupId && expense.groupId !== groupId) throw new ApiError(404, 'Expense not found'); await acceptedGroup(userId, groupId || expense.groupId); if (expense.addedBy?.toString() !== userId.toString()) throw new ApiError(403, 'You can only delete your own expenses'); return Expense.findByIdAndDelete(id) }
export async function createPerson(ownerId, data) { return Person.create({ ...data, ownerId }) }
export async function listPeople(ownerId) { return Person.find({ ownerId }).sort({ name: 1 }) }
export async function deletePerson(ownerId, id) {
  const person = await Person.findOne({ _id: id, ownerId })
  if (!person) throw new ApiError(404, 'Person not found')

  const deletedExpenses = await Expense.deleteMany({ paidBy: person._id })
  await Group.updateMany(
    { $or: [{ memberIds: person._id }, { 'members.personId': person._id }] },
    { $pull: { memberIds: person._id, members: { personId: person._id } } },
  )
  await Person.deleteOne({ _id: person._id })

  return { person, deletedExpenses: deletedExpenses.deletedCount }
}
