const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";

import { CONTINENTS, TRAVEL_MODES, generateSpeciesForContinent } from "@/lib/gameData";
import { buildContinent } from "@/components/game/TerrainBuilder";
import { createAnimalSystem, updateAnimals, checkAnimalDiscovery } from "@/components/game/AnimalSystem";
import { createPlayer, createHorse, createBoat } from "@/components/game/PlayerModel";
import { GameHUD, WorldMap, SpeciesJournalUI, DiscoveryPopup } from "@/components/game/GameHUD";
import LobbyScreen from "@/components/game/LobbyScreen";

export default function Home() {
  const containerRef = useRef(null);
  const [phase, setPhase] = useState("lobby"); // lobby | playing
  const [roomCode, setRoomCode] = useState("");
  const [roomId, setRoomId] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const [partnerName, setPartnerName] = useState("");
  const [lobbyError, setLobbyError] = useState("");
  const [solo, setSolo] = useState(false);

  // Game state
  const [travelMode, setTravelMode] = useState("walk");
  const [currentContinent, setCurrentContinent] = useState("verdania");
  const [showMap, setShowMap] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [discoveries, setDiscoveries] = useState([]);
  const [discoveryPopup, setDiscoveryPopup] = useState(null);
  const [playerPos, setPlayerPos] = useState({ x: 0, z: 0 });
  const [partnerPos, setPartnerPos] = useState(null);
  const [playerNameState, setPlayerNameState] = useState("");
  const [totalSpecies, setTotalSpecies] = useState(0);

  const gameRef = useRef({});

  // Room code generator
  const genCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  };

  const handleCreateRoom = async (name, isSolo = false) => {
    setPlayerNameState(name);
    if (isSolo) {
      setSolo(true);
      setPhase("playing");
      return;
    }
    const code = genCode();
    try {
      const room = await db.entities.GameRoom.create({
        room_code: code,
        host_id: name,
        host_name: name,
        status: "waiting",
        host_position: JSON.stringify({ x: 0, z: 0, continent: "verdania" })
      });
      setRoomCode(code);
      setRoomId(room.id);
      setWaiting(true);
      pollForGuest(room.id);
    } catch (e) {
      setLobbyError("Failed to create room");
    }
  };

  const pollForGuest = (id) => {
    const interval = setInterval(async () => {
      try {
        const room = await db.entities.GameRoom.get(id);
        if (room.guest_name) {
          setPartnerName(room.guest_name);
          clearInterval(interval);
        }
      } catch (e) { /* keep polling */ }
    }, 2000);
    gameRef.current.pollInterval = interval;
  };

  const handleJoinRoom = async (code, name) => {
    setPlayerNameState(name);
    setLobbyError("");
    try {
      const rooms = await db.entities.GameRoom.filter({ room_code: code, status: "waiting" });
      if (rooms.length === 0) {
        setLobbyError("Room not found or already started");
        return;
      }
      const room = rooms[0];
      await db.entities.GameRoom.update(room.id, {
        guest_id: name,
        guest_name: name,
        guest_position: JSON.stringify({ x: 5, z: 0, continent: "verdania" })
      });
      setRoomId(room.id);
      setRoomCode(code);
      setPartnerName(room.host_name);
      setPhase("playing");
    } catch (e) {
      setLobbyError("Failed to join room");
    }
  };

  const handleStartGame = async () => {
    if (roomId) {
      await db.entities.GameRoom.update(roomId, { status: "active" });
    }
    setPhase("playing");
  };

  const handleTravelTo = useCallback((continentId) => {
    const cont = CONTINENTS.find(c => c.id === continentId);
    if (!cont || !gameRef.current.player) return;
    gameRef.current.player.position.set(cont.x, 0, cont.z);
    setCurrentContinent(continentId);
    setShowMap(false);
  }, []);

  // Count total species
  useEffect(() => {
    let total = 0;
    CONTINENTS.forEach(c => {
      total += generateSpeciesForContinent(c.id).length;
    });
    setTotalSpecies(total);
  }, []);

  // ===== MAIN GAME ENGINE =====
  useEffect(() => {
    if (phase !== "playing" || !containerRef.current) return;
    const container = containerRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0x87ceeb, 0.003);

    const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 500);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0x6080a0, 0.8);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.2);
    sun.position.set(30, 50, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -60;
    sun.shadow.camera.right = 60;
    sun.shadow.camera.top = 60;
    sun.shadow.camera.bottom = -60;
    scene.add(sun);

    // Ocean plane
    const oceanGeo = new THREE.PlaneGeometry(1200, 1200);
    const oceanMat = new THREE.MeshStandardMaterial({ color: 0x0a4f7a, transparent: true, opacity: 0.85 });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.5;
    scene.add(ocean);

    // Build all continents
    const collidables = [];
    CONTINENTS.forEach(c => buildContinent(scene, c, collidables));

    // Animals
    const { animals, allSpecies } = createAnimalSystem(scene);

    // Player
    const player = createPlayer(0x1565c0, 0x4e342e);
    player.position.set(0, 0, 0);
    scene.add(player);
    gameRef.current.player = player;

    // Horse & Boat
    const horse = createHorse();
    scene.add(horse);
    const boat = createBoat();
    scene.add(boat);

    // Partner ghost (for multiplayer)
    const partner = createPlayer(0xff5722, 0x795548);
    partner.visible = false;
    scene.add(partner);

    // Controls
    const keys = {};
    const onKeyDown = (e) => { keys[e.key.toLowerCase()] = true; if (e.key === " ") e.preventDefault(); };
    const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    // Touch
    let touchStart = null;
    let touchVec = { x: 0, y: 0 };
    const onTouchStart = (e) => { touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const onTouchMove = (e) => {
      if (!touchStart) return;
      const t = e.touches[0];
      touchVec.x = Math.max(-1, Math.min(1, (t.clientX - touchStart.x) / 80));
      touchVec.y = Math.max(-1, Math.min(1, (t.clientY - touchStart.y) / 80));
    };
    const onTouchEnd = () => { touchStart = null; touchVec = { x: 0, y: 0 }; };
    container.addEventListener("touchstart", onTouchStart);
    container.addEventListener("touchmove", onTouchMove);
    container.addEventListener("touchend", onTouchEnd);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    // Multiplayer sync
    let syncTimer = 0;
    const syncInterval = roomId ? setInterval(async () => {
      try {
        const room = await db.entities.GameRoom.get(roomId);
        const isHost = playerNameState === room.host_name;
        const myPosField = isHost ? "host_position" : "guest_position";
        const theirPosField = isHost ? "guest_position" : "host_position";

        // Update my position
        await db.entities.GameRoom.update(roomId, {
          [myPosField]: JSON.stringify({ x: player.position.x, z: player.position.z, continent: currentContinent })
        });

        // Read partner position
        if (room[theirPosField]) {
          const pp = JSON.parse(room[theirPosField]);
          partner.visible = true;
          partner.position.x += (pp.x - partner.position.x) * 0.2;
          partner.position.z += (pp.z - partner.position.z) * 0.2;
          setPartnerPos({ x: pp.x, z: pp.z });
        }
      } catch (e) { /* silent */ }
    }, 1500) : null;

    let frame = 0;
    let currentTravelMode = "walk";
    gameRef.current.setTravelMode = (m) => { currentTravelMode = m; };

    function animate() {
      requestAnimationFrame(animate);
      frame++;
      const time = frame * 0.016;

      // Movement
      let moveX = 0, moveZ = 0;
      if (keys["w"] || keys["arrowup"]) moveZ -= 1;
      if (keys["s"] || keys["arrowdown"]) moveZ += 1;
      if (keys["a"] || keys["arrowleft"]) moveX -= 1;
      if (keys["d"] || keys["arrowright"]) moveX += 1;
      if (touchVec.x || touchVec.y) { moveX = touchVec.x; moveZ = touchVec.y; }

      const modeData = TRAVEL_MODES.find(m => m.id === currentTravelMode) || TRAVEL_MODES[0];
      const speed = 0.2 * modeData.speed;

      if (moveX !== 0 || moveZ !== 0) {
        const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
        const nx = (moveX / len) * speed;
        const nz = (moveZ / len) * speed;
        let newX = player.position.x + nx;
        let newZ = player.position.z + nz;

        let blocked = false;
        for (const c of collidables) {
          const dx = newX - c.x;
          const dz = newZ - c.z;
          if (dx * dx + dz * dz < c.r * c.r) { blocked = true; break; }
        }
        if (!blocked) {
          player.position.x = newX;
          player.position.z = newZ;
        }
        player.rotation.y = Math.atan2(nx, nz);
        const body = player.getObjectByName("body");
        if (body) body.position.y = 0.8 + Math.abs(Math.sin(frame * 0.3)) * 0.1;
      }

      // Vehicle visibility
      horse.visible = currentTravelMode === "horse";
      boat.visible = currentTravelMode === "boat";
      if (horse.visible) {
        horse.position.copy(player.position);
        horse.rotation.y = player.rotation.y;
        player.position.y = 1.2;
      } else if (boat.visible) {
        boat.position.copy(player.position);
        boat.position.y = 0;
        boat.rotation.y = player.rotation.y;
        player.position.y = 0.8;
      } else {
        player.position.y = 0;
      }

      // Camera follow
      const camDist = currentTravelMode === "boat" ? 12 : 8;
      const camHeight = currentTravelMode === "boat" ? 6 : 5;
      const camOffX = -Math.sin(player.rotation.y) * camDist;
      const camOffZ = -Math.cos(player.rotation.y) * camDist;
      camera.position.x += (player.position.x + camOffX - camera.position.x) * 0.08;
      camera.position.z += (player.position.z + camOffZ - camera.position.z) * 0.08;
      camera.position.y += (camHeight - camera.position.y) * 0.08;
      camera.lookAt(player.position.x, 1.5, player.position.z);

      // Sun follows player
      sun.position.set(player.position.x + 30, 50, player.position.z + 20);
      sun.target.position.copy(player.position);

      // Animals
      updateAnimals(animals, time, player.position);

      // Discover species
      const newDiscoveries = checkAnimalDiscovery(animals, player.position, 5);
      if (newDiscoveries.length > 0) {
        setDiscoveries(prev => [...prev, ...newDiscoveries]);
        setDiscoveryPopup(newDiscoveries[0]);
        setTimeout(() => setDiscoveryPopup(null), 2500);
      }

      // Detect current continent
      let closestCont = "verdania";
      let closestDist = Infinity;
      CONTINENTS.forEach(c => {
        const dx = player.position.x - c.x;
        const dz = player.position.z - c.z;
        const d = dx * dx + dz * dz;
        if (d < closestDist) { closestDist = d; closestCont = c.id; }
      });
      setCurrentContinent(closestCont);
      setPlayerPos({ x: player.position.x, z: player.position.z });

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      container.removeEventListener("touchstart", onTouchStart);
      container.removeEventListener("touchmove", onTouchMove);
      container.removeEventListener("touchend", onTouchEnd);
      if (syncInterval) clearInterval(syncInterval);
      if (gameRef.current.pollInterval) clearInterval(gameRef.current.pollInterval);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [phase]);

  // Sync travel mode to game loop
  useEffect(() => {
    if (gameRef.current.setTravelMode) gameRef.current.setTravelMode(travelMode);
  }, [travelMode]);

  if (phase === "lobby") {
    return (
      <LobbyScreen
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        roomCode={roomCode}
        waiting={waiting}
        partnerName={partnerName}
        onStart={handleStartGame}
        error={lobbyError}
      />
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#07131c]">
      <div ref={containerRef} className="absolute inset-0" />

      <GameHUD
        currentContinent={currentContinent}
        travelMode={travelMode}
        onTravelChange={setTravelMode}
        speciesCount={discoveries.length}
        totalSpecies={totalSpecies}
        onToggleMap={() => setShowMap(v => !v)}
        onToggleJournal={() => setShowJournal(v => !v)}
        playerName={playerNameState}
        partnerName={solo ? null : partnerName}
      />

      <DiscoveryPopup species={discoveryPopup} />

      {showMap && (
        <WorldMap
          continents={CONTINENTS}
          currentContinent={currentContinent}
          playerPos={playerPos}
          partnerPos={partnerPos}
          onClose={() => setShowMap(false)}
          onTravelTo={handleTravelTo}
        />
      )}

      {showJournal && (
        <SpeciesJournalUI
          discoveries={discoveries}
          onClose={() => setShowJournal(false)}
        />
      )}
    </div>
  );
}