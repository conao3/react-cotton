export const WIDGET_LABELS = {
  label: 'Label',
  textbox: 'Textbox',
  checkbox: 'Checkbox',
  dropdown: 'Dropdown',
  attachment: 'Attachment',
  datetime: 'Datetime',
  spacer: 'Spacer',
  divider: 'Divider',
} as const

export type WidgetId = keyof typeof WIDGET_LABELS
export type Widget = { key: number; id: WidgetId }
export type Layout = { widgets: readonly Widget[]; nextKey: number }

export const MAX_WIDGETS = 100
export const WIDGET_DRAG_TYPE = 'cotton-widget'
export const WIDGET_ID_TYPE = 'id'
export const STORAGE_KEY = 'cotton:layout'

export function isWidgetId(value: unknown): value is WidgetId {
  return typeof value === 'string' && Object.hasOwn(WIDGET_LABELS, value)
}

export const widgetCatalog = Object.keys(WIDGET_LABELS).filter(isWidgetId).map(
  (id) => ({ id, label: WIDGET_LABELS[id] }),
)

export function addWidgets(layout: Layout, ids: readonly WidgetId[]): Layout {
  const additions = ids.slice(0, MAX_WIDGETS - layout.widgets.length)
  if (additions.length === 0) return layout

  return {
    widgets: [...layout.widgets, ...additions.map((id, index) => ({ key: layout.nextKey + index, id }))],
    nextKey: layout.nextKey + additions.length,
  }
}

export function createLayout(ids: readonly WidgetId[] = [], nextKey = 0): Layout {
  return addWidgets({ widgets: [], nextKey }, ids)
}

export function moveWidget(layout: Layout, key: number, offset: -1 | 1): Layout {
  const index = layout.widgets.findIndex((widget) => widget.key === key)
  const destination = index + offset
  if (index < 0 || destination < 0 || destination >= layout.widgets.length) return layout

  const widgets = [...layout.widgets]
  const widget = widgets[index]
  widgets[index] = widgets[destination]
  widgets[destination] = widget
  return { ...layout, widgets }
}

export function removeWidget(layout: Layout, key: number): Layout {
  const widgets = layout.widgets.filter((widget) => widget.key !== key)
  return widgets.length === layout.widgets.length ? layout : { ...layout, widgets }
}

export function matchesLayout(layout: Layout, ids: readonly WidgetId[]): boolean {
  return layout.widgets.length === ids.length &&
    layout.widgets.every((widget, index) => widget.id === ids[index])
}

export function acceptsWidgetDrop(types: Pick<ReadonlySet<string>, 'has'>): boolean {
  return types.has(WIDGET_DRAG_TYPE) && types.has(WIDGET_ID_TYPE)
}

type DropCandidate = {
  kind: string
  types?: Pick<ReadonlySet<string>, 'has'>
  getText?: (type: string) => Promise<string>
}

export async function readDroppedWidgets(items: readonly DropCandidate[]): Promise<WidgetId[]> {
  const ids = await Promise.all(items.map(async (item) => {
    if (item.kind !== 'text' || !item.types || !acceptsWidgetDrop(item.types) || !item.getText) return
    try {
      return await item.getText(WIDGET_ID_TYPE)
    } catch {
      // An unreadable item should not discard the other widgets in the drop.
    }
  }))
  return ids.filter(isWidgetId)
}

export function decodeSavedLayout(snapshot: string | null): WidgetId[] | null {
  if (snapshot === null) return []
  try {
    const layout: unknown = JSON.parse(snapshot)
    if (!layout || typeof layout !== 'object' || !('version' in layout) || layout.version !== 1 ||
        !('widgets' in layout) || !Array.isArray(layout.widgets) ||
        layout.widgets.length > MAX_WIDGETS || !layout.widgets.every(isWidgetId)) return null

    return layout.widgets
  } catch {
    return null
  }
}

export function readSavedLayout(getStorage: () => Pick<Storage, 'getItem'>): string | null | undefined {
  try {
    return getStorage().getItem(STORAGE_KEY)
  } catch {
    return undefined
  }
}

export function writeSavedLayout(getStorage: () => Pick<Storage, 'setItem'>, layout: Layout): boolean {
  try {
    getStorage().setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      widgets: layout.widgets.map(({ id }) => id),
    }))
    return true
  } catch {
    return false
  }
}
