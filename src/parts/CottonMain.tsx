import { useMemo, useState, useSyncExternalStore } from 'react'
import CottonHeader from './CottonHeader'
import CottonSidebar from './CottonSidebar'
import CottonContent from './CottonContent'
import {
  addWidgets, createLayout, decodeSavedLayout, matchesLayout, moveWidget,
  readSavedLayout, removeWidget, STORAGE_KEY, writeSavedLayout,
} from './layout.mts'
import type { Layout, WidgetId } from './layout.mts'
import styles from '@/styles/Cotton.module.css'

const SAVED_LAYOUT_EVENT = 'cotton:layout-saved'
const getStorage = () => window.localStorage
const getSnapshot = () => readSavedLayout(getStorage)
const getServerSnapshot = () => null

function subscribeToSavedLayout(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) onChange()
  }

  window.addEventListener('storage', onStorage)
  window.addEventListener(SAVED_LAYOUT_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(SAVED_LAYOUT_EVENT, onChange)
  }
}

export default function CottonMain() {
  const snapshot = useSyncExternalStore(subscribeToSavedLayout, getSnapshot, getServerSnapshot)
  const savedIds = useMemo(() => decodeSavedLayout(snapshot ?? null), [snapshot])
  const savedLayout = useMemo(() => createLayout(savedIds ?? []), [savedIds])
  const [draft, setDraft] = useState<Layout | null>(null)
  const [notice, setNotice] = useState('')
  const layout = draft ?? savedLayout
  const isDirty = !matchesLayout(layout, savedIds ?? [])

  function edit(update: (current: Layout) => Layout) {
    setDraft((current) => update(current ?? savedLayout))
    setNotice('')
  }

  function insert(ids: readonly WidgetId[]) {
    edit((current) => addWidgets(current, ids))
  }

  function save() {
    if (!writeSavedLayout(getStorage, layout)) {
      setNotice('Could not save to this browser. Your changes are still on the canvas.')
      return
    }

    window.dispatchEvent(new Event(SAVED_LAYOUT_EVENT))
    setNotice('Layout saved in this browser.')
  }

  function discard() {
    setDraft(null)
    setNotice('Unsaved changes discarded.')
  }

  const storageNotice = snapshot === undefined
    ? 'Browser storage is unavailable.'
    : savedIds === null
      ? 'The saved layout could not be read. It will only be replaced if you save a new layout.'
      : ''

  return (
    <main className={styles.editor}>
      <CottonHeader isDirty={isDirty} onSave={save} onDiscard={discard} />
      <p className={styles.notice} role="status">{notice || storageNotice}</p>
      <div className={styles.workspace}>
        <CottonSidebar onAdd={(id) => insert([id])} />
        <CottonContent
          widgets={layout.widgets}
          onAdd={insert}
          onMove={(key, offset) => edit((current) => moveWidget(current, key, offset))}
          onRemove={(key) => edit((current) => removeWidget(current, key))}
        />
      </div>
    </main>
  )
}
