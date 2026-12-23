import test from 'node:test'
import assert from 'node:assert/strict'
import groupRoutes from '../routes/group.routes.js'

function routeContracts(router) {
  return router.stack
    .filter((layer) => layer.route)
    .flatMap((layer) => Object.keys(layer.route.methods).map((method) => `${method.toUpperCase()} ${layer.route.path}`))
}

test('group routes expose the Week 3 group and nested expense contracts', () => {
  const routes = routeContracts(groupRoutes)
  assert.deepEqual(routes.sort(), [
    'DELETE /:id',
    'DELETE /:id/expenses/:expenseId',
    'GET /',
    'GET /:id/expenses',
    'GET /:id/settlements',
    'PATCH /:id/membership',
    'POST /',
    'POST /:id/expenses',
    'POST /:id/people',
    'PUT /:id/expenses/:expenseId',
  ].sort())
})
