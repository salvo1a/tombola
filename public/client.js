const socket = io();

const MAX_NAME_LENGTH = 20;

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

// Schermate
const menuContainer = document.getElementById('menu-container');
const homeScreen = document.getElementById('home-screen');
const joinScreen = document.getElementById('join-screen');
const playerConfigScreen = document.getElementById('player-config-screen');
const lobbyScreen = document.getElementById('lobby-screen');
const hostGameScreen = document.getElementById('host-game-screen');
const playerGameScreen = document.getElementById('player-game-screen');

// Controlli Menu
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
const joinError = document.getElementById('join-error');

const displayPin = document.getElementById('display-pin');
const hostControls = document.getElementById('host-controls');
const playerWaiting = document.getElementById('player-waiting');
const playersList = document.getElementById('players-list');
const playerCount = document.getElementById('player-count');

// Controlli Gioco Host
const btnExtract = document.getElementById('btn-extract');
const hostExtractedCounter = document.getElementById('host-extracted-counter');
const hostLastSixContainer = document.getElementById('host-last-six-container');
const hostBoardGrid = document.getElementById('host-board-grid');

// Controlli Gioco Giocatore
const playerExtractedCounter = document.getElementById('player-extracted-counter');
const playerLastSixContainer = document.getElementById('player-last-six-container');
const playerCardsGrid = document.getElementById('player-cards-grid');

// Modali e Banner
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
let currentHostName = '';
let currentPlayerToken = '';
let isLeavingManually = false;
let isGameOverClient = false;
let allExtractedClient = [];
let pendingHostNumberClient = null;
let winTimeout = null;
let numberTimeout = null;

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

function setHostExtractState(blockedNumber) {
    pendingHostNumberClient = blockedNumber;
    if (!btnExtract) return;

    if (isGameOverClient) {
        btnExtract.disabled = true;
        btnExtract.textContent = 'Partita Terminata';
        return;
    }

    if (blockedNumber !== null && blockedNumber !== undefined) {
        btnExtract.disabled = true;
        btnExtract.textContent = `Segna il ${blockedNumber} sul tabellone`;
    } else {
        btnExtract.disabled = false;
        btnExtract.textContent = 'Estrai Numero';
    }
}

function showMenuScreen(screen) {
    menuContainer.classList.remove('hidden');
    hostGameScreen.classList.add('hidden');
    playerGameScreen.classList.add('hidden');
    [homeScreen, joinScreen, playerConfigScreen, lobbyScreen].forEach(s => s.classList.add('hidden'));
    screen.classList.remove('hidden');
}

function updateUrl(pin, role = '') {
    const newUrl = `${window.location.pathname}?pin=${encodeURIComponent(pin)}${role ? '&role=' + encodeURIComponent(role) : ''}`;
    window.history.pushState({ pin, role }, '', newUrl);
}

function clearSession() {
    isLeavingManually = true;
    isGameOverClient = false;
    if (currentPin) {
        sessionStorage.removeItem(`tombola_player_${currentPin}`);
        sessionStorage.removeItem(`tombola_host_${currentPin}`);
    }
    currentPin = '';
    isHost = false;
    currentPlayerToken = '';
    allExtractedClient = [];
    setHostExtractState(null);
    window.history.pushState({}, '', window.location.pathname);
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
            <td>${info ? info.atExtraction + '° estr.' : '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderHostBoard(hostBoards, extractedNumbers = [], pendingNum = null) {
    menuContainer.classList.add('hidden');
    playerGameScreen.classList.add('hidden');
    hostGameScreen.classList.remove('hidden');

    hostBoardGrid.innerHTML = '';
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
                        setHostExtractState(null);
                        socket.emit('hostMarkNumber', { pin: currentPin, number: num });
                    }
                });

                qDiv.appendChild(cell);
            });
        });
        hostBoardGrid.appendChild(qDiv);
    });

    setHostExtractState(pendingNum);
    renderTopBar(extractedNumbers);
}

function renderPlayerCards(cards, markedNumbers = [], extractedNumbers = [], currentNumber = null) {
    menuContainer.classList.add('hidden');
    hostGameScreen.classList.add('hidden');
    playerGameScreen.classList.remove('hidden');

    playerCardsGrid.innerHTML = '';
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
        playerCardsGrid.appendChild(cardDiv);
    });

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
            socket.emit('reconnectHost', { pin: currentPin, hostName: currentHostName });
        } else {
            const savedToken = sessionStorage.getItem(`tombola_player_${pinParam}`);
            if (savedToken) {
                currentPlayerToken = savedToken;
                socket.emit('reconnectPlayer', { pin: currentPin, playerToken: savedToken });
            } else {
                inputPin.value = currentPin;
                showMenuScreen(playerConfigScreen);
            }
        }
    }
});

socket.on('reconnectPlayerFailed', () => {
    inputPin.value = currentPin;
    showMenuScreen(playerConfigScreen);
});

// --- FLUSSO HOME & LOBBY ---
btnCreate.addEventListener('click', () => {
    const hostName = inputHostName.value.trim().slice(0, MAX_NAME_LENGTH);
    if (!hostName) {
        homeError.textContent = 'Inserisci il tuo nome prima di creare la stanza.';
        return;
    }
    homeError.textContent = '';
    isHost = true;
    currentHostName = hostName;
    socket.emit('createRoom', { hostName });
});

socket.on('createRoomError', (msg) => {
    homeError.textContent = msg;
});

socket.on('roomCreated', ({ pin, hostName }) => {
    currentPin = pin;
    isHost = true;
    isGameOverClient = false;
    if (hostName) currentHostName = hostName;
    sessionStorage.setItem(`tombola_host_${pin}`, currentHostName);
    updateUrl(pin, 'host');
    displayPin.textContent = pin;
    hostControls.classList.remove('hidden');
    playerWaiting.classList.add('hidden');
    showMenuScreen(lobbyScreen);
});

btnJoin.addEventListener('click', () => {
    isHost = false;
    homeError.textContent = '';
    inputPin.value = '';
    joinError.textContent = '';
    showMenuScreen(joinScreen);
});

btnBackHome.addEventListener('click', () => {
    clearSession();
    showMenuScreen(homeScreen);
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
        updateUrl(currentPin);
        joinError.textContent = '';
        showMenuScreen(playerConfigScreen);
    }
});

btnJoinRoom.addEventListener('click', () => {
    const name = inputName.value.trim().slice(0, MAX_NAME_LENGTH);
    const parsedCards = parseInt(inputCards.value, 10);
    const cardsCount = Number.isNaN(parsedCards) ? 1 : Math.min(Math.max(parsedCards, 1), 6);
    inputCards.value = cardsCount;

    if (!name) {
        showWinBanner('Inserisci un nome valido (massimo 20 caratteri)!', 3000);
        return;
    }
    socket.emit('joinRoom', { pin: currentPin, name, cardsCount });
});

socket.on('joinedRoom', ({ pin, playerToken }) => {
    currentPin = pin;
    isHost = false;
    isGameOverClient = false;
    if (playerToken) {
        currentPlayerToken = playerToken;
        sessionStorage.setItem(`tombola_player_${pin}`, playerToken);
    }
    updateUrl(pin);
    displayPin.textContent = pin;
    hostControls.classList.add('hidden');
    playerWaiting.classList.remove('hidden');
    showMenuScreen(lobbyScreen);
});

socket.on('updatePlayersList', (players) => {
    playersList.innerHTML = '';
    playerCount.textContent = players.length;
    players.forEach(p => {
        const li = document.createElement('li');
        li.textContent = `${p.name} (${p.cardsCount} cartelle)`;
        playersList.appendChild(li);
    });
});

// --- AVVIO E RIPRISTINO PARTITA ---
btnStartGame.addEventListener('click', () => {
    socket.emit('startGame', currentPin);
});

socket.on('gameStartedHost', ({ hostBoards, extractedNumbers = [], pendingHostNumber = null, allPrizes, gameOver }) => {
    isHost = true;
    isGameOverClient = Boolean(gameOver);
    allExtractedClient = [...extractedNumbers];
    renderHostBoard(hostBoards, allExtractedClient, pendingHostNumber);
    if (allPrizes) renderPrizesTable(prizesTableBody, allPrizes);
    if (gameOver) {
        renderPrizesTable(gameoverTableBody, allPrizes);
        gameoverModal.classList.remove('hidden');
    }
});

socket.on('gameStartedPlayer', ({ cards, extractedNumbers = [], allPrizes }) => {
    isHost = false;
    isGameOverClient = false;
    allExtractedClient = [...extractedNumbers];
    renderPlayerCards(cards, [], allExtractedClient, null);
    if (allPrizes) renderPrizesTable(prizesTableBody, allPrizes);
});

socket.on('restorePlayerGame', ({ cards, markedNumbers, extractedNumbers, currentNumber, allPrizes, gameOver }) => {
    isHost = false;
    isGameOverClient = Boolean(gameOver);
    allExtractedClient = [...extractedNumbers];
    renderPlayerCards(cards, markedNumbers, allExtractedClient, currentNumber);
    if (allPrizes) renderPrizesTable(prizesTableBody, allPrizes);
    if (gameOver) {
        renderPrizesTable(gameoverTableBody, allPrizes);
        gameoverModal.classList.remove('hidden');
    }
});

btnExtract.addEventListener('click', () => {
    if (isGameOverClient) return;
    if (pendingHostNumberClient !== null) {
        showWinBanner(`Devi prima cliccare il numero ${pendingHostNumberClient} sul tabellone!`, 3000);
        return;
    }
    socket.emit('extractNumber', currentPin);
});

socket.on('hostMustMarkNumber', (num) => {
    setHostExtractState(num);
    showWinBanner(`Devi prima cliccare il numero ${num} sul tabellone!`, 3000);
});

socket.on('numberExtracted', ({ number, totalExtracted }) => {
    if (isGameOverClient) return;

    if (totalExtracted === 1) {
        allExtractedClient = [number];
    } else if (!allExtractedClient.includes(number)) {
        allExtractedClient.push(number);
    }
    renderTopBar(allExtractedClient);
    showNumberBanner(number);

    if (isHost) {
        setHostExtractState(number);
        const cell = hostBoardGrid.querySelector(`.board-cell[data-num="${number}"]`);
        if (cell) {
            cell.classList.remove('extracted');
            cell.classList.add('pending-mark');
        }
    } else {
        document.querySelectorAll('.card-cell.flash').forEach(el => {
            el.classList.remove('flash');
            el.classList.add('can-mark');
        });

        document.querySelectorAll(`.card-cell.number[data-num="${number}"]`).forEach(el => {
            if (!el.classList.contains('marked')) {
                el.classList.add('flash');
            }
        });
    }
});

socket.on('hostNumberMarked', ({ number }) => {
    if (!isHost) return;
    setHostExtractState(null);
    const cell = hostBoardGrid.querySelector(`.board-cell[data-num="${number}"]`);
    if (cell) {
        cell.classList.remove('pending-mark');
        cell.classList.add('extracted');
    }
});

socket.on('prizeWon', ({ winData, allPrizes }) => {
    showWinBanner(`${winData.winner} ha fatto ${winData.prize}! (al ${winData.atExtraction}° numero)`, 5000);
    renderPrizesTable(prizesTableBody, allPrizes);
});

socket.on('gameOver', ({ allPrizes }) => {
    isGameOverClient = true;
    pendingHostNumberClient = null;
    setHostExtractState(null);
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
});

btnExitHome.addEventListener('click', () => {
    const pinToLeave = currentPin;
    const tokenToLeave = currentPlayerToken;
    clearSession();
    socket.emit('leaveRoom', { pin: pinToLeave, playerToken: tokenToLeave });
    gameoverModal.classList.add('hidden');
    prizesModal.classList.add('hidden');
    showMenuScreen(homeScreen);
});

btnOpenPrizesHost.addEventListener('click', () => prizesModal.classList.remove('hidden'));
btnOpenPrizesPlayer.addEventListener('click', () => prizesModal.classList.remove('hidden'));
btnCloseModal.addEventListener('click', () => prizesModal.classList.add('hidden'));

socket.on('roomClosed', (msg) => {
    if (isLeavingManually) {
        isLeavingManually = false;
        return;
    }
    showWinBanner(msg, 4000);
    clearSession();
    showMenuScreen(homeScreen);
});