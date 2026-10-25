// Venture Game Application Logic
(function () {
  'use strict';

  // --- STATE ---
  let gameTiles = JSON.parse(JSON.stringify(window.GAME_DATA.DEFAULT_TILES));
  let players = [
    { id: 1, name: "بازیکن شماره ۱", color: "#10b981", cash: 1000000, debt: 0, position: 0, properties: [], inJail: false, jailCards: 0 },
    { id: 2, name: "بازیکن شماره ۲", color: "#3b82f6", cash: 1000000, debt: 0, position: 0, properties: [], inJail: false, jailCards: 0 }
  ];
  let startingCash = 1000000;
  let turnOrder = [1, 2]; // Player IDs in turn order
  let currentTurnIndex = 0;
  let gameStarted = false;
  let isRolling = false;
  let diceRolled = false;
  let pendingPurchaseTile = null;
  let pendingSellTile = null;
  let pendingRentData = null;

  // DOM Elements - Setup View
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

  // DOM Elements - Game View
  const turnHeader = document.getElementById('turnHeader');
  const activePlayerAvatar = document.getElementById('activePlayerAvatar');
  const activePlayerName = document.getElementById('activePlayerName');
  const activePlayerCash = document.getElementById('activePlayerCash');
  const activePlayerDebt = document.getElementById('activePlayerDebt');
  const jailCardIndicator = document.getElementById('jailCardIndicator');
  const boardOverlay = document.getElementById('boardOverlay');
  const tileHighlight = document.getElementById('tileHighlight');
  const currentTileBadge = document.getElementById('currentTileBadge');
  const currentTileOwnerBadge = document.getElementById('currentTileOwnerBadge');
  const btnTileActionBuy = document.getElementById('btnTileActionBuy');
  const btnTileActionSell = document.getElementById('btnTileActionSell');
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
  const btnDownloadHtml = document.getElementById('btnDownloadHtml');
  const btnSetupDownload = document.getElementById('btnSetupDownload');
  const btnBuyHouses = document.getElementById('btnBuyHouses');
  const btnBuyHousesSubtitle = document.getElementById('btnBuyHousesSubtitle');
  const buyHousesBadge = document.getElementById('buyHousesBadge');
  const modalBuyHouses = document.getElementById('modalBuyHouses');
  const buyHousesPlayerBadge = document.getElementById('buyHousesPlayerBadge');
  const buyHousesPlayerCash = document.getElementById('buyHousesPlayerCash');
  const eligibleGroupsContainer = document.getElementById('eligibleGroupsContainer');
  const btnCloseBuyHouses = document.getElementById('btnCloseBuyHouses');

  // DOM Elements - Modals
  const modalLandPurchase = document.getElementById('modalLandPurchase');
  const landCardColorBar = document.getElementById('landCardColorBar');
  const landCardName = document.getElementById('landCardName');
  const landCardPrice = document.getElementById('landCardPrice');
  const btnLandBuy = document.getElementById('btnLandBuy');
  const btnLandPass = document.getElementById('btnLandPass');

  const modalSellProperty = document.getElementById('modalSellProperty');
  const sellLandName = document.getElementById('sellLandName');
  const sellOriginalPrice = document.getElementById('sellOriginalPrice');
  const sellDeductionPrice = document.getElementById('sellDeductionPrice');
  const sellPayoutPrice = document.getElementById('sellPayoutPrice');
  const btnConfirmSell = document.getElementById('btnConfirmSell');
  const btnCancelSell = document.getElementById('btnCancelSell');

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

  // Current active player object
  function getActivePlayer() {
    const id = turnOrder[currentTurnIndex];
    return players.find(p => p.id === id) || players[0];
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
            <div class="text-[11px] text-slate-500">شماره کاشی: ${prop.id} • <span class="font-semibold text-slate-400">${prop.groupName || ""}</span></div>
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
      p.jailCards = 0;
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

    // Reset all tile houses for new game
    gameTiles.forEach(t => { if (t.type === 'property') t.houses = 0; });

    // Render game board, hotspots, and state
    renderBoardHotspots();
    updateActivePlayerDisplay();
    renderBoardTokens();
    renderBoardOwnerMarkers();
    renderBoardHouses();
    renderMiniPlayers();
    renderDiceFaces(1, 1);

    addGameLog(`🎮 بازی جدید Venture آغاز شد با سرمایه اولیه ${formatMoney(startingCash)}!`, true);
    addGameLog(`🎲 نوبت اول متعلق به ${getActivePlayer().name} است.`);
  });

  // Render clickable hotspots on board tiles
  function renderBoardHotspots() {
    boardOverlay.querySelectorAll('.tile-hotspot').forEach(el => el.remove());

    gameTiles.forEach(tile => {
      const spot = document.createElement('div');
      spot.className = 'tile-hotspot';
      spot.style.left = `${tile.x}%`;
      spot.style.top = `${tile.y}%`;
      spot.style.width = '7.8%';
      spot.style.height = '12.5%';
      spot.dataset.tileId = tile.id;
      spot.title = `${tile.faName} (${tile.name})`;

      spot.addEventListener('click', () => {
        handleTileClick(tile.id);
      });

      boardOverlay.appendChild(spot);
    });
  }

  // Update dynamic theme and player card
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

    // Jail card indicator
    if (player.jailCards > 0) {
      jailCardIndicator.classList.remove('hidden');
      jailCardIndicator.textContent = `📜 ${player.jailCards} کارت آزادی`;
    } else {
      jailCardIndicator.classList.add('hidden');
    }

    // Update current tile badge
    const tile = gameTiles[player.position];
    currentTileBadge.textContent = `${tile.faName} (${tile.name})`;

    // Check ownership and configure quick action buttons
    // User request:
    // "تا وقتی که بازیکن پایان نوبت و نوبت نفر بعدی رو نزده بعد از پرتاب تاس یا اتمام نوبت را نزده میتونه روی زمینی که روش هست کلیک کنه و دوباره بفروشد اما با ۱۰ درصد قیمت کمتر یا اینکه اگر وام گرفته و پول نداشته و وام گرفته ولی زمین رو نخریده بتونه رو زمینی که روش هست کلیک کنه و خریدن رو بزنه"
    if (tile.type === 'property') {
      const owner = players.find(p => p.properties.includes(tile.id));

      if (owner) {
        if (owner.id === player.id) {
          currentTileOwnerBadge.innerHTML = `<span class="text-emerald-400 font-bold">ملک شماست</span>`;
          btnTileActionSell.classList.remove('hidden');
          btnTileActionSell.classList.add('flex');
          btnTileActionBuy.classList.add('hidden');
          btnTileActionBuy.classList.remove('flex');
        } else {
          currentTileOwnerBadge.innerHTML = `<span style="color: ${owner.color}; font-weight: bold;">مالک: ${owner.name}</span>`;
          btnTileActionSell.classList.add('hidden');
          btnTileActionSell.classList.remove('flex');
          btnTileActionBuy.classList.add('hidden');
          btnTileActionBuy.classList.remove('flex');
        }
      } else {
        // Unowned property: Player can buy it anytime before ending turn!
        currentTileOwnerBadge.innerHTML = `<span class="text-emerald-400">آزاد: ${formatMoney(tile.defaultPrice)}</span>`;
        btnTileActionBuy.classList.remove('hidden');
        btnTileActionBuy.classList.add('flex');
        btnTileActionSell.classList.add('hidden');
        btnTileActionSell.classList.remove('flex');
      }
    } else {
      currentTileOwnerBadge.textContent = `کاشی ویژه`;
      btnTileActionBuy.classList.add('hidden');
      btnTileActionBuy.classList.remove('flex');
      btnTileActionSell.classList.add('hidden');
      btnTileActionSell.classList.remove('flex');
    }

    // Highlight on board
    highlightTile(player.position);

    // Reset button states
    btnRollDice.disabled = diceRolled;
    btnRollDice.classList.toggle('opacity-50', diceRolled);
    btnEndTurn.disabled = !diceRolled;

    // Update house buying button state (enabled if player owns full 2 or 3 land set)
    updateBuyHousesButton(player);

    renderMiniPlayers();
    renderBoardHouses();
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
        token.title = `${p.name} (موجودی: ${formatMoney(p.cash)}) - برای عملیات کلیک کنید`;

        // Small offset if multiple players share tile
        const offsetX = (idx % 2 === 0 ? -1 : 1) * (idx > 0 ? 1.2 : 0);
        const offsetY = (idx > 1 ? 1.2 : -0.5);

        token.style.left = `calc(${tile.x}% + ${offsetX * 8}px)`;
        token.style.top = `calc(${tile.y}% + ${offsetY * 8}px)`;

        // Clicking token triggers tile interaction for active player
        token.addEventListener('click', (e) => {
          e.stopPropagation();
          handleTileClick(pos);
        });

        boardOverlay.appendChild(token);
      });
    });

    renderBoardHouses();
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
              ${p.jailCards > 0 ? `<span class="text-amber-400 font-bold text-[10px]" title="دارای کارت آزادی">📜×${p.jailCards}</span>` : ''}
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
  // INTERACTION WITH TILES (BUYING OR SELLING BEFORE ENDING TURN)
  // ----------------------------------------------------
  function handleTileClick(tileId) {
    const player = getActivePlayer();
    if (!player) return;

    // Interaction is primarily focused on the tile the player is currently standing on!
    const currentTile = gameTiles[player.position];

    // If clicked on current tile (or if clicked on any tile owned by active player):
    if (tileId === player.position) {
      if (currentTile.type === 'property') {
        const owner = players.find(p => p.properties.includes(currentTile.id));
        if (!owner) {
          // Unowned: open purchase modal so player can buy (even after getting loan)
          openLandPurchaseModal(currentTile);
        } else if (owner.id === player.id) {
          // Owned by active player: open sell modal with 10% discount!
          openSellPropertyModal(currentTile);
        } else {
          showToast(`این ملک متعلق به ${owner.name} است.`, '🏠');
        }
      } else {
        showToast(`شما روی کاشی ${currentTile.faName} قرار دارید.`, 'ℹ️');
      }
    } else {
      // Clicked on a different tile on the board
      const clickedTile = gameTiles[tileId];
      if (clickedTile.type === 'property') {
        const owner = players.find(p => p.properties.includes(clickedTile.id));
        if (owner && owner.id === player.id) {
          // Active player can also sell any of their owned properties during their turn!
          openSellPropertyModal(clickedTile);
        } else if (owner) {
          showToast(`ملک ${clickedTile.name} متعلق به ${owner.name} است (ارزش: ${formatMoney(clickedTile.defaultPrice)})`, 'ℹ️');
        } else {
          showToast(`ملک ${clickedTile.name} آزاد است (قیمت: ${formatMoney(clickedTile.defaultPrice)})`, 'ℹ️');
        }
      }
    }
  }

  // Current Tile Badge & Highlight click handlers
  tileHighlight.addEventListener('click', () => {
    const player = getActivePlayer();
    if (player) handleTileClick(player.position);
  });

  currentTileBadge.addEventListener('click', () => {
    const player = getActivePlayer();
    if (player) handleTileClick(player.position);
  });

  // Action button: Buy
  btnTileActionBuy.addEventListener('click', () => {
    const player = getActivePlayer();
    if (player) openLandPurchaseModal(gameTiles[player.position]);
  });

  // Action button: Sell
  btnTileActionSell.addEventListener('click', () => {
    const player = getActivePlayer();
    if (player) openSellPropertyModal(gameTiles[player.position]);
  });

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
  function handlePassGo(player) {
    window.gameAudio.playGoPass();

    // Passing GO gives standard reward
    const goReward = Math.round(startingCash * 0.05); // 5% of starting cash
    player.cash += goReward;
    addGameLog(`🏁 ${player.name} از خط شروع (GO) عبور کرد و ${formatMoney(goReward)} پاداش گرفت.`);

    // Loan repayment check (کسر خودکار ۵,۰۰۰ دلار قسط وام)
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
        openLandPurchaseModal(tile);
      } else if (owner.id === player.id) {
        showToast(`شما در ملک خودتان (${tile.name}) هستید. می‌توانید قبل از پایان نوبت آن را بفروشید.`, '🏠');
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
      handleGoToJail(player);
    }
    // 5. Checkpoint / Just Visiting
    else if (tile.type === 'checkpoint') {
      showToast('ایستگاه چک‌پوینت: استراحت کوتاه!', '🏁');
    } else if (tile.type === 'jail') {
      showToast('منطقه زندان: شما در حال ملاقات هستید.', '👀');
    }
  }

  // Handle going to jail with jail-free card check
  function handleGoToJail(player) {
    if (player.jailCards > 0) {
      player.jailCards--;
      window.gameAudio.playCashChime();
      showToast(`با داشتن کارت آزادی، از رفتن به زندان معاف شدید! (کارت‌های باقیمانده: ${player.jailCards})`, '🎉');
      addGameLog(`📜 ${player.name} با استفاده از کارت آزادی مشروط، از رفتن به زندان نجات پیدا کرد!`, true);
      updateActivePlayerDisplay();
      return;
    }

    window.gameAudio.playBuzzer();
    showToast(`${player.name} به زندان منتقل شد!`, '🚨');
    addGameLog(`🚨 ${player.name} به زندان هدایت شد.`, true);
    player.position = 10; // Just visiting / Jail tile
    player.inJail = true;
    renderBoardTokens();
    updateActivePlayerDisplay();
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
      window.gameAudio.playBuzzer();
      modalNoMoney.classList.remove('hidden');
    }
  });

  // Don't buy / Pass button clicked
  btnLandPass.addEventListener('click', () => {
    const player = getActivePlayer();
    addGameLog(`❌ ${player.name} از خرید فوری ملک ${pendingPurchaseTile.name} انصراف داد (اما تا قبل از پایان نوبت می‌تواند دوباره روی آن کلیک و خرید کند).`);
    closeLandPurchaseModal();
    pendingPurchaseTile = null;
    showToast('شما می‌توانید تا قبل از پایان نوبت، هر زمان خواستید روی زمین کلیک کنید و آن را بخرید.', '💡');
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
  // 2. SELL PROPERTY MODAL (10% LESS THAN VALUE)
  // Requirement:
  // "میتونه روی زمینی که روش هست کلیک کنه و دوباره بفروشد اما با ۱۰ درصد قیمت کمتر"
  // ----------------------------------------------------
  function openSellPropertyModal(tile) {
    pendingSellTile = tile;
    const originalPrice = tile.defaultPrice;
    const deduction = Math.round(originalPrice * 0.10);
    const payout = originalPrice - deduction;

    sellLandName.textContent = `${tile.faName} (${tile.name})`;
    sellOriginalPrice.textContent = formatMoney(originalPrice);
    sellDeductionPrice.textContent = `-${formatMoney(deduction)}`;
    sellPayoutPrice.textContent = formatMoney(payout);

    modalSellProperty.classList.remove('hidden');
  }

  function closeSellPropertyModal() {
    modalSellProperty.classList.add('hidden');
    pendingSellTile = null;
  }

  btnConfirmSell.addEventListener('click', () => {
    const player = getActivePlayer();
    if (!player || !pendingSellTile) return;

    const originalPrice = pendingSellTile.defaultPrice;
    const deduction = Math.round(originalPrice * 0.10);
    const payout = originalPrice - deduction;

    // If property had houses, refund 50% of house cost and reset
    if (pendingSellTile.houses > 0) {
      const houseRefund = Math.round((pendingSellTile.houses * (pendingSellTile.housePrice || 50000)) * 0.5);
      player.cash += houseRefund;
      pendingSellTile.houses = 0;
    }

    // Remove from player's properties
    player.properties = player.properties.filter(id => id !== pendingSellTile.id);
    player.cash += payout;

    window.gameAudio.playCashChime();
    addGameLog(`🏷️ ${player.name} ملک "${pendingSellTile.name}" را با ۱۰٪ کسر فروخت و ${formatMoney(payout)} دریافت کرد.`, true);
    showToast(`ملک ${pendingSellTile.name} با ۱۰٪ تخفیف فروخته شد و مبلغ ${formatMoney(payout)} به حسابتان برگشت.`, '💰');

    closeSellPropertyModal();
    renderBoardOwnerMarkers();
    updateActivePlayerDisplay();
  });

  btnCancelSell.addEventListener('click', () => {
    closeSellPropertyModal();
  });

  // ----------------------------------------------------
  // 3. INSUFFICIENT FUNDS MODAL
  // ----------------------------------------------------
  btnNoMoneyTakeLoan.addEventListener('click', () => {
    modalNoMoney.classList.add('hidden');
    openLoanModal();
  });

  btnNoMoneyCancel.addEventListener('click', () => {
    modalNoMoney.classList.add('hidden');
    pendingPurchaseTile = null;
    showToast('خرید ملک لغو شد. تا قبل از پایان نوبت می‌توانید مجدداً اقدام کنید.', '❌');
  });

  // ----------------------------------------------------
  // 4. LOAN MODAL LOGIC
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
      loanWarningText.textContent = 'حداکثر وام ۲۰ هزار دلاره!';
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
        showToast(`وام دریافت شد، اما موجودی کل هنوز برای خرید این ملک کافی نیست.`, '⚠️');
        pendingPurchaseTile = null;
      }
    }
  });

  btnCancelLoan.addEventListener('click', () => {
    closeLoanModal();
    if (pendingPurchaseTile) {
      showToast('خرید ملک به دلیل انصراف از دریافت وام لغو گردید (می‌توانید بعداً روی زمین کلیک کنید).', '❌');
      pendingPurchaseTile = null;
    }
  });

  // Manual loan button in header
  btnManualLoan.addEventListener('click', () => {
    openLoanModal();
  });

  // ----------------------------------------------------
  // 5. RENT PAYMENT LOGIC
  // ----------------------------------------------------
  function calculateRent(tile, player) {
    const houses = tile.houses || 0;
    const baseRent = Math.max(5000, Math.round(tile.defaultPrice * 0.15));

    const owner = players.find(p => p.properties.includes(tile.id));
    let ownsAllGroup = false;
    if (owner && tile.groupId && window.GAME_DATA.PROPERTY_GROUPS && window.GAME_DATA.PROPERTY_GROUPS[tile.groupId]) {
      const grp = window.GAME_DATA.PROPERTY_GROUPS[tile.groupId];
      ownsAllGroup = grp.tileIds.every(id => owner.properties.includes(id));
    }

    let rent = baseRent;
    if (houses > 0) {
      const multipliers = [1, 2.5, 4.5, 7.0, 10.0, 15.0];
      const mult = multipliers[Math.min(houses, 5)] || (1 + houses * 2);
      rent = Math.round(baseRent * mult);
    } else if (ownsAllGroup) {
      rent = baseRent * 2;
    }

    return Math.round(rent / 1000) * 1000;
  }

  function calculateRentWithHouses(tile, houseCount) {
    const baseRent = Math.max(5000, Math.round(tile.defaultPrice * 0.15));
    const multipliers = [1, 2.5, 4.5, 7.0, 10.0, 15.0];
    const mult = multipliers[Math.min(houseCount, 5)] || (1 + houseCount * 2);
    const rent = Math.round(baseRent * mult);
    return Math.round(rent / 1000) * 1000;
  }

  function handleRentPayment(player, owner, tile) {
    const rentAmount = calculateRent(tile, player);
    const houses = tile.houses || 0;
    pendingRentData = { player, owner, tile, rentAmount };

    rentLandName.textContent = `${tile.faName} (${tile.name})`;
    rentOwnerName.textContent = owner.name;
    rentAmountText.textContent = formatMoney(rentAmount);

    // If houses exist, show notice on rent modal
    let rentInfoHtml = `این ملک متعلق به <strong id="rentOwnerName" class="text-emerald-400">${owner.name}</strong> است.`;
    if (houses > 0) {
      rentInfoHtml += `<br><span class="text-emerald-300 font-bold mt-1 inline-block">🏠 دارای ${houses} خانه ساخته‌شده (کرایه افزایش یافته است)</span>`;
    }
    const rentDescEl = modalRentPayment.querySelector('p');
    if (rentDescEl) rentDescEl.innerHTML = rentInfoHtml;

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
  // 6. DYNAMIC & PROPORTIONAL CHANCE & LUCK CARDS
  // Requirement:
  // "وقتی هم روی شانس میره یک چیز شانسی رندوم بهش بده که نسبت به پول استارتر و قیمت زمینها و آزاد شدن از زندان و غیره منطقی باشه"
  // ----------------------------------------------------
  function handleChanceEvent(player) {
    const cards = window.GAME_DATA.generateProportionalChanceCards(startingCash, player);
    const card = cards[Math.floor(Math.random() * cards.length)];

    window.gameAudio.playCardDraw();

    cardEventBadge.textContent = '❓';
    cardEventBadge.style.backgroundColor = '#dc2626';
    cardEventCategory.textContent = 'کارت چنس (Chance)';
    cardEventTitle.textContent = card.title;
    cardEventDesc.textContent = card.desc;

    modalCardEvent.classList.remove('hidden');

    // Execute effect
    if (card.type === 'jail_free_card') {
      player.jailCards = (player.jailCards || 0) + 1;
      addGameLog(`📜 ${player.name} یک "کارت آزادی از زندان" دریافت کرد! (کل کارت‌ها: ${player.jailCards})`, true);
    } else if (card.type === 'money') {
      player.cash += card.amount;
      addGameLog(`❓ رویداد چنس برای ${player.name}: ${card.title} (${card.amount >= 0 ? '+' : ''}${formatMoney(card.amount)})`);
    } else if (card.type === 'move_to_go') {
      player.position = 0;
      handlePassGo(player);
      renderBoardTokens();
      addGameLog(`🚀 رویداد چنس: ${player.name} مستقیماً به خط شروع (GO) پرواز کرد!`);
    } else if (card.type === 'go_to_jail') {
      handleGoToJail(player);
    } else if (card.type === 'move_forward') {
      const targetPos = (player.position + (card.steps || 3)) % 40;
      player.position = targetPos;
      renderBoardTokens();
      addGameLog(`➡️ رویداد چنس: ${player.name} ۳ خانه به جلو حرکت کرد.`);
    }

    updateActivePlayerDisplay();
  }

  function handleLuckEvent(player) {
    const cards = window.GAME_DATA.generateProportionalLuckCards(startingCash);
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
  // 7. BANKER & ASSETS OVERVIEW MODAL
  // ----------------------------------------------------
  btnOpenBanker.addEventListener('click', () => {
    bankerPlayersContainer.innerHTML = '';

    players.forEach(p => {
      const card = document.createElement('div');
      card.className = 'glass-card p-4 rounded-xl border border-slate-700/70 space-y-3';

      const propBadges = p.properties.map(id => {
        const t = gameTiles.find(x => x.id === id);
        if (!t) return '';
        const houseLabel = (t.houses && t.houses > 0) ? ` [🏠×${t.houses}]` : '';
        return `<span class="px-2 py-0.5 rounded text-[11px] font-bold text-white shadow-sm" style="background-color: ${t.color};">${t.faName}${houseLabel} (${formatMoney(t.defaultPrice)})</span>`;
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
            <div>
              <div class="font-bold text-base text-white flex items-center gap-2">
                <span>${p.name}</span>
                ${p.jailCards > 0 ? `<span class="text-amber-400 font-bold text-xs">📜 کارت آزادی: ${p.jailCards}</span>` : ''}
              </div>
            </div>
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
      inJail: false,
      jailCards: 0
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

  // ----------------------------------------------------
  // HOUSE BUYING / MONOPOLY LOGIC (خرید خانه در مجموعه‌های کامل)
  // ----------------------------------------------------
  function getPlayerCompletedGroups(player) {
    if (!player || !player.properties) return [];
    const groups = window.GAME_DATA.PROPERTY_GROUPS;
    if (!groups) return [];
    const completed = [];
    for (const [gid, grp] of Object.entries(groups)) {
      const ownsAll = grp.tileIds.every(id => player.properties.includes(id));
      if (ownsAll) {
        completed.push(grp);
      }
    }
    return completed;
  }

  function updateBuyHousesButton(player) {
    if (!btnBuyHouses) return;
    const completedGroups = getPlayerCompletedGroups(player);

    if (completedGroups.length === 0) {
      // Grayed out (غیرفعال)
      btnBuyHouses.disabled = true;
      btnBuyHouses.className = 'w-full py-3 px-3.5 rounded-xl font-bold text-sm transition flex items-center justify-between shadow-lg opacity-40 cursor-not-allowed bg-slate-800 text-slate-400 border border-slate-700/60';
      if (btnBuyHousesSubtitle) {
        btnBuyHousesSubtitle.textContent = 'برای خرید خانه باید تمام زمین‌های ۲ تایی یا ۳ تایی یک رنگ را داشته باشید';
      }
      if (buyHousesBadge) {
        buyHousesBadge.textContent = 'غیرفعال 🔒';
        buyHousesBadge.className = 'text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 font-mono';
      }
    } else {
      // Active and clickable before/after roll!
      btnBuyHouses.disabled = false;
      btnBuyHouses.className = 'w-full py-3 px-3.5 rounded-xl font-bold text-sm transition flex items-center justify-between shadow-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white border border-emerald-400/50 shadow-emerald-600/30 transform active:scale-95 cursor-pointer animate-pulse';
      if (btnBuyHousesSubtitle) {
        btnBuyHousesSubtitle.textContent = `${completedGroups.length} مجموعه زمین رنگی آماده ساخت و ارتقای خانه ✨`;
      }
      if (buyHousesBadge) {
        buyHousesBadge.textContent = `${completedGroups.length} مجموعه آماده 🏠`;
        buyHousesBadge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 font-bold border border-emerald-400/40';
      }
    }
  }

  function openBuyHousesModal() {
    const player = getActivePlayer();
    if (!player) return;
    const completedGroups = getPlayerCompletedGroups(player);
    if (completedGroups.length === 0) {
      window.gameAudio.playBuzzer();
      showToast('شما هنوز تمام زمین‌های ۲ تایی یا ۳ تایی یک رنگ را تکمیل نکرده‌اید!', '🔒');
      return;
    }

    if (buyHousesPlayerBadge) {
      buyHousesPlayerBadge.textContent = player.name;
      buyHousesPlayerBadge.style.backgroundColor = player.color;
    }
    if (buyHousesPlayerCash) {
      buyHousesPlayerCash.textContent = formatMoney(player.cash);
    }
    eligibleGroupsContainer.innerHTML = '';

    completedGroups.forEach(grp => {
      const groupCard = document.createElement('div');
      groupCard.className = 'glass-card p-4 rounded-xl border border-slate-700/80 space-y-3.5 bg-slate-950/70 shadow-lg';

      const tiles = grp.tileIds.map(id => gameTiles.find(t => t.id === id)).filter(Boolean);
      const totalGroupHouses = tiles.reduce((sum, t) => sum + (t.houses || 0), 0);
      const housePrice = tiles[0] ? (tiles[0].housePrice || Math.round(tiles[0].defaultPrice * 0.5)) : 50000;
      const minBatchHouses = grp.size; // 2 for 2-tile, 3 for 3-tile
      const batchCost = housePrice * minBatchHouses;
      const canAffordBatch = player.cash >= batchCost;

      let tilesHtml = '';
      tiles.forEach(tile => {
        const houses = tile.houses || 0;
        const nextRent = calculateRentWithHouses(tile, houses + 1);
        const canAffordSingle = player.cash >= (tile.housePrice || housePrice);

        tilesHtml += `
          <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-2.5">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3.5 h-7 rounded shadow-sm" style="background-color: ${tile.color};"></div>
                <div>
                  <div class="font-bold text-white text-sm">${tile.faName} (${tile.name})</div>
                  <div class="text-[11px] text-slate-400">قیمت زمین: ${formatMoney(tile.defaultPrice)}</div>
                </div>
              </div>
              <div class="text-right">
                <span class="px-2 py-0.5 rounded text-xs font-bold ${houses > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'}">
                  ${houses > 0 ? `🏠 × ${houses} خانه` : 'بدون خانه'}
                </span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 bg-black/50 p-2 rounded-lg text-[11px] text-slate-300">
              <div>
                <span class="text-slate-500">هزینه هر خانه:</span>
                <div class="font-bold text-amber-300 dir-ltr">${formatMoney(tile.housePrice || housePrice)}</div>
              </div>
              <div>
                <span class="text-slate-500">کرایه با +۱ خانه:</span>
                <div class="font-bold text-emerald-400 dir-ltr">${formatMoney(nextRent)}</div>
              </div>
            </div>

            <button type="button" data-tile-id="${tile.id}" data-house-cost="${tile.housePrice || housePrice}"
              class="btn-buy-single-house w-full py-2 px-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${canAffordSingle ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 active:scale-95 cursor-pointer' : 'bg-slate-900/60 text-slate-600 cursor-not-allowed border border-slate-800'}">
              <span>🏠</span>
              <span>خرید ۱ خانه (${formatMoney(tile.housePrice || housePrice)})</span>
            </button>
          </div>
        `;
      });

      groupCard.innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-5 h-5 rounded-full shadow-md" style="background-color: ${grp.color};"></div>
            <div>
              <div class="font-black text-white text-base">${grp.name} (${grp.size} تایی)</div>
              <div class="text-xs text-slate-400">${grp.desc}</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              کل خانه‌های این مجموعه: ${totalGroupHouses} 🏠
            </span>
            <span class="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
              حداقل خرید بسته: ${grp.size} خانه
            </span>
          </div>
        </div>

        <!-- Lands Grid inside group -->
        <div class="grid grid-cols-1 ${grp.size === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-2.5">
          ${tilesHtml}
        </div>

        <!-- Primary Group Action: Buy minimum batch (2 houses for 2-tile, 3 houses for 3-tile) -->
        <div class="pt-2">
          <button type="button" data-group-id="${grp.id}" data-batch-cost="${batchCost}" data-min-houses="${minBatchHouses}"
            class="btn-buy-group-batch w-full py-3 px-4 rounded-xl font-black text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2 ${canAffordBatch ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-700/20 active:scale-95 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'}">
            <span>🏘️</span>
            <span>خرید حداقل ${minBatchHouses} خانه برای تمام زمین‌های این مجموعه (هزینه کل: ${formatMoney(batchCost)})</span>
          </button>
          ${!canAffordBatch ? `<div class="text-[11px] text-red-400 text-center mt-1.5 font-semibold">موجودی کافی نیست (نیاز به ${formatMoney(batchCost)}، موجودی فعلی: ${formatMoney(player.cash)})</div>` : ''}
        </div>
      `;

      eligibleGroupsContainer.appendChild(groupCard);
    });

    // Wire single house purchase buttons
    eligibleGroupsContainer.querySelectorAll('.btn-buy-single-house').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tileId = parseInt(e.currentTarget.dataset.tileId, 10);
        const cost = parseInt(e.currentTarget.dataset.houseCost, 10);
        buyHouseForSingleTile(tileId, cost);
      });
    });

    // Wire group batch purchase buttons
    eligibleGroupsContainer.querySelectorAll('.btn-buy-group-batch').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const groupId = e.currentTarget.dataset.groupId;
        const batchCost = parseInt(e.currentTarget.dataset.batchCost, 10);
        buyHousesForGroupBatch(groupId, batchCost);
      });
    });

    modalBuyHouses.classList.remove('hidden');
  }

  function buyHousesForGroupBatch(groupId, batchCost) {
    const player = getActivePlayer();
    if (!player) return;
    const grp = window.GAME_DATA.PROPERTY_GROUPS[groupId];
    if (!grp) return;

    if (player.cash < batchCost) {
      window.gameAudio.playBuzzer();
      showToast(`موجودی شما برای خرید ${grp.size} خانه کافی نیست!`, '⚠️');
      return;
    }

    player.cash -= batchCost;

    const tiles = grp.tileIds.map(id => gameTiles.find(t => t.id === id)).filter(Boolean);
    tiles.forEach(t => {
      t.houses = (t.houses || 0) + 1;
    });

    window.gameAudio.playCashChime();
    showToast(`تعداد ${grp.size} خانه در ${grp.name} با موفقیت ساخته شد!`, '🏠');
    addGameLog(`🏠 ${player.name} تعداد ${grp.size} خانه در ${grp.name} ساخت. مبلغ ${formatMoney(batchCost)} پرداخت شد.`, true);

    updateActivePlayerDisplay();
    renderBoardTokens();
    renderBoardHouses();
    openBuyHousesModal();
  }

  function buyHouseForSingleTile(tileId, cost) {
    const player = getActivePlayer();
    if (!player) return;
    const tile = gameTiles.find(t => t.id === tileId);
    if (!tile) return;

    if (player.cash < cost) {
      window.gameAudio.playBuzzer();
      showToast(`موجودی نقدی کافی نیست!`, '⚠️');
      return;
    }

    player.cash -= cost;
    tile.houses = (tile.houses || 0) + 1;

    window.gameAudio.playCashChime();
    showToast(`۱ خانه جدید برای ${tile.faName} ساخته شد!`, '🏠');
    addGameLog(`🏠 ${player.name} ۱ خانه برای ملک "${tile.name}" ساخت. مبلغ ${formatMoney(cost)} پرداخت شد.`);

    updateActivePlayerDisplay();
    renderBoardTokens();
    renderBoardHouses();
    openBuyHousesModal();
  }

  // Render houses on board overlay
  function renderBoardHouses() {
    boardOverlay.querySelectorAll('.tile-house-marker').forEach(el => el.remove());

    gameTiles.forEach(tile => {
      if (tile.type === 'property' && tile.houses > 0) {
        const marker = document.createElement('div');
        marker.className = 'tile-house-marker';
        marker.style.left = `${tile.x}%`;
        marker.style.top = `calc(${tile.y}% - 14px)`;
        marker.title = `${tile.faName}: دارای ${tile.houses} خانه`;
        marker.innerHTML = `<span>🏠</span><span>${tile.houses}</span>`;
        boardOverlay.appendChild(marker);
      }
    });
  }

  // Direct Download HTML Helper
  function triggerHtmlDownload() {
    fetch('venture_game.html')
      .then(res => {
        if (res.ok) return res.blob();
        throw new Error('Fallback');
      })
      .then(blob => {
        downloadBlob(blob, 'venture_game.html');
      })
      .catch(() => {
        const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        downloadBlob(blob, 'venture_game.html');
      });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('دانلود مستقیم فایل آفلاین بازی آغاز شد! 📥', '✅');
  }

  // Event Listeners for Houses and Downloads
  if (btnBuyHouses) {
    btnBuyHouses.addEventListener('click', openBuyHousesModal);
  }
  if (btnCloseBuyHouses) {
    btnCloseBuyHouses.addEventListener('click', () => {
      modalBuyHouses.classList.add('hidden');
    });
  }
  if (btnDownloadHtml) {
    btnDownloadHtml.addEventListener('click', triggerHtmlDownload);
  }
  if (btnSetupDownload) {
    btnSetupDownload.addEventListener('click', triggerHtmlDownload);
  }

  // Initial Boot
  renderPropertyPrices();
  renderPlayers();
  renderTurnOrder();

})();
