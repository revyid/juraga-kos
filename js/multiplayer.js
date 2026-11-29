/* ==========================================================================
   VERCEL-READY MULTIPLAYER MODULE (WebRTC PeerJS Room Code + Snapshot Sync)
   Works seamlessly on static Vercel deployments with zero backend servers!
   ========================================================================== */
const MultiplayerSys = {
  peer: null, conn: null, roomCode: '', status: 'offline',
  peersList: [], // Connected or imported friend cities

  getLocalSnapshot() {
    return {
      kosName: G.kosName,
      tier: G.tier,
      floors: G.unlockedFloors,
      residents: G.residents.length,
      businesses: G.plots.filter(p => p.owned).length,
      netWorth: getNetWorth(),
      dtk: getCityAttraction(),
      style: getJuraganStyle(),
      day: G.day,
      themeWall: G.custom.wall,
      themeRoof: G.custom.roof
    };
  },

  encodeShareCode() {
    const snap = this.getLocalSnapshot();
    return 'JKMP:' + btoa(unescape(encodeURIComponent(JSON.stringify(snap))));
  },

  decodeShareCode(code) {
    const clean = code.trim();
    if (!clean.startsWith('JKMP:')) throw new Error('Kode harus diawali JKMP:');
    return JSON.parse(decodeURIComponent(escape(atob(clean.slice(5)))));
  },

  loadPeerJS(cb) {
    if (window.Peer) { cb(true); return; }
    const sc = document.createElement('script');
    sc.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
    sc.onload = () => cb(true);
    sc.onerror = () => cb(false);
    document.head.appendChild(sc);
  },

  hostRoom(onUpdate) {
    this.status = 'connecting'; onUpdate();
    this.loadPeerJS(ok => {
      if (!ok || !window.Peer) {
        this.status = 'offline_only';
        showToast('Mode offline aktif — gunakan Kode Kunjungan (JKMP) atau deploy ke Vercel untuk WebRTC live!', 'warn');
        onUpdate(); return;
      }
      try {
        const code = 'JK-' + Math.random().toString(36).slice(2, 7).toUpperCase();
        this.peer = new window.Peer(code);
        this.peer.on('open', id => {
          this.roomCode = id; this.status = 'hosting';
          showToast(`Room live siap: ${id}! Bagikan ke teman.`, 'good');
          onUpdate();
        });
        this.peer.on('connection', conn => {
          this.conn = conn;
          conn.on('open', () => conn.send({ type:'snapshot', data:this.getLocalSnapshot() }));
          conn.on('data', msg => {
            if (msg?.type === 'snapshot') {
              this.upsertFriend(msg.data);
              showToast(`${msg.data.kosName} bergabung ke room!`, 'good');
              onUpdate();
            } else if (msg?.type === 'gift') {
              G.money += msg.amount; G.reputation += 8;
              AudioSys.sfx('coin');
              showToast(`Hadiah kunjungan dari ${msg.from}: +${fmtRp(msg.amount)}!`, 'good');
              saveGame(); updateHUD();
            }
          });
        });
        this.peer.on('error', () => { this.status = 'offline_only'; onUpdate(); });
      } catch (_) { this.status = 'offline_only'; onUpdate(); }
    });
  },

  joinRoom(code, onUpdate) {
    const target = code.trim().toUpperCase();
    if (!target) { showToast('Masukkan Kode Room teman dulu.', 'warn'); return; }
    this.status = 'connecting'; onUpdate();
    this.loadPeerJS(ok => {
      if (!ok || !window.Peer) {
        this.status = 'offline_only';
        showToast('WebRTC butuh internet (deploy ke Vercel). Gunakan fitur Kode JKMP di bawah!', 'warn');
        onUpdate(); return;
      }
      try {
        this.peer = new window.Peer();
        this.peer.on('open', () => {
          const conn = this.peer.connect(target);
          this.conn = conn;
          conn.on('open', () => {
            this.status = 'connected'; this.roomCode = target;
            conn.send({ type:'snapshot', data:this.getLocalSnapshot() });
            showToast(`Terhubung ke room ${target}!`, 'good');
            onUpdate();
          });
          conn.on('data', msg => {
            if (msg?.type === 'snapshot') { this.upsertFriend(msg.data); onUpdate(); }
          });
        });
        this.peer.on('error', () => { this.status = 'offline_only'; showToast('Gagal terhubung ke room.', 'bad'); onUpdate(); });
      } catch (_) { this.status = 'offline_only'; onUpdate(); }
    });
  },

  sendGiftToFriend() {
    if (!this.conn || !this.conn.open) { showToast('Belum terhubung live ke teman.', 'warn'); return; }
    if (G.money < 150000) { showToast('Uang kurang untuk kirim oleh-oleh.', 'bad'); return; }
    G.money -= 150000; G.reputation += 15;
    this.conn.send({ type:'gift', from:G.kosName, amount:200000 });
    AudioSys.sfx('coin'); showToast('Oleh-oleh terkirim ke teman! (+15 Rep)', 'good');
    saveGame(); updateHUD();
  },

  upsertFriend(snap) {
    const idx = this.peersList.findIndex(x => x.kosName === snap.kosName);
    if (idx >= 0) this.peersList[idx] = snap; else this.peersList.push(snap);
    G.friends = this.peersList;
    saveGame();
  }
};
