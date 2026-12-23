import { ApiError } from '../utils/ApiError.js'
import { Expense } from '../models/expense.model.js'
import { Group } from '../models/group.model.js'
import { Person } from '../models/person.model.js'
import { User } from '../models/user.model.js'
import { calculateSettlementSummary } from '../utils/settlements.js'

async function migrateLegacyMembers() {
  const legacyGroups = await Group.find({ 'members.0': { $exists: false }, memberIds: { $exists: true, $ne: [] } })
  for (const group of legacyGroups) {
    const people = await Person.find({ _id: { $in: group.memberIds } })
    const owner = await User.findById(group.ownerId).select('name email')
    const members = []
    const ownerPerson = people.find((person) => person.email === owner?.email)
    if (owner) members.push({ personId: ownerPerson?._id, userId: owner._id, email: owner.email, name: owner.name, status: 'accepted', invitedBy: owner._id })
    for (const person of people) {
      if (person.email === owner?.email) continue
      const invitedUser = await User.findOne({ email: person.email }).select('_id name email')
      members.push({ personId: person._id, userId: invitedUser?._id, email: person.email, name: person.name, status: 'pending', invitedBy: group.ownerId })
    }
    await Group.updateOne({ _id: group._id }, { $set: { members } })
  }
}

export async function linkPendingInvitations(userId, email) {
  await Group.updateMany(
    { members: { $elemMatch: { email, userId: { $exists: false } } } },
    { $set: { 'members.$[member].userId': userId } },
    { arrayFilters: [{ 'member.email': email, 'member.userId': { $exists: false } }] },
  )
}

async function presentGroup(group, currentUserId) {
  const members = group.members || []
  const currentMembership = members.find((member) => member.userId?.toString() === currentUserId.toString())
  const isOwner = group.ownerId.toString() === currentUserId.toString()
  const canViewExpenses = isOwner || currentMembership?.status === 'accepted'
  const expenses = canViewExpenses
    ? await Expense.find({ groupId: group._id.toString() }).populate('paidBy', 'name email').populate('addedBy', 'name email').sort({ spentAt: -1 })
    : []
  return { ...group.toObject(), id: group.id, people: members, expenses, membershipStatus: currentMembership?.status || 'pending', isOwner }
}

export async function listGroups(currentUserId) {
  await migrateLegacyMembers()
  const groups = await Group.find({ $or: [{ ownerId: currentUserId }, { 'members.userId': currentUserId }] }).sort({ createdAt: -1 })
  const visibleGroups = groups.filter((group) => group.ownerId.toString() === currentUserId.toString() || group.members.some((member) => member.userId?.toString() === currentUserId.toString() && member.status !== 'declined'))
  return Promise.all(visibleGroups.map((group) => presentGroup(group, currentUserId)))
}

export async function createGroup(ownerId, user, data) {
  const person = await Person.findOneAndUpdate({ ownerId, email: user.email }, { $setOnInsert: { name: user.name, email: user.email, ownerId } }, { new: true, upsert: true })
  const group = await Group.create({ ...data, ownerId, memberIds: [person._id], members: [{ personId: person._id, userId: ownerId, email: user.email, name: user.name, status: 'accepted', invitedBy: ownerId }] })
  await Person.updateOne({ _id: person._id }, { $addToSet: { groupIds: group._id } })
  return presentGroup(group, ownerId)
}

export async function deleteGroup(ownerId, groupId) {
  const group = await Group.findOne({ _id: groupId, ownerId })
  if (!group) throw new ApiError(404, 'Group not found')

  const deletedExpenses = await Expense.deleteMany({ groupId: group._id.toString() })
  await Person.updateMany({ groupIds: group._id }, { $pull: { groupIds: group._id } })
  await Group.deleteOne({ _id: group._id })

  return { id: group.id, deletedExpenses: deletedExpenses.deletedCount }
}

export async function getSettlements(currentUserId, groupId) {
  await migrateLegacyMembers()
  const group = await Group.findOne({
    _id: groupId,
    $or: [
      { ownerId: currentUserId },
      { members: { $elemMatch: { userId: currentUserId, status: 'accepted' } } },
    ],
  })
  if (!group) throw new ApiError(404, 'Group not found')

  const expenses = await Expense.find({ groupId: group._id.toString() }).populate('paidBy', 'name email')
  const summary = calculateSettlementSummary(group.members || [], expenses)
  return { groupId: group.id, groupName: group.name, ...summary }
}

export async function addPerson(ownerId, groupId, data) {
  const group = await Group.findOne({ _id: groupId, ownerId })
  if (!group) throw new ApiError(404, 'Only the group owner can add members')
  const email = data.email.toLowerCase()
  if (email === (await User.findById(ownerId).select('email')).email) throw new ApiError(400, 'The group owner is already a member')
  group.members = group.members || []
  if (group.members.length >= 6 && !group.members.some((member) => member.email === email)) throw new ApiError(400, 'A group can have at most 6 people')
  const invitedUser = await User.findOne({ email }).select('_id name email')
  const person = await Person.findOneAndUpdate({ ownerId, email }, { $set: { ...data, email }, $setOnInsert: { ownerId } }, { new: true, upsert: true })
  const existing = group.members.find((member) => member.email === email)
  if (existing) { existing.status = 'pending'; existing.userId = invitedUser?._id; existing.personId = person._id; existing.name = data.name; existing.respondedAt = undefined; await group.save(); return existing }
  const member = { personId: person._id, userId: invitedUser?._id, email, name: data.name, status: 'pending', invitedBy: ownerId }
  group.members.push(member)
  group.memberIds.push(person._id)
  await group.save()
  await Person.updateOne({ _id: person._id }, { $addToSet: { groupIds: group._id } })
  return group.members[group.members.length - 1]
}

export async function updateMembership(userId, groupId, status) {
  const group = await Group.findOne({ _id: groupId, members: { $elemMatch: { userId, status: 'pending' } } })
  if (!group) throw new ApiError(404, 'Invitation not found')
  const member = group.members.find((item) => item.userId?.toString() === userId.toString())
  member.status = status
  member.respondedAt = new Date()
  await group.save()
  return presentGroup(group, userId)
}
