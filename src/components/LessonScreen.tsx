import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import { useRef, useState } from 'react'
import { LABELS, LEVEL_LABELS } from '../i18n/labels'
import type { Lesson } from '../interfaces/lesson'
import { BackIcon } from './icons'
import { LessonDiagram } from './LessonDiagram'
import './learn.css'

interface LessonScreenProps {
  readonly lesson: Lesson
  readonly onBack: () => void
}

/** One lesson as a stepper: diagram + explanation, then "how to spot it". */
export function LessonScreen({ lesson, onBack }: LessonScreenProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const content = useRef<HTMLIonContentElement>(null)
  const step = lesson.steps[stepIndex]
  const isLast = stepIndex === lesson.steps.length - 1

  const goTo = (index: number) => {
    setStepIndex(index)
    void content.current?.scrollToTop(200)
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onBack} aria-label={LABELS.learn.back}>
              <BackIcon />
            </IonButton>
          </IonButtons>
          <IonTitle>{lesson.name}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent ref={content} className="lesson">
        <div className="lesson__body">
          <div className="lesson__meta">
            <span className="chip">{LEVEL_LABELS[lesson.level]}</span>
            <span className="lesson__progress" aria-live="polite">
              {LABELS.learn.step(stepIndex + 1, lesson.steps.length)}
            </span>
          </div>

          <LessonDiagram spec={step.diagram} compare={step.compare} />

          <p className="lesson__text">{step.text}</p>

          {isLast && (
            <section className="lesson__spot">
              <h2>{LABELS.learn.spotTitle}</h2>
              <p>{lesson.spot}</p>
            </section>
          )}
        </div>
      </IonContent>

      <IonFooter>
        <IonToolbar className="lesson__footer">
          <div className="lesson__nav">
            <IonButton fill="outline" disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>
              {LABELS.learn.previous}
            </IonButton>
            <IonButton onClick={isLast ? onBack : () => goTo(stepIndex + 1)}>
              {isLast ? LABELS.learn.finish : LABELS.learn.next}
            </IonButton>
          </div>
        </IonToolbar>
      </IonFooter>
    </IonPage>
  )
}
