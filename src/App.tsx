import { App as NativeApp } from '@capacitor/app'
import { IonApp } from '@ionic/react'
import { useCallback, useState } from 'react'
import { GameScreen } from './components/GameScreen'
import { HistoryScreen } from './components/HistoryScreen'
import { LearnScreen } from './components/LearnScreen'
import { LessonScreen } from './components/LessonScreen'
import { MenuScreen } from './components/MenuScreen'
import { createGame } from './game/create-game'
import type { AppScreen } from './interfaces/app-screen'
import type { GameMode, SavedGame } from './interfaces/game'
import type { Lesson } from './interfaces/lesson'
import type { Difficulty } from './interfaces/puzzle'
import { useBackButton } from './platform/use-back-button'
import { pickRandomPuzzle } from './puzzles/puzzle-repository'

let nextSessionId = 1

export default function App() {
  const [screen, setScreen] = useState<AppScreen>({ kind: 'menu' })

  const startGame = useCallback((difficulty: Difficulty, mode: GameMode) => {
    const game = createGame(pickRandomPuzzle(difficulty), difficulty, mode)
    setScreen({ kind: 'game', game, elapsedMs: 0, sessionId: nextSessionId++ })
  }, [])

  const resumeGame = useCallback((saved: SavedGame) => {
    setScreen({ kind: 'game', game: saved.state, elapsedMs: saved.elapsedMs, sessionId: nextSessionId++ })
  }, [])

  const showMenu = useCallback(() => setScreen({ kind: 'menu' }), [])
  const showHistory = useCallback(() => setScreen({ kind: 'history' }), [])
  const showLearn = useCallback(() => setScreen({ kind: 'learn' }), [])
  const showLesson = useCallback((lesson: Lesson) => setScreen({ kind: 'lesson', lesson }), [])

  // Android back: lesson → guides · any other screen → menu (the game is
  // autosaved) · menu → close the app.
  const handleBack = useCallback(() => {
    if (screen.kind === 'menu') void NativeApp.exitApp()
    else if (screen.kind === 'lesson') showLearn()
    else showMenu()
  }, [screen.kind, showMenu, showLearn])
  useBackButton(handleBack)

  function renderScreen() {
    switch (screen.kind) {
      case 'menu':
        return (
          <MenuScreen
            onStart={startGame}
            onResume={resumeGame}
            onOpenLearn={showLearn}
            onOpenHistory={showHistory}
          />
        )
      case 'history':
        return <HistoryScreen onBack={showMenu} />
      case 'learn':
        return <LearnScreen onOpenLesson={showLesson} onBack={showMenu} />
      case 'lesson':
        return <LessonScreen key={screen.lesson.id} lesson={screen.lesson} onBack={showLearn} />
      case 'game':
        return (
          <GameScreen
            key={screen.sessionId}
            initialGame={screen.game}
            initialElapsedMs={screen.elapsedMs}
            onNewGame={() => startGame(screen.game.difficulty, screen.game.mode)}
            onExit={showMenu}
          />
        )
    }
  }

  return (
    <IonApp>
      {renderScreen()}
    </IonApp>
  )
}
