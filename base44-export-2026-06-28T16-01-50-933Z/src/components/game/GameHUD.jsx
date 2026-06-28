import React from "react";
import { Map, Heart, BookOpen, Compass, X } from "lucide-react";
import { CONTINENTS, TRAVEL_MODES } from "@/lib/gameData";

export function GameHUD({ currentContinent, travelMode, onTravelChange, speciesCount, totalSpecies, onToggleMap, onToggleJournal, playerName, partnerName }) {
  const cont = CONTINENTS.find(c => c.id === currentContinent);

  return (
    <>
      {/* Top left - Location & Climate */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        <div className="bg-black/70 backdrop-blur border border-emerald-500 rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-300 font-bold text-sm">{cont?.name || "Unknown"}</span>
          </div>
          <p className="text-white/60 text-xs mt-1">{cont?.climate || ""}</p>
        </div>
        <div className="bg-black/70 backdrop-blur border border-amber-500 rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span className="text-amber-300 font-bold text-sm">{speciesCount}/{totalSpecies} Species</span>
          </div>
        </div>
        {partnerName && (
          <div className="bg-black/70 backdrop-blur border border-blue-500 rounded-lg px-3 py-2">
            <span className="text-blue-300 text-xs">🤝 Playing with <b>{partnerName}</b></span>
          </div>
        )}
      </div>

      {/* Top right - Quick actions */}
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <button onClick={onToggleMap} className="bg-black/70 backdrop-blur border border-emerald-500 rounded-lg p-2 active:scale-90 transition-transform">
          <Map className="w-5 h-5 text-emerald-400" />
        </button>
        <button onClick={onToggleJournal} className="bg-black/70 backdrop-blur border border-amber-500 rounded-lg p-2 active:scale-90 transition-transform">
          <BookOpen className="w-5 h-5 text-amber-400" />
        </button>
      </div>

      {/* Bottom - Travel mode */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
        <div className="bg-black/80 backdrop-blur border border-emerald-500 rounded-xl px-2 py-2 flex gap-1">
          {TRAVEL_MODES.map(mode => (
            <button
              key={mode.id}
              onClick={() => onTravelChange(mode.id)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all active:scale-90 ${
                travelMode === mode.id
                  ? "bg-emerald-500 text-white"
                  : "bg-white/10 text-white/70"
              }`}
            >
              <span className="text-lg">{mode.icon}</span>
              <span className="ml-1 hidden sm:inline">{mode.name}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function WorldMap({ continents, currentContinent, playerPos, partnerPos, onClose, onTravelTo }) {
  return (
    <div className="absolute inset-0 z-30 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gray-900 border-2 border-emerald-500 rounded-2xl p-4 w-full max-w-lg max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-emerald-400">🗺️ World Map</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        <div className="relative w-full aspect-square bg-blue-950 rounded-xl overflow-hidden">
          {/* Ocean background */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-cyan-900" />
          {continents.map(c => {
            const nx = ((c.x + 300) / 600) * 100;
            const nz = ((c.z + 300) / 600) * 100;
            const isHere = c.id === currentContinent;
            return (
              <button
                key={c.id}
                onClick={() => onTravelTo(c.id)}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isHere ? "ring-2 ring-emerald-400 scale-110" : "hover:scale-105"
                }`}
                style={{
                  left: `${nx}%`,
                  top: `${nz}%`,
                  width: `${c.radius / 6}%`,
                  height: `${c.radius / 6}%`,
                  backgroundColor: `#${c.groundColor.toString(16).padStart(6, "0")}`,
                }}
              >
                <span className="text-white drop-shadow text-center leading-tight" style={{ fontSize: "10px" }}>{c.name}</span>
              </button>
            );
          })}
          {/* Player marker */}
          <div
            className="absolute w-3 h-3 bg-blue-400 rounded-full border-2 border-white animate-pulse"
            style={{
              left: `${((playerPos?.x || 0) + 300) / 600 * 100}%`,
              top: `${((playerPos?.z || 0) + 300) / 600 * 100}%`,
              transform: "translate(-50%, -50%)"
            }}
          />
          {partnerPos && (
            <div
              className="absolute w-3 h-3 bg-orange-400 rounded-full border-2 border-white animate-pulse"
              style={{
                left: `${((partnerPos.x || 0) + 300) / 600 * 100}%`,
                top: `${((partnerPos.z || 0) + 300) / 600 * 100}%`,
                transform: "translate(-50%, -50%)"
              }}
            />
          )}
        </div>
        <p className="text-white/50 text-xs text-center mt-2">Tap a continent to travel there</p>
      </div>
    </div>
  );
}

export function SpeciesJournalUI({ discoveries, onClose }) {
  const grouped = {};
  discoveries.forEach(sp => {
    if (!grouped[sp.category]) grouped[sp.category] = [];
    grouped[sp.category].push(sp);
  });
  const catIcons = { predator: "🦁", reptile: "🐍", insect: "🦋", fish: "🐟", bird: "🦅", herbivore: "🦌" };
  const rarityColors = { common: "text-gray-300", uncommon: "text-green-400", rare: "text-blue-400", legendary: "text-yellow-400" };

  return (
    <div className="absolute inset-0 z-30 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gray-900 border-2 border-amber-500 rounded-2xl p-4 w-full max-w-lg max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-amber-400">📖 Species Journal ({discoveries.length})</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white"><X className="w-5 h-5" /></button>
        </div>
        {Object.keys(grouped).length === 0 && (
          <p className="text-white/50 text-center py-8">No species discovered yet. Explore the world!</p>
        )}
        {Object.entries(grouped).map(([cat, species]) => (
          <div key={cat} className="mb-4">
            <h3 className="text-white font-bold capitalize mb-2">{catIcons[cat]} {cat}s ({species.length})</h3>
            <div className="grid grid-cols-2 gap-1">
              {species.map(sp => (
                <div key={sp.id} className="bg-white/5 rounded px-2 py-1">
                  <p className={`text-xs font-bold ${rarityColors[sp.rarity]}`}>{sp.name}</p>
                  <p className="text-white/40 text-xs capitalize">{sp.rarity} · {sp.continent}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DiscoveryPopup({ species }) {
  if (!species) return null;
  const rarityColors = { common: "border-gray-400 text-gray-300", uncommon: "border-green-400 text-green-400", rare: "border-blue-400 text-blue-400", legendary: "border-yellow-400 text-yellow-400" };
  return (
    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 z-20 pointer-events-none animate-bounce">
      <div className={`bg-black/90 backdrop-blur border-2 ${rarityColors[species.rarity]?.split(" ")[0]} rounded-xl px-6 py-3 text-center`}>
        <p className="text-xs text-white/60">NEW SPECIES DISCOVERED!</p>
        <p className={`text-lg font-bold ${rarityColors[species.rarity]?.split(" ")[1]}`}>{species.name}</p>
        <p className="text-white/50 text-xs capitalize">{species.category} · {species.rarity}</p>
      </div>
    </div>
  );
}