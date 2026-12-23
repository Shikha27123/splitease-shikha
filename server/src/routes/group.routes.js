import { Router } from 'express'
import { addPerson, createGroup, deleteGroup, getSettlements, listGroups, updateMembership } from '../controllers/group.controller.js'
import { createGroupExpense, deleteGroupExpense, listGroupExpenses, updateGroupExpense } from '../controllers/transaction.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { addPersonToGroupSchema, createGroupExpenseSchema, createGroupSchema, groupIdSchema, listGroupsSchema, membershipSchema, nestedExpenseIdSchema, updateGroupExpenseSchema } from '../validations/group.validation.js'

const router = Router()
router.use(requireAuth)
router.get('/', validate(listGroupsSchema), listGroups)
router.post('/', validate(createGroupSchema), createGroup)
router.delete('/:id', validate(groupIdSchema), deleteGroup)
router.get('/:id/settlements', validate(groupIdSchema), getSettlements)
router.get('/:id/expenses', validate(groupIdSchema), listGroupExpenses)
router.post('/:id/expenses', validate(createGroupExpenseSchema), createGroupExpense)
router.put('/:id/expenses/:expenseId', validate(updateGroupExpenseSchema), updateGroupExpense)
router.delete('/:id/expenses/:expenseId', validate(nestedExpenseIdSchema), deleteGroupExpense)
router.post('/:id/people', validate(addPersonToGroupSchema), addPerson)
router.patch('/:id/membership', validate(membershipSchema), updateMembership)
export default router
