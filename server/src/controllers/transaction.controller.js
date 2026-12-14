import { asyncHandler } from '../utils/asyncHandler.js'
import * as service from '../services/transaction.service.js'

export const listExpenses = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listExpenses(req.user.id, req.query.groupId) }))
export const createExpense = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createExpense(req.user.id, req.body) }))
export const updateExpense = asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateExpense(req.user.id, req.params.id, req.body) }))
export const deleteExpense = asyncHandler(async (req, res) => res.json({ success: true, data: await service.deleteExpense(req.user.id, req.params.id) }))
export const listPeople = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listPeople(req.user.id) }))
export const createPerson = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createPerson(req.user.id, req.body) }))
