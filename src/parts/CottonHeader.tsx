import { Button, ButtonGroup } from '@adobe/react-spectrum'
import styles from '@/styles/Cotton.module.css'

type Props = {
  isDirty: boolean
  onSave: () => void
  onDiscard: () => void
}

export default function CottonHeader({ isDirty, onSave, onDiscard }: Props) {
  return (
    <header className={styles.header}>
      <h1>Cotton</h1>
      <ButtonGroup>
        <Button variant="primary" isDisabled={!isDirty} onPress={onSave}>Save</Button>
        <Button variant="secondary" isDisabled={!isDirty} onPress={onDiscard}>Discard</Button>
      </ButtonGroup>
    </header>
  )
}
