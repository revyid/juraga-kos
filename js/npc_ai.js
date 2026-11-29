// Juragan Kos v1.0 — Living City AI NPC Engine (A* Pathfinding, Daily Schedule, Social Chat, Weather & Cross-Island Commuting)
(function (global) {
  'use strict';

  // Grid dimensions: Main Island x: 0..13, Canal x: 14..15 (Bridge at y: 6..7), Neighbor Island x: 16..22, y: 0..13
  const GRID_W = 23;
  const GRID_H = 14;
  const BRIDGE_Y = 6;

  function buildWalkableGrid(buildings) {
    // 0 = walkable road/sidewalk/bridge, 1 = blocked building/water
    const grid = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(0));

    // Canal water at x=14 and x=15 except bridge rows y=6 and y=7
    for (let y = 0; y < GRID_H; y++) {
      if (y !== BRIDGE_Y && y !== BRIDGE_Y + 1) {
        grid[y][14] = 1;
        grid[y][15] = 1;
      }
    }

    // Mark buildings footprint as non-walkable interior (NPCs walk right up to perimeter)
    (buildings || []).forEach(b => {
      const def = global.JKData.PLACEABLES[b.type] || { w: 1, h: 1 };
      for (let dy = 0; dy < def.h; dy++) {
        for (let dx = 0; dx < def.w; dx++) {
          const gx = b.x + dx;
          const gy = b.y + dy;
          if (gx >= 0 && gx < 14 && gy >= 0 && gy < GRID_H) {
            grid[gy][gx] = 1;
          }
        }
      }
    });

    // Neighbor island building footprints (x=18..19, y=4..5 and x=18, y=8)
    grid[4][18] = 1; grid[4][19] = 1; grid[5][18] = 1; grid[5][19] = 1;
    grid[8][18] = 1;
    return grid;
  }

  function findNearestWalkable(grid, tx, ty) {
    const cx = Math.max(0, Math.min(GRID_W - 1, Math.round(tx)));
    const cy = Math.max(0, Math.min(GRID_H - 1, Math.round(ty)));
    if (grid[cy][cx] === 0) return { x: cx, y: cy };
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (let r = 1; r <= 3; r++) {
      for (const [dx, dy] of dirs) {
        const nx = cx + dx * r;
        const ny = cy + dy * r;
        if (nx >= 0 && nx < GRID_W && ny >= 0 && ny < GRID_H && grid[ny][nx] === 0) {
          return { x: nx, y: ny };
        }
      }
    }
    return { x: 6, y: 6 };
  }

  // Clean A* pathfinding on grid
  function findPath(grid, sx, sy, gx, gy) {
    const start = findNearestWalkable(grid, sx, sy);
    const goal = findNearestWalkable(grid, gx, gy);
    if (start.x === goal.x && start.y === goal.y) return [goal];

    const key = (x, y) => `${x},${y}`;
    const open = [{ x: start.x, y: start.y, g: 0, f: Math.abs(goal.x - start.x) + Math.abs(goal.y - start.y) }];
    const cameFrom = new Map();
    const gScore = new Map([[key(start.x, start.y), 0]]);
    const closed = new Set();
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    let iter = 0;
    while (open.length > 0 && iter < 320) {
      iter++;
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      const ck = key(cur.x, cur.y);
      if (cur.x === goal.x && cur.y === goal.y) {
        const path = [];
        let k = ck;
        let cx = cur.x, cy = cur.y;
        while (k && cameFrom.has(k)) {
          path.push({ x: cx, y: cy });
          const p = cameFrom.get(k);
          cx = p.x; cy = p.y;
          k = key(cx, cy);
        }
        path.reverse();
        return path;
      }
      closed.add(ck);

      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= GRID_W || ny < 0 || ny >= GRID_H || grid[ny][nx] === 1) continue;
        const nk = key(nx, ny);
        if (closed.has(nk)) continue;
        const tentativeG = cur.g + 1;
        if (!gScore.has(nk) || tentativeG < gScore.get(nk)) {
          cameFrom.set(nk, { x: cur.x, y: cur.y });
          gScore.set(nk, tentativeG);
          const h = Math.abs(goal.x - nx) + Math.abs(goal.y - ny);
          open.push({ x: nx, y: ny, g: tentativeG, f: tentativeG + h });
        }
      }
    }
    return [goal];
  }

  const SOCIAL_LINES = [
    'Kopi sore dulu yuk!',
    'Wi-Fi kos lancar banget hari ini.',
    'Hujan adem, enak makan mie.',
    'Kafe pulau sebelah rame juga ya.',
    'Taman baru bikin betah!',
    'Besok gajian, siap bayar kos.'
  ];

  const JKNpcAI = {
    GRID_W,
    GRID_H,
    BRIDGE_Y,
    agents: [],

    syncResidents(G) {
      const existingMap = new Map(this.agents.filter(a => a.kind === 'resident').map(a => [a.id, a]));
      const next = [];
      const kos = G.buildings.find(b => b.type === 'kos_utama') || { x: 5, y: 4 };

      G.residents.forEach((res, i) => {
        const prev = existingMap.get(res.id);
        if (prev) {
          prev.name = res.name;
          prev.avatar = res.avatar;
          prev.mood = res.mood;
          next.push(prev);
        } else {
          next.push({
            id: res.id,
            kind: 'resident',
            name: res.name,
            avatar: res.avatar,
            mood: res.mood,
            x: kos.x + (i % 2),
            y: kos.y + 2,
            path: [],
            state: 'IDLE',
            activity: 'Baru pindah',
            waitTimer: 0.5 + Math.random() * 1.5,
            bubble: '',
            bubbleTimer: 0,
            hasUmbrella: false,
            carryingBox: false,
            speed: 1.55 + Math.random() * 0.35
          });
        }
      });

      // Keep active ambient cross-island visitors/couriers (up to 4)
      const visitors = this.agents.filter(a => a.kind !== 'resident');
      if (visitors.length < 3) {
        const nbr = global.JKMultiplayer ? global.JKMultiplayer.getActiveNeighbor() : null;
        for (let v = visitors.length; v < 3; v++) {
          visitors.push({
            id: 'vis_' + v,
            kind: v === 0 ? 'courier' : 'neighbor_visitor',
            name: v === 0 ? 'Kurir Kepulauan' : `Warga ${nbr ? nbr.display_name : 'Tetangga'}`,
            avatar: nbr ? nbr.avatar : global.JKAvatar.defaultAvatar(),
            x: v === 0 ? 17 : 18,
            y: 6 + (v % 2),
            path: [],
            state: 'IDLE',
            activity: v === 0 ? 'Antar paket' : 'Berkunjung lintas pulau',
            waitTimer: 1 + v * 1.2,
            bubble: '',
            bubbleTimer: 0,
            hasUmbrella: false,
            carryingBox: v === 0,
            speed: 1.7
          });
        }
      }
      this.agents = [...next, ...visitors];
    },

    spawnBridgeCourier(label, toNeighbor = true) {
      const startX = toNeighbor ? 6 : 18;
      const goalX = toNeighbor ? 18 : 6;
      const grid = buildWalkableGrid(global.JKGame?.G?.buildings || []);
      this.agents.push({
        id: 'cur_' + Date.now(),
        kind: 'temp_courier',
        name: label || 'Kurir Kotak Pos',
        avatar: global.JKAvatar.defaultAvatar(),
        x: startX,
        y: BRIDGE_Y,
        path: findPath(grid, startX, BRIDGE_Y, goalX, BRIDGE_Y),
        state: 'WALKING',
        activity: label || 'Mengantar paket',
        waitTimer: 0,
        bubble: label || 'Paket Kotak Pos!',
        bubbleTimer: 5,
        hasUmbrella: false,
        carryingBox: true,
        speed: 2.35
      });
    },

    pickScheduledGoal(agent, G, grid) {
      const hour = G.hour || 8;
      const kos = G.buildings.find(b => b.type === 'kos_utama') || { x: 5, y: 4 };
      const warkop = G.buildings.find(b => b.type === 'warkop');
      const taman = G.buildings.find(b => b.type === 'taman_gazebo');
      const laundry = G.buildings.find(b => b.type === 'laundry');
      const minimarket = G.buildings.find(b => b.type === 'minimarket');
      const parkir = G.buildings.find(b => b.type === 'parkir_motor');
      const isRain = G.weather === 'hujan' || G.weather === 'badai';

      if (agent.kind === 'courier') {
        const goRight = agent.x < 14;
        agent.activity = goRight ? 'Antar paket ke pulau tetangga' : 'Kirim paket ke kos utama';
        return goRight ? { x: 18, y: 6 } : { x: kos.x, y: kos.y + 2 };
      }

      if (agent.kind === 'neighbor_visitor') {
        const goMain = agent.x >= 14;
        if (goMain) {
          const spot = warkop || minimarket || taman || { x: kos.x, y: kos.y + 2 };
          agent.activity = warkop ? 'Jajan di Warkopmu' : 'Jalan-jalan dari pulau tetangga';
          return { x: spot.x, y: spot.y + 1 };
        }
        agent.activity = 'Pulang menyeberang jembatan';
        return { x: 18, y: 7 };
      }

      // Resident daily routine!
      if (isRain && Math.random() < 0.65) {
        agent.activity = 'Berteduh dari hujan';
        const shelter = warkop || parkir || kos;
        return { x: shelter.x, y: shelter.y + 1 };
      }

      if (hour >= 6 && hour < 9) {
        agent.activity = 'Berangkat kerja / kuliah';
        return parkir ? { x: parkir.x, y: parkir.y + 1 } : { x: 1, y: 6 };
      }
      if (hour >= 9 && hour < 15) {
        // Some residents commute across bridge to neighbor island café/campus!
        if (Math.random() < 0.38) {
          agent.activity = 'Menyeberang ke pulau tetangga';
          return { x: 18, y: 7 };
        }
        agent.activity = 'Aktivitas siang di kota';
        return { x: 2 + Math.floor(Math.random() * 9), y: 2 + Math.floor(Math.random() * 9) };
      }
      if (hour >= 15 && hour < 20) {
        const spots = [warkop, taman, laundry, minimarket].filter(Boolean);
        if (spots.length > 0 && Math.random() < 0.72) {
          const pick = spots[Math.floor(Math.random() * spots.length)];
          agent.activity = `Mampir ke ${global.JKData.PLACEABLES[pick.type].name}`;
          return { x: pick.x, y: pick.y + 1 };
        }
        agent.activity = 'Nongkrong di pulau tetangga';
        return { x: 17, y: 6 };
      }
      // Night: return home to kos
      agent.activity = 'Pulang istirahat ke kos';
      return { x: kos.x + 1, y: kos.y + 2 };
    },

    update(dt, G) {
      if (!G) return;
      const grid = buildWalkableGrid(G.buildings);
      const isRain = G.weather === 'hujan' || G.weather === 'badai';

      for (let i = this.agents.length - 1; i >= 0; i--) {
        const a = this.agents[i];
        a.hasUmbrella = isRain;
        if (a.bubbleTimer > 0) {
          a.bubbleTimer -= dt;
          if (a.bubbleTimer <= 0) a.bubble = '';
        }

        if (a.path && a.path.length > 0) {
          const target = a.path[0];
          const dx = target.x - a.x;
          const dy = target.y - a.y;
          const dist = Math.hypot(dx, dy);
          const step = a.speed * dt;
          if (dist <= step) {
            a.x = target.x;
            a.y = target.y;
            a.path.shift();
            if (a.path.length === 0) {
              if (a.kind === 'temp_courier') {
                this.agents.splice(i, 1);
                continue;
              }
              a.state = 'IDLE';
              a.waitTimer = 2.0 + Math.random() * 3.0;
              if (Math.random() < 0.25 && !a.bubble) {
                a.bubble = SOCIAL_LINES[Math.floor(Math.random() * SOCIAL_LINES.length)];
                a.bubbleTimer = 3.2;
              }
            }
          } else {
            a.x += (dx / dist) * step;
            a.y += (dy / dist) * step;
          }
        } else {
          a.waitTimer -= dt;
          if (a.waitTimer <= 0) {
            const goal = this.pickScheduledGoal(a, G, grid);
            a.path = findPath(grid, a.x, a.y, goal.x, goal.y);
            a.state = 'WALKING';
          }
        }
      }

      // Pairwise social chat detection (realistic social interaction when two NPCs meet)
      for (let i = 0; i < this.agents.length; i++) {
        for (let j = i + 1; j < this.agents.length; j++) {
          const a = this.agents[i];
          const b = this.agents[j];
          if (a.state === 'IDLE' && b.state === 'IDLE' && !a.bubble && !b.bubble) {
            if (Math.hypot(a.x - b.x, a.y - b.y) < 1.15 && Math.random() < 0.015) {
              a.bubble = SOCIAL_LINES[Math.floor(Math.random() * SOCIAL_LINES.length)];
              a.bubbleTimer = 3.4;
              b.bubble = 'Setuju banget!';
              b.bubbleTimer = 2.8;
            }
          }
        }
      }
    },

    checkRoadAccess(buildings, bx, by, bw, bh) {
      // Main avenue runs along y=6 and x=6; plus any adjacent road tile
      for (let dy = -1; dy <= bh; dy++) {
        for (let dx = -1; dx <= bw; dx++) {
          const nx = bx + dx;
          const ny = by + dy;
          if (ny === 6 || ny === 7 || nx === 6 || nx === 7) return true;
        }
      }
      return false;
    }
  };

  global.JKNpcAI = JKNpcAI;
})(window);
