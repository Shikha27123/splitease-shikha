import { z } from 'zod'

const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id')
const expense = z.object({ description: z.string().trim().min(1), amount: z.coerce.number().positive(), category: z.enum(['travel', 'groceries', 'other']).default('other'), groupId: id, spentAt: z.coerce.date().optional() })
const editableExpense = z.object({ description: z.string().trim().min(1), amount: z.coerce.number().positive(), category: z.enum(['travel', 'groceries', 'other']), spentAt: z.coerce.date().optional() }).strict()
export const listSchema = z.object({ body: z.object({}), params: z.object({}), query: z.object({ groupId: z.string().optional() }) })
export const createSchema = z.object({ body: expense, params: z.object({}), query: z.object({}) })
export const updateSchema = z.object({ body: editableExpense.partial(), params: z.object({ id }), query: z.object({}) })
export const idSchema = z.object({ body: z.object({}), params: z.object({ id }), query: z.object({}) })
export const personSchema = z.object({ body: z.object({ name: z.string().trim().min(2), email: z.string().email() }), params: z.object({}), query: z.object({}) })
