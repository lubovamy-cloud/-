import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Info, AlertTriangle, CheckCircle2, Waves } from 'lucide-react';

type Side = 'left' | 'right';
type Item = 'wolf' | 'goat' | 'cabbage';

interface GameState {
  farmer: Side;
  leftBank: Item[];
  rightBank: Item[];
  boat: Item | null;
  status: 'playing' | 'won' | 'lost';
  message: string;
}

const INITIAL_STATE: GameState = {
  farmer: 'left',
  leftBank: ['wolf', 'goat', 'cabbage'],
  rightBank: [],
  boat: null,
  status: 'playing',
  message: 'Допоможи селянину перевезти всіх на інший берег!',
};

const ITEM_EMOJIS: Record<Item, string> = {
  wolf: '🐺',
  goat: '🐐',
  cabbage: '🥬',
};

const ITEM_NAMES: Record<Item, string> = {
  wolf: 'Вовк',
  goat: 'Коза',
  cabbage: 'Капуста',
};

export default function App() {
  const [game, setGame] = useState<GameState>(INITIAL_STATE);
  const [isMoving, setIsMoving] = useState(false);

  const checkGameOver = (state: GameState): { status: 'won' | 'lost' | 'playing'; message: string } => {
    const otherSide = state.farmer === 'left' ? 'right' : 'left';
    const otherBank = otherSide === 'left' ? state.leftBank : state.rightBank;

    // Check if something was eaten on the side the farmer just left
    if (otherBank.includes('wolf') && otherBank.includes('goat')) {
      return { status: 'lost', message: 'Ой! Вовк з’їв козу! 🐺🍴🐐' };
    }
    if (otherBank.includes('goat') && otherBank.includes('cabbage')) {
      return { status: 'lost', message: 'Ой! Коза з’їла капусту! 🐐🍴🥬' };
    }

    // Check if won
    if (state.rightBank.length === 3) {
      return { status: 'won', message: 'Вітаємо! Всі успішно переправлені! 🎉' };
    }

    return { status: 'playing', message: state.message };
  };

  const resetGame = () => {
    setGame(INITIAL_STATE);
    setIsMoving(false);
  };

  const moveBoat = () => {
    if (game.status !== 'playing' || isMoving) return;

    setIsMoving(true);
    
    // Animation delay
    setTimeout(() => {
      setGame(prev => {
        const newSide: Side = prev.farmer === 'left' ? 'right' : 'left';
        const newState = {
          ...prev,
          farmer: newSide,
          // If there's an item in the boat, it moves to the new side's bank immediately after crossing
          leftBank: newSide === 'left' && prev.boat ? [...prev.leftBank, prev.boat] : (prev.farmer === 'left' ? prev.leftBank : prev.leftBank),
          rightBank: newSide === 'right' && prev.boat ? [...prev.rightBank, prev.boat] : (prev.farmer === 'right' ? prev.rightBank : prev.rightBank),
          boat: null,
        };

        // If item was in boat, it's already added to the bank in the logic above
        // but we need to make sure we don't duplicate or lose items.
        // Let's refine the bank updates:
        const updatedLeft = [...prev.leftBank];
        const updatedRight = [...prev.rightBank];
        
        if (prev.boat) {
          if (newSide === 'left') updatedLeft.push(prev.boat);
          else updatedRight.push(prev.boat);
        }

        const stateAfterMove = {
          ...prev,
          farmer: newSide,
          leftBank: updatedLeft,
          rightBank: updatedRight,
          boat: null,
        };

        const result = checkGameOver(stateAfterMove);
        setIsMoving(false);
        return {
          ...stateAfterMove,
          status: result.status,
          message: result.message,
        };
      });
    }, 800);
  };

  const toggleItemInBoat = (item: Item, currentSide: Side) => {
    if (game.status !== 'playing' || isMoving || game.farmer !== currentSide) return;

    setGame(prev => {
      if (prev.boat === item) {
        // Remove from boat back to bank
        const newBank = currentSide === 'left' ? [...prev.leftBank, item] : [...prev.rightBank, item];
        return {
          ...prev,
          boat: null,
          leftBank: currentSide === 'left' ? newBank : prev.leftBank,
          rightBank: currentSide === 'right' ? newBank : prev.rightBank,
        };
      } else if (!prev.boat) {
        // Add to boat from bank
        const newBank = currentSide === 'left' 
          ? prev.leftBank.filter(i => i !== item) 
          : prev.rightBank.filter(i => i !== item);
        return {
          ...prev,
          boat: item,
          leftBank: currentSide === 'left' ? newBank : prev.leftBank,
          rightBank: currentSide === 'right' ? newBank : prev.rightBank,
        };
      }
      return prev;
    });
  };

  return (
    <div className="min-h-screen bg-sky-50 font-sans text-slate-900 p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="max-w-4xl w-full text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-sky-800 mb-4 tracking-tight">
          Вовк, Коза та Капуста
        </h1>
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-sm border border-sky-100 inline-block">
          <p className="text-lg text-sky-900 flex items-center justify-center gap-2">
            <Info className="w-5 h-5 text-sky-500" />
            {game.message}
          </p>
        </div>
      </header>

      {/* Game Area */}
      <main className="relative w-full max-w-5xl aspect-[16/9] bg-emerald-100 rounded-[2rem] shadow-2xl overflow-hidden border-8 border-white">
        {/* River */}
        <div className="absolute inset-x-0 top-0 bottom-0 flex justify-center">
          <div className="w-1/2 h-full bg-sky-400 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <Waves className="w-full h-full animate-pulse text-white" />
            </div>
            {/* Animated water ripples */}
            <div className="absolute inset-0">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute h-px bg-white/30"
                  style={{
                    width: '100%',
                    top: `${20 * i + 10}%`,
                    left: '-100%',
                  }}
                  animate={{ left: '100%' }}
                  transition={{
                    duration: 3 + i,
                    repeat: Infinity,
                    ease: "linear",
                    delay: i * 0.5
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Banks */}
        <div className="absolute inset-0 flex justify-between pointer-events-none">
          <div className="w-1/4 h-full bg-emerald-500/20 border-r-4 border-emerald-600/10" />
          <div className="w-1/4 h-full bg-emerald-500/20 border-l-4 border-emerald-600/10" />
        </div>

        {/* Left Bank Items */}
        <div className="absolute left-0 top-0 bottom-0 w-1/4 p-6 flex flex-col items-center justify-center gap-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-800/50 mb-2">Лівий берег</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <AnimatePresence>
              {game.leftBank.map(item => (
                <motion.button
                  key={item}
                  layoutId={item}
                  onClick={() => toggleItemInBoat(item, 'left')}
                  className={`w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center text-4xl md:text-5xl border-2 transition-colors pointer-events-auto
                    ${game.farmer === 'left' && !game.boat ? 'border-emerald-400 hover:bg-emerald-50' : 'border-transparent opacity-80 cursor-not-allowed'}`}
                  whileHover={game.farmer === 'left' && !game.boat ? { scale: 1.1, rotate: 5 } : {}}
                  whileTap={game.farmer === 'left' && !game.boat ? { scale: 0.9 } : {}}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                >
                  {ITEM_EMOJIS[item]}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Bank Items */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 p-6 flex flex-col items-center justify-center gap-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-800/50 mb-2">Правий берег</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <AnimatePresence>
              {game.rightBank.map(item => (
                <motion.button
                  key={item}
                  layoutId={item}
                  onClick={() => toggleItemInBoat(item, 'right')}
                  className={`w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center text-4xl md:text-5xl border-2 transition-colors pointer-events-auto
                    ${game.farmer === 'right' && !game.boat ? 'border-emerald-400 hover:bg-emerald-50' : 'border-transparent opacity-80 cursor-not-allowed'}`}
                  whileHover={game.farmer === 'right' && !game.boat ? { scale: 1.1, rotate: -5 } : {}}
                  whileTap={game.farmer === 'right' && !game.boat ? { scale: 0.9 } : {}}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                >
                  {ITEM_EMOJIS[item]}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Boat and Farmer */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center z-20 cursor-pointer"
          animate={{ 
            left: game.farmer === 'left' ? '25%' : '75%',
            x: game.farmer === 'left' ? 0 : '-100%'
          }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          onClick={moveBoat}
        >
          {/* Boat Container */}
          <div className="relative w-32 h-16 md:w-40 md:h-20 bg-orange-800 rounded-b-full shadow-xl border-t-4 border-orange-900 flex items-end justify-center pb-2 gap-2">
            {/* Farmer */}
            <div className="text-4xl md:text-5xl mb-4">👨‍🌾</div>
            
            {/* Item in Boat */}
            <AnimatePresence mode="wait">
              {game.boat && (
                <motion.div
                  key={game.boat}
                  layoutId={game.boat}
                  className="text-4xl md:text-5xl mb-4 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleItemInBoat(game.boat!, game.farmer);
                  }}
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                >
                  {ITEM_EMOJIS[game.boat]}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Boat "Go" Indicator */}
            {!isMoving && game.status === 'playing' && (
              <motion.div 
                className="absolute -top-12 bg-white px-3 py-1 rounded-full shadow-md text-xs font-bold text-orange-800 border border-orange-200"
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                ПЛИВТИ!
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Game Over Overlays */}
        <AnimatePresence>
          {game.status !== 'playing' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6"
            >
              <motion.div
                initial={{ scale: 0.8, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl text-center max-w-md w-full border-8 border-white"
              >
                {game.status === 'won' ? (
                  <CheckCircle2 className="w-20 h-20 text-emerald-500 mx-auto mb-6" />
                ) : (
                  <AlertTriangle className="w-20 h-20 text-rose-500 mx-auto mb-6" />
                )}
                <h2 className={`text-3xl font-bold mb-4 ${game.status === 'won' ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {game.status === 'won' ? 'Перемога!' : 'Спробуй ще раз'}
                </h2>
                <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                  {game.message}
                </p>
                <button
                  onClick={resetGame}
                  className="w-full py-4 bg-sky-600 hover:bg-sky-700 text-white rounded-2xl font-bold text-xl shadow-lg shadow-sky-200 transition-all flex items-center justify-center gap-3 active:scale-95"
                >
                  <RefreshCw className="w-6 h-6" />
                  Грати знову
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Rules / Instructions */}
      <footer className="mt-12 max-w-4xl w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
          <h4 className="font-bold text-sky-800 mb-2 flex items-center gap-2">
            <span className="w-6 h-6 bg-sky-100 rounded-full flex items-center justify-center text-xs">1</span>
            Човен
          </h4>
          <p className="text-sm text-slate-600">Вміщує лише селянина та один об'єкт (вовк, коза або капуста).</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
          <h4 className="font-bold text-sky-800 mb-2 flex items-center gap-2">
            <span className="w-6 h-6 bg-sky-100 rounded-full flex items-center justify-center text-xs">2</span>
            Вовк і Коза
          </h4>
          <p className="text-sm text-slate-600">Не можна залишати їх самих — вовк з'їсть козу!</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
          <h4 className="font-bold text-sky-800 mb-2 flex items-center gap-2">
            <span className="w-6 h-6 bg-sky-100 rounded-full flex items-center justify-center text-xs">3</span>
            Коза і Капуста
          </h4>
          <p className="text-sm text-slate-600">Не можна залишати їх самих — коза з'їсть капусту!</p>
        </div>
      </footer>

      {/* Hint Button */}
      <div className="mt-8">
        <button 
          onClick={() => alert("Підказка: Спершу перевези козу, потім повернись сам. Далі вези капусту, але забери козу назад...")}
          className="text-sky-600 hover:text-sky-800 font-medium text-sm underline underline-offset-4"
        >
          Потрібна підказка?
        </button>
      </div>
    </div>
  );
}
