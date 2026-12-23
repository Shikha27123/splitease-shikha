import { asyncHandler } from '../utils/asyncHandler.js'
import * as service from '../services/group.service.js'

export const listGroups = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listGroups(req.user.id) }))
export const createGroup = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createGroup(req.user.id, req.user, req.body) }))
export const deleteGroup = asyncHandler(async (req, res) => res.json({ success: true, data: await service.deleteGroup(req.user.id, req.params.id) }))
export const getSettlements = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getSettlements(req.user.id, req.params.id) }))
export const addPerson = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.addPerson(req.user.id, req.params.id, req.body) }))
export const updateMembership = asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateMembership(req.user.id, req.params.id, req.body.status) }))
