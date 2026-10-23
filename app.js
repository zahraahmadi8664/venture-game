// Venture Game Application Logic
(function () {
  'use strict';

  // --- STATE ---
  let gameTiles = JSON.parse(JSON.stringify(window.GAME_DATA.DEFAULT_TILES));
  let players = [
    { id: 1, name: "بازیکن شماره ۱", color: "#10b981", cash: 1000000, debt: 0, position: 0, properties: [], inJail: false },
    { id: 2, name: "بازیکن شماره ۲", color: "#3b82f6", cash: 1000000, debt: 0, position: 0, properties: [], inJail: false }
  ];
  let startingCash = 1000000;
  let turnOrder = [1, 2]; // Player IDs in turn order
  let currentTurnIndex = 0;
  let gameStarted = false;
  let isRolling = false;
  let diceRolled = false;
  let pendingPurchaseTile = null;
  let pendingRentData = null;

  // DOM Elements
  const setupView = document.getElementById('setupView');
  const gameView = document.getElementById('gameView');
  const propertyPricesList = document.getElementById('propertyPricesList');
  const playersList = document.getElementById('playersList');
  const playerCountBadge = document.getElementById('playerCountBadge');
  const btnAddPlayer = document.getElementById('btnAddPlayer');
  const inputStartingCash = document.getElementById('inputStartingCash');
  const turnOrderList = document.getElementById('turnOrderList');
  const btnApplyAndStart = document.getElementById('btnApplyAndStart');
  const btnResetPrices = document.getElementById('btnResetPrices');
  const btnDoublePrices = document.getElementById('btnDoublePrices');

  // Game View Elements
  const turnHeader = document.getElementById('turnHeader');
  const activePlayerAvatar = document.getElementById('activePlayerAvatar');
  const activePlayerName = document.getElementById('activePlayerName');
  const activePlayerCash = document.getElementById('activePlayerCash');
  const activePlayerDebt = document.getElementById('activePlayerDebt');
  const boardOverlay = document.getElementById('boardOverlay');
  const tileHighlight = document.getElementById('tileHighlight');
  const currentTileBadge = document.getElementById('currentTileBadge');
  const currentTileOwnerBadge = document.getElementById('currentTileOwnerBadge');
  const diceArea = document.getElementById('diceArea');
  const die1Face = document.getElementById('die1Face');
  const die2Face = document.getElementById('die2Face');
  const btnRollDice = document.getElementById('btnRollDice');
  const btnEndTurn = document.getElementById('btnEndTurn');
  const diceResultText = document.getElementById('diceResultText');
  const diceSumBadge = document.getElementById('diceSumBadge');
  const miniPlayersList = document.getElementById('miniPlayersList');
  const allPlayersCount = document.getElementById('allPlayersCount');
  const gameLogList = document.getElementById('gameLogList');
  const btnToggleAudio = document.getElementById('btnToggleAudio');
  const audioIcon = document.getElementById('audioIcon');
  const btnReturnSetup = document.getElementById('btnReturnSetup');
  const btnOpenBanker = document.getElementById('btnOpenBanker');
  const btnManualLoan = document.getElementById('btnManualLoan');

  // Modals Elements
  const modalLandPurchase = document.getElementById('modalLandPurchase');
  const landCardColorBar = document.getElementById('landCardColorBar');
  const landCardName = document.getElementById('landCardName');
  const landCardPrice = document.getElementById('landCardPrice');
  const btnLandBuy = document.getElementById('btnLandBuy');
  const btnLandPass = document.getElementById('btnLandPass');

  const modalNoMoney = document.getElementById('modalNoMoney');
  const btnNoMoneyTakeLoan = document.getElementById('btnNoMoneyTakeLoan');
  const btnNoMoneyCancel = document.getElementById('btnNoMoneyCancel');

  const modalLoanInput = document.getElementById('modalLoanInput');
  const inputLoanAmount = document.getElementById('inputLoanAmount');
  const loanWarningMsg = document.getElementById('loanWarningMsg');
  const loanWarningText = document.getElementById('loanWarningText');
  const btnConfirmLoan = document.getElementById('btnConfirmLoan');
  const btnCancelLoan = document.getElementById('btnCancelLoan');

  const modalCardEvent = document.getElementById('modalCardEvent');
  const cardEventBadge = document.getElementById('cardEventBadge');
  const cardEventCategory = document.getElementById('cardEventCategory');
  const cardEventTitle = document.getElementById('cardEventTitle');
  const cardEventDesc = document.getElementById('cardEventDesc');
  const btnCloseCardModal = document.getElementById('btnCloseCardModal');

  const modalRentPayment = document.getElementById('modalRentPayment');
  const rentLandName = document.getElementById('rentLandName');
  const rentOwnerName = document.getElementById('rentOwnerName');
  const rentAmountText = document.getElementById('rentAmountText');
  const btnPayRent = document.getElementById('btnPayRent');

  const modalBanker = document.getElementById('modalBanker');
  const bankerPlayersContainer = document.getElementById('bankerPlayersContainer');
  const btnCloseBanker = document.getElementById('btnCloseBanker');

  const toastNotice = document.getElementById('toastNotice');
  const toastIcon = document.getElementById('toastIcon');
  const toastText = document.getElementById('toastText');

  // Format numbers to USD currency string
  function formatMoney(amount) {
    return '$' + Number(amount).toLocaleString('en-US');
  }

  // Toast Notification Helper
  let toastTimer = null;
  function showToast(message, icon = 'ℹ️') {
    toastIcon.textContent = icon;
    toastText.textContent = message;
    toastNotice.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.add('hidden');
    }, 3800);
  }

  // Activity Log Helper
  function addGameLog(message, highlight = false) {
    const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const row = document.createElement('div');
    row.className = highlight ? 'text-amber-400 font-bold border-r-2 border-amber-400 pr-2' : 'text-slate-300';
    row.innerHTML = `<span class="text-slate-500 text-[10px] ml-1">[${time}]</span> ${message}`;
    gameLogList.insertBefore(row, gameLogList.firstChild);
  }

  // ----------------------------------------------------
  // SETUP SCREEN RENDERING
  // ----------------------------------------------------

  // 1. Render Property Prices Column
  function renderPropertyPrices() {
    propertyPricesList.innerHTML = '';
    const properties = gameTiles.filter(t => t.type === 'property');

    properties.forEach(prop => {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition';

      row.innerHTML = `
        <div class="flex items-center gap-2.5">
          <div class="w-4 h-8 rounded" style="background-color: ${prop.color};"></div>
          <div>
            <div class="font-bold text-sm text-slate-200">${prop.faName} (${prop.name})</div>
            <div class="text-[11px] text-slate-500">شماره کاشی: ${prop.id}</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          <div class="relative w-36">
            <input type="number" data-prop-id="${prop.id}" value="${prop.defaultPrice}" min="1000" step="5000"
              class="prop-price-input w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-emerald-400 font-bold text-sm text-left dir-ltr pl-6 focus:outline-none focus:border-amber-500">
            <span class="absolute left-2 top-1.5 text-slate-500 font-semibold text-xs">$</span>
          </div>
        </div>
      `;

      propertyPricesList.appendChild(row);
    });

    // Listen for price changes
    propertyPricesList.querySelectorAll('.prop-price-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const id = parseInt(e.target.dataset.propId, 10);
        const newPrice = Math.max(1000, parseInt(e.target.value, 10) || 1000);
        const tile = gameTiles.find(t => t.id === id);
        if (tile) tile.defaultPrice = newPrice;
      });
    });
  }

  // 2. Render Players List in Setup
  function renderPlayers() {
    playersList.innerHTML = '';
    playerCountBadge.textContent = `${players.length} بازیکن`;
    allPlayersCount.textContent = `${players.length} بازیکن`;

    players.forEach((p, index) => {
      const card = document.createElement('div');
      card.className = 'flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800';

      const colorOptions = window.GAME_DATA.PLAYER_COLORS.map(c => `
        <button type="button" class="w-6 h-6 rounded-full border-2 transition ${c.hex === p.color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}"
          style="background-color: ${c.hex};" data-player-id="${p.id}" data-color="${c.hex}" title="${c.name}"></button>
      `).join('');

      card.innerHTML = `
        <div class="flex items-center gap-3 flex-1 min-w-[200px]">
          <div class="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-white shadow-md"
            style="background-color: ${p.color};">
            ${index + 1}
          </div>
          <input type="text" data-player-id="${p.id}" value="${p.name}" placeholder="نام بازیکن"
            class="player-name-input flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-bold text-slate-200 focus:outline-none focus:border-emerald-500">
        </div>

        <div class="flex items-center gap-2">
          <!-- Color picker row -->
          <div class="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
            ${colorOptions}
          </div>

          <!-- Delete button -->
          ${players.length > 2 ? `
            <button type="button" data-delete-id="${p.id}" class="btn-delete-player p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition" title="حذف بازیکن">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          ` : ''}
        </div>
      `;

      playersList.appendChild(card);
    });

    // Color pick listeners
    playersList.querySelectorAll('[data-color]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pId = parseInt(e.currentTarget.dataset.playerId, 10);
        const col = e.currentTarget.dataset.color;
        const player = players.find(p => p.id === pId);
        if (player) {
          player.color = col;
          renderPlayers();
          renderTurnOrder();
        }
      });
    });

    // Name input listeners
    playersList.querySelectorAll('.player-name-input').forEach(input => {
      input.addEventListener('input', (e) => {
        const pId = parseInt(e.target.dataset.playerId, 10);
        const player = players.find(p => p.id === pId);
        if (player) {
          player.name = e.target.value.trim() || `بازیکن شماره ${player.id}`;
          renderTurnOrder();
        }
      });
    });

    // Delete player listeners
    playersList.querySelectorAll('.btn-delete-player').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (players.length <= 2) return;
        const pId = parseInt(e.currentTarget.dataset.deleteId, 10);
        players = players.filter(p => p.id !== pId);
        turnOrder = turnOrder.filter(id => id !== pId);
        renderPlayers();
        renderTurnOrder();
      });
    });

    // Disable add button if >= 8 players
    btnAddPlayer.disabled = players.length >= 8;
    btnAddPlayer.classList.toggle('opacity-50', players.length >= 8);
  }

  // 3. Render Player Turn Order List with Drag & Drop AND Mobile Up/Down arrows
  function renderTurnOrder() {
    turnOrderList.innerHTML = '';

    turnOrder.forEach((pId, idx) => {
      const player = players.find(p => p.id === pId);
      if (!player) return;

      const item = document.createElement('div');
      item.draggable = true;
      item.dataset.orderIdx = idx;
      item.dataset.playerId = pId;
      item.className = 'draggable-player-item flex items-center justify-between p-3 rounded-xl border transition shadow-sm ' +
        (idx === 0
          ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
          : 'bg-slate-900 border-slate-800 text-slate-200');

      item.innerHTML = `
        <div class="flex items-center gap-3">
          <span class="cursor-grab text-slate-500 hover:text-slate-300 font-bold px-1" title="بکشید و مرتب کنید">☰</span>
          <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shadow"
            style="background-color: ${player.color};">
            ${idx + 1}
          </div>
          <div>
            <div class="font-black text-sm flex items-center gap-2">
              <span>${player.name}</span>
              ${idx === 0 ? '<span class="px-2 py-0.5 text-[10px] rounded-full bg-emerald-500 text-slate-950 font-black">شروع‌کننده اول</span>' : ''}
            </div>
            <div class="text-[11px] text-slate-400">نوبت شماره ${idx + 1} در بازی</div>
          </div>
        </div>

        <div class="flex items-center gap-1">
          <!-- Move Up -->
          <button type="button" data-move-up="${idx}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition" ${idx === 0 ? 'disabled' : ''} title="حرکت به بالا">
            ▲
          </button>
          <!-- Move Down -->
          <button type="button" data-move-down="${idx}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition" ${idx === turnOrder.length - 1 ? 'disabled' : ''} title="حرکت به پایین">
            ▼
          </button>
        </div>
      `;

      // Drag and drop event listeners
      item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', idx);
        item.classList.add('dragging');
      });

      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        document.querySelectorAll('.draggable-player-item').forEach(el => el.classList.remove('drag-over'));
      });

      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        item.classList.add('drag-over');
      });

      item.addEventListener('dragleave', () => {
        item.classList.remove('drag-over');
      });

      item.addEventListener('drop', (e) => {
        e.preventDefault();
        item.classList.remove('drag-over');
        const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
        const toIdx = idx;
        if (fromIdx !== toIdx) {
          const movedId = turnOrder.splice(fromIdx, 1)[0];
          turnOrder.splice(toIdx, 0, movedId);
          renderTurnOrder();
        }
      });

      turnOrderList.appendChild(item);
    });

    // Arrow button listeners
    turnOrderList.querySelectorAll('[data-move-up]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.moveUp, 10);
        if (idx > 0) {
          const temp = turnOrder[idx];
          turnOrder[idx] = turnOrder[idx - 1];
          turnOrder[idx - 1] = temp;
          renderTurnOrder();
        }
      });
    });

    turnOrderList.querySelectorAll('[data-move-down]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.moveDown, 10);
        if (idx < turnOrder.length - 1) {
          const temp = turnOrder[idx];
          turnOrder[idx] = turnOrder[idx + 1];
          turnOrder[idx + 1] = temp;
          renderTurnOrder();
        }
      });
    });
  }

  // ----------------------------------------------------
  // APPLY & START GAME
  // ----------------------------------------------------
  btnApplyAndStart.addEventListener('click', () => {
    // Read starting cash
    startingCash = Math.max(10000, parseInt(inputStartingCash.value, 10) || 1000000);

    // Initialize all players with starting cash and reset state
    players.forEach(p => {
      p.cash = startingCash;
      p.debt = 0;
      p.position = 0;
      p.properties = [];
      p.inJail = false;
    });

    // Start turn with first player in order
    currentTurnIndex = 0;
    gameStarted = true;
    diceRolled = false;

    // Transition view
    setupView.classList.add('hidden');
    gameView.classList.remove('hidden');

    // Play welcome sound
    window.gameAudio.playCashChime();

    // Render game board and state
    updateActivePlayerDisplay();
    renderBoardTokens();
    renderBoardOwnerMarkers();
    renderMiniPlayers();
    renderDiceFaces(1, 1);

    addGameLog(`🎮 بازی جدید Venture آغاز شد با سرمایه اولیه ${formatMoney(startingCash)}!`, true);
    addGameLog(`🎲 نوبت اول متعلق به ${getActivePlayer().name} است.`);
  });

  // Current active player object
  function getActivePlayer() {
    const id = turnOrder[currentTurnIndex];
    return players.find(p => p.id === id) || players[0];
  }

  // Update dynamic theme and player card
  // Requirement:
  // "وقتی که مثلاً نوشته بودیم بازیکن شماره سه نفر اول شروع کنه وقتی اپلای رو میزنیم صفحه رنگی که اون بازیکن انتخاب کرده میشه کل صفحه و مینویسه بازیکن شماره ۳"
  function updateActivePlayerDisplay() {
    const player = getActivePlayer();
    if (!player) return;

    // Apply active player color to top banner
    turnHeader.style.backgroundColor = player.color;
    activePlayerAvatar.style.backgroundColor = player.color;
    activePlayerAvatar.textContent = player.id;
    activePlayerName.textContent = player.name;
    activePlayerCash.textContent = formatMoney(player.cash);
    activePlayerDebt.textContent = formatMoney(player.debt);

    // Update current tile badge
    const tile = gameTiles[player.position];
    currentTileBadge.textContent = `${tile.faName} (${tile.name})`;

    // Check ownership of current tile
    if (tile.type === 'property') {
      const owner = players.find(p => p.properties.includes(tile.id));
      if (owner) {
        currentTileOwnerBadge.innerHTML = `<span style="color: ${owner.color}; font-weight: bold;">مالک: ${owner.name}</span>`;
      } else {
        currentTileOwnerBadge.innerHTML = `<span class="text-emerald-400">آزاد برای خرید: ${formatMoney(tile.defaultPrice)}</span>`;
      }
    } else {
      currentTileOwnerBadge.textContent = `نوع کاشی: ویژه`;
    }

    // Highlight on board
    highlightTile(player.position);

    // Reset button states
    btnRollDice.disabled = diceRolled;
    btnRollDice.classList.toggle('opacity-50', diceRolled);
    btnEndTurn.disabled = !diceRolled;

    renderMiniPlayers();
  }

  // Highlight specific tile on board
  function highlightTile(tileId) {
    const tile = gameTiles[tileId];
    if (!tile) return;
    tileHighlight.style.left = `${tile.x}%`;
    tileHighlight.style.top = `${tile.y}%`;
    tileHighlight.classList.remove('hidden');
  }

  // Render tokens on board
  function renderBoardTokens() {
    // Clear old tokens
    boardOverlay.querySelectorAll('.player-token').forEach(el => el.remove());

    // Group players by position so they don't overlap completely
    const posGroups = {};
    players.forEach(p => {
      if (!posGroups[p.position]) posGroups[p.position] = [];
      posGroups[p.position].push(p);
    });

    Object.entries(posGroups).forEach(([posStr, group]) => {
      const pos = parseInt(posStr, 10);
      const tile = gameTiles[pos];
      if (!tile) return;

      group.forEach((p, idx) => {
        const token = document.createElement('div');
        token.className = 'player-token';
        token.id = `token-player-${p.id}`;
        token.style.backgroundColor = p.color;
        token.textContent = p.id;
        token.title = `${p.name} (موجودی: ${formatMoney(p.cash)})`;

        // Small offset if multiple players share tile
        const offsetX = (idx % 2 === 0 ? -1 : 1) * (idx > 0 ? 1.2 : 0);
        const offsetY = (idx > 1 ? 1.2 : -0.5);

        token.style.left = `calc(${tile.x}% + ${offsetX * 8}px)`;
        token.style.top = `calc(${tile.y}% + ${offsetY * 8}px)`;

        boardOverlay.appendChild(token);
      });
    });
  }

  // Render ownership flags / badges on board tiles
  function renderBoardOwnerMarkers() {
    boardOverlay.querySelectorAll('.tile-owner-marker').forEach(el => el.remove());

    gameTiles.forEach(tile => {
      if (tile.type === 'property') {
        const owner = players.find(p => p.properties.includes(tile.id));
        if (owner) {
          const marker = document.createElement('div');
          marker.className = 'tile-owner-marker';
          marker.style.backgroundColor = owner.color;
          marker.style.left = `${tile.x}%`;
          marker.style.top = `calc(${tile.y}% + 14px)`;
          marker.title = `ملک متعلق به ${owner.name}`;
          boardOverlay.appendChild(marker);
        }
      }
    });
  }

  // Render mini players overview
  function renderMiniPlayers() {
    miniPlayersList.innerHTML = '';
    const activePlayer = getActivePlayer();

    players.forEach(p => {
      const isActive = p.id === activePlayer.id;
      const card = document.createElement('div');
      card.className = `flex items-center justify-between p-2.5 rounded-xl border text-xs transition ${
        isActive ? 'bg-slate-800/90 border-emerald-500 shadow-md' : 'bg-slate-900/60 border-slate-800'
      }`;

      card.innerHTML = `
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-full flex items-center justify-center font-bold text-white text-[11px]" style="background-color: ${p.color};">
            ${p.id}
          </div>
          <div>
            <div class="font-bold text-slate-200 flex items-center gap-1">
              <span>${p.name}</span>
              ${isActive ? '<span class="text-emerald-400 font-extrabold text-[10px]">● نوبت</span>' : ''}
            </div>
            <div class="text-[10px] text-slate-400">املاک: ${p.properties.length} عدد ${p.debt > 0 ? `| وام: ${formatMoney(p.debt)}` : ''}</div>
          </div>
        </div>
        <div class="text-right">
          <div class="font-black text-emerald-400 dir-ltr">${formatMoney(p.cash)}</div>
        </div>
      `;

      miniPlayersList.appendChild(card);
    });
  }

  // ----------------------------------------------------
  // DICE ROLLING & TOKEN ANIMATION
  // ----------------------------------------------------
  function renderDiceFaces(val1, val2) {
    const dotPatterns = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };

    function renderFace(container, val) {
      container.innerHTML = '';
      const activePips = dotPatterns[val] || [4];
      for (let i = 0; i < 9; i++) {
        const pip = document.createElement('span');
        if (activePips.includes(i)) {
          pip.className = 'pip' + (val === 1 ? ' red' : '');
        }
        container.appendChild(pip);
      }
    }

    renderFace(die1Face, val1);
    renderFace(die2Face, val2);
  }

  async function rollDice() {
    if (isRolling || diceRolled) return;
    const player = getActivePlayer();
    if (!player) return;

    isRolling = true;
    window.gameAudio.playDiceRoll();

    const die1 = document.getElementById('die1');
    const die2 = document.getElementById('die2');
    die1.classList.add('rolling');
    die2.classList.add('rolling');

    diceResultText.textContent = 'تاس‌ها در حال غلتیدن...';

    // Fast face changes during rolling
    const interval = setInterval(() => {
      const r1 = Math.floor(Math.random() * 6) + 1;
      const r2 = Math.floor(Math.random() * 6) + 1;
      renderDiceFaces(r1, r2);
    }, 90);

    setTimeout(async () => {
      clearInterval(interval);
      die1.classList.remove('rolling');
      die2.classList.remove('rolling');

      const val1 = Math.floor(Math.random() * 6) + 1;
      const val2 = Math.floor(Math.random() * 6) + 1;
      const sum = val1 + val2;

      renderDiceFaces(val1, val2);

      diceResultText.textContent = `تاس اول: ${val1} | تاس دوم: ${val2} (مجموع: ${sum})`;
      diceSumBadge.textContent = `مهره ${sum} خانه به جلو حرکت می‌کند`;

      addGameLog(`🎲 ${player.name} تاس انداخت: [${val1}] و [${val2}] => جمعاً ${sum} خانه`);

      // Animate movement tile by tile
      await movePlayerSteps(player, sum);

      isRolling = false;
      diceRolled = true;
      btnRollDice.disabled = true;
      btnRollDice.classList.add('opacity-50');
      btnEndTurn.disabled = false;
    }, 850);
  }

  // Step-by-step token movement
  async function movePlayerSteps(player, steps) {
    let currentPos = player.position;

    for (let s = 1; s <= steps; s++) {
      currentPos = (currentPos + 1) % 40;
      player.position = currentPos;
      renderBoardTokens();
      highlightTile(currentPos);
      window.gameAudio.playTokenStep();

      // Check Pass Go!
      if (currentPos === 0) {
        handlePassGo(player);
      }

      await new Promise(r => setTimeout(r, 180));
    }

    // Now arrived at destination tile
    updateActivePlayerDisplay();
    handleTileLanding(player, gameTiles[player.position]);
  }

  // Handle Passing GO (عبور از خط گو)
  // Requirement:
  // "و هر بار که در گوشی مهره اون بازیکنی که وام گرفته بود از خط گو رد شد به صورت خودکار بازی از حسابش ۵۰۰۰ دلار دریافت کنه و همینجوری ادامه بده تا کل وام پرداخت شه یعنی اگر مبلغ وامی که دریافت کرد ۲۰ هزار دلار بود باید ۴ بار که از خط گو رد شد پرداخت وامش تموم شده باشه و اگر ۱۰ هزار دلار وام گرفته بود یعنی دو بار باید از خط گو رد شه تا وامش تموم شه"
  function handlePassGo(player) {
    window.gameAudio.playGoPass();

    // Passing GO gives standard reward
    const goReward = 20000;
    player.cash += goReward;
    addGameLog(`🏁 ${player.name} از خط شروع (GO) عبور کرد و ${formatMoney(goReward)} پاداش گرفت.`);

    // Loan repayment check
    if (player.debt > 0) {
      const repaymentAmount = Math.min(5000, player.debt);
      player.cash -= repaymentAmount;
      player.debt -= repaymentAmount;

      window.gameAudio.playCashChime();
      addGameLog(`💳 کسر خودکار قسط وام: ${formatMoney(repaymentAmount)} از حساب ${player.name} کسر شد. باقیمانده وام: ${formatMoney(player.debt)}`, true);
      showToast(`عبور از خط گو: مبلغ ۵,۰۰۰ دلار قسط وام کسر شد! باقیمانده وام: ${formatMoney(player.debt)}`, '🏦');
    }
  }

  // ----------------------------------------------------
  // TILE LANDING LOGIC
  // ----------------------------------------------------
  function handleTileLanding(player, tile) {
    addGameLog(`📍 ${player.name} روی خانه "${tile.faName} (${tile.name})" فرود آمد.`);

    // 1. Property Tile
    if (tile.type === 'property') {
      const owner = players.find(p => p.properties.includes(tile.id));

      if (!owner) {
        // Unowned: Show the White Card Land Purchase Modal!
        // Requirement:
        // "روی هر زمینی که میتونه بخره اگر فرود اومد صفحه سفید چیه و بنویسه (اسم اون زمینی) و بعد زیرش دو تا دکمه داره خریدن نخریدن ه زیر این دو تا دکمه قیمت اون زمینی که در صفحه اول اول مشخص شده میاد"
        openLandPurchaseModal(tile);
      } else if (owner.id === player.id) {
        showToast(`شما در ملک خودتان (${tile.name}) هستید.`, '🏠');
      } else {
        // Owned by another player: Pay Rent!
        handleRentPayment(player, owner, tile);
      }
    }
    // 2. Chance Tile
    else if (tile.type === 'chance') {
      handleChanceEvent(player);
    }
    // 3. Luck Tile
    else if (tile.type === 'luck') {
      handleLuckEvent(player);
    }
    // 4. Go To Jail Tile
    else if (tile.type === 'gotojail') {
      window.gameAudio.playBuzzer();
      showToast(`${player.name} به زندان منتقل شد!`, '🚨');
      addGameLog(`🚨 ${player.name} به زندان هدایت شد.`, true);
      player.position = 10; // Just visiting / Jail tile
      player.inJail = true;
      renderBoardTokens();
      updateActivePlayerDisplay();
    }
    // 5. Checkpoint / Just Visiting
    else if (tile.type === 'checkpoint') {
      showToast('ایستگاه چک‌پوینت: استراحت کوتاه!', '🏁');
    } else if (tile.type === 'jail') {
      showToast('منطقه زندان: شما در حال ملاقات هستید.', '👀');
    }
  }

  // ----------------------------------------------------
  // 1. WHITE LAND PURCHASE CARD MODAL
  // ----------------------------------------------------
  function openLandPurchaseModal(tile) {
    pendingPurchaseTile = tile;
    landCardColorBar.style.backgroundColor = tile.color;
    landCardName.textContent = `${tile.faName} (${tile.name})`;
    landCardPrice.textContent = formatMoney(tile.defaultPrice);
    modalLandPurchase.classList.remove('hidden');
  }

  function closeLandPurchaseModal() {
    modalLandPurchase.classList.add('hidden');
  }

  // Buy button clicked
  btnLandBuy.addEventListener('click', () => {
    const player = getActivePlayer();
    if (!player || !pendingPurchaseTile) return;

    closeLandPurchaseModal();

    // Check if player has enough money
    if (player.cash >= pendingPurchaseTile.defaultPrice) {
      // Sufficient funds: Complete purchase directly!
      completePropertyPurchase(player, pendingPurchaseTile);
    } else {
      // INSUFFICIENT FUNDS!
      // Requirement:
      // "اگر هم حساب استارترش پول نداشت دای بوق میاد و میگه شما پول ندارید آیا میخواید وام بگیرید یا نه"
      window.gameAudio.playBuzzer();
      modalNoMoney.classList.remove('hidden');
    }
  });

  // Don't buy / Pass button clicked
  btnLandPass.addEventListener('click', () => {
    const player = getActivePlayer();
    addGameLog(`❌ ${player.name} از خرید ملک ${pendingPurchaseTile.name} انصراف داد.`);
    closeLandPurchaseModal();
    pendingPurchaseTile = null;
  });

  // Complete property purchase helper
  function completePropertyPurchase(player, tile) {
    player.cash -= tile.defaultPrice;
    player.properties.push(tile.id);

    window.gameAudio.playCashChime();
    showToast(`ملک ${tile.name} با مبلغ ${formatMoney(tile.defaultPrice)} خریداری شد!`, '🎉');
    addGameLog(`🏛️ ${player.name} ملک "${tile.name}" را به قیمت ${formatMoney(tile.defaultPrice)} خرید و ثبت کرد.`, true);

    renderBoardOwnerMarkers();
    updateActivePlayerDisplay();
    pendingPurchaseTile = null;
  }

  // ----------------------------------------------------
  // 2. INSUFFICIENT FUNDS MODAL
  // ----------------------------------------------------
  btnNoMoneyTakeLoan.addEventListener('click', () => {
    modalNoMoney.classList.add('hidden');
    openLoanModal();
  });

  btnNoMoneyCancel.addEventListener('click', () => {
    modalNoMoney.classList.add('hidden');
    pendingPurchaseTile = null;
    showToast('خرید ملک لغو شد.', '❌');
  });

  // ----------------------------------------------------
  // 3. LOAN MODAL LOGIC
  // Requirement:
  // "اگر وام گرفت و دکمه گرفتن وام رو زد ه صفحه میاد و مینویسه که مبلغ مورد نظر وام رو وارد کنید که حداکثر ۲۰ هزار دلاره که اگر بیشتر از اون وارد کرد صدای بوق بیاد و بگه حداکثر وام ۲۰ هزار دلاره"
  // "و وقتی که وام رو گرفت موفقیت آمیز گرفت اگر مبلغ وام رو نوشته بود ۱۰ هزار دلار خود بازیکن به حساب استارترش ۱۰ هزار دلار اضافه میشه"
  // "وقتی که پول نداشت برای خرید یک زمینی که اون اپلای کرده بود برای خریدش و پول نداشت و وام گرفت اون زمین به اسم اون بازیکن ثبت شه و از حسابش کم بشه قیمت اون زمینی که اول بازی زده بود"
  // ----------------------------------------------------
  function openLoanModal() {
    loanWarningMsg.classList.add('hidden');
    inputLoanAmount.value = 10000;
    modalLoanInput.classList.remove('hidden');
  }

  function closeLoanModal() {
    modalLoanInput.classList.add('hidden');
  }

  // Quick loan chip listeners
  document.querySelectorAll('.quick-loan-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      inputLoanAmount.value = e.currentTarget.dataset.val;
      loanWarningMsg.classList.add('hidden');
    });
  });

  btnConfirmLoan.addEventListener('click', () => {
    const player = getActivePlayer();
    if (!player) return;

    const requestedAmount = parseInt(inputLoanAmount.value, 10);

    // Check maximum loan limit: 20,000 $
    if (isNaN(requestedAmount) || requestedAmount <= 0) {
      window.gameAudio.playBuzzer();
      loanWarningText.textContent = 'لطفاً یک مبلغ معتبر وارد کنید!';
      loanWarningMsg.classList.remove('hidden');
      return;
    }

    if (requestedAmount > 20000) {
      window.gameAudio.playBuzzer();
      loanWarningText.textContent = 'حداکثر سقف مجاز وام ۲۰,۰۰۰ دلار است!';
      loanWarningMsg.classList.remove('hidden');
      return;
    }

    // Success: Grant Loan!
    player.cash += requestedAmount;
    player.debt += requestedAmount;

    window.gameAudio.playCashChime();
    closeLoanModal();

    showToast(`مبلغ ${formatMoney(requestedAmount)} وام با موفقیت دریافت و به حسابتان واریز شد!`, '💳');
    addGameLog(`🏦 ${player.name} مبلغ ${formatMoney(requestedAmount)} وام بانکی دریافت کرد. (بدهی کل: ${formatMoney(player.debt)})`, true);

    updateActivePlayerDisplay();

    // If there was a pending land purchase, complete it now!
    if (pendingPurchaseTile) {
      if (player.cash >= pendingPurchaseTile.defaultPrice) {
        completePropertyPurchase(player, pendingPurchaseTile);
      } else {
        // Still not enough (in case price was higher than cash + 20k)
        showToast(`وام دریافت شد، اما موجودی کل هنوز برای خرید این ملک کافی نیست.`, '⚠️');
        pendingPurchaseTile = null;
      }
    }
  });

  btnCancelLoan.addEventListener('click', () => {
    closeLoanModal();
    if (pendingPurchaseTile) {
      showToast('خرید ملک به دلیل انصراف از دریافت وام لغو گردید.', '❌');
      pendingPurchaseTile = null;
    }
  });

  // Manual loan button in header
  btnManualLoan.addEventListener('click', () => {
    openLoanModal();
  });

  // ----------------------------------------------------
  // 4. RENT PAYMENT LOGIC
  // ----------------------------------------------------
  function handleRentPayment(player, owner, tile) {
    const rentAmount = Math.max(5000, Math.round(tile.defaultPrice * 0.15));
    pendingRentData = { player, owner, tile, rentAmount };

    rentLandName.textContent = `${tile.faName} (${tile.name})`;
    rentOwnerName.textContent = owner.name;
    rentAmountText.textContent = formatMoney(rentAmount);

    modalRentPayment.classList.remove('hidden');
  }

  btnPayRent.addEventListener('click', () => {
    if (!pendingRentData) return;
    const { player, owner, tile, rentAmount } = pendingRentData;

    modalRentPayment.classList.add('hidden');

    if (player.cash >= rentAmount) {
      player.cash -= rentAmount;
      owner.cash += rentAmount;
      window.gameAudio.playCashChime();
      showToast(`مبلغ ${formatMoney(rentAmount)} کرایه به ${owner.name} پرداخت شد.`, '💸');
      addGameLog(`💸 ${player.name} مبلغ ${formatMoney(rentAmount)} کرایه اقامت در ملک ${tile.name} را به ${owner.name} پرداخت کرد.`);
    } else {
      // Need loan or bankruptcy
      window.gameAudio.playBuzzer();
      showToast(`موجودی برای پرداخت کرایه کافی نیست! برای پرداخت از بانک وام بگیرید.`, '⚠️');
      openLoanModal();
    }

    pendingRentData = null;
    updateActivePlayerDisplay();
  });

  // ----------------------------------------------------
  // 5. CHANCE & LUCK CARDS
  // ----------------------------------------------------
  function handleChanceEvent(player) {
    const cards = window.GAME_DATA.CHANCE_CARDS;
    const card = cards[Math.floor(Math.random() * cards.length)];

    window.gameAudio.playCardDraw();

    cardEventBadge.textContent = '❓';
    cardEventBadge.style.backgroundColor = '#dc2626';
    cardEventCategory.textContent = 'کارت چنس (Chance)';
    cardEventTitle.textContent = card.title;
    cardEventDesc.textContent = card.desc;

    modalCardEvent.classList.remove('hidden');

    // Execute effect
    if (card.type === 'money') {
      player.cash += card.amount;
      addGameLog(`❓ رویداد چنس برای ${player.name}: ${card.title} (${formatMoney(card.amount)})`);
    } else if (card.type === 'move_to_go') {
      player.position = 0;
      handlePassGo(player);
      renderBoardTokens();
      addGameLog(`🚀 رویداد چنس: ${player.name} به خط شروع (GO) پرواز کرد!`);
    } else if (card.type === 'go_to_jail') {
      player.position = 10;
      player.inJail = true;
      renderBoardTokens();
      addGameLog(`🚨 رویداد چنس: ${player.name} به زندان فرستاده شد!`);
    } else if (card.type === 'move_forward') {
      player.position = (player.position + (card.steps || 3)) % 40;
      renderBoardTokens();
      addGameLog(`➡️ رویداد چنس: ${player.name} ۳ خانه به جلو رفت.`);
    }

    updateActivePlayerDisplay();
  }

  function handleLuckEvent(player) {
    const cards = window.GAME_DATA.LUCK_CARDS;
    const card = cards[Math.floor(Math.random() * cards.length)];

    window.gameAudio.playCardDraw();

    cardEventBadge.textContent = '💰';
    cardEventBadge.style.backgroundColor = '#ea580c';
    cardEventCategory.textContent = 'کیسه طلا و شانس (Luck)';
    cardEventTitle.textContent = card.title;
    cardEventDesc.textContent = card.desc;

    modalCardEvent.classList.remove('hidden');

    player.cash += card.amount;
    addGameLog(`💰 رویداد کیسه شانس: ${player.name} مبلغ ${formatMoney(card.amount)} جایزه گرفت!`, true);
    updateActivePlayerDisplay();
  }

  btnCloseCardModal.addEventListener('click', () => {
    modalCardEvent.classList.add('hidden');
  });

  // ----------------------------------------------------
  // 6. BANKER & ASSETS OVERVIEW MODAL
  // ----------------------------------------------------
  btnOpenBanker.addEventListener('click', () => {
    bankerPlayersContainer.innerHTML = '';

    players.forEach(p => {
      const card = document.createElement('div');
      card.className = 'glass-card p-4 rounded-xl border border-slate-700/70 space-y-3';

      const propBadges = p.properties.map(id => {
        const t = gameTiles.find(x => x.id === id);
        return t ? `<span class="px-2 py-0.5 rounded text-[11px] font-bold text-white shadow-sm" style="background-color: ${t.color};">${t.faName} (${formatMoney(t.defaultPrice)})</span>` : '';
      }).join(' ');

      const totalPropValue = p.properties.reduce((sum, id) => {
        const t = gameTiles.find(x => x.id === id);
        return sum + (t ? t.defaultPrice : 0);
      }, 0);

      const netWorth = p.cash + totalPropValue - p.debt;

      card.innerHTML = `
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs" style="background-color: ${p.color};">
              ${p.id}
            </div>
            <div class="font-bold text-base text-white">${p.name}</div>
          </div>
          <div class="text-right">
            <div class="text-xs text-slate-400">ارزش کل دارایی‌ها (Net Worth):</div>
            <div class="text-base font-black text-amber-400 dir-ltr">${formatMoney(netWorth)}</div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-center text-xs">
          <div>
            <div class="text-slate-400">موجودی نقد:</div>
            <div class="font-bold text-emerald-400 dir-ltr">${formatMoney(p.cash)}</div>
          </div>
          <div>
            <div class="text-slate-400">ارزش املاک:</div>
            <div class="font-bold text-cyan-400 dir-ltr">${formatMoney(totalPropValue)}</div>
          </div>
          <div>
            <div class="text-slate-400">بدهی وام:</div>
            <div class="font-bold text-rose-400 dir-ltr">${formatMoney(p.debt)}</div>
          </div>
        </div>

        <div>
          <div class="text-xs text-slate-400 mb-1">املاک تحت مالکیت (${p.properties.length} ملک):</div>
          <div class="flex flex-wrap gap-1.5 min-h-[28px] items-center">
            ${propBadges || '<span class="text-slate-500 text-xs">هنوز ملکی خریداری نشده است.</span>'}
          </div>
        </div>
      `;

      bankerPlayersContainer.appendChild(card);
    });

    modalBanker.classList.remove('hidden');
  });

  btnCloseBanker.addEventListener('click', () => {
    modalBanker.classList.add('hidden');
  });

  // ----------------------------------------------------
  // TURN ROTATION & END TURN
  // ----------------------------------------------------
  btnEndTurn.addEventListener('click', () => {
    if (!diceRolled) return;

    // Advance to next player
    currentTurnIndex = (currentTurnIndex + 1) % turnOrder.length;
    diceRolled = false;

    const nextPlayer = getActivePlayer();
    updateActivePlayerDisplay();
    addGameLog(`⏭️ نوبت به ${nextPlayer.name} رسید.`);
    showToast(`نوبت ${nextPlayer.name}!`, '🎲');
  });

  // Roll dice listeners
  btnRollDice.addEventListener('click', rollDice);
  diceArea.addEventListener('click', rollDice);

  // Audio Toggle
  btnToggleAudio.addEventListener('click', () => {
    const isMuted = window.gameAudio.toggleMute();
    audioIcon.textContent = isMuted ? '🔇' : '🔊';
    showToast(isMuted ? 'صدا قطع شد' : 'صدا فعال شد', isMuted ? '🔇' : '🔊');
  });

  // Return to Setup
  btnReturnSetup.addEventListener('click', () => {
    if (confirm('آیا می‌خواهید به صفحه تنظیمات بازگردید؟')) {
      gameView.classList.add('hidden');
      setupView.classList.remove('hidden');
    }
  });

  // Setup Screen Button Listeners
  btnAddPlayer.addEventListener('click', () => {
    if (players.length >= 8) return;
    const newId = players.length + 1;
    const colors = window.GAME_DATA.PLAYER_COLORS;
    const colorObj = colors[(newId - 1) % colors.length];

    players.push({
      id: newId,
      name: `بازیکن شماره ${newId}`,
      color: colorObj.hex,
      cash: startingCash,
      debt: 0,
      position: 0,
      properties: [],
      inJail: false
    });

    turnOrder.push(newId);
    renderPlayers();
    renderTurnOrder();
    showToast(`بازیکن شماره ${newId} اضافه شد.`, '👤');
  });

  btnResetPrices.addEventListener('click', () => {
    gameTiles = JSON.parse(JSON.stringify(window.GAME_DATA.DEFAULT_TILES));
    renderPropertyPrices();
    showToast('قیمت‌های املاک به حالت پیش‌فرض بازگشت.', '🔄');
  });

  btnDoublePrices.addEventListener('click', () => {
    gameTiles.forEach(t => {
      if (t.type === 'property') t.defaultPrice *= 2;
    });
    renderPropertyPrices();
    showToast('تمامی قیمت‌ها دو برابر شدند!', '📈');
  });

  // Quick cash buttons in setup
  document.querySelectorAll('.quick-cash-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      inputStartingCash.value = e.currentTarget.dataset.amount;
      document.querySelectorAll('.quick-cash-btn').forEach(b => {
        b.classList.remove('bg-cyan-600/30', 'text-cyan-300', 'border-cyan-500/40', 'font-bold');
        b.classList.add('bg-slate-800', 'text-slate-300');
      });
      e.currentTarget.classList.remove('bg-slate-800', 'text-slate-300');
      e.currentTarget.classList.add('bg-cyan-600/30', 'text-cyan-300', 'border', 'border-cyan-500/40', 'font-bold');
    });
  });

  // Initial Boot
  renderPropertyPrices();
  renderPlayers();
  renderTurnOrder();

})();
