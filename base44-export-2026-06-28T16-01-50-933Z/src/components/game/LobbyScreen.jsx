import React, { useState } from "react";
import { Users, Copy, ArrowRight } from "lucide-react";

export default function LobbyScreen({ onCreateRoom, onJoinRoom, roomCode, waiting, partnerName, onStart, error }) {
  const [joinCode, setJoinCode] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [mode, setMode] = useState(null);

  const copyCode = () => {
    if (roomCode) navigator.clipboard.writeText(roomCode);
  };

  if (waiting && roomCode) {
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-emerald-900 to-slate-950 flex flex-col items-center justify-center px-4">
        <h1 className="text-4xl md:text-6xl font-display font-bold text-emerald-300 mb-4">JUNGLE WILDS</h1>
        <p className="text-emerald-100/70 mb-6">Share this code with your friend</p>
        <div className="flex items-center gap-3 bg-black/50 border-2 border-emerald-500 rounded-xl px-6 py-4 mb-4">
          <span className="text-4xl font-mono font-bold text-emerald-300 tracking-widest">{roomCode}</span>
          <button onClick={copyCode} className="text-emerald-400 hover:text-emerald-300"><Copy className="w-6 h-6" /></button>
        </div>
        {partnerName ? (
          <div className="text-center">
            <p className="text-emerald-400 text-lg mb-4">🎉 <b>{partnerName}</b> joined!</p>
            <button onClick={onStart} className="px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xl rounded-xl transition-colors active:scale-95">
              Start Adventure <ArrowRight className="w-5 h-5 inline ml-2" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-emerald-100/50">
            <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            Waiting for friend to join...
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-emerald-900 via-teal-900 to-slate-950 flex flex-col items-center justify-center px-4">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-10 left-10 text-6xl">🌴</div>
        <div className="absolute top-20 right-20 text-5xl">🦁</div>
        <div className="absolute bottom-20 left-20 text-5xl">🐍</div>
        <div className="absolute bottom-10 right-10 text-6xl">🦅</div>
        <div className="absolute top-1/2 left-5 text-4xl">🏔️</div>
        <div className="absolute top-1/3 right-8 text-4xl">🌊</div>
      </div>
      <h1 className="text-5xl md:text-7xl font-display font-bold text-emerald-300 drop-shadow-2xl tracking-wider mb-2">JUNGLE WILDS</h1>
      <p className="text-lg text-emerald-100/70 mb-2 text-center max-w-sm">
        7 Continents · 10,000+ Species · 2 Player Adventure
      </p>
      <p className="text-sm text-emerald-100/40 mb-8">Explore, discover, survive — together!</p>

      {!mode ? (
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <input
            type="text"
            placeholder="Your explorer name"
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            className="px-4 py-3 bg-black/40 border border-emerald-500/50 rounded-xl text-white text-center placeholder:text-white/30 focus:outline-none focus:border-emerald-400"
          />
          <button
            onClick={() => { if (playerName.trim()) setMode("create"); }}
            disabled={!playerName.trim()}
            className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-white font-bold text-lg rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Users className="w-5 h-5" /> Create Room
          </button>
          <button
            onClick={() => { if (playerName.trim()) setMode("join"); }}
            disabled={!playerName.trim()}
            className="px-8 py-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold text-lg rounded-xl transition-all active:scale-95"
          >
            Join Friend's Room
          </button>
          <button
            onClick={() => { if (playerName.trim()) onCreateRoom(playerName.trim(), true); }}
            disabled={!playerName.trim()}
            className="px-8 py-3 bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white/70 font-bold rounded-xl transition-all active:scale-95"
          >
            🎮 Solo Adventure
          </button>
        </div>
      ) : mode === "create" ? (
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button onClick={() => onCreateRoom(playerName.trim())} className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-lg rounded-xl transition-all active:scale-95">
            Create & Get Code
          </button>
          <button onClick={() => setMode(null)} className="text-white/50 text-sm">Back</button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <input
            type="text"
            placeholder="Enter room code"
            value={joinCode}
            onChange={e => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
            className="px-4 py-3 bg-black/40 border border-amber-500/50 rounded-xl text-white text-center text-2xl font-mono tracking-widest placeholder:text-white/30 placeholder:text-base placeholder:tracking-normal focus:outline-none focus:border-amber-400"
          />
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <button
            onClick={() => { if (joinCode.trim().length >= 4) onJoinRoom(joinCode.trim(), playerName.trim()); }}
            disabled={joinCode.trim().length < 4}
            className="px-8 py-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold text-lg rounded-xl transition-all active:scale-95"
          >
            Join Room
          </button>
          <button onClick={() => setMode(null)} className="text-white/50 text-sm">Back</button>
        </div>
      )}

      <div className="mt-8 text-xs text-emerald-100/40 text-center">
        <p>WASD / Arrow Keys to move · Touch drag on mobile</p>
      </div>
    </div>
  );
}