// VAB intro timeline tests (pure functions, no Three.js). Run: node --test tests/vab-intro.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { effects, INTRO_TIMING, letterPose, logoFrame, startPoses } from '../src/intro/VABLogoAnimation.ts'

// Final letter centres relative to the logo centre (from the SVG pivots and bounds centre 885.52, 423.0).
const FINAL = { v: { x: -383.98, y: 0 }, a: { x: 43.18, y: 12.18 }, b: { x: 428.2, y: 10.79 } }
const VIEWS = [
  { name: 'desktop 1920×1080', halfW: 1717, halfH: 966, dist: 9086 },
  { name: 'mobile 390×844', halfW: 894, halfH: 1935, dist: 18200 },
]
const KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz']
const LETTERS = ['v', 'a', 'b']
const mag = (p) => Math.hypot(p.x, p.y, p.z)

test('every letter is exactly in its SVG place from the settle mark onwards', () => {
  for (const view of VIEWS) {
    const starts = startPoses(view.halfW, view.halfH, view.dist, FINAL)
    for (const id of LETTERS) {
      for (const t of [INTRO_TIMING.settled, 2.5, 2.8, 3.0, INTRO_TIMING.end, 10]) {
        const p = letterPose(t, id, starts[id])
        for (const k of KEYS) assert.equal(p[k], 0, `${view.name} ${id} ${k} at ${t}s`)
      }
    }
  }
})

test('letters begin at their start pose, outside the frame', () => {
  for (const view of VIEWS) {
    const s = startPoses(view.halfW, view.halfH, view.dist, FINAL)
    assert.deepEqual(letterPose(0, 'v', s.v), s.v)
    assert.ok(FINAL.v.x + s.v.x < -view.halfW, `${view.name}: V starts left of the frame`)
    assert.ok(FINAL.b.x + s.b.x > view.halfW, `${view.name}: B starts right of the frame`)
    assert.ok(FINAL.a.y + s.a.y > view.halfH, `${view.name}: A starts above the frame`)
    assert.ok(s.v.z < 0 && s.a.z < 0 && s.b.z < 0, 'all letters start deeper than the logo plane')
  }
})

test('letters enter in order V, A, B and make contact in the same order', () => {
  const s = startPoses(1717, 966, 9086, FINAL)
  const moved = (id, t) => mag(letterPose(t, id, s[id])) < mag(s[id]) - 1e-9
  assert.ok(moved('v', 0.45) && !moved('a', 0.45) && !moved('b', 0.45))
  assert.ok(moved('a', 0.55) && !moved('b', 0.55))
  assert.ok(INTRO_TIMING.contact.v < INTRO_TIMING.contact.a && INTRO_TIMING.contact.a < INTRO_TIMING.contact.b)
  assert.ok(INTRO_TIMING.contact.b < INTRO_TIMING.settled)
})

test('motion is continuous (no jumps) and the overshoot stays small', () => {
  for (const view of VIEWS) {
    const s = startPoses(view.halfW, view.halfH, view.dist, FINAL)
    for (const id of LETTERS) {
      let prev = letterPose(0, id, s[id])
      for (let t = 0.001; t <= 3.4; t += 0.001) {
        const p = letterPose(t, id, s[id])
        const step = Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z)
        assert.ok(step < 8, `${view.name} ${id}: ${step.toFixed(2)} units in 1 ms at ${t.toFixed(3)}s`)
        assert.ok(Math.abs(p.ry - prev.ry) < 0.01, `${id} rotation jump at ${t.toFixed(3)}s`)
        if (t > INTRO_TIMING.contact[id]) assert.ok(mag(p) <= 9.01, `${id} overshoot ${mag(p).toFixed(2)} at ${t.toFixed(3)}s`)
        prev = p
      }
    }
  }
})

test('the logo is exactly front-facing, full scale and flat for the hand-off', () => {
  const end = logoFrame(INTRO_TIMING.frontFacing[1])
  assert.ok(end.rx === 0, `rx ${end.rx}`)
  assert.ok(end.ry === 0, `ry ${end.ry}`)
  assert.equal(end.scale, 1)
  assert.ok(end.depth < 0.05)
  const mid = logoFrame(2.0)
  assert.ok(Math.abs(mid.ry) > 0.05 && mid.depth === 1, 'tilted 3D during the assembly')
})

test('effect levels: activation, pulse, hand-off', () => {
  assert.equal(effects(0).particles, 0)
  assert.ok(effects(0.4).particles > 0.5 && effects(0.4).wave > 0.5, 'scene 01 activates particles and the wave')
  assert.equal(effects(INTRO_TIMING.pulse - 0.01).pulseStrength, 0)
  assert.ok(effects(INTRO_TIMING.pulse + 0.05).pulseStrength > 0.5, 'pulse fires at assembly')
  assert.ok(effects(2.5).sweepAmp > 0.3 && effects(2.5).traceAmp > 0.5 && effects(2.5).flare > 0.3, 'scene 04 activation')
  assert.ok(effects(2.5).flare <= 0.55, 'flare stays restrained')
  assert.equal(effects(2.9).svg, 0)
  assert.equal(effects(3.1).svg, 1)
  assert.equal(effects(2.99).overlay, 1)
  assert.equal(effects(INTRO_TIMING.end).overlay, 0)
  const end = effects(INTRO_TIMING.end)
  assert.equal(end.particles, 0)
  assert.equal(end.sweepAmp, 0)
  assert.equal(end.flare, 0)
  assert.equal(end.frontFlat, 1, 'front faces show the exact brand colours')
})
