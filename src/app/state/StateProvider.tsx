/**
 * The only place where state lives: the quiz document, the running game and
 * what the teams have collected. They are three separate stores — the document
 * travels in the export, game and progress stay on the device (A6).
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { createGame, resumeGame } from '../../core/game.ts';
import { emptyDoc } from '../../core/model.ts';
import { randomSeed } from '../../core/random.ts';
import { bookGame, emptyProgress } from '../../core/rewards.ts';
import { loadDoc, loadGame, loadProgress, saveDoc, saveGame, saveProgress } from '../../core/storage.ts';
import type { Game, Progress, QuizDoc } from '../../core/types.ts';

export interface Store {
  doc: QuizDoc;
  game: Game | null;
  progress: Progress;
  /** Progress before the last booked game, to show what is new. */
  previousProgress: Progress;
  /** true if the browser refused to store the document (quota). */
  saveFailed: boolean;
  /** Changes a copy of the document and stores it. */
  update: (mutate: (draft: QuizDoc) => void) => void;
  replace: (doc: QuizDoc) => void;
  startGame: () => void;
  setGame: (game: Game) => void;
  finishGame: (game: Game) => void;
  closeGame: () => void;
  resetProgress: () => void;
}

const StateContext = createContext<Store | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [doc, setDoc] = useState(() => loadDoc() ?? emptyDoc());
  const [game, setGameState] = useState(() => resumeGame(loadGame(), doc.questions));
  const [progress, setProgress] = useState(loadProgress);
  const [previousProgress, setPrevious] = useState(progress);
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(doc);

  const replace = useCallback((next: QuizDoc) => {
    latest.current = next;
    setDoc(next);
    setSaveFailed(!saveDoc(next));
    // A running game may refer to questions that no longer exist or changed.
    setGameState((running) => (running ? resumeGame(running, next.questions) : null));
  }, []);

  const update = useCallback((mutate: (draft: QuizDoc) => void) => {
    const next = structuredClone(latest.current);
    mutate(next);
    replace(next);
  }, [replace]);

  const setGame = useCallback((next: Game) => {
    setGameState(next);
    saveGame(next);
  }, []);

  const startGame = useCallback(() => {
    setGame(createGame(latest.current.questions, latest.current.settings, randomSeed()));
  }, [setGame]);

  /** Books the points once; the game stays visible until it is closed. */
  const finishGame = useCallback((finished: Game) => {
    const next = bookGame(progress, finished, latest.current.questions);
    setPrevious(progress);
    setProgress(next);
    saveProgress(next);
    setGameState(finished);
    saveGame(null);
  }, [progress]);

  const closeGame = useCallback(() => {
    setGameState(null);
    saveGame(null);
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(emptyProgress());
    saveProgress(emptyProgress());
  }, []);

  const value = useMemo<Store>(() => ({
    doc, game, progress, previousProgress, saveFailed,
    update, replace, startGame, setGame, finishGame, closeGame, resetProgress,
  }), [doc, game, progress, previousProgress, saveFailed,
    update, replace, startGame, setGame, finishGame, closeGame, resetProgress]);

  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}

export function useStore(): Store {
  const value = useContext(StateContext);
  if (!value) throw new Error('useStore used outside of StateProvider');
  return value;
}
