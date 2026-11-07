// Venture Game Application Logic
(function () {
  'use strict';

  // --- STATE ---
  let gameTiles = JSON.parse(JSON.stringify(window.GAME_DATA.DEFAULT_TILES));
  let players = [
    { id: 1, name: "بازیکن شماره ۱", color: "#10b981", cash: 1000000, debt: 0, playerDebts: {}, position: 0, properties: [], inJail: false, jailTurns: 0, jailCards: 0 },
    { id: 2, name: "بازیکن شماره ۲", color: "#3b82f6", cash: 1000000, debt: 0, playerDebts: {}, position: 0, properties: [], inJail: false, jailTurns: 0, jailCards: 0 }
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
  const btnStartGameFromLobby = document.getElementById('btnStartGameFromLobby');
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
  // Mortgage & Property Management DOM Elements
  const modalPropertyManage = document.getElementById('modalPropertyManage');
  const propManageColorBadge = document.getElementById('propManageColorBadge');
  const propManageTitle = document.getElementById('propManageTitle');
  const propManageStatusBadge = document.getElementById('propManageStatusBadge');
  const propManageOriginalPrice = document.getElementById('propManageOriginalPrice');
  const propManageBuildingsStatus = document.getElementById('propManageBuildingsStatus');
  const propManageRentStatus = document.getElementById('propManageRentStatus');
  const sectionMortgageAction = document.getElementById('sectionMortgageAction');
  const propMortgagePayout = document.getElementById('propMortgagePayout');
  const propMortgageAmountText = document.getElementById('propMortgageAmountText');
  const btnExecuteMortgage = document.getElementById('btnExecuteMortgage');
  const sectionUnmortgageAction = document.getElementById('sectionUnmortgageAction');
  const propUnmortgageCostText = document.getElementById('propUnmortgageCostText');
  const propUnmortgageCashWarning = document.getElementById('propUnmortgageCashWarning');
  const btnExecuteUnmortgage = document.getElementById('btnExecuteUnmortgage');
  const sectionSellAction = document.getElementById('sectionSellAction');
  const propSellPayoutText = document.getElementById('propSellPayoutText');
  const propSellMortgageNotice = document.getElementById('propSellMortgageNotice');
  const btnExecuteSell = document.getElementById('btnExecuteSell');
  const btnClosePropManage = document.getElementById('btnClosePropManage');
  const btnTileActionMortgage = document.getElementById('btnTileActionMortgage');
  const btnTileActionMortgageIcon = document.getElementById('btnTileActionMortgageIcon');
  const btnTileActionMortgageText = document.getElementById('btnTileActionMortgageText');

  // Online Multiplayer DOM Elements
  const btnModeOffline = document.getElementById('btnModeOffline');
  const btnModeOnline = document.getElementById('btnModeOnline');
  const panelOnlineSetup = document.getElementById('panelOnlineSetup');
  const tabHost = document.getElementById('tabHost');
  const tabJoin = document.getElementById('tabJoin');
  const viewHostLobby = document.getElementById('viewHostLobby');
  const viewJoinLobby = document.getElementById('viewJoinLobby');
  const hostRoomCodeDisplay = document.getElementById('hostRoomCodeDisplay');
  const btnCopyRoomCode = document.getElementById('btnCopyRoomCode');
  const hostQrCode = document.getElementById('hostQrCode');
  const btnCopyJoinLink = document.getElementById('btnCopyJoinLink');
  const hostConnectedCount = document.getElementById('hostConnectedCount');
  const hostConnectedPeersList = document.getElementById('hostConnectedPeersList');
  const inputJoinRoomCode = document.getElementById('inputJoinRoomCode');
  const btnConnectToHost = document.getElementById('btnConnectToHost');
  const joinStatusBox = document.getElementById('joinStatusBox');
  const joinStatusText = document.getElementById('joinStatusText');
  const joinPlayerSelectSection = document.getElementById('joinPlayerSelectSection');
  const selectJoinPlayer = document.getElementById('selectJoinPlayer');
  const btnConfirmJoinPlayer = document.getElementById('btnConfirmJoinPlayer');
  const setupFormsContainer = document.getElementById('setupFormsContainer');
  const inputJoinPlayerName = document.getElementById('inputJoinPlayerName');
  const clientWaitingLobby = document.getElementById('clientWaitingLobby');
  const clientAssignedPlayerBadge = document.getElementById('clientAssignedPlayerBadge');
  const clientHostNameText = document.getElementById('clientHostNameText');
  const clientLobbyPlayersList = document.getElementById('clientLobbyPlayersList');
  const gamePresenceContainer = document.getElementById('gamePresenceContainer');
  const gameOnlinePresenceList = document.getElementById('gameOnlinePresenceList');

  // In-Game Turn and Network Status Banners
  const turnStatusBanner = document.getElementById('turnStatusBanner');
  const turnStatusBannerIcon = document.getElementById('turnStatusBannerIcon');
  const turnStatusBannerText = document.getElementById('turnStatusBannerText');
  const gameNetworkStatusBar = document.getElementById('gameNetworkStatusBar');
  const gameNetworkStatusDot = document.getElementById('gameNetworkStatusDot');
  const gameNetworkStatusText = document.getElementById('gameNetworkStatusText');
  const gameMyPlayerBadge = document.getElementById('gameMyPlayerBadge');
  const gameMyPlayerName = document.getElementById('gameMyPlayerName');

  // ATM & Electronic Banking Elements
  let activeFilterTab = 'all'; // 'all' | 'mine' | 'bank' | 'opponents'
  let propertySearchQuery = '';

  const activeAtmBigCash = document.getElementById('activeAtmBigCash');
  const activeAtmBigDebt = document.getElementById('activeAtmBigDebt');
  const activeAtmNetWorth = document.getElementById('activeAtmNetWorth');
  const activeAtmCardHolder = document.getElementById('activeAtmCardHolder');
  const activeAtmPropertiesCount = document.getElementById('activeAtmPropertiesCount');
  const btnPassGoAction = document.getElementById('btnPassGoAction');
  const btnAtmDeposit = document.getElementById('btnAtmDeposit');
  const btnAtmWithdraw = document.getElementById('btnAtmWithdraw');
  const btnAtmTransfer = document.getElementById('btnAtmTransfer');
  const btnAtmLoanAction = document.getElementById('btnAtmLoanAction');
  const btnDrawCardAction = document.getElementById('btnDrawCardAction');
  const propertiesMarketGrid = document.getElementById('propertiesMarketGrid');
  const searchPropertiesInput = document.getElementById('searchPropertiesInput');
  const filterAllProperties = document.getElementById('filterAllProperties');
  const filterMyProperties = document.getElementById('filterMyProperties');
  const filterBankProperties = document.getElementById('filterBankProperties');
  const filterOpponentProperties = document.getElementById('filterOpponentProperties');

  // ATM Modals DOM
  const modalAtmDeposit = document.getElementById('modalAtmDeposit');
  const inputDepositAmount = document.getElementById('inputDepositAmount');
  const btnConfirmDeposit = document.getElementById('btnConfirmDeposit');
  const btnCancelDeposit = document.getElementById('btnCancelDeposit');

  const modalAtmWithdraw = document.getElementById('modalAtmWithdraw');
  const inputWithdrawAmount = document.getElementById('inputWithdrawAmount');
  const btnConfirmWithdraw = document.getElementById('btnConfirmWithdraw');
  const btnCancelWithdraw = document.getElementById('btnCancelWithdraw');

  const modalAtmTransfer = document.getElementById('modalAtmTransfer');
  const selectTransferTarget = document.getElementById('selectTransferTarget');
  const inputTransferAmount = document.getElementById('inputTransferAmount');
  const btnConfirmTransfer = document.getElementById('btnConfirmTransfer');
  const btnCancelTransfer = document.getElementById('btnCancelTransfer');

  let activeManageTile = null;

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
  let gameLogs = [];
  const btnOpenGameLog = document.getElementById('btnOpenGameLog');
  const modalGameLog = document.getElementById('modalGameLog');
  const btnCloseGameLog = document.getElementById('btnCloseGameLog');
  const btnCloseGameLogFooter = document.getElementById('btnCloseGameLogFooter');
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

  const btnBuyHotel = document.getElementById('btnBuyHotel');
  const btnBuyHotelSubtitle = document.getElementById('btnBuyHotelSubtitle');
  const buyHotelBadge = document.getElementById('buyHotelBadge');
  const modalBuyHotel = document.getElementById('modalBuyHotel');
  const buyHotelPlayerBadge = document.getElementById('buyHotelPlayerBadge');
  const buyHotelPlayerCash = document.getElementById('buyHotelPlayerCash');
  const eligibleHotelGroupsContainer = document.getElementById('eligibleHotelGroupsContainer');
  const btnCloseBuyHotel = document.getElementById('btnCloseBuyHotel');
  const modalConfirmHotel = document.getElementById('modalConfirmHotel');
  const confirmHotelQuestion = document.getElementById('confirmHotelQuestion');
  const btnConfirmHotelYes = document.getElementById('btnConfirmHotelYes');
  const btnConfirmHotelNo = document.getElementById('btnConfirmHotelNo');

  let pendingHotelTileId = null;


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
  const loanModalTitle = document.getElementById('loanModalTitle');
  const loanModalDesc = document.getElementById('loanModalDesc');
  const loanTakeSection = document.getElementById('loanTakeSection');
  const inputLoanAmount = document.getElementById('inputLoanAmount');
  const loanWarningMsg = document.getElementById('loanWarningMsg');
  const loanWarningText = document.getElementById('loanWarningText');
  const quickLoanChipsContainer = document.getElementById('quickLoanChipsContainer');
  const btnConfirmLoan = document.getElementById('btnConfirmLoan');
  const btnCancelLoan = document.getElementById('btnCancelLoan');
  const loanRepaySection = document.getElementById('loanRepaySection');
  const loanRepayDebtAmount = document.getElementById('loanRepayDebtAmount');
  const loanRepayCashAmount = document.getElementById('loanRepayCashAmount');
  const btnRepayEntireLoan = document.getElementById('btnRepayEntireLoan');
  const btnRepayEntireLoanText = document.getElementById('btnRepayEntireLoanText');
  const loanRepayHint = document.getElementById('loanRepayHint');
  const btnCloseRepayModal = document.getElementById('btnCloseRepayModal');

  const modalCardEvent = document.getElementById('modalCardEvent');
  const cardEventBadge = document.getElementById('cardEventBadge');
  const cardEventCategory = document.getElementById('cardEventCategory');
  const cardEventTitle = document.getElementById('cardEventTitle');
  const cardEventDesc = document.getElementById('cardEventDesc');
  const btnCloseCardModal = document.getElementById('btnCloseCardModal');

  // Fortune Wheel Elements (گردونه شانس)
  const modalChanceWheel = document.getElementById('modalChanceWheel');
  const btnCloseChanceWheel = document.getElementById('btnCloseChanceWheel');
  const chanceWheelSubtitle = document.getElementById('chanceWheelSubtitle');
  const chanceWheelTitle = document.getElementById('chanceWheelTitle');
  const chanceWheelPrompt = document.getElementById('chanceWheelPrompt');
  const wheelPointer = document.getElementById('wheelPointer');
  const chanceWheelCanvas = document.getElementById('chanceWheelCanvas');
  const wheelCenterHub = document.getElementById('wheelCenterHub');
  const wheelConfettiCanvas = document.getElementById('wheelConfettiCanvas');
  const chanceWheelResultBox = document.getElementById('chanceWheelResultBox');
  const chanceResultBadge = document.getElementById('chanceResultBadge');
  const chanceResultCategory = document.getElementById('chanceResultCategory');
  const chanceResultTitle = document.getElementById('chanceResultTitle');
  const chanceResultDesc = document.getElementById('chanceResultDesc');
  const btnClaimChanceResult = document.getElementById('btnClaimChanceResult');
  const chanceWheelActionArea = document.getElementById('chanceWheelActionArea');
  const btnSpinWheel = document.getElementById('btnSpinWheel');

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

  // Safe clipboard copy function supporting HTTPS, HTTP, and file://
  function copyTextToClipboard(text) {
    if (!text) return false;
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        navigator.clipboard.writeText(text);
        copied = true;
      } catch (err) {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '0';
        textArea.setAttribute('readonly', '');
        document.body.appendChild(textArea);
        textArea.select();
        textArea.setSelectionRange(0, 99999);
        copied = document.execCommand('copy');
        document.body.removeChild(textArea);
      } catch (err) {
        console.warn('Fallback copy error:', err);
      }
    }
    return copied;
  }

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
    row.className = highlight ? 'text-amber-400 font-bold border-r-2 border-amber-400 pr-2 py-1 bg-amber-500/10 rounded-r' : 'text-slate-300 py-1';
    row.innerHTML = `<span class="text-slate-500 text-[10px] ml-1.5 font-mono">[${time}]</span> ${message}`;
    if (gameLogList) gameLogList.insertBefore(row, gameLogList.firstChild);
    gameLogs.push({ time, message, highlight });
    if (gameLogs.length > 60) gameLogs.shift();
  }

  function renderLogs() {
    if (!gameLogList) return;
    gameLogList.innerHTML = '';
    if (!gameLogs || gameLogs.length === 0) {
      gameLogList.innerHTML = '<div class="text-slate-500 text-center py-6">پایانه خودپرداز آماده است. تراکنش‌ها ثبت خواهند شد.</div>';
      return;
    }
    [...gameLogs].reverse().forEach(log => {
      const row = document.createElement('div');
      row.className = log.highlight ? 'text-amber-400 font-bold border-r-2 border-amber-400 pr-2 py-1 bg-amber-500/10 rounded-r' : 'text-slate-300 py-1';
      row.innerHTML = `<span class="text-slate-500 text-[10px] ml-1.5 font-mono">[${log.time}]</span> ${log.message}`;
      gameLogList.appendChild(row);
    });
  }

  // Activity Log Modal Controls
  if (btnOpenGameLog && modalGameLog) {
    btnOpenGameLog.addEventListener('click', () => {
      renderLogs();
      modalGameLog.classList.remove('hidden');
    });
  }
  if (btnCloseGameLog && modalGameLog) {
    btnCloseGameLog.addEventListener('click', () => {
      modalGameLog.classList.add('hidden');
    });
  }
  if (btnCloseGameLogFooter && modalGameLog) {
    btnCloseGameLogFooter.addEventListener('click', () => {
      modalGameLog.classList.add('hidden');
    });
  }
  if (modalGameLog) {
    modalGameLog.addEventListener('click', (e) => {
      if (e.target === modalGameLog) modalGameLog.classList.add('hidden');
    });
  }

  // Current active player object
  function getActivePlayer() {
    const id = turnOrder[currentTurnIndex];
    return players.find(p => p.id === id) || players[0];
  }

  // ----------------------------------------------------
  // SETUP SCREEN RENDERING
  // ----------------------------------------------------

  // 1. Render Property Prices Column (تنظیم قیمت زمین، قیمت هر خانه، و قیمت هتل)
  function renderPropertyPrices() {
    propertyPricesList.innerHTML = '';
    const properties = gameTiles.filter(t => t.type === 'property');

    properties.forEach(prop => {
      const row = document.createElement('div');
      row.className = 'flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition shadow-sm';

      row.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-[200px]">
          <div class="w-4 h-10 rounded shadow-sm" style="background-color: ${prop.color};"></div>
          <div>
            <div class="font-bold text-sm text-slate-200">${prop.faName} (${prop.name})</div>
            <div class="text-[11px] text-slate-400">کاشی ${prop.id} • <span class="font-semibold text-amber-300">${prop.groupName || ""}</span></div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1 max-w-xl">
          <!-- قیمت زمین -->
          <div class="relative">
            <span class="text-[10px] text-slate-400 font-bold block mb-1">🏛️ قیمت زمین:</span>
            <div class="relative">
              <input type="number" data-prop-id="${prop.id}" value="${prop.defaultPrice}" min="20000" max="450000" step="5000"
                class="prop-price-input w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-emerald-400 font-bold text-xs text-left dir-ltr pl-6 focus:outline-none focus:border-emerald-500"
                title="قیمت زمین باید بین ۲۰,۰۰۰$ تا ۴۵۰,۰۰۰$ باشد">
              <span class="absolute left-2 top-1.5 text-slate-500 font-semibold text-xs">$</span>
            </div>
          </div>

          <!-- قیمت هر خانه -->
          <div class="relative">
            <span class="text-[10px] text-slate-400 font-bold block mb-1">🏠 قیمت هر خانه:</span>
            <div class="relative">
              <input type="number" data-prop-id="${prop.id}" data-group-id="${prop.groupId}" value="${prop.housePrice || 50000}" min="1000" step="5000"
                class="prop-house-input w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-amber-300 font-bold text-xs text-left dir-ltr pl-6 focus:outline-none focus:border-amber-500"
                title="تغییر قیمت خانه برای تمام زمین‌های این مجموعه">
              <span class="absolute left-2 top-1.5 text-slate-500 font-semibold text-xs">$</span>
            </div>
          </div>

          <!-- قیمت هتل -->
          <div class="relative">
            <span class="text-[10px] text-slate-400 font-bold block mb-1">🏨 قیمت هتل:</span>
            <div class="relative">
              <input type="number" data-prop-id="${prop.id}" data-group-id="${prop.groupId}" value="${prop.hotelPrice || 100000}" min="1000" step="5000"
                class="prop-hotel-input w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-rose-400 font-bold text-xs text-left dir-ltr pl-6 focus:outline-none focus:border-rose-500"
                title="تغییر قیمت هتل برای تمام زمین‌های این مجموعه">
              <span class="absolute left-2 top-1.5 text-slate-500 font-semibold text-xs">$</span>
            </div>
          </div>
        </div>
      `;

      propertyPricesList.appendChild(row);
    });

    // Listen for land price changes
    propertyPricesList.querySelectorAll('.prop-price-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const id = parseInt(e.target.dataset.propId, 10);
        const rawVal = parseInt(e.target.value, 10);
        const newPrice = Math.min(450000, Math.max(20000, isNaN(rawVal) ? 20000 : rawVal));
        e.target.value = newPrice;
        const tile = gameTiles.find(t => t.id === id);
        if (tile) tile.defaultPrice = newPrice;
      });
    });

    // Listen for house price changes with automatic synchronization across the color group
    propertyPricesList.querySelectorAll('.prop-house-input').forEach(input => {
      const syncGroupHousePrice = (e) => {
        const gid = e.target.dataset.groupId;
        const newPrice = Math.max(1000, parseInt(e.target.value, 10) || 1000);
        gameTiles.forEach(t => {
          if (t.groupId === gid) t.housePrice = newPrice;
        });
        propertyPricesList.querySelectorAll(`.prop-house-input[data-group-id="${gid}"]`).forEach(inp => {
          if (inp !== e.target) inp.value = newPrice;
        });
      };
      input.addEventListener('input', syncGroupHousePrice);
      input.addEventListener('change', syncGroupHousePrice);
    });

    // Listen for hotel price changes with automatic synchronization across the color group
    propertyPricesList.querySelectorAll('.prop-hotel-input').forEach(input => {
      const syncGroupHotelPrice = (e) => {
        const gid = e.target.dataset.groupId;
        const newPrice = Math.max(1000, parseInt(e.target.value, 10) || 1000);
        gameTiles.forEach(t => {
          if (t.groupId === gid) t.hotelPrice = newPrice;
        });
        propertyPricesList.querySelectorAll(`.prop-hotel-input[data-group-id="${gid}"]`).forEach(inp => {
          if (inp !== e.target) inp.value = newPrice;
        });
      };
      input.addEventListener('input', syncGroupHotelPrice);
      input.addEventListener('change', syncGroupHotelPrice);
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
  function startTheGame() {
    // Read starting cash
    startingCash = Math.max(10000, parseInt(inputStartingCash.value, 10) || 1000000);

    // Enforce property price range: $20,000 to $450,000
    gameTiles.forEach(t => {
      if (t.type === 'property') {
        t.defaultPrice = Math.min(450000, Math.max(20000, t.defaultPrice || 20000));
      }
    });

    // Initialize all players with starting cash and reset state
    players.forEach(p => {
      p.cash = startingCash;
      p.debt = 0;
      p.playerDebts = {};
      p.position = 0;
      p.properties = [];
      p.inJail = false;
      p.jailCards = 0;
      p.jailTurns = 0;
    });

    // Start turn with first player in order
    currentTurnIndex = 0;
    gameStarted = true;
    diceRolled = false;

    if (networkMode === 'host') {
      myPlayerId = Number(myPlayerId || turnOrder[0] || 1);
      try {
        sessionStorage.setItem('venture_my_player_id', String(myPlayerId));
        localStorage.setItem('venture_my_player_id', String(myPlayerId));
      } catch(e){}
    } else if (networkMode === 'offline') {
      myPlayerId = null;
      try {
        sessionStorage.removeItem('venture_my_player_id');
        localStorage.removeItem('venture_my_player_id');
      } catch(e){}
    }

    // Transition view
    setupView.classList.add('hidden');
    gameView.classList.remove('hidden');

    // Play welcome sound
    window.gameAudio.playCashChime();

    // Reset all tile houses and mortgages for new game
    gameTiles.forEach(t => {
      if (t.type === 'property') {
        t.houses = 0;
        t.hasHotel = false;
        t.isMortgaged = false;
        delete t.mortgagedAmount;
      }
    });

    // Render ATM game state
    updateActivePlayerDisplay();

    addGameLog(`🎮 بازی جدید Venture آغاز شد با سرمایه اولیه ${formatMoney(startingCash)}!`, true);
    addGameLog(`🎲 نوبت اول متعلق به ${getActivePlayer().name} است.`);

    if (networkMode === 'host') {
      const startMsg = {
        type: 'GAME_START',
        state: getFullGameState()
      };
      clientConnections.forEach(conn => {
        if (conn && conn.open) {
          try { conn.send(startMsg); } catch(e){ console.warn('Send start error:', e); }
        }
      });
      broadcastGameState({ type: 'GAME_STARTED' });
    }
    updateGamePresenceBar();
    updateTurnControlsUI();
  }

  btnApplyAndStart.addEventListener('click', startTheGame);
  if (btnStartGameFromLobby) {
    btnStartGameFromLobby.addEventListener('click', startTheGame);
  }

  // Render clickable hotspots on board tiles
  function renderBoardHotspots() {}

  // ----------------------------------------------------
  // ATM CALCULATIONS & STATE UPDATES
  // ----------------------------------------------------
  function calculateNetWorth(player) {
    if (!player) return 0;
    let total = player.cash;
    player.properties.forEach(tileId => {
      const tile = gameTiles.find(t => t.id === tileId);
      if (tile) {
        if (tile.isMortgaged) {
          total += Math.round(tile.defaultPrice * 0.4);
        } else {
          total += tile.defaultPrice;
        }
        if (tile.hasHotel) {
          total += (tile.hotelPrice || 250000);
        } else if (tile.houses > 0) {
          total += tile.houses * (tile.housePrice || 50000);
        }
      }
    });
    total -= (player.debt || 0);
    return Math.max(0, total);
  }

  function setDevicePlayerIdentity(playerId) {
    const p = players.find(x => Number(x.id) === Number(playerId));
    if (!p) return;
    myPlayerId = Number(playerId);
    try {
      sessionStorage.setItem('venture_my_player_id', String(myPlayerId));
      localStorage.setItem('venture_my_player_id', String(myPlayerId));
    } catch(e){}
    showToast(`این دستگاه با موفقیت با حساب «${p.name}» هماهنگ شد!`, '📱');
    updateActivePlayerDisplay();
    updateTurnControlsUI();
  }

  function switchActivePlayer(playerId) {
    if (networkMode !== 'offline' && !isMyTurnToAct()) {
      showToast('فقط بازیکنی که نوبتش است می‌تواند نوبت را به نفر بعد تحویل دهد.', '⏳');
      return;
    }
    const targetId = Number(playerId);
    const targetIndex = turnOrder.map(Number).indexOf(targetId);
    if (targetIndex !== -1) {
      if (currentTurnIndex === targetIndex) return;

      const prevActive = getActivePlayer();
      currentTurnIndex = targetIndex;
      diceRolled = false;
      const newActive = getActivePlayer();

      window.gameAudio.playCashChime();
      showToast(`نوبت به «${newActive.name}» تحویل داده شد.`, '⏭️');
      addGameLog(`⏭️ نوبت بازی از ${prevActive.name} به ${newActive.name} تحویل داده شد.`, true);

      updateActivePlayerDisplay();

      if (networkMode === 'host') {
        broadcastGameState({ type: 'SWITCH_PLAYER', targetPlayerId: targetId });
      } else if (networkMode === 'client') {
        sendClientAction('SWITCH_PLAYER', { targetPlayerId: targetId });
      }
    }
  }

  function updateActivePlayerDisplay() {
    const player = getActivePlayer();
    if (!player) return;

    // Apply active player color to top header
    turnHeader.style.backgroundColor = player.color;
    activePlayerAvatar.style.backgroundColor = player.color;
    activePlayerName.textContent = player.name;
    activePlayerCash.textContent = formatMoney(player.cash);

    const totalOwedToOthers = Object.values(player.playerDebts || {}).reduce((sum, v) => sum + (v > 0 ? v : 0), 0);
    if (totalOwedToOthers > 0) {
      activePlayerDebt.innerHTML = `${formatMoney(player.debt)} <span class="text-[11px] text-amber-300 font-bold block">(+${formatMoney(totalOwedToOthers)} به رقبا)</span>`;
    } else {
      activePlayerDebt.textContent = formatMoney(player.debt);
    }

    // Adjust loan / debt repayment button in header
    if (btnManualLoan) {
      if (player.debt > 0) {
        btnManualLoan.innerHTML = '<span>💳</span><span>تسویه بدهی وام</span>';
        btnManualLoan.className = 'py-1 px-2.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-300 active:scale-95 cursor-pointer';
        btnManualLoan.title = `دارای وام فعال: ${formatMoney(player.debt)} (کلیک جهت تسویه)`;
      } else {
        btnManualLoan.innerHTML = '<span>💳</span><span>دریافت وام</span>';
        btnManualLoan.className = 'py-1 px-2.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 active:scale-95 cursor-pointer';
        btnManualLoan.title = 'دریافت وام بانکی';
      }
    }

    // Jail card indicator
    if (player.jailCards > 0) {
      jailCardIndicator.classList.remove('hidden');
      jailCardIndicator.textContent = `📜 ${player.jailCards} کارت آزادی`;
    } else {
      jailCardIndicator.classList.add('hidden');
    }

    // ATM Smart Card Elements
    if (activeAtmBigCash) activeAtmBigCash.textContent = formatMoney(player.cash);
    if (activeAtmBigDebt) {
      activeAtmBigDebt.textContent = formatMoney(player.debt);
      activeAtmBigDebt.className = `font-bold font-mono dir-ltr ${player.debt > 0 ? 'text-rose-400' : 'text-slate-400'}`;
    }
    if (activeAtmNetWorth) activeAtmNetWorth.textContent = formatMoney(calculateNetWorth(player));
    if (activeAtmCardHolder) activeAtmCardHolder.textContent = player.name;
    if (activeAtmPropertiesCount) {
      let housesCount = 0;
      let hotelsCount = 0;
      player.properties.forEach(id => {
        const t = gameTiles.find(x => x.id === id);
        if (t) {
          if (t.hasHotel) hotelsCount++;
          else if (t.houses > 0) housesCount += t.houses;
        }
      });
      activeAtmPropertiesCount.textContent = `${player.properties.length} ملک | ${housesCount} خانه | ${hotelsCount} هتل`;
    }

    // Status Banner
    if (turnStatusBannerText) {
      turnStatusBannerText.innerHTML = `کارت بانکی <strong>${player.name}</strong> در خودپرداز فعال است. عملیات بانکی مورد نظر خود را انتخاب کنید.`;
    }

    // Update building buttons (houses & hotels)
    updateBuyHousesButton(player);
    updateBuyHotelButton(player);

    // Render accounts carousel and properties marketplace
    renderMiniPlayers();
    renderPropertiesMarket();
    updateTurnControlsUI();
  }

  // Render mini players overview / ATM cards
  function renderMiniPlayers() {
    if (!miniPlayersList) return;
    miniPlayersList.innerHTML = '';
    const activePlayer = getActivePlayer();
    const canPassTurn = isMyTurnToAct();
    const resolvedMyId = myPlayerId !== null && myPlayerId !== undefined ? Number(myPlayerId) : (networkMode === 'host' ? Number(turnOrder[0] || 1) : null);

    players.forEach(p => {
      const isActive = Number(p.id) === Number(activePlayer.id);
      const isMe = (networkMode !== 'offline' && resolvedMyId !== null && Number(p.id) === resolvedMyId);
      const card = document.createElement('div');

      let borderClass = 'bg-slate-900/80 border-slate-700/80 text-slate-300';
      let cursorClass = 'cursor-pointer';

      if (isActive) {
        borderClass = 'active bg-slate-800 border-2 border-emerald-400 shadow-lg shadow-emerald-500/20';
        cursorClass = canPassTurn ? 'cursor-default ring-1 ring-emerald-400/50' : 'cursor-pointer ring-2 ring-amber-400 hover:scale-[1.02]';
      } else if (networkMode !== 'offline') {
        if (canPassTurn) {
          borderClass = 'bg-slate-900/90 border-indigo-500/50 hover:border-amber-400 hover:bg-slate-800 text-slate-200';
          cursorClass = 'cursor-pointer hover:scale-[1.02] shadow-sm';
        } else {
          borderClass = 'bg-slate-950/70 border-slate-800/80 text-slate-500 opacity-60';
          cursorClass = 'cursor-pointer';
        }
      } else {
        borderClass = 'bg-slate-900/80 border-slate-700/80 hover:bg-slate-800/80 text-slate-300';
        cursorClass = 'cursor-pointer';
      }

      card.className = `mini-account-pill shrink-0 p-2 sm:p-2.5 rounded-xl border text-xs select-none transition-all flex items-center gap-2.5 ${borderClass} ${cursorClass}`;
      card.style.color = p.color;

      let subBadge = '';
      if (isActive) {
        if (canPassTurn) {
          subBadge = '<span class="text-[9px] bg-emerald-500 text-slate-950 font-black px-1.5 py-0.5 rounded-full">🎲 نوبت فعال</span>';
        } else {
          subBadge = '<span class="text-[9px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded-full cursor-pointer animate-pulse" title="اگر شما این بازیکن هستید کلیک کنید تا قفل باز شود">کلیک جهت فعال‌سازی حساب 👈</span>';
        }
      } else if (networkMode !== 'offline' && canPassTurn) {
        subBadge = '<span class="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold px-1.5 py-0.5 rounded-full animate-pulse">کلیک جهت تحویل نوبت ⏭️</span>';
      }

      let youBadge = isMe ? '<span class="text-[9px] bg-indigo-600 text-white font-bold px-1 rounded ml-1">شما</span>' : '';

      card.innerHTML = `
        <div class="w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-xs shadow-inner" style="background-color: ${p.color};">
          ${p.id}
        </div>
        <div class="text-right">
          <div class="font-black text-white text-xs flex items-center gap-1">
            <span>${p.name}</span>
            ${youBadge}
            ${subBadge}
          </div>
          <div class="font-mono font-bold text-emerald-400 text-xs dir-ltr">${formatMoney(p.cash)}</div>
          ${p.debt > 0 ? `<div class="text-[10px] text-rose-400 font-bold dir-ltr">وام: -${formatMoney(p.debt)}</div>` : ''}
        </div>
      `;

      card.addEventListener('click', () => {
        if (isActive) {
          if (!canPassTurn) {
            setDevicePlayerIdentity(p.id);
          }
          return;
        }

        if (networkMode !== 'offline' && !isMyTurnToAct()) {
          showToast(`نوبت «${activePlayer.name}» است. فقط ایشان می‌توانند نوبت را به نفر بعد تحویل دهند. (اگر شما ${activePlayer.name} هستید روی کارت ایشان کلیک کنید)`, '⏳');
          return;
        }

        switchActivePlayer(p.id);
      });

      miniPlayersList.appendChild(card);
    });

    if (allPlayersCount) {
      allPlayersCount.textContent = `${players.length} حساب فعال`;
    }
  }

  // Safe no-op helpers for backwards compatibility
  function renderBoardHotspots() {}
  function renderBoardTokens() {}
  function renderBoardOwnerMarkers() {}
  function renderBoardHouses() {}
  function highlightTile() {}
  function renderDiceFaces() {}
  function rollDice() {}

  // ----------------------------------------------------
  // PROPERTIES MARKETPLACE & REGISTRY
  // ----------------------------------------------------
  function renderPropertiesMarket() {
    if (!propertiesMarketGrid) return;
    propertiesMarketGrid.innerHTML = '';
    const player = getActivePlayer();
    if (!player) return;

    // Filter 22 property tiles
    const propertyTiles = gameTiles.filter(t => t.type === 'property');

    const filtered = propertyTiles.filter(t => {
      const owner = players.find(p => p.properties.includes(t.id));

      // Tab filter
      if (activeFilterTab === 'mine' && (!owner || owner.id !== player.id)) return false;
      if (activeFilterTab === 'bank' && owner) return false;
      if (activeFilterTab === 'opponents' && (!owner || owner.id === player.id)) return false;

      // Search query filter
      if (propertySearchQuery) {
        const matchFa = (t.faName || '').toLowerCase().includes(propertySearchQuery);
        const matchEn = (t.name || '').toLowerCase().includes(propertySearchQuery);
        if (!matchFa && !matchEn) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      propertiesMarketGrid.innerHTML = `
        <div class="col-span-full py-8 text-center text-slate-500 text-xs">
          هیچ ملکی با این مشخصات یافت نشد.
        </div>
      `;
      return;
    }

    filtered.forEach(tile => {
      const owner = players.find(p => p.properties.includes(tile.id));
      const isMine = owner && owner.id === player.id;
      const isBank = !owner;
      const isOpponent = owner && owner.id !== player.id;
      const rentAmount = calculateRent(tile, player);

      const card = document.createElement('div');
      card.className = `property-market-card p-3 flex flex-col justify-between gap-2.5 ${isMine ? 'owned-by-me' : ''} ${tile.isMortgaged ? 'is-mortgaged' : ''}`;

      // Status badges
      let statusBadgeHtml = '';
      if (isBank) {
        statusBadgeHtml = `<span class="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold">آزاد (بانک)</span>`;
      } else if (isMine) {
        statusBadgeHtml = `<span class="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">ملک شما ${tile.isMortgaged ? '(🔒 رهن)' : ''}</span>`;
      } else {
        statusBadgeHtml = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold" style="background-color: ${owner.color}25; color: ${owner.color}; border: 1px solid ${owner.color}50;">مالک: ${owner.name} ${tile.isMortgaged ? '(🔒 رهن)' : ''}</span>`;
      }

      // Buildings badge
      let buildingsHtml = '';
      if (tile.hasHotel) {
        buildingsHtml = `<span class="text-amber-400 font-bold text-[10px]">🏨 دارای هتل</span>`;
      } else if (tile.houses > 0) {
        buildingsHtml = `<span class="text-emerald-400 font-bold text-[10px]">🏠 ${tile.houses} خانه</span>`;
      } else {
        buildingsHtml = `<span class="text-slate-500 text-[10px]">بدون خانه</span>`;
      }

      card.innerHTML = `
        <div>
          <!-- Color Bar -->
          <div class="w-full h-2 rounded-full mb-2" style="background-color: ${tile.color};"></div>
          <div class="flex items-start justify-between gap-1 mb-1">
            <div>
              <div class="font-black text-sm text-white">${tile.faName}</div>
              <div class="text-[10px] text-slate-400 font-mono">${tile.name}</div>
            </div>
            <div>${statusBadgeHtml}</div>
          </div>

          <div class="bg-slate-950/70 p-2 rounded-lg border border-slate-800/80 my-2 text-[11px] space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-400">قیمت خرید:</span>
              <span class="font-bold text-white dir-ltr">${formatMoney(tile.defaultPrice)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-400">کرایه اقامت:</span>
              <span class="font-bold text-amber-300 dir-ltr">${formatMoney(rentAmount)}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-400">وضعیت ساخت:</span>
              <span>${buildingsHtml}</span>
            </div>
          </div>
        </div>

        <!-- Action Button for Tile -->
        <div class="pt-1">
          ${isBank ? `
            <button type="button" class="btn-card-action-buy w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer">
              <span>🛍️</span>
              <span>خرید زمین (${formatMoney(tile.defaultPrice)})</span>
            </button>
          ` : isMine ? `
            <button type="button" class="btn-card-action-manage w-full py-2 px-3 rounded-xl bg-purple-600/80 hover:bg-purple-600 text-white font-bold text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer">
              <span>⚙️</span>
              <span>مدیریت ملک (رهن / فروش)</span>
            </button>
          ` : `
            <button type="button" class="btn-card-action-rent w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer">
              <span>💸</span>
              <span>پرداخت کرایه به ${owner.name} (${formatMoney(rentAmount)})</span>
            </button>
          `}
        </div>
      `;

      // Event listener for actions
      const btnBuy = card.querySelector('.btn-card-action-buy');
      if (btnBuy) {
        btnBuy.addEventListener('click', () => {
          openLandPurchaseModal(tile);
        });
      }

      const btnManage = card.querySelector('.btn-card-action-manage');
      if (btnManage) {
        btnManage.addEventListener('click', () => {
          openPropertyManageModal(tile);
        });
      }

      const btnRent = card.querySelector('.btn-card-action-rent');
      if (btnRent) {
        btnRent.addEventListener('click', () => {
          if (tile.isMortgaged) {
            showToast(`ملک ${tile.name} در رهن بانک است و کرایه‌ای ندارد.`, '🔒');
            return;
          }
          if (owner.position === 20) {
            showToast(`مالک این ملک (${owner.name}) در چک‌پوینت است و کرایه معاف می‌باشد! 🏁`, '🏁');
            return;
          }
          handleRentPayment(player, owner, tile);
        });
      }

      propertiesMarketGrid.appendChild(card);
    });
  }

  // Filter tabs logic
  function setFilterTab(tabName) {
    activeFilterTab = tabName;
    if (filterAllProperties) filterAllProperties.className = 'px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition active:scale-95 shrink-0';
    if (filterMyProperties) filterMyProperties.className = 'px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition active:scale-95 shrink-0';
    if (filterBankProperties) filterBankProperties.className = 'px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition active:scale-95 shrink-0';
    if (filterOpponentProperties) filterOpponentProperties.className = 'px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition active:scale-95 shrink-0';

    if (tabName === 'all' && filterAllProperties) filterAllProperties.className = 'px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black transition active:scale-95 shrink-0';
    if (tabName === 'mine' && filterMyProperties) filterMyProperties.className = 'px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black transition active:scale-95 shrink-0';
    if (tabName === 'bank' && filterBankProperties) filterBankProperties.className = 'px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-black transition active:scale-95 shrink-0';
    if (tabName === 'opponents' && filterOpponentProperties) filterOpponentProperties.className = 'px-3 py-1.5 rounded-xl bg-rose-500 text-white font-black transition active:scale-95 shrink-0';

    renderPropertiesMarket();
  }

  if (filterAllProperties) filterAllProperties.addEventListener('click', () => setFilterTab('all'));
  if (filterMyProperties) filterMyProperties.addEventListener('click', () => setFilterTab('mine'));
  if (filterBankProperties) filterBankProperties.addEventListener('click', () => setFilterTab('bank'));
  if (filterOpponentProperties) filterOpponentProperties.addEventListener('click', () => setFilterTab('opponents'));
  if (searchPropertiesInput) {
    searchPropertiesInput.addEventListener('input', (e) => {
      propertySearchQuery = e.target.value.toLowerCase().trim();
      renderPropertiesMarket();
    });
  }

  // ----------------------------------------------------
  // ATM ACTIONS: PASS GO, DEPOSIT, WITHDRAW, TRANSFER
  // ----------------------------------------------------
  if (btnPassGoAction) {
    btnPassGoAction.addEventListener('click', () => {
      const player = getActivePlayer();
      if (!player) return;
      handlePassGo(player);
      updateActivePlayerDisplay();
      if (networkMode === 'host') broadcastGameState();
      else if (networkMode === 'client') sendClientAction('PASS_GO', { playerId: player.id });
    });
  }

  // DEPOSIT
  function openAtmDepositModal() {
    if (inputDepositAmount) inputDepositAmount.value = 50000;
    if (modalAtmDeposit) modalAtmDeposit.classList.remove('hidden');
  }
  function closeAtmDepositModal() {
    if (modalAtmDeposit) modalAtmDeposit.classList.add('hidden');
  }
  if (btnAtmDeposit) btnAtmDeposit.addEventListener('click', openAtmDepositModal);
  if (btnCancelDeposit) btnCancelDeposit.addEventListener('click', closeAtmDepositModal);

  if (btnConfirmDeposit) {
    btnConfirmDeposit.addEventListener('click', () => {
      const player = getActivePlayer();
      if (!player) return;
      const amount = Math.max(0, parseInt(inputDepositAmount.value, 10) || 0);
      if (amount <= 0) {
        showToast('لطفاً مبلغ معتبری وارد کنید.', '⚠️');
        return;
      }
      closeAtmDepositModal();
      player.cash += amount;
      window.gameAudio.playCashChime();
      showToast(`مبلغ ${formatMoney(amount)} به حساب ${player.name} واریز شد.`, '💵');
      addGameLog(`💵 واریز به حساب: مبلغ ${formatMoney(amount)} نقداً به حساب ${player.name} واریز گردید.`);

      settlePlayerDebts(player);
      updateActivePlayerDisplay();

      if (networkMode === 'host') broadcastGameState();
      else if (networkMode === 'client') sendClientAction('ATM_DEPOSIT', { amount, playerId: player.id });
    });
  }

  // WITHDRAW
  function openAtmWithdrawModal() {
    if (inputWithdrawAmount) inputWithdrawAmount.value = 50000;
    if (modalAtmWithdraw) modalAtmWithdraw.classList.remove('hidden');
  }
  function closeAtmWithdrawModal() {
    if (modalAtmWithdraw) modalAtmWithdraw.classList.add('hidden');
  }
  if (btnAtmWithdraw) btnAtmWithdraw.addEventListener('click', openAtmWithdrawModal);
  if (btnCancelWithdraw) btnCancelWithdraw.addEventListener('click', closeAtmWithdrawModal);

  if (btnConfirmWithdraw) {
    btnConfirmWithdraw.addEventListener('click', () => {
      const player = getActivePlayer();
      if (!player) return;
      const amount = Math.max(0, parseInt(inputWithdrawAmount.value, 10) || 0);
      if (amount <= 0) {
        showToast('لطفاً مبلغ معتبری وارد کنید.', '⚠️');
        return;
      }

      if (player.cash < amount) {
        closeAtmWithdrawModal();
        window.gameAudio.playBuzzer();
        modalNoMoney.classList.remove('hidden');
        return;
      }

      closeAtmWithdrawModal();
      player.cash -= amount;
      window.gameAudio.playCashChime();
      showToast(`مبلغ ${formatMoney(amount)} از حساب ${player.name} به بانک پرداخت شد.`, '💸');
      addGameLog(`💸 پرداخت به بانک: مبلغ ${formatMoney(amount)} از موجودی ${player.name} کسر شد.`);

      updateActivePlayerDisplay();

      if (networkMode === 'host') broadcastGameState();
      else if (networkMode === 'client') sendClientAction('ATM_WITHDRAW', { amount, playerId: player.id });
    });
  }

  // P2P TRANSFER
  function openAtmTransferModal() {
    const player = getActivePlayer();
    if (!player) return;
    if (!selectTransferTarget) return;
    selectTransferTarget.innerHTML = '';
    const targets = players.filter(p => p.id !== player.id);
    if (targets.length === 0) {
      showToast('هیچ بازیکن دیگری برای انتقال وجه وجود ندارد!', '⚠️');
      return;
    }
    targets.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.name} (موجودی فعلی: ${formatMoney(t.cash)})`;
      selectTransferTarget.appendChild(opt);
    });
    if (inputTransferAmount) inputTransferAmount.value = 20000;
    if (modalAtmTransfer) modalAtmTransfer.classList.remove('hidden');
  }
  function closeAtmTransferModal() {
    if (modalAtmTransfer) modalAtmTransfer.classList.add('hidden');
  }
  if (btnAtmTransfer) btnAtmTransfer.addEventListener('click', openAtmTransferModal);
  if (btnCancelTransfer) btnCancelTransfer.addEventListener('click', closeAtmTransferModal);

  if (btnConfirmTransfer) {
    btnConfirmTransfer.addEventListener('click', () => {
      const player = getActivePlayer();
      if (!player) return;
      const targetId = parseInt(selectTransferTarget.value, 10);
      const target = players.find(p => p.id === targetId);
      if (!target) return;

      const amount = Math.max(0, parseInt(inputTransferAmount.value, 10) || 0);
      if (amount <= 0) {
        showToast('لطفاً مبلغ معتبری وارد کنید.', '⚠️');
        return;
      }

      if (player.cash < amount) {
        closeAtmTransferModal();
        window.gameAudio.playBuzzer();
        modalNoMoney.classList.remove('hidden');
        return;
      }

      closeAtmTransferModal();
      player.cash -= amount;
      target.cash += amount;
      window.gameAudio.playCashChime();
      showToast(`مبلغ ${formatMoney(amount)} با موفقیت به ${target.name} انتقال یافت.`, '💳');
      addGameLog(`💳 انتقال کارت‌به‌کارت: مبلغ ${formatMoney(amount)} از حساب ${player.name} به حساب ${target.name} واریز شد.`);

      settlePlayerDebts(target);
      updateActivePlayerDisplay();

      if (networkMode === 'host') broadcastGameState();
      else if (networkMode === 'client') sendClientAction('ATM_TRANSFER', { targetId, amount, playerId: player.id });
    });
  }

  // BANK LOAN ACTION
  if (btnAtmLoanAction) {
    btnAtmLoanAction.addEventListener('click', () => {
      if (btnManualLoan) btnManualLoan.click();
    });
  }

  // CHANCE & LUCK ACTION (گردونه شانس)
  if (btnDrawCardAction) {
    btnDrawCardAction.addEventListener('click', () => {
      const player = getActivePlayer();
      if (!player) return;
      if (networkMode !== 'offline' && !isMyTurnToAct()) {
        showToast('فقط در نوبت خود می‌توانید گردونه شانس را باز کنید.', '⏳');
        return;
      }
      openChanceWheelModal(player, Math.random() < 0.5 ? 'chance' : 'luck');
    });
  }

  // Quick chips listeners
  document.querySelectorAll('.quick-deposit-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      if (inputDepositAmount) inputDepositAmount.value = btn.dataset.amount;
    });
  });
  document.querySelectorAll('.quick-withdraw-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      if (inputWithdrawAmount) inputWithdrawAmount.value = btn.dataset.amount;
    });
  });
  document.querySelectorAll('.quick-transfer-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      if (inputTransferAmount) inputTransferAmount.value = btn.dataset.amount;
    });
  });


  // ----------------------------------------------------
  // AUTO-SETTLE PLAYER-TO-PLAYER DEBTS
  // Requirement:
  // "در اولین فرصت هر وقت ۲۰ هزار دلار داشت به صورت خودکار از حسابش ۲۰ هزار دلار کم میشه و به بازیکن شماره ۲ داده می‌شه"
  // ----------------------------------------------------
  function settlePlayerDebts(player) {
    if (!player || !player.playerDebts || player.cash <= 0) return;

    const creditorIds = Object.keys(player.playerDebts);
    for (const cIdStr of creditorIds) {
      if (player.cash <= 0) break;
      const creditorId = Number(cIdStr);
      const debtAmount = player.playerDebts[creditorId];
      if (!debtAmount || debtAmount <= 0) {
        delete player.playerDebts[creditorId];
        continue;
      }

      const creditor = players.find(p => p.id === creditorId);
      if (!creditor) {
        delete player.playerDebts[creditorId];
        continue;
      }

      const payAmount = Math.min(player.cash, debtAmount);
      player.cash -= payAmount;
      creditor.cash += payAmount;
      player.playerDebts[creditorId] -= payAmount;

      window.gameAudio.playCashChime();

      if (player.playerDebts[creditorId] === 0) {
        delete player.playerDebts[creditorId];
        addGameLog(`🤝 تسویه خودکار بدهی بین بازیکنان: مبلغ ${formatMoney(payAmount)} از موجودی ${player.name} کسر و به حساب ${creditor.name} واریز شد (بدهی کاملاً تسویه گردید).`, true);
        showToast(`بدهی ${formatMoney(payAmount)} به ${creditor.name} کاملاً تسویه شد!`, '🤝');
      } else {
        addGameLog(`🤝 پرداخت خودکار بخشی از بدهی بین بازیکنان: مبلغ ${formatMoney(payAmount)} از موجودی ${player.name} کسر و به ${creditor.name} پرداخت شد (باقیمانده بدهی: ${formatMoney(player.playerDebts[creditorId])}).`);
        showToast(`کسر خودکار ${formatMoney(payAmount)} بابت بدهی به ${creditor.name}`, '🤝');
      }

      // If creditor also had debts to other players, cascade settlement
      settlePlayerDebts(creditor);
    }
  }

  // Handle Passing GO (عبور از خط گو)
  function handlePassGo(player) {
    window.gameAudio.playGoPass();

    // Passing GO gives fixed 00,000 reward
    const goReward = 200000;

    // Requirement:
    // "وقتی که یه نفر به بانک ۵۰۰۰ دلار بدهی داره برای وام و از گو رد میشه ۵۰۰۰ دلار به خودش داده نمی‌شه و وامش با بانک تسویه شه فقط وامش با بانک تسویه میشه و خودشم هیچ پولی دریافت نمی‌کنه"
    if (player.debt > 0) {
      const repay = Math.min(goReward, player.debt);
      player.debt -= repay;
      const cashGain = goReward - repay;
      player.cash += cashGain;

      if (player.debt === 0) {
        addGameLog(`🎉 تسویه کامل بدهی وام بانک با پاداش GO: کل پاداش عبور از GO (${formatMoney(repay)}) مستقیماً توسط بانک بابت تسویه کامل وام ${player.name} کسر شد!${cashGain > 0 ? ` مازاد پاداش (${formatMoney(cashGain)}) به حساب بازیکن واریز گردید.` : ' (هیچ وجه نقدی به بازیکن پرداخت نشد)'}`, true);
        showToast(`پاداش عبور از GO وام بانک را تسویه کرد!`, '🎉');
      } else {
        addGameLog(`🏦 کسر پاداش عبور از GO بابت بدهی وام بانک: کل مبلغ ${formatMoney(repay)} پاداش GO مستقیماً توسط بانک کسر شد و بازیکن وجه نقدی دریافت نکرد. باقیمانده بدهی به بانک: ${formatMoney(player.debt)}`);
        showToast(`پاداش GO بابت بدهی وام بانک کسر شد (باقیمانده بدهی: ${formatMoney(player.debt)})`, '🏦');
      }
    } else {
      player.cash += goReward;
      addGameLog(`🏁 ${player.name} از خط شروع (GO) عبور کرد و ${formatMoney(goReward)} پاداش گرفت.`);
    }

    // Auto-settle debts to other players if cash was gained
    settlePlayerDebts(player);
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
        showToast(`شما در ملک خودتان (${tile.name}) هستید. می‌توانید قبل از پایان نوبت آن را رهن کنید یا بفروشید.`, '🏠');
      } else {
        // Owned by another player: Check Mortgage or Checkpoint or Pay Rent!
        if (tile.isMortgaged) {
          showToast(`ملک ${tile.name} متعلق به ${owner.name} است، اما در رهن بانک می‌باشد؛ بنابراین هیچ کرایه‌ای دریافت نمی‌شود.`, '🔒');
          addGameLog(`🔒 ملک ${tile.name} در رهن بانک است؛ ${player.name} کرایه‌ای به ${owner.name} پرداخت نکرد.`);
        } else if (owner.position === 20) {
          window.gameAudio.playCashChime();
          showToast(`مالک این ملک (${owner.name}) در ایستگاه چک‌پوینت است؛ کرایه پرداخت نمی‌شود! 🏁`, '🏁');
          addGameLog(`🏁 قانون چک‌پوینت: چون مالک (${owner.name}) روی خانه چک‌پوینت حضور دارد، ${player.name} از پرداخت هرگونه کرایه (زمین، خانه یا هتل) برای ملک "${tile.name}" معاف است!`, true);
        } else {
          handleRentPayment(player, owner, tile);
        }
      }
    }
    // 2. Chance Tile
    else if (tile.type === 'chance') {
      openChanceWheelModal(player, 'chance');
    }
    // 3. Luck Tile
    else if (tile.type === 'luck') {
      openChanceWheelModal(player, 'luck');
    }
    // 4. Go To Jail Tile
    else if (tile.type === 'gotojail') {
      handleGoToJail(player);
    }
    // 5. Checkpoint / Just Visiting
    else if (tile.type === 'checkpoint') {
      window.gameAudio.playCashChime();
      showToast(`🏁 به ایستگاه چک‌پوینت رسیدید! تا زمانی که اینجایید، رقیبان از پرداخت کرایه (زمین، خانه و هتل) به شما معاف هستند.`, '🏁');
      addGameLog(`🏁 ${player.name} وارد ایستگاه چک‌پوینت شد. تا زمان خروج از این خانه، هیچ بازیکنی برای اقامت در املاک او کرایه پرداخت نمی‌کند.`, true);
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
    player.position = 10; // Tile 10: Just Visiting / Jail cell
    player.inJail = true;
    player.jailTurns = 2; // 2 rounds penalty!
    diceRolled = true;
    if (btnRollDice) btnRollDice.disabled = true;
    btnEndTurn.disabled = false;
    showToast(`🚨 ${player.name} به زندان افتاد و تا ۲ دور نمی‌تواند بازی کند!`, '🚨');
    addGameLog(`🚨 ${player.name} به سلول زندان منتقل شد و برای ۲ دور از پرتاب تاس محروم است.`, true);
    renderBoardTokens();
    updateActivePlayerDisplay();

    if (networkMode === 'host') broadcastGameState();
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
    if (!player || !tile) return;
    if (player.properties.includes(tile.id)) return;

    player.cash -= tile.defaultPrice;
    player.properties.push(tile.id);

    window.gameAudio.playCashChime();
    showToast(`ملک ${tile.faName || tile.name} با مبلغ ${formatMoney(tile.defaultPrice)} خریداری شد!`, '🎉');
    addGameLog(`🏛️ ${player.name} ملک "${tile.faName || tile.name}" را به قیمت ${formatMoney(tile.defaultPrice)} خرید و ثبت کرد.`, true);

    renderBoardOwnerMarkers();
    updateActivePlayerDisplay();
    pendingPurchaseTile = null;

    if (networkMode === 'host') {
      broadcastGameState({ type: 'PROPERTY_BOUGHT', playerId: player.id, tileId: tile.id });
    } else if (networkMode === 'client') {
      sendClientAction('BUY_LAND', { tileId: tile.id, buyerId: player.id });
    }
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

    // If property had hotel or houses, refund 50% of cost and reset
    if (pendingSellTile.hasHotel) {
      const hotelRefund = Math.round((pendingSellTile.hotelPrice || 250000) * 0.5);
      player.cash += hotelRefund;
      pendingSellTile.hasHotel = false;
      pendingSellTile.houses = 0;
    } else if (pendingSellTile.houses > 0) {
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
  // 4. LOAN & DEBT REPAYMENT LOGIC (قانون تک‌وام: هیچ بازیکنی نمی‌تواند بیش از ۱ بار وام بگیرد مگر اینکه تمام بدهی قبلی را تسویه کند)
  // ----------------------------------------------------
  function renderQuickLoanChips(maxLoan) {
    if (!quickLoanChipsContainer) return;
    quickLoanChipsContainer.innerHTML = '';
    const ratios = [0.25, 0.50, 0.75, 1.0];
    ratios.forEach(r => {
      const val = Math.round(maxLoan * r);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'quick-loan-chip px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-semibold text-slate-300 transition cursor-pointer active:scale-95';
      chip.textContent = `${formatMoney(val)}${r === 1.0 ? ' (سقف)' : ''}`;
      chip.addEventListener('click', () => {
        inputLoanAmount.value = val;
        loanWarningMsg.classList.add('hidden');
      });
      quickLoanChipsContainer.appendChild(chip);
    });
  }

  function openLoanModal() {
    loanWarningMsg.classList.add('hidden');
    const player = getActivePlayer();
    if (!player) return;

    if (player.debt > 0) {
      // Repay Section (وام فعال دارد: نمی‌تواند وام جدید بگیرد!)
      if (loanModalTitle) loanModalTitle.textContent = 'تسویه بدهی وام بانکی';
      if (loanModalDesc) loanModalDesc.textContent = 'قانون بازی: تا تسویه کامل بدهی فعلی، امکان دریافت وام جدید وجود ندارد.';
      if (loanTakeSection) loanTakeSection.classList.add('hidden');
      if (loanRepaySection) loanRepaySection.classList.remove('hidden');

      if (loanRepayDebtAmount) loanRepayDebtAmount.textContent = formatMoney(player.debt);
      if (loanRepayCashAmount) loanRepayCashAmount.textContent = formatMoney(player.cash);

      if (player.cash >= player.debt) {
        btnRepayEntireLoan.disabled = false;
        btnRepayEntireLoan.className = 'w-full py-3 px-4 rounded-xl font-black text-sm shadow-lg transition flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-700/20 active:scale-95 cursor-pointer';
        btnRepayEntireLoanText.textContent = `پرداخت و تسویه کامل بدهی (${formatMoney(player.debt)}) ✅`;
        loanRepayHint.innerHTML = 'با تسویه کامل بدهی، قفل دریافت وام جدید برای شما فوراً باز خواهد شد.';
        loanRepayHint.className = 'text-[11px] text-emerald-400 text-center mt-2 leading-relaxed';
      } else {
        btnRepayEntireLoan.disabled = true;
        btnRepayEntireLoan.className = 'w-full py-3 px-4 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/60 opacity-60';
        btnRepayEntireLoanText.textContent = `موجودی ناکافی برای تسویه (کسری: ${formatMoney(player.debt - player.cash)})`;
        loanRepayHint.innerHTML = `⚠️ موجودی شما برای پرداخت بدهی کافی نیست. می‌توانید با کلیک روی املاک خود در تخته بازی، آن‌ها را با ۱۰٪ تخفیف بفروشید تا پول نقد لازم را به دست آورید.`;
        loanRepayHint.className = 'text-[11px] text-amber-300 text-center mt-2 leading-relaxed';
      }
    } else {
      // Take Loan Section (بدهی صفر: می‌تواند ۱ وام دریافت کند)
      if (loanModalTitle) loanModalTitle.textContent = 'دریافت تسهیلات و وام بانکی';
      if (loanModalDesc) loanModalDesc.textContent = 'هر بازیکن فقط ۱ وام فعال می‌تواند داشته باشد و برای وام بعدی باید آن را تسویه کند.';
      if (loanRepaySection) loanRepaySection.classList.add('hidden');
      if (loanTakeSection) loanTakeSection.classList.remove('hidden');

      // Requirement: Max loan is strictly $300,000
      const maxLoan = 300000;
      const defLoan = 100000;
      inputLoanAmount.value = defLoan;
      inputLoanAmount.max = maxLoan;
      inputLoanAmount.min = 10000;

      renderQuickLoanChips(maxLoan);
    }

    modalLoanInput.classList.remove('hidden');
  }

  function closeLoanModal() {
    modalLoanInput.classList.add('hidden');
  }

  // Repay entire loan button listener
  if (btnRepayEntireLoan) {
    btnRepayEntireLoan.addEventListener('click', () => {
      const player = getActivePlayer();
      if (!player || player.debt <= 0) return;

      if (player.cash < player.debt) {
        window.gameAudio.playBuzzer();
        showToast('موجودی نقدی شما برای تسویه کامل بدهی کافی نیست!', '⚠️');
        return;
      }

      const cleared = player.debt;
      player.cash -= cleared;
      player.debt = 0;

      window.gameAudio.playCashChime();
      showToast(`بدهی وام به مبلغ ${formatMoney(cleared)} به طور کامل تسویه شد! مجاز به دریافت وام جدید شدید.`, '🎉');
      addGameLog(`💳 ${player.name} بدهی وام خود به مبلغ ${formatMoney(cleared)} را به طور کامل با بانک تسویه کرد.`, true);

      updateActivePlayerDisplay();
      // Switch back to take loan form immediately
      openLoanModal();

      if (networkMode === 'host') {
        broadcastGameState({ type: 'LOAN_REPAID', playerId: player.id });
      } else if (networkMode === 'client') {
        sendClientAction('REPAY_LOAN', { playerId: player.id });
      }
    });
  }

  if (btnCloseRepayModal) {
    btnCloseRepayModal.addEventListener('click', closeLoanModal);
  }

  btnConfirmLoan.addEventListener('click', () => {
    const player = getActivePlayer();
    if (!player) return;

    // Strict rule check: Player cannot take more than 1 loan at a time!
    if (player.debt > 0) {
      window.gameAudio.playBuzzer();
      loanWarningText.textContent = 'شما یک وام تسویه‌نشده دارید! ابتدا باید تمام بدهی قبلی را تسویه کنید.';
      loanWarningMsg.classList.remove('hidden');
      return;
    }

    const requestedAmount = parseInt(inputLoanAmount.value, 10);
    // Requirement: Max loan is strictly $300,000
    const maxAllowedLoan = 300000;

    if (isNaN(requestedAmount) || requestedAmount <= 0) {
      window.gameAudio.playBuzzer();
      loanWarningText.textContent = 'لطفاً یک مبلغ معتبر وارد کنید!';
      loanWarningMsg.classList.remove('hidden');
      return;
    }

    if (requestedAmount > maxAllowedLoan) {
      window.gameAudio.playBuzzer();
      loanWarningText.textContent = `حداکثر سقف مجاز دریافت وام ${formatMoney(maxAllowedLoan)} است!`;
      loanWarningMsg.classList.remove('hidden');
      return;
    }

    // Success: Grant 1 Loan!
    player.cash += requestedAmount;
    player.debt = requestedAmount;

    settlePlayerDebts(player);

    window.gameAudio.playCashChime();
    closeLoanModal();

    showToast(`مبلغ ${formatMoney(requestedAmount)} وام با موفقیت دریافت شد. تا تسویه کامل، دریافت وام مجدد قفل است.`, '💳');
    addGameLog(`🏦 ${player.name} مبلغ ${formatMoney(requestedAmount)} وام بانکی دریافت کرد. (بدهی فعال: ${formatMoney(player.debt)})`, true);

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

    if (networkMode === 'host') {
      broadcastGameState({ type: 'LOAN_TAKEN', playerId: player.id, amount: requestedAmount });
    } else if (networkMode === 'client') {
      sendClientAction('TAKE_LOAN', { amount: requestedAmount, playerId: player.id });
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
  // 5. RENT PAYMENT LOGIC (فرمول متوازن و منطقی کرایه متناسب با سرمایه اولیه، قیمت زمین، خانه و هتل)
  // قانون تعادل: نه خریدار زمین و هتل متضرر شود و نه بازیکن فرودآمده یک‌شبه ورشکست گردد!
  // ----------------------------------------------------
  function roundRent(amount, sCash) {
    const s = sCash || 1000000;
    if (s <= 2500) {
      return Math.max(1, Math.round(amount / 5) * 5);
    } else if (s <= 15000) {
      return Math.max(5, Math.round(amount / 25) * 25);
    } else if (s <= 75000) {
      return Math.max(20, Math.round(amount / 100) * 100);
    } else {
      return Math.max(1000, Math.round(amount / 1000) * 1000);
    }
  }

  function calculateRent(tile, player) {
    if (!tile || tile.type !== 'property') return 0;
    if (tile.isMortgaged) return 0;

    const owner = players.find(p => p.properties.includes(tile.id));
    if (owner && owner.position === 20) return 0; // Owner is on Checkpoint: no rent!

    const S = Math.max(100, startingCash || 1000000);
    const L = Math.max(10, tile.defaultPrice || Math.round(S * 0.25));
    const H = Math.max(10, tile.housePrice || Math.round(L * 0.5));
    const T = Math.max(10, tile.hotelPrice || Math.round(L * 0.75));

    // کرایه پایه زمین بدون خانه (حدود ۷.۵٪ تا ۹٪ ارزش خرید زمین)
    const baseRent = Math.max(1, Math.round(L * 0.08));
    let ownsAllGroup = false;
    if (owner && tile.groupId && window.GAME_DATA.PROPERTY_GROUPS && window.GAME_DATA.PROPERTY_GROUPS[tile.groupId]) {
      const grp = window.GAME_DATA.PROPERTY_GROUPS[tile.groupId];
      ownsAllGroup = grp.tileIds.every(id => owner.properties.includes(id));
    }

    let rent = baseRent;

    if (tile.hasHotel) {
      // هتل: اوج سرمایه‌گذاری مالک (زمین + ۳ خانه + هتل)
      // ضریب ارزش خیابان (خیابان‌های گران‌تر کرایه هتل بالاتری دارند)
      const landWeight = Math.min(1.25, Math.max(0.75, L / (S * 0.35)));
      // بازده سرمایه پرداخت‌شده برای هتل و خانه‌ها:
      const investmentReturn = baseRent + Math.round(H * 1.3) + Math.round(T * 0.90);
      // سهم منصفانه از سرمایه اولیه (~۴۸٪ سرمایه اولیه، تا بازیکن در ۱ پرتاب تاس ورشکست نشود):
      const targetHotelRent = Math.round(S * 0.48 * landWeight);
      const minHotelRent = Math.round(S * 0.38);
      const maxHotelRent = Math.round(S * 0.54);

      rent = Math.min(maxHotelRent, Math.max(minHotelRent, Math.round((investmentReturn + targetHotelRent) / 2)));
    } else if (tile.houses > 0) {
      const hCount = Math.min(3, tile.houses);
      const landWeight = Math.min(1.25, Math.max(0.75, L / (S * 0.35)));

      if (hCount === 1) {
        // ۱ خانه: حدود ۸٪ تا ۱۲٪ سرمایه اولیه (یک جریمه سبک و جذاب)
        const inv1 = baseRent + Math.round(H * 0.35);
        const target1 = Math.round(S * 0.095 * landWeight);
        rent = Math.min(Math.round(S * 0.13), Math.max(Math.round(S * 0.06), Math.round((inv1 + target1) / 2)));
      } else if (hCount === 2) {
        // ۲ خانه: حدود ۱۸٪ تا ۲۴٪ سرمایه اولیه (جریمه متوسط و درآمد عالی مالک)
        const inv2 = baseRent + Math.round(H * 0.85);
        const target2 = Math.round(S * 0.20 * landWeight);
        rent = Math.min(Math.round(S * 0.25), Math.max(Math.round(S * 0.15), Math.round((inv2 + target2) / 2)));
      } else if (hCount >= 3) {
        // ۳ خانه: حدود ۲۸٪ تا ۳۶٪ سرمایه اولیه (جریمه سنگین و سودآور برای مالک)
        const inv3 = baseRent + Math.round(H * 1.45);
        const target3 = Math.round(S * 0.32 * landWeight);
        rent = Math.min(Math.round(S * 0.38), Math.max(Math.round(S * 0.25), Math.round((inv3 + target3) / 2)));
      }
    } else if (ownsAllGroup) {
      // انحصار کل مجموعه بدون ساخت خانه: دو برابر کرایه پایه
      rent = Math.min(Math.round(S * 0.06), baseRent * 2);
    } else {
      // زمین تک بدون خانه: حداکثر ۳.۵٪ سرمایه اولیه
      rent = Math.min(Math.round(S * 0.035), baseRent);
    }

    return roundRent(rent, S);
  }

  function calculateRentWithHouses(tile, houseCount) {
    if (!tile) return 0;
    const fakeTile = { ...tile, hasHotel: false, houses: houseCount };
    return calculateRent(fakeTile, null);
  }

  function calculateRentWithHotel(tile) {
    if (!tile) return 0;
    const fakeTile = { ...tile, hasHotel: true, houses: 0 };
    return calculateRent(fakeTile, null);
  }

  function handleRentPayment(player, owner, tile) {
    const rentAmount = calculateRent(tile, player);
    const houses = tile.houses || 0;
    pendingRentData = { player, owner, tile, rentAmount };

    rentLandName.textContent = `${tile.faName} (${tile.name})`;
    rentOwnerName.textContent = owner.name;
    rentAmountText.textContent = formatMoney(rentAmount);

    // If hotel or houses exist, show notice on rent modal
    let rentInfoHtml = `این ملک متعلق به <strong id="rentOwnerName" class="text-emerald-400">${owner.name}</strong> است.`;
    if (tile.hasHotel) {
      rentInfoHtml += `<br><span class="text-amber-400 font-black mt-1 inline-block">🏨 دارای هتل مجلل مونوپولی (کرایه حداکثری)</span>`;
    } else if (houses > 0) {
      rentInfoHtml += `<br><span class="text-emerald-300 font-bold mt-1 inline-block">🏠 دارای ${houses} خانه ساخته‌شده (کرایه افزایش یافته است)</span>`;
    }

    if (player.cash < rentAmount) {
      const cashAvail = Math.max(0, player.cash);
      const shortage = rentAmount - cashAvail;
      rentInfoHtml += `<br><div class="mt-2.5 p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs text-right leading-relaxed">⚠️ <strong>کسری موجودی نقد:</strong> موجودی شما (${formatMoney(cashAvail)}) برای پرداخت کامل کافی نیست. ${cashAvail > 0 ? `مبلغ ${formatMoney(cashAvail)} نقد پرداخت می‌شود و ` : ''}مبلغ <strong>${formatMoney(shortage)}</strong> در «لیست بدهی به بازیکنان» به حساب ${owner.name} ثبت شده و با اولین دریافت وجه نقد به صورت خودکار تسویه می‌گردد.</div>`;
      btnPayRent.textContent = 'ثبت و پرداخت کرایه (انتقال کسری به بدهی بازیکن)';
    } else {
      btnPayRent.textContent = 'پرداخت کرایه';
    }

    const rentDescEl = modalRentPayment.querySelector('p');
    if (rentDescEl) rentDescEl.innerHTML = rentInfoHtml;

    modalRentPayment.classList.remove('hidden');
  }

  function executeRentPayment(player, owner, tile, rentAmount) {
    if (!player || !owner || !tile) return;
    if (!player.playerDebts) player.playerDebts = {};

    if (player.cash >= rentAmount) {
      player.cash -= rentAmount;
      owner.cash += rentAmount;
      window.gameAudio.playCashChime();
      showToast(`مبلغ ${formatMoney(rentAmount)} کرایه به ${owner.name} پرداخت شد.`, '💸');
      addGameLog(`💸 ${player.name} مبلغ ${formatMoney(rentAmount)} کرایه اقامت در ملک ${tile.faName || tile.name} را به ${owner.name} پرداخت کرد.`);
      settlePlayerDebts(owner);
    } else {
      const cashPaid = Math.max(0, player.cash);
      const remainingDebt = rentAmount - cashPaid;
      player.cash = 0;
      if (cashPaid > 0) {
        owner.cash += cashPaid;
        settlePlayerDebts(owner);
      }

      player.playerDebts[owner.id] = (player.playerDebts[owner.id] || 0) + remainingDebt;

      window.gameAudio.playBuzzer();
      showToast(`${cashPaid > 0 ? `مبلغ ${formatMoney(cashPaid)} نقد پرداخت شد و ` : ''}مبلغ ${formatMoney(remainingDebt)} به بدهی به ${owner.name} افزوده شد و به صورت خودکار با اولین دریافت پول تسویه می‌شود.`, '🤝');
      addGameLog(`🤝 ثبت بدهی کرایه: موجودی نقد ${player.name} برای پرداخت کرایه ${tile.faName || tile.name} کافی نبود؛ ${cashPaid > 0 ? `${formatMoney(cashPaid)} نقد پرداخت شد و ` : ''}مبلغ ${formatMoney(remainingDebt)} به لیست بدهی به ${owner.name} اضافه گردید (تسویه خودکار در اولین فرصت).`, true);
    }

    pendingRentData = null;
    updateActivePlayerDisplay();
  }

  btnPayRent.addEventListener('click', () => {
    if (!pendingRentData) return;
    const { player, owner, tile, rentAmount } = pendingRentData;

    modalRentPayment.classList.add('hidden');
    executeRentPayment(player, owner, tile, rentAmount);

    if (networkMode === 'host') {
      broadcastGameState({ type: 'RENT_PAID' });
    } else if (networkMode === 'client') {
      sendClientAction('PAY_RENT', {
        payerId: player.id,
        ownerId: owner.id,
        tileId: tile.id,
        rentAmount
      });
    }
  });

  // ----------------------------------------------------
  // 6. FORTUNE WHEEL SYSTEM (سیستم گردونه شانس و بخت و اقبال)
  // Requirement:
  // "وقتی یکی میره روی خونه شانس بهجای نشان دادن نتایج یعنی وقتی توی برنامه می زنیم روی دکمه شانس یه گردونه بیاد"
  // ----------------------------------------------------
  let currentWheelCards = [];
  let currentWheelAngle = 0;
  let isWheelSpinning = false;
  let wheelPendingPlayer = null;
  let wheelPendingCard = null;
  let wheelAnimationId = null;
  let lastTickedSlice = -1;
  let confettiAnimationId = null;
  let confettiParticles = [];

  const WHEEL_PALETTE = [
    { bg: '#f59e0b', stroke: '#d97706' }, // Amber
    { bg: '#10b981', stroke: '#059669' }, // Emerald
    { bg: '#ef4444', stroke: '#dc2626' }, // Red
    { bg: '#06b6d4', stroke: '#0891b2' }, // Cyan
    { bg: '#8b5cf6', stroke: '#7c3aed' }, // Purple
    { bg: '#eab308', stroke: '#ca8a04' }, // Yellow
    { bg: '#f97316', stroke: '#ea580c' }, // Orange
    { bg: '#3b82f6', stroke: '#2563eb' }  // Blue
  ];

  function getCardIconAndLabel(card) {
    if (!card) return { icon: '🎁', label: 'شانس' };
    if (card.id === 'chance_jail_free') return { icon: '📜', label: 'آزادی زندان' };
    if (card.id === 'chance_profit_market') return { icon: '📈', label: 'سود سهام' };
    if (card.id === 'chance_repair_tax') return { icon: '🛠️', label: 'نوسازی املاک' };
    if (card.id === 'chance_go_flight') return { icon: '✈️', label: 'پرواز به GO' };
    if (card.id === 'chance_speeding_jail') return { icon: '🚨', label: 'دستور بازداشت' };
    if (card.id === 'chance_bonus_award') return { icon: '🏆', label: 'جایزه تعالی' };
    if (card.id === 'chance_audit_fee') return { icon: '📋', label: 'عوارض مالی' };
    if (card.id === 'chance_move_3') return { icon: '🚀', label: '۳ خانه جلو' };

    // Luck cards
    if (card.id === 'luck_jackpot') return { icon: '💰', label: 'جک‌پات ونچر' };
    if (card.id === 'luck_dividend') return { icon: '💎', label: 'سود هلدینگ' };
    if (card.id === 'luck_entrepreneur') return { icon: '🥇', label: 'کارآفرین برتر' };
    if (card.id === 'luck_treasure') return { icon: '🎁', label: 'ارثیه خانوادگی' };
    if (card.id === 'luck_lottery') return { icon: '🎟️', label: 'بلیت طلایی' };
    if (card.id === 'luck_investor') return { icon: '🚀', label: 'سرمایه‌گذار' };
    if (card.id === 'luck_city_grant') return { icon: '🏛️', label: 'یارانه نوسازی' };
    if (card.id === 'luck_cashback') return { icon: '💳', label: 'کش‌بک بانک' };

    return { icon: '🎁', label: (card.title || 'رویداد').slice(0, 10) };
  }

  function drawChanceWheel() {
    if (!chanceWheelCanvas) return;
    const ctx = chanceWheelCanvas.getContext('2d');
    const width = chanceWheelCanvas.width;
    const height = chanceWheelCanvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const radius = width / 2 - 25; // ~315px

    ctx.clearRect(0, 0, width, height);

    const numSlices = currentWheelCards.length || 8;
    const arc = (2 * Math.PI) / numSlices;

    // Draw slices
    for (let i = 0; i < numSlices; i++) {
      const sliceAngle = currentWheelAngle + i * arc;
      const card = currentWheelCards[i];
      const { icon, label } = getCardIconAndLabel(card);
      const color = WHEEL_PALETTE[i % WHEEL_PALETTE.length];

      // Slice wedge
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, sliceAngle, sliceAngle + arc);
      ctx.closePath();

      // Wedge gradient for 3D luxury look
      const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, radius);
      grad.addColorStop(0, color.bg);
      grad.addColorStop(0.85, color.bg);
      grad.addColorStop(1, color.stroke);
      ctx.fillStyle = grad;
      ctx.fill();

      // Slice divider
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke();

      // Draw Icon & Label along the slice radius
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sliceAngle + arc / 2);

      // Icon (outer)
      ctx.font = '34px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = 6;
      ctx.fillText(icon, radius - 48, 0);

      // Label (middle)
      ctx.font = 'bold 22px Vazirmatn, Tahoma, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 8;
      ctx.fillText(label, radius - 110, 0);

      // If money card, display amount badge too!
      if (card && typeof card.amount === 'number' && card.amount !== 0) {
        ctx.font = 'bold 15px monospace';
        ctx.fillStyle = card.amount > 0 ? '#bbf7d0' : '#fecaca';
        ctx.fillText((card.amount > 0 ? '+' : '') + formatMoney(card.amount), radius - 175, 0);
      }

      ctx.restore();
    }

    // Outer golden rim
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#fef08a';
    ctx.shadowColor = 'rgba(234, 179, 8, 0.8)';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Outer lights / bulbs
    const bulbCount = 24;
    for (let b = 0; b < bulbCount; b++) {
      const bAngle = (b / bulbCount) * 2 * Math.PI + (currentWheelAngle * 0.5);
      const bx = cx + (radius + 2) * Math.cos(bAngle);
      const by = cy + (radius + 2) * Math.sin(bAngle);
      const isLit = (b + Math.floor(currentWheelAngle * 4)) % 2 === 0;

      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, 2 * Math.PI);
      ctx.fillStyle = isLit ? '#ffffff' : '#fbbf24';
      ctx.shadowColor = isLit ? '#ffffff' : '#f59e0b';
      ctx.shadowBlur = isLit ? 8 : 3;
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Center decorative inner ring
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, 2 * Math.PI);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fef08a';
    ctx.stroke();
  }

  function startConfettiCelebration() {
    if (!wheelConfettiCanvas) return;
    wheelConfettiCanvas.classList.remove('hidden');
    const ctx = wheelConfettiCanvas.getContext('2d');
    const w = wheelConfettiCanvas.width = 340;
    const h = wheelConfettiCanvas.height = 340;

    const colors = ['#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff'];
    confettiParticles = [];
    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const speed = 2 + Math.random() * 6;
      confettiParticles.push({
        x: w / 2,
        y: h / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 4 + Math.random() * 5,
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        alpha: 1,
        gravity: 0.12
      });
    }

    const startTime = performance.now();
    function animateConfetti(now) {
      const elapsed = now - startTime;
      if (elapsed > 2800) {
        wheelConfettiCanvas.classList.add('hidden');
        return;
      }
      ctx.clearRect(0, 0, w, h);
      confettiParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.vr;
        p.alpha = Math.max(0, 1 - elapsed / 2800);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      });
      confettiAnimationId = requestAnimationFrame(animateConfetti);
    }
    if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  }

  function openChanceWheelModal(player, mode = 'chance') {
    if (!modalChanceWheel) return;
    wheelPendingPlayer = player;
    wheelPendingCard = null;
    isWheelSpinning = false;

    if (mode === 'luck') {
      currentWheelCards = window.GAME_DATA.generateProportionalLuckCards(startingCash);
      if (chanceWheelSubtitle) chanceWheelSubtitle.textContent = 'کیسه طلا و بخت ونچر 💰';
      if (chanceWheelTitle) chanceWheelTitle.innerHTML = '<span>گردونه شانس و جوایز طلایی</span> ✨';
      if (chanceWheelPrompt) chanceWheelPrompt.textContent = `نوبت ${player.name}: گردونه را بچرخانید تا جایزه نقدی شما مشخص شود!`;
    } else {
      currentWheelCards = window.GAME_DATA.generateProportionalChanceCards(startingCash, player);
      if (chanceWheelSubtitle) chanceWheelSubtitle.textContent = 'کارت چنس و شانس ونچر 🎡';
      if (chanceWheelTitle) chanceWheelTitle.innerHTML = '<span>گردونه شانس و اتفاقات بازی</span> ✨';
      if (chanceWheelPrompt) chanceWheelPrompt.textContent = `نوبت ${player.name}: روی گردونه کلیک کنید تا کارت رویداد شما قرعه‌کشی شود!`;
    }

    if (chanceWheelResultBox) chanceWheelResultBox.classList.add('hidden');
    if (chanceWheelActionArea) chanceWheelActionArea.classList.remove('hidden');
    if (btnSpinWheel) {
      btnSpinWheel.disabled = false;
      btnSpinWheel.classList.remove('opacity-50', 'pointer-events-none');
    }

    modalChanceWheel.classList.remove('hidden');
    drawChanceWheel();
  }

  function spinChanceWheel() {
    if (isWheelSpinning || !wheelPendingPlayer || currentWheelCards.length === 0) return;
    if (networkMode !== 'offline' && !isMyTurnToAct()) {
      showToast('فقط بازیکنی که نوبتش است می‌تواند گردونه را بچرخاند.', '⏳');
      return;
    }

    isWheelSpinning = true;
    if (btnSpinWheel) {
      btnSpinWheel.disabled = true;
      btnSpinWheel.classList.add('opacity-50', 'pointer-events-none');
    }
    if (chanceWheelResultBox) chanceWheelResultBox.classList.add('hidden');

    const numSlices = currentWheelCards.length;
    const sliceArc = (2 * Math.PI) / numSlices;

    // Pick random winning card index
    const winningIndex = Math.floor(Math.random() * numSlices);
    const winningCard = currentWheelCards[winningIndex];
    wheelPendingCard = winningCard;

    const sliceCenter = (winningIndex + 0.5) * sliceArc;
    const jitter = (Math.random() - 0.5) * (sliceArc * 0.6); // slight organic variation
    const targetLocal = sliceCenter + jitter;
    const finalAngleMod = ((1.5 * Math.PI - targetLocal) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

    const startAngle = currentWheelAngle;
    const currentAngleMod = ((startAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const extraRounds = (5 + Math.floor(Math.random() * 3)) * (2 * Math.PI); // 5 to 7 full rotations

    let deltaAngle = (finalAngleMod - currentAngleMod);
    if (deltaAngle < 0) deltaAngle += (2 * Math.PI);
    const targetTotalAngle = startAngle + extraRounds + deltaAngle;

    const duration = 4300; // 4.3 seconds
    const startTime = performance.now();
    lastTickedSlice = -1;

    function animateWheel(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Quartic ease out
      const ease = 1 - Math.pow(1 - progress, 4);

      currentWheelAngle = startAngle + (targetTotalAngle - startAngle) * ease;
      drawChanceWheel();

      // Tick sound calculation
      const currentSlice = Math.floor((((1.5 * Math.PI - (currentWheelAngle % (2 * Math.PI)) + 4 * Math.PI) % (2 * Math.PI)) / sliceArc)) % numSlices;
      if (currentSlice !== lastTickedSlice) {
        lastTickedSlice = currentSlice;
        window.gameAudio.playWheelTick();
        if (wheelPointer) {
          wheelPointer.classList.add('tick');
          setTimeout(() => { if (wheelPointer) wheelPointer.classList.remove('tick'); }, 60);
        }
      }

      if (progress < 1) {
        wheelAnimationId = requestAnimationFrame(animateWheel);
      } else {
        // Spin finished!
        isWheelSpinning = false;
        currentWheelAngle = targetTotalAngle;
        drawChanceWheel();

        window.gameAudio.playWheelWin();
        startConfettiCelebration();

        // Show winning card outcome
        if (chanceWheelResultBox) {
          chanceWheelResultBox.classList.remove('hidden');
          const { icon } = getCardIconAndLabel(winningCard);
          if (chanceResultBadge) chanceResultBadge.textContent = icon;
          if (chanceResultCategory) chanceResultCategory.textContent = winningCard.category || 'کارت شانس';
          if (chanceResultTitle) chanceResultTitle.textContent = winningCard.title;
          if (chanceResultDesc) chanceResultDesc.textContent = winningCard.desc;
        }
        if (chanceWheelActionArea) chanceWheelActionArea.classList.add('hidden');
      }
    }

    if (wheelAnimationId) cancelAnimationFrame(wheelAnimationId);
    wheelAnimationId = requestAnimationFrame(animateWheel);
  }

  function claimChanceWheelOutcome() {
    if (wheelPendingPlayer && wheelPendingCard) {
      executeCardEffect(wheelPendingPlayer, wheelPendingCard);
    }
    if (modalChanceWheel) modalChanceWheel.classList.add('hidden');
    wheelPendingPlayer = null;
    wheelPendingCard = null;
  }

  function executeCardEffect(player, card) {
    if (!player || !card) return;

    if (card.type === 'jail_free_card') {
      player.jailCards = (player.jailCards || 0) + 1;
      addGameLog(`📜 ${player.name} از گردونه شانس یک "کارت آزادی از زندان" دریافت کرد! (کل کارت‌ها: ${player.jailCards})`, true);
      showToast(`${player.name} یک کارت آزادی از زندان دریافت کرد! 📜`, '📜');
    } else if (card.type === 'money') {
      player.cash += card.amount;
      if (card.amount > 0) {
        settlePlayerDebts(player);
        addGameLog(`🎉 گردونه شانس: ${card.title} برای ${player.name} (+${formatMoney(card.amount)})`, true);
        showToast(`${player.name} برنده مبلغ ${formatMoney(card.amount)} شد! 💵`, '💵');
      } else {
        addGameLog(`⚠️ گردونه شانس: ${card.title} برای ${player.name} (${formatMoney(card.amount)})`);
        showToast(`کسر ${formatMoney(Math.abs(card.amount))} از حساب ${player.name}`, '⚠️');
      }
    } else if (card.type === 'move_to_go') {
      player.position = 0;
      handlePassGo(player);
      renderBoardTokens();
      addGameLog(`🚀 گردونه شانس: ${player.name} مستقیماً به خط شروع (GO) پرواز کرد!`, true);
      showToast(`${player.name} به خط شروع (GO) پرواز کرد! 🚀`, '🚀');
    } else if (card.type === 'go_to_jail') {
      handleGoToJail(player);
    } else if (card.type === 'move_forward') {
      const targetPos = (player.position + (card.steps || 3)) % 40;
      player.position = targetPos;
      renderBoardTokens();
      addGameLog(`➡️ گردونه شانس: ${player.name} ۳ خانه به جلو حرکت کرد.`);
      showToast(`${player.name} ۳ خانه به جلو حرکت کرد! ➡️`, '➡️');
    }

    updateActivePlayerDisplay();

    if (networkMode === 'host') {
      broadcastGameState({ type: 'WHEEL_CARD_APPLIED', playerId: player.id, cardTitle: card.title });
    } else if (networkMode === 'client') {
      sendClientAction('APPLY_CHANCE_CARD', { card });
    }
  }

  // Safe backward compatibility functions
  function handleChanceEvent(player) {
    openChanceWheelModal(player, 'chance');
  }

  function handleLuckEvent(player) {
    openChanceWheelModal(player, 'luck');
  }

  if (btnCloseChanceWheel) {
    btnCloseChanceWheel.addEventListener('click', () => {
      if (isWheelSpinning) return;
      if (wheelPendingCard) {
        claimChanceWheelOutcome();
      } else {
        if (modalChanceWheel) modalChanceWheel.classList.add('hidden');
      }
    });
  }

  if (btnSpinWheel) btnSpinWheel.addEventListener('click', spinChanceWheel);
  if (wheelCenterHub) wheelCenterHub.addEventListener('click', spinChanceWheel);
  if (chanceWheelCanvas) chanceWheelCanvas.addEventListener('click', spinChanceWheel);
  if (btnClaimChanceResult) btnClaimChanceResult.addEventListener('click', claimChanceWheelOutcome);

  if (btnCloseCardModal) {
    btnCloseCardModal.addEventListener('click', () => {
      modalCardEvent.classList.add('hidden');
    });
  }

  // ----------------------------------------------------
  // 7. BANKER & ASSETS OVERVIEW MODAL
  // ----------------------------------------------------
  btnOpenBanker.addEventListener('click', () => {
    bankerPlayersContainer.innerHTML = '';
    const activePlayer = getActivePlayer();

    players.forEach(p => {
      const card = document.createElement('div');
      card.className = 'glass-card p-4 rounded-xl border border-slate-700/70 space-y-3';

      const propBadges = p.properties.map(id => {
        const t = gameTiles.find(x => x.id === id);
        if (!t) return '';
        const houseLabel = t.hasHotel ? ' [🏨 هتل]' : ((t.houses && t.houses > 0) ? ` [🏠×${t.houses}]` : '');
        const mortLabel = t.isMortgaged ? ' [🔒 مرهونه]' : '';
        const canClick = (activePlayer && p.id === activePlayer.id);
        const clickable = canClick ? 'cursor-pointer hover:scale-105 active:scale-95 transition shadow-md' : '';
        return `<span data-prop-id="${t.id}" class="prop-banker-badge ${clickable} px-2 py-0.5 rounded text-[11px] font-bold text-white shadow-sm inline-flex items-center gap-1" style="background-color: ${t.color};" title="${canClick ? 'برای رهن، فک رهن یا فروش کلیک کنید' : ''}">${t.faName}${houseLabel}${mortLabel} (${formatMoney(t.defaultPrice)})</span>`;
      }).join(' ');

      const totalPropValue = p.properties.reduce((sum, id) => {
        const t = gameTiles.find(x => x.id === id);
        return sum + (t ? t.defaultPrice : 0);
      }, 0);

      // User requirement: Player-to-player debts & receivables
      const debtsToOthers = Object.entries(p.playerDebts || {}).filter(([_, amt]) => amt > 0);
      const totalOwedToOthers = debtsToOthers.reduce((sum, [_, amt]) => sum + amt, 0);

      const debtsFromOthers = players
        .filter(other => other.id !== p.id && other.playerDebts && other.playerDebts[p.id] > 0)
        .map(other => ({ debtor: other, amount: other.playerDebts[p.id] }));
      const totalOwedByOthers = debtsFromOthers.reduce((sum, item) => sum + item.amount, 0);

      const netWorth = p.cash + totalPropValue - p.debt - totalOwedToOthers + totalOwedByOthers;

      let debtSectionHtml = '';
      if (debtsToOthers.length > 0 || debtsFromOthers.length > 0) {
        debtSectionHtml = `
          <div class="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs space-y-2">
            <div class="font-bold text-amber-300 flex items-center justify-between">
              <span class="flex items-center gap-1.5"><span>🤝</span><span>وضعیت بدهی و طلب بین بازیکنان:</span></span>
              <span class="text-[10px] text-slate-400 font-normal">تسویه خودکار با دریافت وجه نقد</span>
            </div>
        `;
        if (debtsToOthers.length > 0) {
          debtSectionHtml += `
            <div>
              <div class="text-[11px] text-rose-400 font-bold mb-1">🔴 بدهکار به سایر بازیکنان:</div>
              <div class="flex flex-wrap gap-1.5">
                ${debtsToOthers.map(([cId, amt]) => {
                  const creditor = players.find(x => x.id === Number(cId));
                  return `<span class="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/50 text-rose-200 font-bold flex items-center gap-1.5 text-[11px]">
                    <span>به ${creditor ? creditor.name : `بازیکن ${cId}`}:</span>
                    <strong class="text-rose-300 dir-ltr">${formatMoney(amt)}</strong>
                  </span>`;
                }).join('')}
              </div>
            </div>
          `;
        }
        if (debtsFromOthers.length > 0) {
          debtSectionHtml += `
            <div>
              <div class="text-[11px] text-emerald-400 font-bold mb-1">🟢 طلبکار از سایر بازیکنان:</div>
              <div class="flex flex-wrap gap-1.5">
                ${debtsFromOthers.map(item => {
                  return `<span class="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 font-bold flex items-center gap-1.5 text-[11px]">
                    <span>از ${item.debtor.name}:</span>
                    <strong class="text-emerald-300 dir-ltr">${formatMoney(item.amount)}</strong>
                  </span>`;
                }).join('')}
              </div>
            </div>
          `;
        }
        debtSectionHtml += `</div>`;
      } else {
        debtSectionHtml = `
          <div class="bg-slate-950/50 p-2 rounded-lg border border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span class="text-emerald-400 font-bold">✓</span>
            <span>فاقد بدهی یا طلب از سایر بازیکنان (حساب با رقبا کاملاً تسویه است).</span>
          </div>
        `;
      }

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

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-center text-xs">
          <div>
            <div class="text-slate-400">موجودی نقد:</div>
            <div class="font-bold text-emerald-400 dir-ltr">${formatMoney(p.cash)}</div>
          </div>
          <div>
            <div class="text-slate-400">ارزش املاک:</div>
            <div class="font-bold text-cyan-400 dir-ltr">${formatMoney(totalPropValue)}</div>
          </div>
          <div>
            <div class="text-slate-400">بدهی وام بانک:</div>
            <div class="font-bold text-rose-400 dir-ltr">${formatMoney(p.debt)}</div>
          </div>
          <div>
            <div class="text-slate-400">بدهی به بازیکنان:</div>
            <div class="font-bold ${totalOwedToOthers > 0 ? 'text-amber-400' : 'text-slate-400'} dir-ltr">${formatMoney(totalOwedToOthers)}</div>
          </div>
        </div>

        ${debtSectionHtml}

        <div>
          <div class="text-xs text-slate-400 mb-1">املاک تحت مالکیت (${p.properties.length} ملک):</div>
          <div class="flex flex-wrap gap-1.5 min-h-[28px] items-center">
            ${propBadges || '<span class="text-slate-500 text-xs">هنوز ملکی خریداری نشده است.</span>'}
          </div>
        </div>
      `;

      card.querySelectorAll('.prop-banker-badge').forEach(badge => {
        badge.addEventListener('click', () => {
          const propId = parseInt(badge.dataset.propId, 10);
          const t = gameTiles.find(x => x.id === propId);
          if (t && activePlayer && p.id === activePlayer.id) {
            modalBanker.classList.add('hidden');
            openPropertyManageModal(t);
          }
        });
      });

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

    if (!isMyTurnToAct()) {
      showToast('فقط در نوبت خود می‌توانید پایان نوبت را بزنید.', '⏳');
      return;
    }

    if (networkMode === 'client') {
      sendClientAction('END_TURN');
      diceRolled = false;
      return;
    }

    // Check if current active player was serving jail turn
    const curPlayer = getActivePlayer();
    if (curPlayer && curPlayer.inJail && curPlayer.jailTurns > 0) {
      curPlayer.jailTurns--;
      if (curPlayer.jailTurns <= 0) {
        curPlayer.inJail = false;
        curPlayer.jailTurns = 0;
        addGameLog(`🔓 دوران ۲ دور حبس ${curPlayer.name} به پایان رسید و در نوبت بعدی می‌تواند آزادانه بازی کند!`, true);
        showToast(`دوران حبس ${curPlayer.name} تمام شد و از زندان آزاد گردید!`, '🔓');
      } else {
        addGameLog(`🔒 ${curPlayer.name} یک دور حبس را گذراند (${curPlayer.jailTurns} دور دیگر باقیمانده).`);
        showToast(`${curPlayer.name} یک دور حبس را گذراند (${curPlayer.jailTurns} دور دیگر باقیمانده).`, '⏳');
      }
    }

    // Advance to next player
    currentTurnIndex = (currentTurnIndex + 1) % turnOrder.length;
    diceRolled = false;

    const nextPlayer = getActivePlayer();
    updateActivePlayerDisplay();
    addGameLog(`⏭️ نوبت به ${nextPlayer.name} رسید.`);
    showToast(`نوبت ${nextPlayer.name}!`, '🎲');

    if (networkMode === 'host') {
      broadcastGameState();
    }
  });

  // Roll dice listeners
  if (btnRollDice) btnRollDice.addEventListener('click', rollDice);
  if (diceArea) diceArea.addEventListener('click', rollDice);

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
      playerDebts: {},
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
      if (t.type === 'property') {
        t.defaultPrice = Math.min(450000, Math.max(20000, Math.round(t.defaultPrice * 2)));
        if (t.housePrice) t.housePrice = Math.round(t.housePrice * 2);
        if (t.hotelPrice) t.hotelPrice = Math.round(t.hotelPrice * 2);
      }
    });
    renderPropertyPrices();
    showToast('تمامی قیمت‌های زمین، خانه و هتل دو برابر شدند!', '📈');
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
  // HOUSE & HOTEL BUYING LOGIC (خرید خانه به تعداد مجاز و خرید هتل)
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

  // Update House Buying Button (فعال/غیرفعال بودن دکمه خرید خانه)
  function updateBuyHousesButton(player) {
    if (!btnBuyHouses) return;
    const completedGroups = getPlayerCompletedGroups(player);

    // Groups where houses can still be built (lands have < 3 houses and no hotel)
    const buildableGroups = completedGroups.filter(grp => {
      const tiles = grp.tileIds.map(id => gameTiles.find(t => t.id === id)).filter(Boolean);
      return tiles.some(t => !t.hasHotel && (t.houses || 0) < 3);
    });

    if (buildableGroups.length === 0) {
      btnBuyHouses.disabled = true;
      btnBuyHouses.className = 'w-full py-3 px-3.5 rounded-xl font-bold text-sm transition flex items-center justify-between shadow-lg opacity-40 cursor-not-allowed bg-slate-800 text-slate-400 border border-slate-700/60';
      if (btnBuyHousesSubtitle) {
        if (completedGroups.length === 0) {
          btnBuyHousesSubtitle.textContent = 'برای خرید خانه باید تمام زمین‌های ۲ تایی یا ۳ تایی یک رنگ را داشته باشید';
        } else {
          btnBuyHousesSubtitle.textContent = 'تمام مجموعه‌ها به سقف ۳ خانه رسیده‌اند (آماده هتل 🏨)';
        }
      }
      if (buyHousesBadge) {
        buyHousesBadge.textContent = 'غیرفعال 🔒';
        buyHousesBadge.className = 'text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 font-mono';
      }
    } else {
      btnBuyHouses.disabled = false;
      btnBuyHouses.className = 'w-full py-3 px-3.5 rounded-xl font-bold text-sm transition flex items-center justify-between shadow-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white border border-emerald-400/50 shadow-emerald-600/30 transform active:scale-95 cursor-pointer animate-pulse';
      if (btnBuyHousesSubtitle) {
        btnBuyHousesSubtitle.textContent = `${buildableGroups.length} مجموعه رنگی آماده خرید بسته خانه ✨`;
      }
      if (buyHousesBadge) {
        buyHousesBadge.textContent = `${buildableGroups.length} مجموعه آماده 🏠`;
        buyHousesBadge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 font-bold border border-emerald-400/40';
      }
    }
  }

  // Open Buy Houses Modal (نمایش بسته‌های خرید خانه: ۳، ۶، ۹ برای ۳تایی و ۲، ۴، ۶ برای ۲تایی)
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
      const housePrice = tiles[0] ? (tiles[0].housePrice || Math.round(tiles[0].defaultPrice * 0.5)) : 50000;
      const hotelPrice = tiles[0] ? (tiles[0].hotelPrice || Math.round(tiles[0].defaultPrice * 0.75)) : 100000;

      const currentPerLand = Math.min(...tiles.map(t => t.houses || 0));
      const allAtMaxHouses = tiles.every(t => t.houses >= 3 || t.hasHotel);

      let tilesHtml = '';
      tiles.forEach(tile => {
        const houses = tile.houses || 0;
        const isHotel = tile.hasHotel;
        tilesHtml += `
          <div class="p-3 rounded-xl bg-slate-900 border ${isHotel ? 'border-amber-500/50 bg-amber-950/20' : 'border-slate-800'} flex flex-col justify-between gap-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3.5 h-7 rounded shadow-sm" style="background-color: ${tile.color};"></div>
                <div>
                  <div class="font-bold text-white text-sm">${tile.faName} (${tile.name})</div>
                  <div class="text-[11px] text-slate-400">قیمت زمین: ${formatMoney(tile.defaultPrice)}</div>
                </div>
              </div>
              <div class="text-right">
                ${isHotel 
                  ? '<span class="px-2 py-0.5 rounded text-xs font-black bg-amber-500 text-slate-950">🏨 هتل</span>'
                  : `<span class="px-2 py-0.5 rounded text-xs font-bold ${houses > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'}">
                      ${houses > 0 ? `🏠 × ${houses} خانه` : 'بدون خانه'}
                    </span>`
                }
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 bg-black/50 p-2 rounded-lg text-[11px] text-slate-300">
              <div>
                <span class="text-slate-500">قیمت هر خانه:</span>
                <div class="font-bold text-amber-300 dir-ltr">${formatMoney(tile.housePrice || housePrice)}</div>
              </div>
              <div>
                <span class="text-slate-500">کرایه کنونی:</span>
                <div class="font-bold text-emerald-400 dir-ltr">${formatMoney(calculateRent(tile, player))}</div>
              </div>
            </div>
          </div>
        `;
      });

      let packageButtonsHtml = '';
      if (allAtMaxHouses) {
        packageButtonsHtml = `
          <div class="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-center space-y-2">
            <div class="text-amber-300 font-bold text-xs sm:text-sm">
              ✨ تمام زمین‌های این مجموعه دارای ۳ خانه هستند و آماده احداث هتل می‌باشند!
            </div>
            <button type="button" class="btn-jump-to-hotel py-2 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs transition shadow-md">
              ورود به بخش خرید هتل 🏨
            </button>
          </div>
        `;
      } else {
        const remainingSpacePerLand = 3 - currentPerLand;
        const groupSize = grp.size;
        const packages = [];

        // For 3-land groups: 1 on each (3 houses), 2 on each (6 houses), 3 on each (9 houses)
        // For 2-land groups: 1 on each (2 houses), 2 on each (4 houses), 3 on each (6 houses)
        for (let perLand = 1; perLand <= remainingSpacePerLand; perLand++) {
          const totalHouses = perLand * groupSize;
          const cost = totalHouses * housePrice;
          packages.push({
            perLand,
            totalHouses,
            cost,
            affordable: player.cash >= cost
          });
        }

        packageButtonsHtml = `
          <div class="space-y-2">
            <div class="text-xs text-slate-300 font-bold flex items-center justify-between">
              <span>انتخاب بسته خرید خانه برای این مجموعه:</span>
              <span class="text-[11px] text-amber-300 font-normal">قیمت هر خانه: ${formatMoney(housePrice)}</span>
            </div>
            <div class="grid grid-cols-1 ${packages.length === 3 ? 'sm:grid-cols-3' : (packages.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-1')} gap-2">
              ${packages.map(pkg => `
                <button type="button" data-group-id="${grp.id}" data-add-per-land="${pkg.perLand}" data-total-houses="${pkg.totalHouses}" data-cost="${pkg.cost}"
                  class="btn-buy-package py-3 px-3 rounded-xl border text-right transition flex flex-col justify-between gap-1.5 ${pkg.affordable ? 'bg-gradient-to-r from-emerald-600/30 to-teal-600/30 hover:from-emerald-600/50 hover:to-teal-600/50 border-emerald-500/50 text-white cursor-pointer active:scale-95' : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'}">
                  <div class="flex items-center justify-between">
                    <span class="font-black text-sm text-emerald-300">خرید ${pkg.totalHouses} خانه</span>
                    <span class="text-[11px] text-slate-400 font-mono">${pkg.perLand} عدد رو هر زمین</span>
                  </div>
                  <div class="flex items-center justify-between pt-1 border-t border-slate-800/80">
                    <span class="text-[10px] text-slate-400">هزینه کل (${pkg.totalHouses}×${formatMoney(housePrice)}):</span>
                    <span class="font-extrabold ${pkg.affordable ? 'text-amber-300' : 'text-slate-500'} dir-ltr text-xs">${formatMoney(pkg.cost)}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      groupCard.innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-5 h-5 rounded-full shadow-md" style="background-color: ${grp.color};"></div>
            <div>
              <div class="font-black text-white text-base">${grp.name} (${grp.size} تایی)</div>
              <div class="text-xs text-slate-400">${grp.desc} • بسته‌های مجاز خرید: ${grp.size === 3 ? '۳، ۶ و ۹ خانه' : '۲، ۴ و ۶ خانه'}</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              تعداد کنونی روی هر زمین: ${currentPerLand} از ۳ 🏠
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 ${grp.size === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-2.5">
          ${tilesHtml}
        </div>

        <div class="pt-1">
          ${packageButtonsHtml}
        </div>
      `;

      eligibleGroupsContainer.appendChild(groupCard);
    });

    eligibleGroupsContainer.querySelectorAll('.btn-buy-package').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const groupId = e.currentTarget.dataset.groupId;
        const addPerLand = parseInt(e.currentTarget.dataset.addPerLand, 10);
        const totalHouses = parseInt(e.currentTarget.dataset.totalHouses, 10);
        const cost = parseInt(e.currentTarget.dataset.cost, 10);
        buyHousePackage(groupId, addPerLand, totalHouses, cost);
      });
    });

    eligibleGroupsContainer.querySelectorAll('.btn-jump-to-hotel').forEach(btn => {
      btn.addEventListener('click', () => {
        modalBuyHouses.classList.add('hidden');
        openBuyHotelModal();
      });
    });

    modalBuyHouses.classList.remove('hidden');
  }

  function buyHousePackage(groupId, addPerLand, totalHouses, cost) {
    const player = getActivePlayer();
    if (!player) return;
    const grp = window.GAME_DATA.PROPERTY_GROUPS[groupId];
    if (!grp) return;

    if (player.cash < cost) {
      window.gameAudio.playBuzzer();
      showToast(`موجودی نقدی شما برای خرید ${totalHouses} خانه کافی نیست!`, '⚠️');
      openLoanModal();
      return;
    }

    player.cash -= cost;
    const tiles = grp.tileIds.map(id => gameTiles.find(t => t.id === id)).filter(Boolean);
    tiles.forEach(t => {
      t.houses = Math.min(3, (t.houses || 0) + addPerLand);
    });

    window.gameAudio.playCashChime();
    showToast(`تعداد ${totalHouses} خانه با موفقیت خریداری شد (${addPerLand} خانه روی هر زمین)!`, '🏠');
    addGameLog(`🏠 ${player.name} تعداد ${totalHouses} خانه برای ${grp.name} به ارزش ${formatMoney(cost)} خریداری کرد (${addPerLand} خانه روی هر زمین).`, true);

    updateActivePlayerDisplay();
    renderBoardTokens();
    renderBoardHouses();
    openBuyHousesModal();

    if (networkMode === 'host') {
      broadcastGameState({ type: 'HOUSES_BOUGHT', playerId: player.id, groupId });
    } else if (networkMode === 'client') {
      sendClientAction('BUY_HOUSES', { groupId, addPerLand, totalHouses, cost, buyerId: player.id });
    }
  }

  // ----------------------------------------------------
  // HOTEL BUYING LOGIC (خرید هتل و ارتقای زمین‌ها پس از تکمیل ۳ خانه)
  // ----------------------------------------------------
  function getPlayerHotelEligibleGroups(player) {
    if (!player || !player.properties) return [];
    const completedGroups = getPlayerCompletedGroups(player);
    const hotelEligible = [];

    completedGroups.forEach(grp => {
      const tiles = grp.tileIds.map(id => gameTiles.find(t => t.id === id)).filter(Boolean);
      const allAtMaxHousesOrHotel = tiles.every(t => t.hasHotel || (t.houses >= 3));
      const landsNeedingHotel = tiles.filter(t => !t.hasHotel && (t.houses >= 3));

      if (allAtMaxHousesOrHotel && landsNeedingHotel.length > 0) {
        hotelEligible.push({
          group: grp,
          tiles,
          landsNeedingHotel
        });
      }
    });

    return hotelEligible;
  }

  function updateBuyHotelButton(player) {
    if (!btnBuyHotel) return;
    const eligibleGroups = getPlayerHotelEligibleGroups(player);

    let totalEligibleLands = 0;
    let minHotelCost = Infinity;

    eligibleGroups.forEach(eg => {
      eg.landsNeedingHotel.forEach(t => {
        totalEligibleLands++;
        const cost = t.hotelPrice || 250000;
        if (cost < minHotelCost) minHotelCost = cost;
      });
    });

    const canAffordAny = player && player.cash >= (minHotelCost === Infinity ? 0 : minHotelCost);

    if (totalEligibleLands === 0 || !canAffordAny) {
      btnBuyHotel.disabled = true;
      btnBuyHotel.className = 'w-full py-3 px-3.5 rounded-xl font-bold text-sm transition flex items-center justify-between shadow-lg opacity-40 cursor-not-allowed bg-slate-800 text-slate-400 border border-slate-700/60';
      if (btnBuyHotelSubtitle) {
        if (totalEligibleLands === 0) {
          btnBuyHotelSubtitle.textContent = 'نیازمند ۳ خانه روی تمام زمین‌های مجموعه';
        } else {
          btnBuyHotelSubtitle.textContent = `موجودی ناکافی برای هتل (نیاز به ${formatMoney(minHotelCost)})`;
        }
      }
      if (buyHotelBadge) {
        buyHotelBadge.textContent = 'غیرفعال 🔒';
        buyHotelBadge.className = 'text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 font-mono';
      }
    } else {
      btnBuyHotel.disabled = false;
      btnBuyHotel.className = 'w-full py-3 px-3.5 rounded-xl font-bold text-sm transition flex items-center justify-between shadow-lg bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black border border-amber-400/60 shadow-amber-500/30 transform active:scale-95 cursor-pointer animate-pulse';
      if (btnBuyHotelSubtitle) {
        btnBuyHotelSubtitle.textContent = `${totalEligibleLands} زمین آماده احداث هتل مجلل 🏨`;
      }
      if (buyHotelBadge) {
        buyHotelBadge.textContent = 'خرید هتل فعال ✅';
        buyHotelBadge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 font-bold border border-amber-500/40';
      }
    }
  }

  function openBuyHotelModal() {
    const player = getActivePlayer();
    if (!player) return;

    const eligibleGroups = getPlayerHotelEligibleGroups(player);
    if (eligibleGroups.length === 0) {
      window.gameAudio.playBuzzer();
      showToast('هیچ مجموعه‌ای با ۳ خانه کامل برای احداث هتل موجود نیست!', '🔒');
      return;
    }

    if (buyHotelPlayerBadge) {
      buyHotelPlayerBadge.textContent = player.name;
      buyHotelPlayerBadge.style.backgroundColor = player.color;
    }
    if (buyHotelPlayerCash) {
      buyHotelPlayerCash.textContent = formatMoney(player.cash);
    }
    eligibleHotelGroupsContainer.innerHTML = '';

    eligibleGroups.forEach(eg => {
      const { group, tiles, landsNeedingHotel } = eg;
      const groupCard = document.createElement('div');
      groupCard.className = 'glass-card p-4 rounded-xl border border-amber-500/40 space-y-3.5 bg-slate-950/80 shadow-lg';

      let tilesHtml = '';
      tiles.forEach(tile => {
        const hasHotel = tile.hasHotel;
        const hotelCost = tile.hotelPrice || 250000;
        const canAfford = player.cash >= hotelCost;

        tilesHtml += `
          <div class="p-3.5 rounded-xl bg-slate-900 border ${hasHotel ? 'border-amber-500/50 bg-amber-950/20' : 'border-slate-800'} flex flex-col justify-between gap-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="w-4 h-8 rounded" style="background-color: ${tile.color};"></div>
                <div>
                  <div class="font-bold text-white text-sm">${tile.faName} (${tile.name})</div>
                  <div class="text-[11px] text-slate-400">قیمت زمین: ${formatMoney(tile.defaultPrice)}</div>
                </div>
              </div>
              <div class="text-right">
                ${hasHotel 
                  ? '<span class="px-2.5 py-1 rounded-full text-xs font-black bg-amber-500 text-slate-950 border border-amber-300">🏨 دارای هتل</span>'
                  : '<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">🏠🏠🏠 ۳ خانه کامل</span>'
                }
              </div>
            </div>

            <div class="bg-black/50 p-2.5 rounded-lg flex items-center justify-between text-xs">
              <div>
                <span class="text-slate-400 text-[11px]">هزینه احداث هتل:</span>
                <div class="font-black text-amber-300 text-sm dir-ltr">${formatMoney(hotelCost)}</div>
              </div>
              <div class="text-right text-[11px]">
                <span class="text-slate-400 block">کرایه اقامت در هتل:</span>
                <span class="font-black text-amber-300 text-sm dir-ltr">${formatMoney(calculateRentWithHotel(tile))}</span>
              </div>
            </div>

            ${hasHotel ? `
              <div class="py-2 text-center text-xs text-amber-400 font-bold bg-amber-500/10 rounded-lg border border-amber-500/30">
                ✅ هتل روی این زمین احداث شده است
              </div>
            ` : `
              <button type="button" data-tile-id="${tile.id}"
                class="btn-trigger-hotel-confirm w-full py-2.5 px-3 rounded-xl font-black text-xs transition flex items-center justify-center gap-2 ${canAfford ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-md active:scale-95 cursor-pointer' : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'}">
                <span>🏨</span>
                <span>خرید هتل (${formatMoney(hotelCost)})</span>
              </button>
            `}
          </div>
        `;
      });

      groupCard.innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            <div class="w-5 h-5 rounded-full shadow-md" style="background-color: ${group.color};"></div>
            <div>
              <div class="font-black text-white text-base">${group.name} (${group.size} تایی)</div>
              <div class="text-xs text-slate-400">تمام زمین‌ها به ۳ خانه رسیده‌اند و آماده ارتقا به هتل هستند</div>
            </div>
          </div>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
            ${landsNeedingHotel.length} زمین بدون هتل
          </span>
        </div>

        <div class="grid grid-cols-1 ${group.size === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-3">
          ${tilesHtml}
        </div>
      `;

      eligibleHotelGroupsContainer.appendChild(groupCard);
    });

    eligibleHotelGroupsContainer.querySelectorAll('.btn-trigger-hotel-confirm').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tileId = parseInt(e.currentTarget.dataset.tileId, 10);
        openHotelConfirmationModal(tileId);
      });
    });

    modalBuyHotel.classList.remove('hidden');
  }

  function openHotelConfirmationModal(tileId) {
    const tile = gameTiles.find(t => t.id === tileId);
    if (!tile) return;
    pendingHotelTileId = tileId;

    confirmHotelQuestion.innerHTML = `آیا شما اطمینان دارید؟<br><span class="text-xs text-slate-400 mt-2 block leading-relaxed">با خرید هتل برای زمین <strong class="text-white font-bold">${tile.faName} (${tile.name})</strong> با پرداخت مبلغ <strong class="text-amber-400 font-black dir-ltr">${formatMoney(tile.hotelPrice || 250000)}</strong>، هر ۳ خانه موجود از روی این زمین پاک می‌شوند و یک هتل مجلل جایگزین خواهد شد.</span>`;

    modalConfirmHotel.classList.remove('hidden');
  }

  btnConfirmHotelYes.addEventListener('click', () => {
    if (pendingHotelTileId === null) return;
    const tile = gameTiles.find(t => t.id === pendingHotelTileId);
    const player = getActivePlayer();
    modalConfirmHotel.classList.add('hidden');

    if (!tile || !player) return;

    const hotelCost = tile.hotelPrice || 250000;
    if (player.cash < hotelCost) {
      window.gameAudio.playBuzzer();
      showToast(`موجودی نقدی شما برای خرید هتل کافی نیست!`, '⚠️');
      openLoanModal();
      return;
    }

    // Deduct cash
    player.cash -= hotelCost;
    // Clear 3 houses from html board and set hotel
    tile.houses = 0;
    tile.hasHotel = true;

    window.gameAudio.playCashChime();
    showToast(`هتل مجلل با موفقیت در ${tile.faName} احداث شد! ۳ خانه حذف شدند.`, '🏨');
    addGameLog(`🏨 ${player.name} با پرداخت ${formatMoney(hotelCost)} یک هتل روی زمین "${tile.name}" ساخت و ۳ خانه حذف گردید.`, true);

    pendingHotelTileId = null;

    updateActivePlayerDisplay();
    renderBoardTokens();
    renderBoardHouses();

    const remainingEligible = getPlayerHotelEligibleGroups(player);
    if (remainingEligible.length > 0 && !modalBuyHotel.classList.contains('hidden')) {
      openBuyHotelModal();
    } else {
      modalBuyHotel.classList.add('hidden');
    }

    if (networkMode === 'host') {
      broadcastGameState({ type: 'HOTEL_BOUGHT', playerId: player.id, tileId: tile.id });
    } else if (networkMode === 'client') {
      sendClientAction('BUY_HOTEL', { tileId: tile.id, hotelCost, buyerId: player.id });
    }
  });

  btnConfirmHotelNo.addEventListener('click', () => {
    modalConfirmHotel.classList.add('hidden');
    pendingHotelTileId = null;
  });

  // Render houses & hotels on board overlay
  function renderBoardHouses() {
    if (!boardOverlay) return;
    boardOverlay.querySelectorAll('.tile-house-marker').forEach(el => el.remove());
    boardOverlay.querySelectorAll('.tile-hotel-marker').forEach(el => el.remove());

    gameTiles.forEach(tile => {
      if (tile.type === 'property') {
        if (tile.hasHotel) {
          const marker = document.createElement('div');
          marker.className = 'tile-hotel-marker';
          marker.style.left = `${tile.x}%`;
          marker.style.top = `calc(${tile.y}% - 14px)`;
          marker.title = `${tile.faName}: دارای ۱ هتل 🏨`;
          marker.innerHTML = `<span>🏨</span><span>هتل</span>`;
          boardOverlay.appendChild(marker);
        } else if (tile.houses > 0) {
          const marker = document.createElement('div');
          marker.className = 'tile-house-marker';
          marker.style.left = `${tile.x}%`;
          marker.style.top = `calc(${tile.y}% - 14px)`;
          marker.title = `${tile.faName}: دارای ${tile.houses} خانه`;
          marker.innerHTML = `<span>🏠</span><span>${tile.houses}</span>`;
          boardOverlay.appendChild(marker);
        }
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
    if (btnBuyHotel) {
    btnBuyHotel.addEventListener('click', openBuyHotelModal);
  }
  if (btnCloseBuyHotel) {
    btnCloseBuyHotel.addEventListener('click', () => {
      modalBuyHotel.classList.add('hidden');
    });
  }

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


  // ----------------------------------------------------
  // PROPERTY MANAGEMENT: MORTGAGE, UNMORTGAGE & SELL
  // ----------------------------------------------------
  function openPropertyManageModal(tile) {
    if (!tile || tile.type !== 'property') return;
    activeManageTile = tile;
    const player = getActivePlayer();
    if (!player) return;

    const originalPrice = tile.defaultPrice;
    const mortgagePayout = Math.round(originalPrice * 0.60); // 60%
    const unmortgageCost = mortgagePayout + Math.round(mortgagePayout * 0.10); // 60% + 10% bank fee
    const sellDeduction = Math.round(originalPrice * 0.10);
    const sellPayout = originalPrice - sellDeduction;

    // Header & Details
    propManageTitle.textContent = `${tile.faName} (${tile.name})`;
    propManageColorBadge.style.backgroundColor = tile.color || '#3b82f6';
    propManageOriginalPrice.textContent = formatMoney(originalPrice);

    if (tile.hasHotel) {
      propManageBuildingsStatus.textContent = 'دارای ۱ هتل مجلل 🏨';
    } else if (tile.houses > 0) {
      propManageBuildingsStatus.textContent = `${tile.houses} خانه ساخته‌شده 🏠`;
    } else {
      propManageBuildingsStatus.textContent = 'بدون خانه و هتل';
    }
    propManageRentStatus.textContent = tile.isMortgaged ? 'کرایه دریافت نمی‌شود ($0)' : formatMoney(calculateRent(tile, player));

    if (tile.isMortgaged) {
      // Mortgaged State
      propManageStatusBadge.textContent = '🔒 در رهن بانک';
      propManageStatusBadge.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30';

      sectionMortgageAction.classList.add('hidden');
      sectionUnmortgageAction.classList.remove('hidden');
      propUnmortgageCostText.textContent = formatMoney(unmortgageCost);

      if (player.cash < unmortgageCost) {
        propUnmortgageCashWarning.classList.remove('hidden');
        btnExecuteUnmortgage.disabled = true;
        btnExecuteUnmortgage.classList.add('opacity-50', 'cursor-not-allowed');
      } else {
        propUnmortgageCashWarning.classList.add('hidden');
        btnExecuteUnmortgage.disabled = false;
        btnExecuteUnmortgage.classList.remove('opacity-50', 'cursor-not-allowed');
      }

      const mortgagedLoan = tile.mortgagedAmount || mortgagePayout;
      const netSellPayout = Math.max(0, sellPayout - mortgagedLoan);
      propSellPayoutText.textContent = formatMoney(netSellPayout);
      propSellMortgageNotice.classList.remove('hidden');
    } else {
      // Active State
      propManageStatusBadge.textContent = '🟢 فعال و آماده دریافت کرایه';
      propManageStatusBadge.className = 'text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';

      sectionMortgageAction.classList.remove('hidden');
      sectionUnmortgageAction.classList.add('hidden');
      propMortgageAmountText.textContent = formatMoney(mortgagePayout);

      if (tile.hasHotel || (tile.houses && tile.houses > 0)) {
        btnExecuteMortgage.disabled = true;
        btnExecuteMortgage.classList.add('opacity-50', 'cursor-not-allowed');
        btnExecuteMortgage.title = 'ابتدا باید خانه‌ها یا هتل ساخته شده را بفروشید.';
      } else {
        btnExecuteMortgage.disabled = false;
        btnExecuteMortgage.classList.remove('opacity-50', 'cursor-not-allowed');
        btnExecuteMortgage.title = '';
      }

      propSellPayoutText.textContent = formatMoney(sellPayout);
      propSellMortgageNotice.classList.add('hidden');
    }

    modalPropertyManage.classList.remove('hidden');
  }

  function closePropertyManageModal() {
    modalPropertyManage.classList.add('hidden');
    activeManageTile = null;
  }

  function executeMortgage(tile) {
    const player = getActivePlayer();
    if (!player || !tile) return;

    if (tile.hasHotel || (tile.houses && tile.houses > 0)) {
      showToast('برای رهن ملک، ابتدا باید خانه‌ها یا هتل ساخته‌شده روی آن را بفروشید.', '⚠️');
      return;
    }

    const originalPrice = tile.defaultPrice;
    const mortgagePayout = Math.round(originalPrice * 0.60);

    tile.isMortgaged = true;
    tile.mortgagedAmount = mortgagePayout;
    player.cash += mortgagePayout;

    settlePlayerDebts(player);

    window.gameAudio.playCashChime();
    addGameLog(`🔒 ${player.name} ملک "${tile.name}" را با دریافت ${formatMoney(mortgagePayout)} (۶۰٪ قیمت) به بانک رهن داد.`, true);
    showToast(`ملک ${tile.name} رهن داده شد و مبلغ ${formatMoney(mortgagePayout)} به حسابتان افزوده شد.`, '🔒');

    closePropertyManageModal();
    renderBoardOwnerMarkers();
    updateActivePlayerDisplay();

    if (networkMode === 'host') broadcastGameState();
    else if (networkMode === 'client') sendClientAction('MORTGAGE', { tileId: tile.id });
  }

  function executeUnmortgage(tile) {
    const player = getActivePlayer();
    if (!player || !tile) return;

    const mortgagePayout = tile.mortgagedAmount || Math.round(tile.defaultPrice * 0.60);
    const unmortgageCost = mortgagePayout + Math.round(mortgagePayout * 0.10);

    if (player.cash < unmortgageCost) {
      window.gameAudio.playBuzzer();
      showToast('موجودی کافی برای فک رهن این ملک را ندارید!', '⚠️');
      return;
    }

    player.cash -= unmortgageCost;
    tile.isMortgaged = false;
    delete tile.mortgagedAmount;

    window.gameAudio.playCashChime();
    addGameLog(`🔓 ${player.name} با پرداخت ${formatMoney(unmortgageCost)} (شامل ۱۰٪ کارمزد بانک) ملک "${tile.name}" را از رهن خارج کرد.`, true);
    showToast(`ملک ${tile.name} با موفقیت فک رهن شد و فعال گردید!`, '✅');

    closePropertyManageModal();
    renderBoardOwnerMarkers();
    updateActivePlayerDisplay();

    if (networkMode === 'host') broadcastGameState();
    else if (networkMode === 'client') sendClientAction('UNMORTGAGE', { tileId: tile.id });
  }

  function executeSell(tile) {
    const player = getActivePlayer();
    if (!player || !tile) return;

    const originalPrice = tile.defaultPrice;
    const deduction = Math.round(originalPrice * 0.10);
    let payout = originalPrice - deduction;

    if (tile.hasHotel) {
      const hotelRefund = Math.round((tile.hotelPrice || 250000) * 0.5);
      player.cash += hotelRefund;
      tile.hasHotel = false;
      tile.houses = 0;
    } else if (tile.houses > 0) {
      const houseRefund = Math.round((tile.houses * (tile.housePrice || 50000)) * 0.5);
      player.cash += houseRefund;
      tile.houses = 0;
    }

    if (tile.isMortgaged) {
      const mortgagedLoan = tile.mortgagedAmount || Math.round(originalPrice * 0.60);
      payout = Math.max(0, payout - mortgagedLoan);
      tile.isMortgaged = false;
      delete tile.mortgagedAmount;
    }

    player.properties = player.properties.filter(id => id !== tile.id);
    player.cash += payout;

    settlePlayerDebts(player);

    window.gameAudio.playCashChime();
    addGameLog(`🏷️ ${player.name} ملک "${tile.name}" را با ۱۰٪ کسر فروخت و ${formatMoney(payout)} دریافت کرد.`, true);
    showToast(`ملک ${tile.name} به بانک واگذار شد و ${formatMoney(payout)} به حسابتان برگشت.`, '💰');

    closePropertyManageModal();
    renderBoardOwnerMarkers();
    updateActivePlayerDisplay();

    if (networkMode === 'host') broadcastGameState();
    else if (networkMode === 'client') sendClientAction('SELL', { tileId: tile.id });
  }

  if (btnExecuteMortgage) {
    btnExecuteMortgage.addEventListener('click', () => {
      if (activeManageTile) executeMortgage(activeManageTile);
    });
  }
  if (btnExecuteUnmortgage) {
    btnExecuteUnmortgage.addEventListener('click', () => {
      if (activeManageTile) executeUnmortgage(activeManageTile);
    });
  }
  if (btnExecuteSell) {
    btnExecuteSell.addEventListener('click', () => {
      if (activeManageTile) executeSell(activeManageTile);
    });
  }
  if (btnClosePropManage) {
    btnClosePropManage.addEventListener('click', closePropertyManageModal);
  }
  if (btnTileActionMortgage) {
    if (btnTileActionMortgage) btnTileActionMortgage.addEventListener('click', () => {
      const player = getActivePlayer();
      if (player) openPropertyManageModal(gameTiles[player.position]);
    });
  }

  // ----------------------------------------------------
  // ONLINE MULTIPLAYER (WEBRTC PEERJS) SYSTEM
  // ----------------------------------------------------
  let networkMode = 'offline'; // 'offline' | 'host' | 'client'
  let peerInstance = null;
  let roomCode = '';
  let myPlayerId = null;
  let clientConnections = [];
  let hostConnection = null;

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'VENT-';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function isMyTurnToAct() {
    // 1. In offline mode (single phone pass-and-play), always allow actions
    if (networkMode === 'offline') return true;

    // 2. If host has no connected clients, the host is playing alone/locally
    if (networkMode === 'host' && (!clientConnections || clientConnections.length === 0)) {
      return true;
    }

    const activePlayer = getActivePlayer();
    if (!activePlayer) return true;

    const activeId = Number(activePlayer.id);

    // 3. Resolve myPlayerId reliably: variable -> sessionStorage -> localStorage
    let myId = (myPlayerId !== null && myPlayerId !== undefined) ? Number(myPlayerId) : null;
    if (myId === null || isNaN(myId)) {
      try {
        const sess = sessionStorage.getItem('venture_my_player_id');
        if (sess) myId = Number(sess);
      } catch(e){}
    }
    if (myId === null || isNaN(myId)) {
      try {
        const stored = localStorage.getItem('venture_my_player_id');
        if (stored) myId = Number(stored);
      } catch(e){}
    }

    if ((myId === null || isNaN(myId)) && networkMode === 'host') {
      myId = Number(turnOrder[0] || 1);
      myPlayerId = myId;
      try {
        sessionStorage.setItem('venture_my_player_id', String(myId));
        localStorage.setItem('venture_my_player_id', String(myId));
      } catch(e){}
    }

    if (myId === null || isNaN(myId)) {
      // If client hasn't claimed a slot yet, default to active player so they aren't locked
      return true;
    }

    myPlayerId = myId;
    return myId === activeId;
  }

  // Minecraft-style live player presence bar in game view
  function updateGamePresenceBar() {
    if (!gamePresenceContainer || !gameOnlinePresenceList) return;

    if (networkMode === 'offline') {
      gamePresenceContainer.classList.add('hidden');
      return;
    }

    gamePresenceContainer.classList.remove('hidden');
    gamePresenceContainer.classList.add('flex');
    gameOnlinePresenceList.innerHTML = '';

    players.forEach(p => {
      let isOnline = false;
      let roleLabel = '';

      if (networkMode === 'host') {
        if (Number(p.id) === Number(myPlayerId)) {
          isOnline = true;
          roleLabel = '👑 میزبان';
        } else {
          const clientConn = clientConnections.find(c => Number(c.claimedPlayerId) === Number(p.id) && c.open);
          if (clientConn) {
            isOnline = true;
            roleLabel = '🟢 آنلاین';
          } else {
            isOnline = false;
            roleLabel = '🔴 قطع اتصال';
          }
        }
      } else if (networkMode === 'client') {
        if (Number(p.id) === Number(myPlayerId)) {
          isOnline = true;
          roleLabel = 'شما (🟢)';
        } else if (Number(p.id) === 1) {
          isOnline = !!(hostConnection && hostConnection.open);
          roleLabel = '👑 میزبان';
        } else {
          isOnline = true;
          roleLabel = '🟢 آنلاین';
        }
      }

      const badge = document.createElement('div');
      badge.className = `px-2.5 py-1 rounded-lg bg-slate-950 border ${isOnline ? 'border-emerald-500/50 text-emerald-200' : 'border-rose-500/50 text-rose-300'} font-bold flex items-center gap-1.5 text-xs shadow-sm`;
      badge.innerHTML = `
        <span class="w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}"></span>
        <span style="color: ${p.color};">${p.name}</span>
        <span class="text-[10px] px-1.5 py-0.5 rounded ${isOnline ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-rose-950 text-rose-300 border border-rose-500/40'}">${roleLabel}</span>
      `;
      gameOnlinePresenceList.appendChild(badge);
    });
  }

  function updateClientLobbyList() {
    if (!clientLobbyPlayersList) return;
    clientLobbyPlayersList.innerHTML = players.map(p => {
      const isMe = (Number(p.id) === Number(myPlayerId));
      const isHost = (Number(p.id) === 1);
      return `
        <div class="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="font-bold text-white" style="color: ${p.color};">${p.name}</span>
            ${isMe ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">شما</span>' : ''}
            ${isHost ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/40">میزبان</span>' : ''}
          </div>
          <span class="text-[11px] text-emerald-400 font-bold">🟢 آنلاین</span>
        </div>
      `;
    }).join('');
  }

  function updateTurnControlsUI() {
    const activePlayer = getActivePlayer();
    if (!activePlayer) return;

    const atmActionButtons = document.querySelectorAll('.atm-action-btn');
    const propertyActionButtons = document.querySelectorAll('.btn-card-action-buy, .btn-card-action-manage, .btn-card-action-rent');

    if (networkMode === 'offline') {
      if (gameNetworkStatusText) gameNetworkStatusText.textContent = '📱 حالت بازی آفلاین (تک‌گوشی)';
      if (gameMyPlayerBadge) gameMyPlayerBadge.classList.add('hidden');
      if (turnStatusBanner) {
        turnStatusBanner.className = 'mt-3 p-3 rounded-2xl border text-center text-sm font-black transition-all duration-300 shadow-lg turn-banner-active';
        if (turnStatusBannerIcon) turnStatusBannerIcon.textContent = '🎲';
        if (turnStatusBannerText) turnStatusBannerText.innerHTML = `نوبت <strong style="color: ${activePlayer.color};">${activePlayer.name}</strong> است! تمام گزینه‌ها فعال هستند.`;
      }
      if (diceArea) diceArea.classList.remove('pointer-events-none', 'opacity-50', 'is-locked');
      if (btnRollDice) {
        btnRollDice.classList.remove('pointer-events-none', 'opacity-50', 'is-locked');
        btnRollDice.disabled = false;
      }
      if (btnEndTurn) {
        btnEndTurn.classList.remove('pointer-events-none', 'opacity-50', 'is-locked');
        btnEndTurn.disabled = false;
      }
      if (btnManualLoan) {
        btnManualLoan.classList.remove('is-locked', 'pointer-events-none', 'opacity-40');
        btnManualLoan.removeAttribute('disabled');
      }
      atmActionButtons.forEach(btn => {
        btn.classList.remove('is-locked', 'pointer-events-none', 'opacity-40');
        btn.removeAttribute('disabled');
      });
      propertyActionButtons.forEach(btn => {
        btn.classList.remove('is-locked', 'pointer-events-none', 'opacity-40');
        btn.removeAttribute('disabled');
      });
      return;
    }

    const resolvedMyId = myPlayerId !== null && myPlayerId !== undefined ? Number(myPlayerId) : (networkMode === 'host' ? Number(turnOrder[0] || 1) : null);

    if (gameMyPlayerBadge && gameMyPlayerName && resolvedMyId) {
      gameMyPlayerBadge.classList.remove('hidden');
      gameMyPlayerBadge.classList.add('flex');
      const me = players.find(p => Number(p.id) === resolvedMyId);
      if (me) {
        gameMyPlayerName.textContent = me.name;
        gameMyPlayerName.style.backgroundColor = me.color;
      }
    }

    if (gameNetworkStatusText) {
      if (networkMode === 'host') {
        const count = clientConnections.length + 1;
        gameNetworkStatusText.textContent = `👑 میزبان اتاق ${roomCode} | 👥 ${count} دستگاه متصل`;
      } else {
        gameNetworkStatusText.textContent = `🌐 متصل به اتاق ${roomCode} | میزبان متصل`;
      }
    }

    updateGamePresenceBar();
    const myTurn = isMyTurnToAct();

    if (myTurn) {
      if (turnStatusBanner) {
        turnStatusBanner.className = 'mt-3 p-3 rounded-2xl border text-center text-sm font-black transition-all duration-300 shadow-lg turn-banner-active';
        if (turnStatusBannerIcon) turnStatusBannerIcon.textContent = '🟢';
        if (turnStatusBannerText) {
          turnStatusBannerText.innerHTML = `<span class="animate-pulse">🟢</span> <strong>نوبت شماست (${activePlayer.name})!</strong> تمام دکمه‌ها و گزینه‌ها برای شما فعال هستند. پس از اتمام کارهایتان، روی دکمه «تحویل خودپرداز» یا روی اسم نفر بعدی کلیک کنید.`;
        }
      }

      // Unlock manual loan button in header
      if (btnManualLoan) {
        btnManualLoan.classList.remove('is-locked', 'pointer-events-none', 'opacity-40');
        btnManualLoan.removeAttribute('disabled');
      }

      // Unlock all ATM action buttons
      atmActionButtons.forEach(btn => {
        btn.classList.remove('is-locked', 'pointer-events-none', 'opacity-40');
        btn.removeAttribute('disabled');
      });

      // Unlock all property market action buttons
      propertyActionButtons.forEach(btn => {
        btn.classList.remove('is-locked', 'pointer-events-none', 'opacity-40');
        btn.removeAttribute('disabled');
      });

      // Always unlock btnEndTurn when it's my turn
      if (btnEndTurn) {
        btnEndTurn.disabled = false;
        btnEndTurn.classList.remove('pointer-events-none', 'opacity-50', 'is-locked');
      }
      if (diceArea) diceArea.classList.remove('pointer-events-none', 'opacity-50', 'is-locked');
      if (btnRollDice) {
        btnRollDice.disabled = false;
        btnRollDice.classList.remove('opacity-50', 'pointer-events-none', 'is-locked');
      }
    } else {
      // Not my turn: gray out everything!
      if (turnStatusBanner) {
        turnStatusBanner.className = 'mt-3 p-3 rounded-2xl border text-center text-sm font-black transition-all duration-300 shadow-lg turn-banner-waiting';
        if (turnStatusBannerIcon) turnStatusBannerIcon.textContent = '⏳';
        if (turnStatusBannerText) {
          turnStatusBannerText.innerHTML = `نوبت <strong style="color: ${activePlayer.color};">${activePlayer.name}</strong> است... تمامی دکمه‌ها غیرفعال (گری‌اوت) هستند تا نوبت به شما برسد. <button id="btnClaimActiveTurnHelp" type="button" class="text-xs text-amber-300 underline font-bold mr-1 cursor-pointer hover:text-amber-200">اگر شما ${activePlayer.name} هستید، اینجا کلیک کنید تا قفل باز شود 👈</button>`;
          const claimHelp = document.getElementById('btnClaimActiveTurnHelp');
          if (claimHelp) {
            claimHelp.onclick = (e) => {
              e.stopPropagation();
              setDevicePlayerIdentity(activePlayer.id);
            };
          }
        }
      }

      // Lock Dice & Turn
      if (diceArea) diceArea.classList.add('pointer-events-none', 'opacity-50', 'is-locked');
      if (btnRollDice) {
        btnRollDice.disabled = true;
        btnRollDice.classList.add('opacity-50', 'pointer-events-none', 'is-locked');
      }
      if (btnEndTurn) {
        btnEndTurn.disabled = true;
        btnEndTurn.classList.add('opacity-50', 'pointer-events-none', 'is-locked');
      }

      // Lock Manual Loan button in header
      if (btnManualLoan) {
        btnManualLoan.classList.add('is-locked');
        btnManualLoan.setAttribute('disabled', 'true');
      }

      // Lock all ATM action buttons
      atmActionButtons.forEach(btn => {
        btn.classList.add('is-locked');
        btn.setAttribute('disabled', 'true');
      });

      // Lock all property market action buttons
      propertyActionButtons.forEach(btn => {
        btn.classList.add('is-locked');
        btn.setAttribute('disabled', 'true');
      });

      // Close open action modals
      if (modalLandPurchase) modalLandPurchase.classList.add('hidden');
      if (modalPropertyManage) modalPropertyManage.classList.add('hidden');
      if (modalSellProperty) modalSellProperty.classList.add('hidden');
      if (modalLoanInput) modalLoanInput.classList.add('hidden');
      if (modalAtmDeposit) modalAtmDeposit.classList.add('hidden');
      if (modalAtmWithdraw) modalAtmWithdraw.classList.add('hidden');
      if (modalAtmTransfer) modalAtmTransfer.classList.add('hidden');
      if (modalBuyHouses) modalBuyHouses.classList.add('hidden');
      if (modalBuyHotel) modalBuyHotel.classList.add('hidden');
      if (modalConfirmHotel) modalConfirmHotel.classList.add('hidden');
      if (modalNoMoney) modalNoMoney.classList.add('hidden');
      if (modalCardEvent) modalCardEvent.classList.add('hidden');
      if (modalChanceWheel) modalChanceWheel.classList.add('hidden');
    }
  }

  function getFullGameState() {
    return {
      players: JSON.parse(JSON.stringify(players)),
      startingCash,
      turnOrder: [...turnOrder],
      currentTurnIndex,
      gameStarted,
      diceRolled,
      gameTiles: gameTiles.map(t => ({
        id: t.id,
        defaultPrice: t.defaultPrice,
        housePrice: t.housePrice,
        hotelPrice: t.hotelPrice,
        houses: t.houses || 0,
        hasHotel: !!t.hasHotel,
        isMortgaged: !!t.isMortgaged,
        mortgagedAmount: t.mortgagedAmount || 0
      })),
      gameLogs: [...gameLogs].slice(-30)
    };
  }

  function broadcastGameState(extraEvent = null) {
    if (networkMode !== 'host') return;
    const msg = {
      type: 'SYNC_STATE',
      state: getFullGameState(),
      event: extraEvent
    };
    clientConnections.forEach(conn => {
      if (conn && conn.open) {
        try { conn.send(msg); } catch(e){}
      }
    });
  }

  function sendClientAction(actionName, payload = {}) {
    if (networkMode !== 'client' || !hostConnection || !hostConnection.open) return;
    let senderId = myPlayerId;
    if (senderId === null || senderId === undefined || isNaN(senderId)) {
      try {
        const sess = sessionStorage.getItem('venture_my_player_id');
        if (sess) senderId = Number(sess);
      } catch(e){}
    }
    if (senderId === null || senderId === undefined || isNaN(senderId)) {
      try {
        const stored = localStorage.getItem('venture_my_player_id');
        if (stored) senderId = Number(stored);
      } catch(e){}
    }
    hostConnection.send({
      type: 'CLIENT_ACTION',
      action: actionName,
      playerId: Number(senderId || 1),
      payload
    });
  }

  function applySyncedGameState(state, event = null) {
    if (!state) return;
    if (state.players && Array.isArray(state.players)) players = state.players;
    if (state.turnOrder && Array.isArray(state.turnOrder)) turnOrder = state.turnOrder;
    if (typeof state.currentTurnIndex === 'number') currentTurnIndex = state.currentTurnIndex;
    if (typeof state.startingCash === 'number') startingCash = state.startingCash;
    if (typeof state.diceRolled === 'boolean') diceRolled = state.diceRolled;
    if (typeof state.gameStarted === 'boolean') {
      gameStarted = state.gameStarted;
      if (gameStarted && setupView && gameView) {
        setupView.classList.add('hidden');
        gameView.classList.remove('hidden');
      }
    }
    if (state.gameTiles && Array.isArray(state.gameTiles)) {
      state.gameTiles.forEach(st => {
        const t = gameTiles.find(x => x.id === st.id);
        if (t) {
          t.defaultPrice = st.defaultPrice;
          if (st.housePrice) t.housePrice = st.housePrice;
          if (st.hotelPrice) t.hotelPrice = st.hotelPrice;
          t.houses = st.houses || 0;
          t.hasHotel = !!st.hasHotel;
          t.isMortgaged = !!st.isMortgaged;
          t.mortgagedAmount = st.mortgagedAmount || 0;
        }
      });
    }
    if (state.gameLogs && Array.isArray(state.gameLogs)) {
      gameLogs = state.gameLogs;
      renderLogs();
    }

    renderBoardTokens();
    renderBoardOwnerMarkers();
    renderBoardHouses();
    updateActivePlayerDisplay();
    updateGamePresenceBar();
    updateTurnControlsUI();
  }

  function initPeerAsHost(requestedCode) {
    const code = (requestedCode || generateRoomCode()).toUpperCase();
    roomCode = code;
    const peerId = 'vnt-' + code.toLowerCase().replace(/[^a-z0-9]/g, '');

    try {
      if (peerInstance) peerInstance.destroy();
    } catch(e){}

    if (typeof Peer === 'undefined') {
      showToast('کتابخانه ارتباط آنلاین در دسترس نیست.', '⚠️');
      return;
    }

    peerInstance = new Peer(peerId, {
      debug: 1,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ]
      }
    });

      peerInstance.on('open', () => {
      networkMode = 'host';
      myPlayerId = turnOrder[0] || 1;
      if (hostRoomCodeDisplay) hostRoomCodeDisplay.textContent = roomCode;

      const curUrl = window.location.href.split('#')[0];
      const joinUrl = curUrl + '#room=' + roomCode;
      renderHostQrCode(joinUrl);
      updateHostConnectedList();
      showToast(`اتاق با کد ${roomCode} با موفقیت ساخته شد!`, '👑');
      startHostSyncTimer();
    });

    peerInstance.on('connection', (conn) => {
      clientConnections.push(conn);

      conn.on('open', () => {
        conn.send({
          type: 'ROOM_WELCOME',
          roomCode,
          players,
          turnOrder,
          startingCash,
          gameStarted
        });
        if (gameStarted) {
          conn.send({
            type: 'GAME_START',
            state: getFullGameState()
          });
        }
        updateHostConnectedList();
        showToast('یک دستگاه جدید به بازی متصل شد! 📱', 'ℹ️');
      });

      conn.on('data', (data) => {
        handleHostReceivedData(conn, data);
      });

      conn.on('close', () => {
        clientConnections = clientConnections.filter(c => c !== conn);
        updateHostConnectedList();
        showToast('یک دستگاه ارتباطش قطع شد.', 'ℹ️');
        broadcastGameState();
      });
    });

    peerInstance.on('error', (err) => {
      console.warn('Host Peer error:', err);
      if (err.type === 'unavailable-id') {
        initPeerAsHost(generateRoomCode());
      } else {
        showToast('پیام شبکه: ' + (err.type || err), '⚠️');
      }
    });
  }

  let hostSyncTimer = null;
  function startHostSyncTimer() {
    if (hostSyncTimer) clearInterval(hostSyncTimer);
    hostSyncTimer = setInterval(() => {
      if (networkMode === 'host' && gameStarted && clientConnections.length > 0) {
        broadcastGameState();
      }
    }, 2500);
  }

  function handleHostReceivedData(conn, data) {
    if (!data || !data.type) return;

    if (data.type === 'CLAIM_PLAYER') {
      // Find unassigned player or assigned
      let pId = data.playerId ? Number(data.playerId) : null;
      if (!pId) {
        const freePlayer = players.find(p => Number(p.id) !== Number(myPlayerId) && !clientConnections.some(c => c !== conn && Number(c.claimedPlayerId) === Number(p.id)));
        pId = freePlayer ? freePlayer.id : (clientConnections.indexOf(conn) + 2);
      }
      pId = Number(pId);
      conn.claimedPlayerId = pId;
      const customName = (data.customName || data.deviceName || '').trim();
      const p = players.find(x => Number(x.id) === Number(pId));
      if (p) {
        if (customName) {
          p.name = customName;
        }
        conn.playerName = p.name;
      }

      window.gameAudio.playCashChime();
      renderPlayers();
      renderTurnOrder();
      updateHostConnectedList();
      updateGamePresenceBar();
      broadcastGameState({ type: 'PLAYER_JOINED', playerName: p ? p.name : 'بازیکن جدید' });
      showToast(`🎮 «${p ? p.name : 'بازیکن جدید'}» وارد بازی شد! (🟢 آنلاین)`, '🎮');
      addGameLog(`🌐 بازیکن «${p ? p.name : 'مهمان'}» به اتاق بازی متصل شد.`, true);

      // Confirm assignment back to client
      conn.send({
        type: 'CLAIM_CONFIRMED',
        playerId: pId,
        playerName: p ? p.name : '',
        hostName: players.find(x => Number(x.id) === Number(myPlayerId))?.name || 'میزبان'
      });

      if (gameStarted) {
        conn.send({
          type: 'GAME_START',
          state: getFullGameState()
        });
      }
    } else if (data.type === 'CLIENT_ACTION') {
      handleClientActionOnHost(data.action, data.playerId, data.payload);
    }
  }

  function handleClientActionOnHost(action, pId, payload) {
    payload = payload || {};
    const activePlayer = getActivePlayer();

    // Verify turn permission for turn-bound actions
    const turnRestrictedActions = [
      'PASS_GO', 'ATM_DEPOSIT', 'ATM_WITHDRAW', 'ATM_TRANSFER',
      'SWITCH_PLAYER', 'BUY_LAND', 'BUY_HOUSES', 'BUY_HOTEL',
      'TAKE_LOAN', 'REPAY_LOAN', 'PASS_LAND', 'MORTGAGE',
      'UNMORTGAGE', 'SELL', 'END_TURN', 'APPLY_CHANCE_CARD'
    ];

    if (turnRestrictedActions.includes(action) && Number(pId) !== Number(activePlayer.id)) {
      console.warn(`Action ${action} rejected: player ${pId} is not active player (${activePlayer.id})`);
      return;
    }

    const senderId = payload.playerId || payload.buyerId || payload.payerId || pId;
    const actingPlayer = players.find(p => Number(p.id) === Number(senderId)) || activePlayer;
    if (!actingPlayer) return;

    if (action === 'PASS_GO') {
      handlePassGo(actingPlayer);
      updateActivePlayerDisplay();
      broadcastGameState({ type: 'PASS_GO', playerId: actingPlayer.id });
    } else if (action === 'ATM_DEPOSIT') {
      const amount = Math.max(0, parseInt(payload.amount, 10) || 0);
      if (amount > 0) {
        actingPlayer.cash += amount;
        addGameLog(`💵 واریز به حساب: مبلغ ${formatMoney(amount)} نقداً به حساب ${actingPlayer.name} واریز گردید.`);
        settlePlayerDebts(actingPlayer);
        updateActivePlayerDisplay();
        broadcastGameState();
      }
    } else if (action === 'ATM_WITHDRAW') {
      const amount = Math.max(0, parseInt(payload.amount, 10) || 0);
      if (amount > 0 && actingPlayer.cash >= amount) {
        actingPlayer.cash -= amount;
        addGameLog(`💸 پرداخت به بانک: مبلغ ${formatMoney(amount)} از موجودی ${actingPlayer.name} کسر شد.`);
        updateActivePlayerDisplay();
        broadcastGameState();
      }
    } else if (action === 'ATM_TRANSFER') {
      const target = players.find(p => Number(p.id) === Number(payload.targetId));
      const amount = Math.max(0, parseInt(payload.amount, 10) || 0);
      if (target && amount > 0 && actingPlayer.cash >= amount) {
        actingPlayer.cash -= amount;
        target.cash += amount;
        addGameLog(`💳 انتقال کارت‌به‌کارت: مبلغ ${formatMoney(amount)} از حساب ${actingPlayer.name} به حساب ${target.name} واریز شد.`);
        settlePlayerDebts(target);
        updateActivePlayerDisplay();
        broadcastGameState();
      }
    } else if (action === 'SWITCH_PLAYER') {
      const activeP = getActivePlayer();
      if (Number(pId) === Number(activeP.id)) {
        const targetId = Number(payload.targetPlayerId || payload.playerId);
        const targetIndex = turnOrder.map(Number).indexOf(targetId);
        if (targetIndex !== -1 && targetIndex !== currentTurnIndex) {
          const prevName = activeP.name;
          currentTurnIndex = targetIndex;
          diceRolled = false;
          const nextPlayer = getActivePlayer();
          addGameLog(`⏭️ نوبت بازی توسط ${prevName} به ${nextPlayer.name} واگذار شد.`, true);
          updateActivePlayerDisplay();
          broadcastGameState({ type: 'SWITCH_PLAYER', targetPlayerId: targetId });
        }
      }
    } else if (action === 'BUY_LAND') {
      const tile = gameTiles.find(t => t.id === payload.tileId);
      if (tile && !actingPlayer.properties.includes(tile.id)) {
        if (actingPlayer.cash >= tile.defaultPrice) {
          actingPlayer.cash -= tile.defaultPrice;
          actingPlayer.properties.push(tile.id);
          addGameLog(`🏛️ ${actingPlayer.name} ملک "${tile.faName || tile.name}" را به قیمت ${formatMoney(tile.defaultPrice)} خرید و ثبت کرد.`, true);
          updateActivePlayerDisplay();
        }
      }
      broadcastGameState({ type: 'PROPERTY_BOUGHT', playerId: actingPlayer.id, tileId: payload.tileId });
    } else if (action === 'BUY_HOUSES') {
      const grp = window.GAME_DATA.PROPERTY_GROUPS[payload.groupId];
      const cost = parseInt(payload.cost, 10) || 0;
      const addPerLand = parseInt(payload.addPerLand, 10) || 0;
      if (grp && cost > 0 && actingPlayer.cash >= cost) {
        actingPlayer.cash -= cost;
        const tiles = grp.tileIds.map(id => gameTiles.find(t => t.id === id)).filter(Boolean);
        tiles.forEach(t => {
          t.houses = Math.min(3, (t.houses || 0) + addPerLand);
        });
        addGameLog(`🏠 ${actingPlayer.name} تعداد ${payload.totalHouses} خانه برای ${grp.name} به ارزش ${formatMoney(cost)} خریداری کرد.`, true);
        updateActivePlayerDisplay();
        renderBoardHouses();
        broadcastGameState({ type: 'HOUSES_BOUGHT', playerId: actingPlayer.id, groupId: payload.groupId });
      }
    } else if (action === 'BUY_HOTEL') {
      const tile = gameTiles.find(t => t.id === payload.tileId);
      const hotelCost = parseInt(payload.hotelCost, 10) || 250000;
      if (tile && actingPlayer.cash >= hotelCost) {
        actingPlayer.cash -= hotelCost;
        tile.houses = 0;
        tile.hasHotel = true;
        addGameLog(`🏨 ${actingPlayer.name} با پرداخت ${formatMoney(hotelCost)} یک هتل روی زمین "${tile.name}" ساخت و ۳ خانه حذف گردید.`, true);
        updateActivePlayerDisplay();
        renderBoardHouses();
        broadcastGameState({ type: 'HOTEL_BOUGHT', playerId: actingPlayer.id, tileId: tile.id });
      }
    } else if (action === 'TAKE_LOAN') {
      const amount = Math.min(300000, Math.max(0, parseInt(payload.amount, 10) || 0));
      if (amount > 0 && actingPlayer.debt <= 0) {
        actingPlayer.cash += amount;
        actingPlayer.debt = amount;
        settlePlayerDebts(actingPlayer);
        addGameLog(`🏦 ${actingPlayer.name} مبلغ ${formatMoney(amount)} وام بانکی دریافت کرد.`, true);
        updateActivePlayerDisplay();
        broadcastGameState();
      }
    } else if (action === 'REPAY_LOAN') {
      if (actingPlayer.debt > 0 && actingPlayer.cash >= actingPlayer.debt) {
        const cleared = actingPlayer.debt;
        actingPlayer.cash -= cleared;
        actingPlayer.debt = 0;
        addGameLog(`💳 ${actingPlayer.name} بدهی وام خود به مبلغ ${formatMoney(cleared)} را با بانک تسویه کرد.`, true);
        updateActivePlayerDisplay();
        broadcastGameState();
      }
    } else if (action === 'PASS_LAND') {
      closeLandPurchaseModal();
      broadcastGameState();
    } else if (action === 'MORTGAGE') {
      const tile = gameTiles.find(t => t.id === payload.tileId);
      if (tile) executeMortgage(tile);
    } else if (action === 'UNMORTGAGE') {
      const tile = gameTiles.find(t => t.id === payload.tileId);
      if (tile) executeUnmortgage(tile);
    } else if (action === 'SELL') {
      const tile = gameTiles.find(t => t.id === payload.tileId);
      if (tile) executeSell(tile);
    } else if (action === 'PAY_RENT') {
      const owner = players.find(p => p.id === payload.ownerId);
      const tile = gameTiles.find(t => t.id === payload.tileId);
      const rentAmount = parseInt(payload.rentAmount, 10) || (tile && actingPlayer ? calculateRent(tile, actingPlayer) : 0);
      if (owner && tile && rentAmount > 0) {
        executeRentPayment(actingPlayer, owner, tile, rentAmount);
        broadcastGameState({ type: 'RENT_PAID' });
      }
    } else if (action === 'APPLY_CHANCE_CARD') {
      if (payload.card) {
        executeCardEffect(actingPlayer, payload.card);
      }
    } else if (action === 'END_TURN') {
      btnEndTurn.click();
      broadcastGameState();
    }
  }

  function connectToHostRoom(code, chosenName = '') {
    const cleanCode = (code || '').toUpperCase().trim();
    if (!cleanCode) {
      showToast('لطفاً کد اتاق را وارد کنید.', '⚠️');
      return;
    }
    roomCode = cleanCode;
    const targetPeerId = 'vnt-' + cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (setupFormsContainer) setupFormsContainer.classList.add('hidden');
    joinStatusBox.classList.remove('hidden');
    joinStatusText.innerHTML = `<span>⏳</span><span>در حال اتصال به اتاق ${cleanCode}...</span>`;
    joinStatusText.className = 'font-bold text-amber-400 flex items-center justify-center gap-1.5';

    try {
      if (peerInstance) peerInstance.destroy();
    } catch(e){}

    if (typeof Peer === 'undefined') {
      showToast('کتابخانه ارتباط آنلاین در دسترس نیست.', '⚠️');
      return;
    }

    peerInstance = new Peer({
      debug: 1,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ]
      }
    });

    peerInstance.on('open', () => {
      hostConnection = peerInstance.connect(targetPeerId, { reliable: true });

      hostConnection.on('open', () => {
        networkMode = 'client';
        if (setupFormsContainer) setupFormsContainer.classList.add('hidden');
        joinStatusText.innerHTML = `<span>✅</span><span>به اتاق ${roomCode} متصل شدید!</span>`;
        joinStatusText.className = 'font-bold text-emerald-400 flex items-center justify-center gap-1.5';
        if (clientWaitingLobby) clientWaitingLobby.classList.remove('hidden');
        showToast('با موفقیت به میزبان وصل شدید!', '✅');

        // Automatically claim slot with user's entered name
        const pName = chosenName || (inputJoinPlayerName ? inputJoinPlayerName.value.trim() : '') || 'بازیکن مهمان';
        hostConnection.send({
          type: 'CLAIM_PLAYER',
          customName: pName
        });
      });

      hostConnection.on('data', (data) => {
        handleClientReceivedData(data);
      });

      hostConnection.on('close', () => {
        showToast('ارتباط با میزبان قطع شد.', '⚠️');
        joinStatusText.innerHTML = `<span>❌</span><span>ارتباط با میزبان قطع شد.</span>`;
        joinStatusText.className = 'font-bold text-rose-400 flex items-center justify-center gap-1.5';
      });

      hostConnection.on('error', (err) => {
        showToast('خطای اتصال به میزبان: ' + err, '❌');
      });
    });

    peerInstance.on('error', (err) => {
      console.warn('Client peer error:', err);
      joinStatusText.innerHTML = `<span>❌</span><span>اتاق یافت نشد. لطفاً کد را بررسی کنید.</span>`;
      joinStatusText.className = 'font-bold text-rose-400 flex items-center justify-center gap-1.5';
      showToast('اتاق پیدا نشد یا آفلاین است.', '⚠️');
    });
  }

  function handleClientReceivedData(data) {
    if (!data || !data.type) return;

    if (data.type === 'ROOM_WELCOME') {
      if (data.players) {
        players = data.players;
      }
      if (data.turnOrder) {
        turnOrder = data.turnOrder;
      }
      if (data.startingCash) {
        startingCash = data.startingCash;
      }
      updateClientLobbyList();
      if (setupFormsContainer) setupFormsContainer.classList.add('hidden');
      if (data.gameStarted) {
        setupView.classList.add('hidden');
        gameView.classList.remove('hidden');
        updateGamePresenceBar();
      }
    } else if (data.type === 'CLAIM_CONFIRMED') {
      myPlayerId = Number(data.playerId);
      try {
        sessionStorage.setItem('venture_my_player_id', String(myPlayerId));
        localStorage.setItem('venture_my_player_id', String(myPlayerId));
      } catch(e){}
      if (clientAssignedPlayerBadge) {
        clientAssignedPlayerBadge.textContent = `${data.playerName} (بازیکن ${data.playerId})`;
      }
      if (clientHostNameText) {
        clientHostNameText.textContent = data.hostName || 'میزبان';
      }
      updateClientLobbyList();
      updateActivePlayerDisplay();
      updateTurnControlsUI();
      showToast(`شما با موفقیت به عنوان «${data.playerName}» ثبت شدید!`, '🎮');
    } else if (data.type === 'GAME_START') {
      applySyncedGameState(data.state);
      setupView.classList.add('hidden');
      gameView.classList.remove('hidden');
      window.gameAudio.playCashChime();
      showToast('بازی توسط میزبان آغاز شد!', '🎉');
    } else if (data.type === 'SYNC_STATE') {
      applySyncedGameState(data.state, data.event);
      updateClientLobbyList();
      updateGamePresenceBar();
    } else if (data.type === 'EVENT_DICE_ROLLED') {
      renderDiceFaces(data.val1, data.val2);
      const sum = data.val1 + data.val2;
      if (diceResultText) diceResultText.textContent = `تاس اول: ${data.val1} | تاس دوم: ${data.val2} (مجموع: ${sum})`;
      if (diceSumBadge) diceSumBadge.textContent = `مهره ${sum} خانه به جلو حرکت می‌کند`;
    }
  }

  function populateJoinPlayerSelect() {
    if (!selectJoinPlayer) return;
    selectJoinPlayer.innerHTML = players.map(p => {
      return `<option value="${p.id}">${p.name} (مهره ${p.id})</option>`;
    }).join('');
  }

  function renderHostQrCode(url) {
    if (!hostQrCode) return;
    hostQrCode.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
      try {
        new QRCode(hostQrCode, {
          text: url,
          width: 140,
          height: 140,
          colorDark: '#0f172a',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
      } catch(e) {
        console.warn('QR error:', e);
      }
    }
  }

  function updateHostConnectedList() {
    if (!hostConnectedPeersList) return;
    hostConnectedPeersList.innerHTML = '';

    const hostEl = document.createElement('div');
    hostEl.className = 'p-2.5 rounded-lg bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-between text-xs';
    const hostPlayer = players.find(p => p.id === myPlayerId) || players[0];
    hostEl.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="text-sm">👑</span>
        <span class="font-bold text-white">این گوشی (میزبان)</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${hostPlayer?.color || '#10b981'};"></span>
        <span class="font-bold text-indigo-200">${hostPlayer?.name || 'بازیکن ۱'}</span>
      </div>
    `;
    hostConnectedPeersList.appendChild(hostEl);

    clientConnections.forEach((conn, idx) => {
      const clientPlayer = players.find(p => p.id === conn.claimedPlayerId);
      const clientEl = document.createElement('div');
      clientEl.className = 'p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs';
      clientEl.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-sm">📱</span>
          <span class="font-bold text-slate-300">گوشی ${idx + 2}</span>
        </div>
        <div class="flex items-center gap-1.5">
          ${clientPlayer ? `
            <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${clientPlayer.color};"></span>
            <span class="font-bold text-emerald-300">${clientPlayer.name}</span>
          ` : `
            <span class="text-slate-500 italic">در حال انتخاب بازیکن...</span>
          `}
        </div>
      `;
      hostConnectedPeersList.appendChild(clientEl);
    });

    if (hostConnectedCount) {
      hostConnectedCount.textContent = `${clientConnections.length + 1} دستگاه متصل`;
    }
  }

  function initOnlineManager() {
    if (btnModeOffline) {
      btnModeOffline.addEventListener('click', () => {
        networkMode = 'offline';
        myPlayerId = null;
        panelOnlineSetup.classList.add('hidden');
        if (setupFormsContainer) setupFormsContainer.classList.remove('hidden');
        btnModeOffline.className = 'px-3 sm:px-4 py-1.5 rounded-lg transition active:scale-95 bg-emerald-600 text-white shadow';
        btnModeOnline.className = 'px-3 sm:px-4 py-1.5 rounded-lg transition active:scale-95 text-slate-300 hover:text-white';
        try { if (peerInstance) peerInstance.destroy(); } catch(e){}
        updateGamePresenceBar();
        showToast('حالت بازی آفلاین (تک‌گوشی) انتخاب شد.', '📱');
      });
    }

    if (btnModeOnline) {
      btnModeOnline.addEventListener('click', () => {
        panelOnlineSetup.classList.remove('hidden');
        btnModeOnline.className = 'px-3 sm:px-4 py-1.5 rounded-lg transition active:scale-95 bg-indigo-600 text-white shadow';
        btnModeOffline.className = 'px-3 sm:px-4 py-1.5 rounded-lg transition active:scale-95 text-slate-300 hover:text-white';
        if (!roomCode) {
          initPeerAsHost();
        }
      });
    }

    if (tabHost) {
      tabHost.addEventListener('click', () => {
        viewHostLobby.classList.remove('hidden');
        viewJoinLobby.classList.add('hidden');
        if (setupFormsContainer) setupFormsContainer.classList.remove('hidden');
        tabHost.className = 'px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-indigo-600 text-white shadow-md transition';
        tabJoin.className = 'px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-slate-300 hover:text-white transition';
        if (!roomCode || networkMode !== 'host') {
          initPeerAsHost();
        }
      });
    }

    if (tabJoin) {
      tabJoin.addEventListener('click', () => {
        viewJoinLobby.classList.remove('hidden');
        viewHostLobby.classList.add('hidden');
        // User requirement: When joining, hide host settings so joiner does not see editable setup forms
        if (setupFormsContainer) setupFormsContainer.classList.add('hidden');
        tabJoin.className = 'px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-indigo-600 text-white shadow-md transition';
        tabHost.className = 'px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-slate-300 hover:text-white transition';
      });
    }

    if (btnCopyRoomCode) {
      btnCopyRoomCode.addEventListener('click', () => {
        if (roomCode) {
          copyTextToClipboard(roomCode);
          showToast(`کد اتاق (${roomCode}) کپی شد! 📋`, '✅');
        }
      });
    }

    if (btnCopyJoinLink) {
      btnCopyJoinLink.addEventListener('click', () => {
        if (roomCode) {
          const curUrl = window.location.href.split('#')[0];
          const joinUrl = curUrl + '#room=' + roomCode;
          copyTextToClipboard(joinUrl);
          showToast('لینک دعوت به بازی در حافظه کپی شد! 🔗', '✅');
        }
      });
    }

    if (btnConnectToHost) {
      btnConnectToHost.addEventListener('click', () => {
        const code = inputJoinRoomCode.value;
        const name = inputJoinPlayerName ? inputJoinPlayerName.value.trim() : '';
        connectToHostRoom(code, name);
      });
    }

    if (btnConfirmJoinPlayer) {
      btnConfirmJoinPlayer.addEventListener('click', () => {
        const chosenId = parseInt(selectJoinPlayer.value, 10);
        myPlayerId = chosenId;
        const p = players.find(x => x.id === chosenId);
        if (hostConnection && hostConnection.open) {
          hostConnection.send({
            type: 'CLAIM_PLAYER',
            playerId: chosenId,
            deviceName: p ? p.name : 'مهمان'
          });
        }
        showToast(`شما به عنوان "${p?.name || 'بازیکن'}" ثبت شدید. منتظر شروع بازی باشید!`, '🎉');
        joinStatusText.innerHTML = `<span>🎮</span><span>شما به عنوان <strong>${p?.name || ''}</strong> ثبت شدید!</span>`;
      });
    }

    if (gameMyPlayerBadge) {
      gameMyPlayerBadge.addEventListener('click', () => {
        if (!players || players.length === 0) return;
        const resolvedId = myPlayerId !== null && myPlayerId !== undefined ? Number(myPlayerId) : 1;
        const curIdx = players.findIndex(p => Number(p.id) === resolvedId);
        const nextIdx = (curIdx + 1) % players.length;
        setDevicePlayerIdentity(players[nextIdx].id);
      });
    }

    checkUrlForRoomCode();
  }

  function checkUrlForRoomCode() {
    if (window.location.hash) {
      const match = window.location.hash.match(/room=([A-Za-z0-9-]+)/i);
      if (match && match[1]) {
        const code = match[1].toUpperCase();
        panelOnlineSetup.classList.remove('hidden');
        btnModeOnline.className = 'px-3 sm:px-4 py-1.5 rounded-lg transition active:scale-95 bg-indigo-600 text-white shadow';
        btnModeOffline.className = 'px-3 sm:px-4 py-1.5 rounded-lg transition active:scale-95 text-slate-300 hover:text-white';
        tabJoin.click();
        inputJoinRoomCode.value = code;
        showToast(`کد اتاق ${code} از لینک دریافت شد. روی اتصال کلیک کنید.`, '🔗');
      }
    }
  }

  // Initial Boot: explicitly hide all modals and overlays on startup
  [
    modalLandPurchase,
    modalSellProperty,
    modalPropertyManage,
    modalNoMoney,
    modalLoanInput,
    modalCardEvent,
    modalRentPayment,
    modalBanker,
    modalBuyHouses,
    modalBuyHotel,
    modalConfirmHotel,
    modalChanceWheel,
    toastNotice,
    tileHighlight
  ].forEach(el => {
    if (el) el.classList.add('hidden');
  });

  renderPropertyPrices();
  renderPlayers();
  renderTurnOrder();
  initOnlineManager();

})();
