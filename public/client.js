const socket = io();

const EVENT_SECRET_CODE = '05122026';
const MAX_NAME_LENGTH = 20;
const EVENT_CONFETTI_MAX_MS = 30000;

const TOMBOLA_MEANINGS = {
    1: "L'Italia",
    2: "'A criatura",
    3: "'A jatta",
    4: "'O puorco",
    5: "'A mano",
    6: "Chella che guarda 'nterra",
    7: "'A scuppetta",
    8: "'A maronna",
    9: "'A figliata",
    10: "'E fasule",
    11: "'E surice",
    12: "'E surdate",
    13: "Sant' Antonio",
    14: "'O mbriaco",
    15: "'O guaglione",
    16: "'O culo",
    17: "'A disgrazia",
    18: "'O sanghe",
    19: "'A resata",
    20: "'A festa",
    21: "'A femmena annura",
    22: "'O pazzo",
    23: "'O scemo",
    24: "'E gguardie",
    25: "Natale",
    26: "Nanninella",
    27: "'O cantero",
    28: "'E zzizze",
    29: "'O pate d''e criature",
    30: "'E palle d'o tenente",
    31: "'O padrone 'e casa",
    32: "'O capitone",
    33: "Ll'anne 'e Cristo",
    34: "'A capa",
    35: "L'aucielluzzo",
    36: "'E castagnelle",
    37: "'O monaco",
    38: "'E mmazzate",
    39: "'A funa 'nganna",
    40: "'A paposcia",
    41: "'O curtiello",
    42: "'O ccafè",
    43: "'A femmena 'ncopp' 'o balcone",
    44: "'E ccancelle",
    45: "'O vino",
    46: "'E denare",
    47: "'O muorto",
    48: "'O muorto che parla",
    49: "'O piezzo 'e carne",
    50: "'O ppane",
    51: "'O ciardino",
    52: "'A mamma",
    53: "'O viecchio",
    54: "'O cappiello",
    55: "'A museca",
    56: "'A caruta",
    57: "'O scartellato",
    58: "'O paccotto",
    59: "'E pile",
    60: "Se lamenta",
    61: "'O cacciatore",
    62: "'O muorto acciso",
    63: "'A sposa",
    64: "'A sciammeria",
    65: "'O chianto",
    66: "'E ddoie zetelle",
    67: "'O totano int' 'a chitarra",
    68: "'A zuppa cotta",
    69: "Sott' 'e 'ncoppo",
    70: "'O palazzo",
    71: "L'ommo 'e merda",
    72: "'A meraviglia",
    73: "'O spitale",
    74: "'A rotta",
    75: "Pullecenella",
    76: "'A funtana",
    77: "'E diavule",
    78: "'A bella figliola",
    79: "'O mariuolo",
    80: "'A vocca",
    81: "'E sciure",
    82: "'A tavula 'mbandita",
    83: "'O maletiempo",
    84: "'A cchiesa",
    85: "Ll'aneme 'o priatorio",
    86: "'A puteca",
    87: "'E perucchie",
    88: "'E casecavalle",
    89: "'A vecchia",
    90: "'A paura"
};

function isEventUrl() {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    return cleanPath.endsWith(`/${EVENT_SECRET_CODE}`);
}

// Schermate
const menuContainer = document.getElementById('menu-container');
const homeScreen = document.getElementById('home-screen');
const eventHostScreen = document.getElementById('event-host-screen');
const joinScreen = document.getElementById('join-screen');
const playerConfigScreen = document.getElementById('player-config-screen');
const lobbyScreen = document.getElementById('lobby-screen');
const hostGameScreen = document.getElementById('host-game-screen');
const playerGameScreen = document.getElementById('player-game-screen');

// Controlli Evento / Home
const inputEventHostName = document.getElementById('input-event-host-name');
const btnCreateEvent = document.getElementById('btn-create-event');
const btnJoinEventPlayer = document.getElementById('btn-join-event-player');
const eventHostError = document.getElementById('event-host-error');

const inputHostName = document.getElementById('input-host-name');
const homeError = document.getElementById('home-error');
const btnCreate = document.getElementById('btn-create');
const btnJoin = document.getElementById('btn-join');
const btnVerifyPin = document.getElementById('btn-verify-pin');
const btnBackHome = document.getElementById('btn-back-home');
const btnBackJoin = document.getElementById('btn-back-join');
const btnJoinRoom = document.getElementById('btn-join-room');
const btnStartGame = document.getElementById('btn-start-game');

const inputPin = document.getElementById('input-pin');
const inputName = document.getElementById('input-name');
const inputCards = document.getElementById('input-cards');
const cardsCountGroup = document.getElementById('cards-count-group');
const eventSingleCardNote = document.getElementById('event-single-card-note');
const joinError = document.getElementById('join-error');

const displayPin = document.getElementById('display-pin');
const hostControls = document.getElementById('host-controls');
const playerWaiting = document.getElementById('player-waiting');
const playersList = document.getElementById('players-list');
const playerCount = document.getElementById('player-count');
const eventBoardPicker = document.getElementById('event-board-picker');
const selectBoardHolder = document.getElementById('select-board-holder');

// Modale modifica nomi giocatori (solo evento)
const btnOpenRenameModal = document.getElementById('btn-open-rename-modal');
const renameModal = document.getElementById('rename-modal');
const btnCloseRenameModal = document.getElementById('btn-close-rename-modal');
const selectRenamePlayer = document.getElementById('select-rename-player');
const inputRenamePlayer = document.getElementById('input-rename-player');
const renameFeedback = document.getElementById('rename-feedback');
const btnSavePlayerName = document.getElementById('btn-save-player-name');

// Audio, neve e coriandoli evento
const snowLayer = document.getElementById('snow-layer');
const confettiLayer = document.getElementById('confetti-layer');
const cannonLeft = document.getElementById('cannon-left');
const cannonRight = document.getElementById('cannon-right');
const bgMusic = document.getElementById('bg-music');
const eventAudioBox = document.getElementById('event-audio-box');
const btnToggleMusic = document.getElementById('btn-toggle-music');

// Controlli Gioco Host / Evento Host
const btnExtract = document.getElementById('btn-extract');
const hostExtractedCounter = document.getElementById('host-extracted-counter');
const hostLastSixContainer = document.getElementById('host-last-six-container');
const hostBoardGrid = document.getElementById('host-board-grid');
const eventHostCardsSection = document.getElementById('event-host-cards-section');
const eventHostCardsGrid = document.getElementById('event-host-cards-grid');

// Controlli Gioco Giocatore / Assegnatario Tabellone Evento
const playerExtractedCounter = document.getElementById('player-extracted-counter');
const playerLastSixContainer = document.getElementById('player-last-six-container');
const playerCardsGrid = document.getElementById('player-cards-grid');
const btnExtractEventHolder = document.getElementById('btn-extract-event-holder');
const eventHolderBoardSection = document.getElementById('event-holder-board-section');
const eventHolderBoardGrid = document.getElementById('event-holder-board-grid');

// Avvisi e finestre
const winBanner = document.getElementById('win-banner');
const numberBanner = document.getElementById('number-banner');
const prizesModal = document.getElementById('prizes-modal');
const prizesTableBody = document.getElementById('prizes-table-body');
const btnOpenPrizesHost = document.getElementById('btn-open-prizes-host');
const btnOpenPrizesPlayer = document.getElementById('btn-open-prizes-player');
const btnCloseModal = document.getElementById('btn-close-modal');

const gameoverModal = document.getElementById('gameover-modal');
const gameoverTableBody = document.getElementById('gameover-table-body');
const btnExitHome = document.getElementById('btn-exit-home');

let currentPin = '';
let isHost = false;
let isEventRoom = isEventUrl();
let isPlayerBoardHolder = false;
let currentHostName = '';
let currentHostToken = '';
let currentPlayerToken = '';
let lobbyPlayersCache = [];
let isLeavingManually = false;
let isGameOverClient = false;
let confettiPlayedForGame = false;
let confettiCleanupTimeout = null;
let allExtractedClient = [];
let pendingHostNumberClient = null;
let eventCooldownUntilClient = 0;
let cooldownInterval = null;
let winTimeout = null;
let numberTimeout = null;
let musicMuted = false;

function populateRenameSelect(selectedToken = '') {
    if (!selectRenamePlayer) return;
    const prevValue = selectedToken || selectRenamePlayer.value;
    selectRenamePlayer.innerHTML = '';

    if (lobbyPlayersCache.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Nessun giocatore connesso.';
        selectRenamePlayer.appendChild(opt);
        if (inputRenamePlayer) inputRenamePlayer.value = '';
        return;
    }

    lobbyPlayersCache.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.token;
        opt.textContent = p.name;
        selectRenamePlayer.appendChild(opt);
    });

    const exists = lobbyPlayersCache.some(p => p.token === prevValue);
    selectRenamePlayer.value = exists ? prevValue : lobbyPlayersCache[0].token;

    const selectedPlayer = lobbyPlayersCache.find(p => p.token === selectRenamePlayer.value);
    if (inputRenamePlayer) {
        inputRenamePlayer.value = selectedPlayer ? selectedPlayer.name : '';
    }
}

if (btnOpenRenameModal) {
    btnOpenRenameModal.addEventListener('click', () => {
        if (!isHost || !isEventRoom) return;
        renameFeedback.textContent = '';
        renameFeedback.style.color = '';
        populateRenameSelect();
        renameModal.classList.remove('hidden');
    });
}

if (btnCloseRenameModal) {
    btnCloseRenameModal.addEventListener('click', () => {
        renameModal.classList.add('hidden');
    });
}

if (selectRenamePlayer) {
    selectRenamePlayer.addEventListener('change', () => {
        renameFeedback.textContent = '';
        const selectedPlayer = lobbyPlayersCache.find(p => p.token === selectRenamePlayer.value);
        inputRenamePlayer.value = selectedPlayer ? selectedPlayer.name : '';
    });
}

if (btnSavePlayerName) {
    btnSavePlayerName.addEventListener('click', () => {
        if (!isHost || !isEventRoom) return;
        const playerToken = selectRenamePlayer.value;
        const newName = inputRenamePlayer.value.trim().slice(0, MAX_NAME_LENGTH);

        if (!playerToken) {
            renameFeedback.style.color = '';
            renameFeedback.textContent = 'Nessun giocatore selezionato.';
            return;
        }
        if (!newName) {
            renameFeedback.style.color = '';
            renameFeedback.textContent = 'Inserisci un nome valido.';
            return;
        }

        socket.emit('renamePlayerEvent', {
            pin: currentPin,
            playerToken,
            newName
        });
    });
}

socket.on('renamePlayerResult', ({ ok, message, playerToken, newName }) => {
    if (!renameFeedback) return;
    if (!ok) {
        renameFeedback.style.color = '';
        renameFeedback.textContent = message || 'Impossibile aggiornare il nome.';
        return;
    }
    renameFeedback.style.color = '#10b981';
    renameFeedback.textContent = `Nome aggiornato in "${newName}".`;
    populateRenameSelect(playerToken);
});

function clearConfetti() {
    if (confettiCleanupTimeout) {
        clearTimeout(confettiCleanupTimeout);
        confettiCleanupTimeout = null;
    }
    if (confettiLayer) {
        confettiLayer.innerHTML = '';
        confettiLayer.classList.add('hidden');
    }
    if (cannonLeft) cannonLeft.classList.add('hidden');
    if (cannonRight) cannonRight.classList.add('hidden');
}

function triggerEventConfettiOnce() {
    if (!isEventRoom || confettiPlayedForGame) return;
    confettiPlayedForGame = true;
    clearConfetti();

    if (!confettiLayer || !cannonLeft || !cannonRight) return;

    cannonLeft.classList.remove('hidden');
    cannonRight.classList.remove('hidden');
    confettiLayer.classList.remove('hidden');

    const colors = ['#ef4444', '#f59e0b', '#10b981', '#38bdf8', '#eab308', '#f43f5e', '#a855f7'];
    const totalPieces = 150;
    const viewportW = window.innerWidth || 1200;

    for (let i = 0; i < totalPieces; i++) {
        const fromLeft = i % 2 === 0;
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';

        const w = 7 + Math.random() * 8;
        const h = 11 + Math.random() * 12;
        const color = colors[i % colors.length];
        const delay = Math.random() * 1.4;
        const maxDurationForPiece = Math.max(2.5, (EVENT_CONFETTI_MAX_MS / 1000) - delay - 0.5);
        const duration = Math.min(maxDurationForPiece, 4.5 + Math.random() * 5.5);

        const dxPeak = 80 + Math.random() * (viewportW * 0.48);
        const dxEnd = dxPeak + (40 + Math.random() * (viewportW * 0.35));
        const dyPeak = 38 + Math.random() * 38;

        piece.style.left = fromLeft ? '28px' : 'auto';
        piece.style.right = fromLeft ? 'auto' : '28px';
        piece.style.setProperty('--w', `${w}px`);
        piece.style.setProperty('--h', `${h}px`);
        piece.style.setProperty('--color', color);
        piece.style.setProperty('--radius', i % 3 === 0 ? '50%' : '2px');
        piece.style.setProperty('--delay', `${delay.toFixed(2)}s`);
        piece.style.setProperty('--duration', `${duration.toFixed(2)}s`);
        piece.style.setProperty('--dx-peak', `${Math.round(dxPeak)}px`);
        piece.style.setProperty('--dx-end', `${Math.round(dxEnd)}px`);
        piece.style.setProperty('--dy-peak', `${Math.round(dyPeak)}vh`);
        piece.style.setProperty('--anim-name', fromLeft ? 'confettiShootLeft' : 'confettiShootRight');

        confettiLayer.appendChild(piece);
    }

    confettiCleanupTimeout = setTimeout(() => {
        clearConfetti();
    }, EVENT_CONFETTI_MAX_MS);
}

function createSnowflakes() {
    if (!snowLayer || snowLayer.children.length > 0) return;
    const glyphs = ['❄', '❅', '✻', '✨'];
    for (let i = 0; i < 36; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.textContent = glyphs[i % glyphs.length];
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.fontSize = `${12 + Math.random() * 14}px`;
        flake.style.animationDuration = `${6 + Math.random() * 7}s`;
        flake.style.animationDelay = `${Math.random() * 5}s`;
        flake.style.opacity = `${0.45 + Math.random() * 0.5}`;
        snowLayer.appendChild(flake);
    }
}

function updateEventLobbyAtmosphere() {
    const inEventLobby = isEventRoom && !lobbyScreen.classList.contains('hidden') && !menuContainer.classList.contains('hidden');

    if (inEventLobby) {
        createSnowflakes();
        snowLayer.classList.remove('hidden');
        menuContainer.classList.add('event-lobby');
        eventAudioBox.classList.remove('hidden');

        if (bgMusic && !musicMuted) {
            bgMusic.volume = 0.35;
            bgMusic.play().catch(() => {});
        }
    } else {
        snowLayer.classList.add('hidden');
        menuContainer.classList.remove('event-lobby');
        eventAudioBox.classList.add('hidden');
        if (bgMusic) {
            bgMusic.pause();
        }
    }
}

document.addEventListener('pointerdown', () => {
    const inEventLobby = isEventRoom && !lobbyScreen.classList.contains('hidden') && !menuContainer.classList.contains('hidden');
    if (inEventLobby && bgMusic && !musicMuted && bgMusic.paused) {
        bgMusic.volume = 0.35;
        bgMusic.play().catch(() => {});
    }
});

btnToggleMusic.addEventListener('click', () => {
    musicMuted = !musicMuted;
    if (!bgMusic) return;
    if (musicMuted) {
        bgMusic.pause();
        btnToggleMusic.textContent = 'Musica: disattivata';
    } else {
        bgMusic.volume = 0.35;
        bgMusic.play().catch(() => {});
        btnToggleMusic.textContent = 'Musica: attiva';
    }
});

function configurePlayerConfigForMode(eventMode) {
    isEventRoom = Boolean(eventMode);
    if (isEventRoom) {
        cardsCountGroup.classList.add('hidden');
        eventSingleCardNote.classList.remove('hidden');
        inputCards.value = 1;
    } else {
        cardsCountGroup.classList.remove('hidden');
        eventSingleCardNote.classList.add('hidden');
    }
}

function syncBannerPositions() {
    if (!numberBanner) return;
    const winVisible = winBanner && !winBanner.classList.contains('hidden');
    numberBanner.style.top = winVisible ? '78px' : '20px';
}

function showWinBanner(text, duration = 5000) {
    if (!winBanner) return;
    winBanner.textContent = text;
    winBanner.classList.remove('hidden');
    syncBannerPositions();
    if (winTimeout) clearTimeout(winTimeout);
    winTimeout = setTimeout(() => {
        winBanner.classList.add('hidden');
        syncBannerPositions();
    }, duration);
}

function showNumberBanner(num, duration = 4500) {
    if (!numberBanner) return;
    const phrase = TOMBOLA_MEANINGS[num] || '';
    numberBanner.textContent = phrase ? `${num}. ${phrase}` : `${num}`;
    numberBanner.classList.remove('hidden');
    syncBannerPositions();
    if (numberTimeout) clearTimeout(numberTimeout);
    numberTimeout = setTimeout(() => {
        numberBanner.classList.add('hidden');
    }, duration);
}

function getRemainingCooldownSeconds() {
    if (!isEventRoom || isGameOverClient) return 0;
    const remMs = (eventCooldownUntilClient || 0) - Date.now();
    return remMs > 0 ? Math.ceil(remMs / 1000) : 0;
}

function refreshExtractButtonsUI() {
    const buttons = [btnExtract, btnExtractEventHolder].filter(Boolean);
    const remSec = getRemainingCooldownSeconds();

    buttons.forEach(btn => {
        if (isGameOverClient) {
            btn.disabled = true;
            btn.textContent = 'Partita terminata';
        } else if (remSec > 0) {
            btn.disabled = true;
            btn.textContent = `Attendi ${remSec}s...`;
        } else if (pendingHostNumberClient !== null && pendingHostNumberClient !== undefined) {
            btn.disabled = true;
            btn.textContent = `Segna il ${pendingHostNumberClient} sul tabellone`;
        } else {
            btn.disabled = false;
            btn.textContent = 'Estrai numero';
        }
    });
}

function stopCooldownTimer() {
    if (cooldownInterval) {
        clearInterval(cooldownInterval);
        cooldownInterval = null;
    }
}

function startEventCooldown(durationMs) {
    stopCooldownTimer();
    if (!isEventRoom || durationMs <= 0 || isGameOverClient) {
        eventCooldownUntilClient = 0;
        refreshExtractButtonsUI();
        return;
    }

    eventCooldownUntilClient = Date.now() + durationMs;
    refreshExtractButtonsUI();

    cooldownInterval = setInterval(() => {
        const remSec = getRemainingCooldownSeconds();
        refreshExtractButtonsUI();
        if (remSec <= 0) {
            eventCooldownUntilClient = 0;
            stopCooldownTimer();
            refreshExtractButtonsUI();
        }
    }, 200);
}

function setExtractButtonsState(blockedNumber, cooldownMs = null) {
    pendingHostNumberClient = blockedNumber;
    if (typeof cooldownMs === 'number') {
        startEventCooldown(cooldownMs);
    } else {
        refreshExtractButtonsUI();
    }
}

function showMenuScreen(screen) {
    menuContainer.classList.remove('hidden');
    hostGameScreen.classList.add('hidden');
    playerGameScreen.classList.add('hidden');
    [homeScreen, eventHostScreen, joinScreen, playerConfigScreen, lobbyScreen].forEach(s => s.classList.add('hidden'));
    screen.classList.remove('hidden');
    updateEventLobbyAtmosphere();
}

function updateUrl(pin, role = '') {
    const base = `${window.location.pathname}`;
    const query = [];
    if (pin) query.push(`pin=${encodeURIComponent(pin)}`);
    if (role) query.push(`role=${encodeURIComponent(role)}`);
    const newUrl = query.length ? `${base}?${query.join('&')}` : base;
    window.history.pushState({ pin, role }, '', newUrl);
}

function clearSession() {
    isLeavingManually = true;
    isGameOverClient = false;
    confettiPlayedForGame = false;
    isPlayerBoardHolder = false;
    lobbyPlayersCache = [];
    eventCooldownUntilClient = 0;
    stopCooldownTimer();
    clearConfetti();
    if (renameModal) renameModal.classList.add('hidden');
    if (currentPin) {
        sessionStorage.removeItem(`tombola_player_${currentPin}`);
        sessionStorage.removeItem(`tombola_host_${currentPin}`);
        sessionStorage.removeItem(`tombola_host_token_${currentPin}`);
    }
    currentPin = '';
    isHost = false;
    currentPlayerToken = '';
    currentHostToken = '';
    allExtractedClient = [];
    setExtractButtonsState(null, 0);
    window.history.pushState({}, '', window.location.pathname);
    updateEventLobbyAtmosphere();
}

function renderTopBar(extractedNumbers) {
    const total = extractedNumbers.length;
    const lastSix = extractedNumbers.slice(-6).reverse();

    if (isHost) {
        hostExtractedCounter.textContent = `${total} / 90`;
        hostLastSixContainer.innerHTML = '';
        lastSix.forEach((n, idx) => {
            const pill = document.createElement('div');
            pill.className = idx === 0 ? 'num-pill latest' : 'num-pill';
            pill.textContent = n;
            hostLastSixContainer.appendChild(pill);
        });
    } else {
        playerExtractedCounter.textContent = `${total} / 90`;
        playerLastSixContainer.innerHTML = '';
        lastSix.forEach((n, idx) => {
            const pill = document.createElement('div');
            pill.className = idx === 0 ? 'num-pill latest' : 'num-pill';
            pill.textContent = n;
            playerLastSixContainer.appendChild(pill);
        });
    }
}

function renderPrizesTable(tbody, allPrizes) {
    const order = ['ambo', 'terna', 'quaterna', 'cinquina', 'tombola'];
    tbody.innerHTML = '';
    order.forEach(key => {
        const info = allPrizes && allPrizes[key];
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${key.toUpperCase()}</strong></td>
            <td>${info ? info.winner : '-'}</td>
            <td>${info ? info.atExtraction + 'ª estr.' : '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

function populateBoardGrid(containerEl, hostBoards, extractedNumbers = [], pendingNum = null) {
    containerEl.innerHTML = '';
    const extractedSet = new Set(extractedNumbers);

    hostBoards.forEach(quadrant => {
        const qDiv = document.createElement('div');
        qDiv.className = 'quadrant';
        quadrant.forEach(row => {
            row.forEach(num => {
                const cell = document.createElement('div');
                cell.className = 'board-cell';
                cell.dataset.num = num;
                cell.textContent = num;

                if (num === pendingNum && !isGameOverClient) {
                    cell.classList.add('pending-mark');
                } else if (extractedSet.has(num)) {
                    cell.classList.add('extracted');
                }

                cell.addEventListener('click', () => {
                    if (isGameOverClient || (gameoverModal && !gameoverModal.classList.contains('hidden'))) return;
                    if (pendingHostNumberClient === num) {
                        cell.classList.remove('pending-mark');
                        cell.classList.add('extracted');
                        pendingHostNumberClient = null;
                        refreshExtractButtonsUI();
                        socket.emit('hostMarkNumber', { pin: currentPin, number: num });
                    }
                });

                qDiv.appendChild(cell);
            });
        });
        containerEl.appendChild(qDiv);
    });
}

function populateCardsGrid(containerEl, cards, markedNumbers = [], extractedNumbers = [], currentNumber = null) {
    containerEl.innerHTML = '';
    const markedSet = new Set(markedNumbers);
    const extractedSet = new Set(extractedNumbers);

    cards.forEach(card => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'player-card';
        card.forEach(row => {
            row.forEach(num => {
                const cell = document.createElement('div');
                if (num === null) {
                    cell.className = 'card-cell empty';
                } else {
                    cell.className = 'card-cell number';
                    cell.dataset.num = num;
                    cell.textContent = num;

                    if (markedSet.has(num)) {
                        cell.classList.add('marked');
                    } else if (num === currentNumber && !isGameOverClient) {
                        cell.classList.add('flash');
                    } else if (extractedSet.has(num)) {
                        cell.classList.add('can-mark');
                    }

                    cell.addEventListener('click', () => {
                        if (isGameOverClient || (gameoverModal && !gameoverModal.classList.contains('hidden'))) return;
                        if (cell.classList.contains('flash') || cell.classList.contains('can-mark')) {
                            if (!cell.classList.contains('marked')) {
                                cell.classList.remove('flash', 'can-mark');
                                cell.classList.add('marked');
                                socket.emit('markNumber', { pin: currentPin, number: num });
                            }
                        }
                    });
                }
                cardDiv.appendChild(cell);
            });
        });
        containerEl.appendChild(cardDiv);
    });
}

function renderHostBoard(
    hostBoards,
    extractedNumbers = [],
    pendingNum = null,
    hostCards = [],
    hostMarkedNumbers = [],
    currentNumber = null,
    boardHolderToken = null,
    cooldownRemainingMs = 0
) {
    if (renameModal) renameModal.classList.add('hidden');
    menuContainer.classList.add('hidden');
    playerGameScreen.classList.add('hidden');
    hostGameScreen.classList.remove('hidden');
    updateEventLobbyAtmosphere();

    const hostManagesBoard = !boardHolderToken;

    if (hostManagesBoard) {
        hostBoardGrid.classList.remove('hidden');
        populateBoardGrid(hostBoardGrid, hostBoards, extractedNumbers, pendingNum);
        btnExtract.classList.remove('hidden');
    } else {
        hostBoardGrid.classList.add('hidden');
        hostBoardGrid.innerHTML = '';
        if (isEventRoom) {
            btnExtract.classList.add('hidden');
        } else {
            btnExtract.classList.remove('hidden');
        }
    }

    if (isEventRoom && !hostManagesBoard && Array.isArray(hostCards) && hostCards.length > 0) {
        eventHostCardsSection.classList.remove('hidden');
        populateCardsGrid(eventHostCardsGrid, hostCards, hostMarkedNumbers, extractedNumbers, currentNumber);
    } else {
        eventHostCardsSection.classList.add('hidden');
        eventHostCardsGrid.innerHTML = '';
    }

    setExtractButtonsState(hostManagesBoard ? pendingNum : null, isEventRoom ? cooldownRemainingMs : 0);
    renderTopBar(extractedNumbers);
}

function renderPlayerCards(cards, markedNumbers = [], extractedNumbers = [], currentNumber = null, options = {}) {
    menuContainer.classList.add('hidden');
    hostGameScreen.classList.add('hidden');
    playerGameScreen.classList.remove('hidden');
    updateEventLobbyAtmosphere();

    const hasBoard = Boolean(options.hasBoard);
    const pendingNum = options.pendingHostNumber ?? null;
    const cooldownRemainingMs = hasBoard ? (options.cooldownRemainingMs ?? 0) : 0;
    isPlayerBoardHolder = hasBoard;

    if (hasBoard && Array.isArray(options.hostBoards) && options.hostBoards.length > 0) {
        btnExtractEventHolder.classList.remove('hidden');
        eventHolderBoardSection.classList.remove('hidden');
        populateBoardGrid(eventHolderBoardGrid, options.hostBoards, extractedNumbers, pendingNum);

        playerCardsGrid.classList.add('hidden');
        playerCardsGrid.innerHTML = '';
    } else {
        btnExtractEventHolder.classList.add('hidden');
        eventHolderBoardSection.classList.add('hidden');
        eventHolderBoardGrid.innerHTML = '';

        playerCardsGrid.classList.remove('hidden');
        populateCardsGrid(playerCardsGrid, cards, markedNumbers, extractedNumbers, currentNumber);
    }

    setExtractButtonsState(hasBoard ? pendingNum : null, hasBoard ? cooldownRemainingMs : 0);
    renderTopBar(extractedNumbers);
}

// --- RICONNESSIONE AL CARICAMENTO ---
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const pinParam = urlParams.get('pin');
    const roleParam = urlParams.get('role');

    if (pinParam) {
        currentPin = pinParam;
        if (roleParam === 'host') {
            isHost = true;
            currentHostName = sessionStorage.getItem(`tombola_host_${pinParam}`) || '';
            currentHostToken = sessionStorage.getItem(`tombola_host_token_${pinParam}`) || '';
            socket.emit('reconnectHost', {
                pin: currentPin,
                hostName: currentHostName,
                hostToken: currentHostToken,
                isEventHint: isEventUrl()
            });
        } else {
            const savedToken = sessionStorage.getItem(`tombola_player_${pinParam}`);
            if (savedToken) {
                currentPlayerToken = savedToken;
                socket.emit('reconnectPlayer', { pin: currentPin, playerToken: savedToken });
            } else {
                inputPin.value = currentPin;
                configurePlayerConfigForMode(isEventUrl());
                showMenuScreen(playerConfigScreen);
            }
        }
        return;
    }

    if (isEventUrl()) {
        showMenuScreen(eventHostScreen);
    } else {
        showMenuScreen(homeScreen);
    }
});

socket.on('reconnectPlayerFailed', ({ isEvent } = {}) => {
    inputPin.value = currentPin;
    configurePlayerConfigForMode(Boolean(isEvent) || isEventUrl());
    showMenuScreen(playerConfigScreen);
});

// --- FLUSSO HOME & MODALITÀ EVENTO ---
btnCreateEvent.addEventListener('click', () => {
    const hostName = inputEventHostName.value.trim().slice(0, MAX_NAME_LENGTH);
    if (!hostName) {
        eventHostError.textContent = 'Inserisci il tuo nome per creare la stanza evento.';
        return;
    }
    eventHostError.textContent = '';
    isHost = true;
    isEventRoom = true;
    currentHostName = hostName;
    socket.emit('createRoom', { hostName, isEvent: true });
});

btnJoinEventPlayer.addEventListener('click', () => {
    eventHostError.textContent = '';
    inputPin.value = '';
    joinError.textContent = '';
    showMenuScreen(joinScreen);
});

btnCreate.addEventListener('click', () => {
    const hostName = inputHostName.value.trim().slice(0, MAX_NAME_LENGTH);
    if (!hostName) {
        homeError.textContent = 'Inserisci il tuo nome prima di creare la stanza.';
        return;
    }
    homeError.textContent = '';
    isHost = true;
    isEventRoom = false;
    currentHostName = hostName;
    socket.emit('createRoom', { hostName, isEvent: false });
});

socket.on('createRoomError', (msg) => {
    if (isEventUrl()) {
        eventHostError.textContent = msg;
    } else {
        homeError.textContent = msg;
    }
});

socket.on('roomCreated', ({ pin, hostName, hostToken, isEvent }) => {
    currentPin = pin;
    isHost = true;
    isEventRoom = Boolean(isEvent);
    isGameOverClient = false;
    confettiPlayedForGame = false;
    clearConfetti();
    if (hostName) currentHostName = hostName;
    if (hostToken) currentHostToken = hostToken;

    sessionStorage.setItem(`tombola_host_${pin}`, currentHostName);
    if (currentHostToken) {
        sessionStorage.setItem(`tombola_host_token_${pin}`, currentHostToken);
    }

    updateUrl(pin, 'host');
    displayPin.textContent = pin;
    hostControls.classList.remove('hidden');
    playerWaiting.classList.add('hidden');

    if (isEventRoom) {
        eventBoardPicker.classList.remove('hidden');
    } else {
        eventBoardPicker.classList.add('hidden');
    }

    showMenuScreen(lobbyScreen);
});

btnJoin.addEventListener('click', () => {
    isHost = false;
    isEventRoom = false;
    homeError.textContent = '';
    inputPin.value = '';
    joinError.textContent = '';
    showMenuScreen(joinScreen);
});

btnBackHome.addEventListener('click', () => {
    clearSession();
    showMenuScreen(isEventUrl() ? eventHostScreen : homeScreen);
});

btnBackJoin.addEventListener('click', () => {
    if (currentPin) {
        sessionStorage.removeItem(`tombola_player_${currentPin}`);
    }
    currentPin = '';
    currentPlayerToken = '';
    window.history.pushState({}, '', window.location.pathname);
    showMenuScreen(joinScreen);
});

btnVerifyPin.addEventListener('click', () => {
    const pin = inputPin.value.trim();
    if (pin.length !== 6) {
        joinError.textContent = 'Il PIN deve essere di 6 cifre.';
        return;
    }
    socket.emit('checkPin', pin);
});

socket.on('pinCheckResult', (data) => {
    if (!data.valid) {
        joinError.textContent = data.message;
    } else {
        currentPin = data.pin;
        configurePlayerConfigForMode(Boolean(data.isEvent));
        updateUrl(currentPin);
        joinError.textContent = '';
        showMenuScreen(playerConfigScreen);
    }
});

btnJoinRoom.addEventListener('click', () => {
    const name = inputName.value.trim().slice(0, MAX_NAME_LENGTH);
    const cardsCount = isEventRoom
        ? 1
        : Math.min(Math.max(parseInt(inputCards.value, 10) || 1, 1), 6);

    if (!name) {
        showWinBanner('Inserisci un nome valido.', 3000);
        return;
    }
    socket.emit('joinRoom', { pin: currentPin, name, cardsCount });
});

socket.on('joinedRoom', ({ pin, playerToken, isEvent, hasBoard }) => {
    currentPin = pin;
    isHost = false;
    isEventRoom = Boolean(isEvent);
    isPlayerBoardHolder = Boolean(hasBoard);
    isGameOverClient = false;
    confettiPlayedForGame = false;
    clearConfetti();

    if (playerToken) {
        currentPlayerToken = playerToken;
        sessionStorage.setItem(`tombola_player_${pin}`, playerToken);
    }

    updateUrl(pin);
    displayPin.textContent = pin;
    hostControls.classList.add('hidden');
    eventBoardPicker.classList.add('hidden');
    playerWaiting.classList.remove('hidden');
    showMenuScreen(lobbyScreen);
});

selectBoardHolder.addEventListener('change', () => {
    if (!isHost || !isEventRoom) return;
    socket.emit('assignBoardHolder', {
        pin: currentPin,
        playerToken: selectBoardHolder.value || null
    });
});

socket.on('updatePlayersList', (payload) => {
    const players = Array.isArray(payload) ? payload : (payload.players || []);
    const boardHolderToken = Array.isArray(payload) ? null : (payload.boardHolderToken || null);
    lobbyPlayersCache = players;

    playersList.innerHTML = '';
    playerCount.textContent = players.length;

    const currentSelectVal = boardHolderToken || '';
    selectBoardHolder.innerHTML = '<option value="">Nessuno (gestisci tu)</option>';

    players.forEach(p => {
        const li = document.createElement('li');
        const labelCartelle = p.cardsCount === 1 ? 'cartella' : 'cartelle';
        const boardTag = p.hasBoard ? ' • [Tabellone]' : '';
        li.textContent = `${p.name} (${p.cardsCount} ${labelCartelle})${boardTag}`;
        playersList.appendChild(li);

        if (p.token) {
            const opt = document.createElement('option');
            opt.value = p.token;
            opt.textContent = p.name;
            selectBoardHolder.appendChild(opt);
        }
    });

    selectBoardHolder.value = currentSelectVal;
    if (renameModal && !renameModal.classList.contains('hidden')) {
        populateRenameSelect();
    }
});

// --- AVVIO E RIPRISTINO PARTITA ---
btnStartGame.addEventListener('click', () => {
    socket.emit('startGame', currentPin);
});

socket.on('gameStartedHost', ({
    isEvent,
    boardHolderToken = null,
    hostBoards,
    hostCards = [],
    hostMarkedNumbers = [],
    currentNumber = null,
    extractedNumbers = [],
    pendingHostNumber = null,
    cooldownRemainingMs = 0,
    allPrizes,
    gameOver
}) => {
    isHost = true;
    isEventRoom = Boolean(isEvent);
    isGameOverClient = Boolean(gameOver);
    confettiPlayedForGame = false;
    clearConfetti();
    allExtractedClient = [...extractedNumbers];

    renderHostBoard(
        hostBoards,
        allExtractedClient,
        pendingHostNumber,
        hostCards,
        hostMarkedNumbers,
        currentNumber,
        boardHolderToken,
        cooldownRemainingMs
    );

    if (allPrizes) renderPrizesTable(prizesTableBody, allPrizes);
    if (gameOver) {
        renderPrizesTable(gameoverTableBody, allPrizes);
        gameoverModal.classList.remove('hidden');
    }
});

socket.on('gameStartedPlayer', ({
    isEvent,
    hasBoard,
    hostBoards = [],
    cards,
    extractedNumbers = [],
    allPrizes
}) => {
    isHost = false;
    isEventRoom = Boolean(isEvent);
    isGameOverClient = false;
    confettiPlayedForGame = false;
    clearConfetti();
    allExtractedClient = [...extractedNumbers];

    renderPlayerCards(cards, [], allExtractedClient, null, {
        hasBoard: Boolean(hasBoard),
        hostBoards,
        pendingHostNumber: null,
        cooldownRemainingMs: 0
    });

    if (allPrizes) renderPrizesTable(prizesTableBody, allPrizes);
});

socket.on('restorePlayerGame', ({
    isEvent,
    hasBoard,
    hostBoards = [],
    pendingHostNumber = null,
    cooldownRemainingMs = 0,
    cards,
    markedNumbers,
    extractedNumbers,
    currentNumber,
    allPrizes,
    gameOver
}) => {
    isHost = false;
    isEventRoom = Boolean(isEvent);
    isGameOverClient = Boolean(gameOver);
    allExtractedClient = [...extractedNumbers];

    renderPlayerCards(cards, markedNumbers, allExtractedClient, currentNumber, {
        hasBoard: Boolean(hasBoard),
        hostBoards,
        pendingHostNumber,
        cooldownRemainingMs
    });

    if (allPrizes) renderPrizesTable(prizesTableBody, allPrizes);
    if (gameOver) {
        renderPrizesTable(gameoverTableBody, allPrizes);
        gameoverModal.classList.remove('hidden');
    }
});

function handleExtractClick() {
    if (isGameOverClient) return;

    const remSec = getRemainingCooldownSeconds();
    if (remSec > 0) {
        showWinBanner(`Attendi ${remSec}s prima di estrarre il prossimo numero.`, 2000);
        return;
    }

    if (pendingHostNumberClient !== null) {
        showWinBanner(`Devi prima cliccare sul numero ${pendingHostNumberClient} sul tabellone.`, 3000);
        return;
    }

    socket.emit('extractNumber', currentPin);
}

btnExtract.addEventListener('click', handleExtractClick);
btnExtractEventHolder.addEventListener('click', handleExtractClick);

socket.on('eventCooldownActive', (remainingMs) => {
    startEventCooldown(remainingMs);
    const remSec = Math.max(1, Math.ceil((remainingMs || 0) / 1000));
    showWinBanner(`Attendi ${remSec}s prima della prossima estrazione.`, 2000);
});

socket.on('hostMustMarkNumber', (num) => {
    setExtractButtonsState(num);
    showWinBanner(`Devi prima cliccare sul numero ${num} sul tabellone.`, 3000);
});

socket.on('numberExtracted', ({ number, totalExtracted, cooldownMs = 0 }) => {
    if (isGameOverClient) return;

    if (totalExtracted === 1) {
        allExtractedClient = [number];
    } else if (!allExtractedClient.includes(number)) {
        allExtractedClient.push(number);
    }
    renderTopBar(allExtractedClient);
    showNumberBanner(number);

    if (isHost) {
        if (!hostBoardGrid.classList.contains('hidden')) {
            setExtractButtonsState(number, isEventRoom ? cooldownMs : 0);
            const cell = hostBoardGrid.querySelector(`.board-cell[data-num="${number}"]`);
            if (cell) {
                cell.classList.remove('extracted');
                cell.classList.add('pending-mark');
            }
        } else if (isEventRoom) {
            setExtractButtonsState(null, cooldownMs);
        }
    } else if (isPlayerBoardHolder) {
        setExtractButtonsState(number, isEventRoom ? cooldownMs : 0);
        const cell = eventHolderBoardGrid.querySelector(`.board-cell[data-num="${number}"]`);
        if (cell) {
            cell.classList.remove('extracted');
            cell.classList.add('pending-mark');
        }
    }

    document.querySelectorAll('.card-cell.flash').forEach(el => {
        el.classList.remove('flash');
        el.classList.add('can-mark');
    });

    document.querySelectorAll(`.card-cell.number[data-num="${number}"]`).forEach(el => {
        if (!el.classList.contains('marked')) {
            el.classList.add('flash');
        }
    });
});

socket.on('hostNumberMarked', ({ number }) => {
    pendingHostNumberClient = null;
    refreshExtractButtonsUI();
    document.querySelectorAll(`.board-cell[data-num="${number}"]`).forEach(cell => {
        cell.classList.remove('pending-mark');
        cell.classList.add('extracted');
    });
});

socket.on('prizeWon', ({ winData, allPrizes }) => {
    showWinBanner(`${winData.winner} ha fatto ${winData.prize} (all'estrazione n. ${winData.atExtraction}).`, 5000);
    renderPrizesTable(prizesTableBody, allPrizes);
});

socket.on('gameOver', ({ allPrizes }) => {
    isGameOverClient = true;
    pendingHostNumberClient = null;
    eventCooldownUntilClient = 0;
    stopCooldownTimer();
    refreshExtractButtonsUI();
    document.querySelectorAll('.card-cell.flash').forEach(el => {
        el.classList.remove('flash');
        el.classList.add('can-mark');
    });
    document.querySelectorAll('.board-cell.pending-mark').forEach(el => {
        el.classList.remove('pending-mark');
        el.classList.add('extracted');
    });
    renderPrizesTable(gameoverTableBody, allPrizes);
    gameoverModal.classList.remove('hidden');
    triggerEventConfettiOnce();
});

btnExitHome.addEventListener('click', () => {
    const pinToLeave = currentPin;
    const tokenToLeave = currentPlayerToken;
    const goToEventScreen = isEventUrl();
    clearSession();
    socket.emit('leaveRoom', { pin: pinToLeave, playerToken: tokenToLeave });
    gameoverModal.classList.add('hidden');
    prizesModal.classList.add('hidden');
    showMenuScreen(goToEventScreen ? eventHostScreen : homeScreen);
});

btnOpenPrizesHost.addEventListener('click', () => prizesModal.classList.remove('hidden'));
btnOpenPrizesPlayer.addEventListener('click', () => prizesModal.classList.remove('hidden'));
btnCloseModal.addEventListener('click', () => prizesModal.classList.add('hidden'));

socket.on('roomClosed', (msg) => {
    if (isLeavingManually) {
        isLeavingManually = false;
        return;
    }
    const goToEventScreen = isEventUrl();
    showWinBanner(msg, 4000);
    clearSession();
    showMenuScreen(goToEventScreen ? eventHostScreen : homeScreen);
});