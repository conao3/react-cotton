import assert from 'node:assert/strict'
import test from 'node:test'
import {
  acceptsWidgetDrop, addWidgets, createLayout, decodeSavedLayout, isWidgetId, matchesLayout,
  MAX_WIDGETS, moveWidget, readDroppedWidgets, readSavedLayout, removeWidget, STORAGE_KEY,
  widgetCatalog, WIDGET_DRAG_TYPE, WIDGET_ID_TYPE, writeSavedLayout,
} from '../src/parts/layout.mts'

const dragTypes = new Set([WIDGET_DRAG_TYPE, WIDGET_ID_TYPE])

function widgetItem(value) {
  return {
    kind: 'text',
    types: dragTypes,
    async getText(format) {
      assert.equal(format, WIDGET_ID_TYPE)
      return value
    },
  }
}

test('preserves the original widget catalog and rejects unknown IDs', () => {
  assert.deepEqual(widgetCatalog.map(({ id }) => id), [
    'label', 'textbox', 'checkbox', 'dropdown', 'attachment', 'datetime', 'spacer', 'divider',
  ])
  for (const value of [0, null, undefined, 'Textbox', '', 'foo']) {
    assert.equal(isWidgetId(value), false)
  }
})

test('appends widgets in order with distinct keys even for duplicates', () => {
  const initial = createLayout(['checkbox'])
  const result = addWidgets(initial, ['textbox', 'checkbox'])
  assert.deepEqual(result.widgets, [
    { key: 0, id: 'checkbox' }, { key: 1, id: 'textbox' }, { key: 2, id: 'checkbox' },
  ])
  assert.equal(initial.widgets.length, 1)
  assert.equal(addWidgets(result, []), result)
})

test('moves and removes instances by stable key, not by widget type', () => {
  const initial = createLayout(['label', 'checkbox', 'label'])
  const moved = moveWidget(initial, 2, -1)
  assert.deepEqual(moved.widgets.map(({ key }) => key), [0, 2, 1])
  const removed = removeWidget(moved, 0)
  assert.deepEqual(removed.widgets.map(({ key }) => key), [2, 1])
  assert.deepEqual(addWidgets(removed, ['label']).widgets.map(({ key }) => key), [2, 1, 3])
  assert.deepEqual(initial.widgets.map(({ key }) => key), [0, 1, 2])
})

test('ignores out-of-bounds moves, unknown keys, and removals from an empty layout', () => {
  const layout = createLayout(['label', 'checkbox'])
  assert.equal(moveWidget(layout, 0, -1), layout)
  assert.equal(moveWidget(layout, 1, 1), layout)
  assert.equal(moveWidget(layout, 99, 1), layout)
  assert.equal(removeWidget(layout, 99), layout)
  const empty = createLayout()
  assert.equal(removeWidget(empty, 0), empty)
})

test('caps the canvas without changing the order of the accepted widgets', () => {
  const almostFull = createLayout(Array(MAX_WIDGETS - 1).fill('spacer'))
  const full = addWidgets(almostFull, ['label', 'checkbox'])
  assert.equal(full.widgets.length, MAX_WIDGETS)
  assert.equal(full.widgets.at(-1).id, 'label')
  assert.equal(addWidgets(full, ['label']), full)
  assert.equal(addWidgets(removeWidget(full, 0), ['checkbox']).widgets.at(-1).key, MAX_WIDGETS)
})

test('compares ordered widget types regardless of instance keys', () => {
  const savedIds = ['textbox', 'label', 'textbox']
  const restored = createLayout(savedIds, 50)
  assert.equal(matchesLayout(restored, savedIds), true)
  assert.equal(matchesLayout(restored, ['label', 'textbox', 'textbox']), false)
  assert.equal(matchesLayout(restored, ['textbox', 'label']), false)
})

test('requires both existing drag formats and ignores malformed or unreadable items', async () => {
  assert.equal(acceptsWidgetDrop(dragTypes), true)
  for (const type of [WIDGET_DRAG_TYPE, WIDGET_ID_TYPE, 'text/plain']) {
    assert.equal(acceptsWidgetDrop(new Set([type])), false)
  }
  const result = await readDroppedWidgets([
    { kind: 'file', types: dragTypes },
    { kind: 'text', types: new Set([WIDGET_DRAG_TYPE]) },
    { kind: 'text', types: dragTypes },
    { ...widgetItem('label'), getText: async () => { throw new Error('unreadable') } },
    widgetItem('unknown'),
    widgetItem('textbox'),
    widgetItem('checkbox'),
    widgetItem('textbox'),
  ])
  assert.deepEqual(result, ['textbox', 'checkbox', 'textbox'])
})

test('keeps drag item order when a later item resolves before an earlier item', async () => {
  let finish
  const result = readDroppedWidgets([
    { ...widgetItem('textbox'), getText: () => new Promise((resolve) => { finish = resolve }) },
    widgetItem('label'),
  ])
  finish('textbox')
  assert.deepEqual(await result, ['textbox', 'label'])
})

test('saves and restores a versioned layout, including an intentionally empty canvas', () => {
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  const getStorage = () => storage
  assert.deepEqual(decodeSavedLayout(readSavedLayout(getStorage)), [])
  const layout = createLayout(['label', 'spacer', 'label'], 99)
  assert.equal(writeSavedLayout(getStorage, layout), true)
  assert.deepEqual(JSON.parse(values.get(STORAGE_KEY)), {
    version: 1, widgets: ['label', 'spacer', 'label'],
  })
  assert.deepEqual(decodeSavedLayout(readSavedLayout(getStorage)), ['label', 'spacer', 'label'])
  assert.equal(writeSavedLayout(getStorage, createLayout()), true)
  assert.deepEqual(decodeSavedLayout(readSavedLayout(getStorage)), [])
})

test('rejects invalid JSON, versions, IDs, and oversized layouts without rewriting storage', () => {
  const invalid = [
    '{', 'null', '[]', '{"version":2,"widgets":[]}', '{"version":1}', '{"version":1,"widgets":{}}',
    '{"version":1,"widgets":["label","invalid"]}', '{"version":1,"widgets":[1]}',
    JSON.stringify({ version: 1, widgets: Array(MAX_WIDGETS + 1).fill('label') }),
  ]
  for (const snapshot of invalid) {
    assert.equal(decodeSavedLayout(snapshot), null)
  }
})

test('reports blocked storage or failed writes without changing the current layout', () => {
  function denied() { throw new Error('storage denied') }
  const layout = createLayout(['datetime'])
  assert.equal(readSavedLayout(denied), undefined)
  assert.equal(readSavedLayout(() => ({ getItem: denied })), undefined)
  assert.equal(writeSavedLayout(denied, layout), false)
  assert.equal(writeSavedLayout(() => ({ setItem: denied }), layout), false)
  assert.equal(matchesLayout(layout, ['datetime']), true)
})
