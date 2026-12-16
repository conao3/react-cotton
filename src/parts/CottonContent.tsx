import { useRef } from 'react'
import { Button } from '@adobe/react-spectrum'
import { useDrop } from 'react-aria'
import { acceptsWidgetDrop, MAX_WIDGETS, readDroppedWidgets, WIDGET_LABELS } from './layout.mts'
import type { Widget, WidgetId } from './layout.mts'
import styles from '@/styles/Cotton.module.css'

type Props = {
  widgets: readonly Widget[]
  onAdd: (ids: readonly WidgetId[]) => void
  onMove: (key: number, offset: -1 | 1) => void
  onRemove: (key: number) => void
}

export default function CottonContent({ widgets, onAdd, onMove, onRemove }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const isFull = widgets.length >= MAX_WIDGETS
  const { dropProps, isDropTarget } = useDrop({
    ref,
    getDropOperation: (types, operations) =>
      acceptsWidgetDrop(types) && operations.includes('copy') ? 'copy' : 'cancel',
    isDisabled: isFull,
    async onDrop(event) {
      const ids = await readDroppedWidgets(event.items)
      if (ids.length) onAdd(ids)
    },
  })

  return (
    <section aria-label="Form canvas">
      <h2>Canvas</h2>
      <div
        {...dropProps}
        ref={ref}
        aria-label="Drop widgets here"
        className={styles.dropArea}
        data-active={isDropTarget}
      >
        {isFull ? 'Canvas is full' : 'Drop here'}
      </div>
      <p className={styles.count} role="status">
        {widgets.length} {widgets.length === 1 ? 'widget' : 'widgets'}
      </p>
      {widgets.length > 0 && (
        <ol className={styles.widgets}>
          {widgets.map(({ id, key }, index) => {
            const label = WIDGET_LABELS[id]
            const itemName = label + ' ' + (index + 1)
            return (
              <li className={styles.widget} key={key} data-widget={id}>
                <span>{label}</span>
                <div className={styles.actions}>
                  <Button variant="secondary" onPress={() => onMove(key, -1)}
                    isDisabled={index === 0} aria-label={'Move ' + itemName + ' up'}>
                    Up
                  </Button>
                  <Button variant="secondary" onPress={() => onMove(key, 1)}
                    isDisabled={index === widgets.length - 1} aria-label={'Move ' + itemName + ' down'}>
                    Down
                  </Button>
                  <Button variant="secondary" onPress={() => onRemove(key)}
                    aria-label={'Remove ' + itemName}>
                    Remove
                  </Button>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
