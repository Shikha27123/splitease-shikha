import { Router } from 'express'
import { addPerson, createGroup, listGroups, updateMembership } from '../controllers/group.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { addPersonToGroupSchema, createGroupSchema, listGroupsSchema, membershipSchema } from '../validations/group.validation.js'

const router = Router()
router.use(requireAuth)
router.get('/', validate(listGroupsSchema), listGroups)
router.post('/', validate(createGroupSchema), createGroup)
router.post('/:id/people', validate(addPersonToGroupSchema), addPerson)
router.patch('/:id/membership', validate(membershipSchema), updateMembership)
export default router
