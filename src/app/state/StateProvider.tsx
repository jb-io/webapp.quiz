/**
 * The only place where state lives: the quiz document, the running game, what
 * the teams have collected and the joint game. They are separate stores — the document
 * travels in the export, game and progress stay on the device (A6).
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { createGame, resumeGame } from '../../core/game.ts';
import { emptyDoc } from '../../core/model.ts';
import { randomSeed } from '../../core/random.ts';
import { bookGame, emptyProgress } from '../../core/rewards.ts';
import { loadDoc, loadGame, loadProgress, loadTruth, saveDoc, saveGame, saveProgress, saveTruth } from '../../core/storage.ts';
import { createRun, isRunOver, resumeRun, runPoints } from '../../core/truth.ts';
import type { Game, Progress, QuizDoc, TruthRun, TruthState } from '../../core/types.ts';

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
  truth: TruthState;
  startTruth: () => void;
  setTruthRun: (run: TruthRun) => void;
}

const StateContext = createContext<Store | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [doc, setDoc] = useState(() => loadDoc() ?? emptyDoc());
  const [game, setGameState] = useState(() => resumeGame(loadGame(), doc.questions));
  const [progress, setProgress] = useState(loadProgress);
  const [previousProgress, setPrevious] = useState(progress);
  const [saveFailed, setSaveFailed] = useState(false);
  const [truth, setTruth] = useState(() => loadTruth(doc));
  const latest = useRef(doc);

  const replace = useCallback((next: QuizDoc) => {
    latest.current = next;
    setDoc(next);
    setSaveFailed(!saveDoc(next));
    // A running game may refer to questions that no longer exist or changed.
    setGameState((running) => (running ? resumeGame(running, next.questions) : null));
    setTruth((state) => ({ ...state, run: resumeRun(state.run, next.trios) }));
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

  /** The finished run stays visible until the next one; only its result is stored. */
  const setTruthRun = useCallback((run: TruthRun) => {
    const best = isRunOver(run) ? Math.max(truth.best, runPoints(run)) : truth.best;
    setTruth({ run, best });
    saveTruth({ run, best });
  }, [truth.best]);

  const startTruth = useCallback(() => {
    setTruthRun(createRun(latest.current.trios, randomSeed()));
  }, [setTruthRun]);

  const resetProgress = useCallback(() => {
    setProgress(emptyProgress());
    saveProgress(emptyProgress());
    setTruth({ run: null, best: 0 });
    saveTruth({ run: null, best: 0 });
  }, []);

  const value = useMemo<Store>(() => ({
    doc, game, progress, previousProgress, saveFailed,
    update, replace, startGame, setGame, finishGame, closeGame, resetProgress, truth, startTruth, setTruthRun,
  }), [doc, game, progress, previousProgress, saveFailed,
    update, replace, startGame, setGame, finishGame, closeGame, resetProgress, truth, startTruth, setTruthRun]);

  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}

export function useStore(): Store {
  const value = useContext(StateContext);
  if (!value) throw new Error('useStore used outside of StateProvider');
  return value;
}
