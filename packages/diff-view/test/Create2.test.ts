import { expect, test } from '@jest/globals'
import { create2 } from '../src/parts/Create2/Create2.ts'
import { get, set } from '../src/parts/DiffViewStates/DiffViewStates.ts'

test('create2 - creates state with provided parameters', (): void => {
  const id = 123
  const uri = 'file:///test/workspace'
  const x = 10
  const y = 20
  const width = 300
  const height = 400
  const workspacePath = '/test/workspace'

  create2(id, uri, x, y, width, height, workspacePath, 0, '')

  const { newState } = get(id)
  expect(newState).toBeDefined()
  expect(newState).toMatchObject({
    height,
    id,
    initial: true,
    leftWidth: 149,
    rightWidth: 150,
    uri,
    width,
    workspacePath,
    x,
    y,
  })
})

test('create2 keeps a loaded view that is created again with the same id and uri', (): void => {
  const uri = 'diff:///tmp/before.txt<->/tmp/after.txt'
  create2(124, uri, 0, 0, 1000, 400, '', 0, '')
  const { newState } = get(124)
  const loadedState = { ...newState, contentRight: 'unsaved', diffMode: 'inline' as const, initial: false, modified: true }
  set(124, loadedState, loadedState)

  create2(124, uri, 0, 0, 1000, 400, '', 0, '')

  expect(get(124).newState).toBe(loadedState)
})

test('create2 replaces a view that has not loaded yet or shows another uri', (): void => {
  const uri = 'diff:///tmp/before.txt<->/tmp/after.txt'
  create2(125, uri, 0, 0, 1000, 400, '', 0, '')
  const { newState } = get(125)
  const loadedState = { ...newState, initial: false, modified: true }
  set(125, loadedState, loadedState)

  create2(125, 'diff:///tmp/other.txt<->/tmp/after.txt', 0, 0, 1000, 400, '', 0, '')

  expect(get(125).newState).toMatchObject({ initial: true, modified: false, uri: 'diff:///tmp/other.txt<->/tmp/after.txt' })

  create2(125, 'diff:///tmp/other.txt<->/tmp/after.txt', 0, 0, 1000, 400, '', 0, '')

  expect(get(125).newState).toMatchObject({ initial: true, modified: false })
})
