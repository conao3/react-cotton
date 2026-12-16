import { Item, ListView, useDragAndDrop } from '@adobe/react-spectrum'
import { isWidgetId, widgetCatalog, WIDGET_DRAG_TYPE, WIDGET_ID_TYPE } from './layout.mts'
import type { WidgetId } from './layout.mts'

export default function CottonSidebar({ onAdd }: { onAdd: (id: WidgetId) => void }) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].filter(isWidgetId).map((key) => ({
      [WIDGET_DRAG_TYPE]: 'true',
      [WIDGET_ID_TYPE]: key,
    })),
    getAllowedDropOperations: () => ['copy'],
  })

  return (
    <aside aria-label="Widget palette">
      <h2>Widgets</h2>
      <p>Drag a widget to the canvas, or activate it to add it.</p>
      <ListView
        aria-label="Draggable widget list"
        dragAndDropHooks={dragAndDropHooks}
        onAction={(key) => {
          if (isWidgetId(key)) onAdd(key)
        }}
      >
        {widgetCatalog.map((item) => (
          <Item key={item.id}>{item.label}</Item>
        ))}
      </ListView>
    </aside>
  )
}
