import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import app from '../src/app.js'

const claim = {
  category: 'essential_needs',
  stated_reason_category: 'medical',
  requested_amount: 150000,
  includes_eps_component: false,
}

test('GET /api/sample-scenarios returns 4 personas', async () => {
  const res = await request(app).get('/api/sample-scenarios')
  assert.equal(res.status, 200)
  assert.equal(res.body.length, 4)
  assert.ok(res.body.every((s) => s.member_id && s.display_name && s.situation))
})

test('POST /api/intake 400 on unknown member', async () => {
  const res = await request(app).post('/api/intake').send({ member_id: 'nope', free_text: 'claim my pf' })
  assert.equal(res.status, 400)
  assert.equal(res.body.error.code, 'invalid_member_id')
})

test('POST /api/intake keyword fallback extracts a category', async () => {
  const res = await request(app)
    .post('/api/intake')
    .send({ member_id: 'demo-001', free_text: 'I need money for medical treatment' })
  assert.equal(res.status, 200)
  assert.equal(res.body.fallback, true)
  assert.equal(res.body.extracted.stated_category_guess, 'essential_needs')
})

test('POST /api/check-eligibility scenario A is READY', async () => {
  const res = await request(app).post('/api/check-eligibility').send({ member_id: 'demo-001', claim })
  assert.equal(res.status, 200)
  assert.equal(res.body.overall_status, 'READY')
  assert.ok(res.body.explanation.summary)
})

test('POST /api/check-eligibility 400 on invalid category', async () => {
  const res = await request(app)
    .post('/api/check-eligibility')
    .send({ member_id: 'demo-001', claim: { ...claim, category: 'legacy-form-31' } })
  assert.equal(res.status, 400)
  assert.equal(res.body.error.code, 'invalid_category')
})

test('POST /api/decode-remark matches an exact table row', async () => {
  const res = await request(app)
    .post('/api/decode-remark')
    .send({ member_id: 'demo-004', remark_text: 'Employer approval pending' })
  assert.equal(res.status, 200)
  assert.equal(res.body.matched_remark_id, 'RMK-04')
  assert.ok(res.body.fix_steps.length)
})

test('POST /api/decode-remark returns candidates for unrelated text', async () => {
  const res = await request(app)
    .post('/api/decode-remark')
    .send({ member_id: 'demo-004', remark_text: 'my pizza order was cancelled' })
  assert.equal(res.status, 200)
  assert.equal(res.body.matched_remark_id, null)
  assert.ok(Array.isArray(res.body.candidates))
})

test('POST /api/submit-claim approves a ready member', async () => {
  const res = await request(app).post('/api/submit-claim').send({ member_id: 'demo-001', claim })
  assert.equal(res.status, 200)
  assert.equal(res.body.result, 'Approved')
  assert.ok(res.body.timeline.includes('Settled'))
})

test('POST /api/submit-claim rejects a not-ready member instead of pretending success', async () => {
  const res = await request(app).post('/api/submit-claim').send({
    member_id: 'demo-002',
    claim,
  })
  assert.equal(res.status, 200)
  assert.equal(res.body.result, 'Rejected')
  assert.ok(res.body.remark_id)
})
