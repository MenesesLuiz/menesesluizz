import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isLowEndDevice } from '../src/lib/device.ts'

test('notebook de 8 GB que o Chrome informa como 4 GB carrega o fundo', () => {
  assert.equal(isLowEndDevice({ hardwareConcurrency: 8, deviceMemory: 4 }), false)
})

test('navegador sem deviceMemory (Safari, Firefox) carrega o fundo', () => {
  assert.equal(isLowEndDevice({ hardwareConcurrency: 8 }), false)
})

test('aparelho com 2 GB não carrega', () => {
  assert.equal(isLowEndDevice({ hardwareConcurrency: 8, deviceMemory: 2 }), true)
})

test('processador com 4 núcleos lógicos não carrega', () => {
  assert.equal(isLowEndDevice({ hardwareConcurrency: 4, deviceMemory: 8 }), true)
})

test('modo economia de dados não carrega', () => {
  assert.equal(isLowEndDevice({ hardwareConcurrency: 8, deviceMemory: 8, connection: { saveData: true } }), true)
})
