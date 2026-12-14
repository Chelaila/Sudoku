import {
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
import { LABELS, LEVEL_LABELS } from '../i18n/labels'
import type { Lesson } from '../interfaces/lesson'
import { LESSONS, LEVEL_ORDER, STUCK_ROUTE } from '../learn/lessons'
import { BackIcon } from './icons'
import './learn.css'
import './option-group.css'

const BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]))
const STUCK_LESSONS = STUCK_ROUTE.flatMap((id) => BY_ID.get(id) ?? [])

interface LearnScreenProps {
  readonly onOpenLesson: (lesson: Lesson) => void
  readonly onBack: () => void
}

export function LearnScreen({ onOpenLesson, onBack }: LearnScreenProps) {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onBack} aria-label={LABELS.game.menu}>
              <BackIcon />
            </IonButton>
          </IonButtons>
          <IonTitle>{LABELS.learn.title}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="learn">
        <p className="learn__intro">{LABELS.learn.intro}</p>

        {LEVEL_ORDER.map((level) => (
          <IonList key={level} className="option-group" lines="full">
            <IonListHeader>{LEVEL_LABELS[level]}</IonListHeader>
            {LESSONS.filter((lesson) => lesson.level === level).map((lesson) => (
              <IonItem key={lesson.id} button detail onClick={() => onOpenLesson(lesson)}>
                <IonLabel className="ion-text-wrap">
                  <h2 className="learn__name">{lesson.name}</h2>
                  <p>{lesson.summary}</p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        ))}

        <section className="learn__stuck">
          <h2>{LABELS.learn.stuckTitle}</h2>
          <p>{LABELS.learn.stuckDetail}</p>
          <ol>
            {STUCK_LESSONS.map((lesson) => (
              <li key={lesson.id}>
                <button type="button" onClick={() => onOpenLesson(lesson)}>
                  {lesson.name}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </IonContent>
    </IonPage>
  )
}
