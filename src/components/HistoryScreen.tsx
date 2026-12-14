import {
  IonAlert,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import { useMemo, useState } from 'react'
import { clearHistory, loadHistory } from '../history/history-storage'
import { summarizeHistory } from '../history/history-stats'
import { DIFFICULTY_LABELS, LABELS, MODE_LABELS } from '../i18n/labels'
import type { GameRecord } from '../interfaces/history'
import { cx } from '../lib/class-names'
import { formatTime } from '../lib/format-time'
import { BackIcon } from './icons'
import './history.css'
import './option-group.css'

const DATE_FORMAT = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

interface HistoryScreenProps {
  readonly onBack: () => void
}

export function HistoryScreen({ onBack }: HistoryScreenProps) {
  const [records, setRecords] = useState(loadHistory)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const summary = useMemo(() => summarizeHistory(records), [records])
  const winRate = summary.played > 0 ? Math.round((summary.won / summary.played) * 100) : 0

  const clear = () => {
    clearHistory()
    setRecords([])
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onBack} aria-label={LABELS.game.menu}>
              <BackIcon />
            </IonButton>
          </IonButtons>
          <IonTitle>{LABELS.history.title}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="history">
        {records.length === 0 ? (
          <p className="history__empty">{LABELS.history.empty}</p>
        ) : (
          <>
            <div className="history__totals">
              <Stat value={summary.played} label={LABELS.history.played} />
              <Stat value={summary.won} label={LABELS.history.won} />
              <Stat value={`${winRate}%`} label={LABELS.history.winRate} />
            </div>

            <IonList className="option-group" lines="full">
              <IonListHeader>{LABELS.history.byDifficulty}</IonListHeader>
              {summary.byDifficulty.map((stats) => (
                <IonItem key={stats.difficulty}>
                  <IonLabel className="ion-text-wrap">
                    <h2 className="history__difficulty">
                      {DIFFICULTY_LABELS[stats.difficulty].name}
                      <span>{LABELS.history.wins(stats.won, stats.played)}</span>
                    </h2>
                    <p>
                      {stats.bestMs === null || stats.averageMs === null
                        ? LABELS.history.noWins
                        : `${LABELS.history.best} ${formatTime(stats.bestMs)} · ${LABELS.history.average} ${formatTime(stats.averageMs)}`}
                    </p>
                  </IonLabel>
                </IonItem>
              ))}
            </IonList>

            <IonList className="option-group" lines="full">
              <IonListHeader>{LABELS.history.recent}</IonListHeader>
              {records.map((record) => (
                <RecordItem key={record.id} record={record} />
              ))}
            </IonList>

            <IonButton
              className="history__clear"
              fill="clear"
              color="danger"
              expand="block"
              onClick={() => setConfirmOpen(true)}
            >
              {LABELS.history.clear}
            </IonButton>
          </>
        )}
      </IonContent>

      <IonAlert
        isOpen={confirmOpen}
        onDidDismiss={() => setConfirmOpen(false)}
        header={LABELS.history.clearConfirm}
        buttons={[
          { text: LABELS.history.cancel, role: 'cancel' },
          { text: LABELS.history.confirmClear, role: 'destructive', handler: clear },
        ]}
      />
    </IonPage>
  )
}

function Stat({ value, label }: { readonly value: number | string; readonly label: string }) {
  return (
    <div className="history__stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function RecordItem({ record }: { readonly record: GameRecord }) {
  const won = record.result === 'won'
  return (
    <IonItem>
      <span slot="start" className={cx('history__result', won ? 'is-won' : 'is-lost')} aria-hidden="true">
        {won ? '✓' : '✕'}
      </span>
      <IonLabel className="ion-text-wrap">
        <h2>
          {won ? LABELS.history.resultWon : LABELS.history.resultLost} ·{' '}
          {DIFFICULTY_LABELS[record.difficulty].name}
        </h2>
        <p>
          {MODE_LABELS[record.mode].name} · {LABELS.history.mistakes(record.mistakes)} ·{' '}
          {DATE_FORMAT.format(record.finishedAt)}
        </p>
      </IonLabel>
      <span slot="end" className="history__time">
        {formatTime(record.elapsedMs)}
      </span>
    </IonItem>
  )
}
