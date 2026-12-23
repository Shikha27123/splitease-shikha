import { Router } from 'express'
import { createExpense, createPerson, deleteExpense, deletePerson, listExpenses, listPeople, updateExpense } from '../controllers/transaction.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { createSchema, idSchema, listSchema, personSchema, updateSchema } from '../validations/transaction.validation.js'

const router = Router()
router.use(requireAuth)
router.get('/expenses', validate(listSchema), listExpenses)
router.post('/expenses', validate(createSchema), createExpense)
router.patch('/expenses/:id', validate(updateSchema), updateExpense)
router.put('/expenses/:id', validate(updateSchema), updateExpense)
router.delete('/expenses/:id', validate(idSchema), deleteExpense)
router.get('/people', listPeople)
router.post('/people', validate(personSchema), createPerson)
router.delete('/people/:id', validate(idSchema), deletePerson)
export default router
