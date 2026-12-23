import { z } from 'zod'

const id = z.string().min(1)
export const listGroupsSchema = z.object({ body: z.object({}), params: z.object({}), query: z.object({}) })
export const createGroupSchema = z.object({ body: z.object({ name: z.string().trim().min(1), description: z.string().trim().optional(), category: z.enum(['travel', 'groceries', 'other']).default('other'), budget: z.coerce.number().min(0).default(0) }), params: z.object({}), query: z.object({}) })
export const addPersonToGroupSchema = z.object({ body: z.object({ name: z.string().trim().min(2), email: z.string().email().transform((value) => value.toLowerCase()) }), params: z.object({ id }), query: z.object({}) })
export const membershipSchema = z.object({ body: z.object({ status: z.enum(['accepted', 'declined']) }), params: z.object({ id }), query: z.object({}) })
const expenseBody = z.object({ description: z.string().trim().min(1), amount: z.coerce.number().positive(), category: z.enum(['travel', 'groceries', 'other']).default('other'), spentAt: z.coerce.date().optional() })
const groupIdParams = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id') })
export const groupIdSchema = z.object({ body: z.object({}), params: groupIdParams, query: z.object({}) })
export const createGroupExpenseSchema = z.object({ body: expenseBody, params: groupIdParams, query: z.object({}) })
export const updateGroupExpenseSchema = z.object({ body: expenseBody.partial().strict(), params: groupIdParams.extend({ expenseId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id') }), query: z.object({}) })
export const nestedExpenseIdSchema = z.object({ body: z.object({}), params: groupIdParams.extend({ expenseId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id') }), query: z.object({}) })
