const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const rooms = {};
const MAX_NAME_LENGTH = 20;

function sanitizeName(name) {
    if (typeof name !== 'string') return '';
    return name.trim().slice(0, MAX_NAME_LENGTH);
}

function clampCardsCount(count) {
    const parsed = parseInt(count, 10);
    if (Number.isNaN(parsed)) return 1;
    return Math.min(Math.max(parsed, 1), 6);
}

function generateUniquePin() {
    let pin;
    do {
        pin = Math.floor(100000 + Math.random() * 900000).toString();
    } while (rooms[pin]);
    return pin;
}

// Genera i 6 quadranti fissi del tabellone dell'Host
function generateHostBoards() {
    const boards = [];
    const startOffsets = [1, 6, 31, 36, 61, 66];
    for (let b = 0; b < 6; b++) {
        const start = startOffsets[b];
        const rows = [];
        for (let r = 0; r < 3; r++) {
            const row = [];
            for (let c = 0; c < 5; c++) {
                row.push(start + r * 10 + c);
            }
            rows.push(row);
        }
        boards.push(rows);
    }
    return boards;
}

// Genera N cartelle (1-6) per un giocatore senza mai ripetere lo stesso numero tra le sue cartelle
function generatePlayerCards(count) {
    const numCards = clampCardsCount(count);

    while (true) {
        const colPools = Array.from({ length: 9 }, (_, c) => {
            const min = c === 0 ? 1 : c * 10;
            const max = c === 8 ? 90 : c * 10 + 9;
            const nums = [];
            for (let n = min; n <= max; n++) nums.push(n);
            return nums.sort(() => Math.random() - 0.5);
        });

        const cards = [];
        let possible = true;

        for (let cardIdx = 0; cardIdx < numCards; cardIdx++) {
            const grid = Array.from({ length: 3 }, () => Array(9).fill(null));
            const colCounts = Array(9).fill(0);

            if (numCards === 6 && cardIdx === 5) {
                for (let c = 0; c < 9; c++) {
                    colCounts[c] = colPools[c].length;
                }
                if (colCounts.reduce((a, b) => a + b, 0) !== 15 || colCounts.some(cnt => cnt < 1 || cnt > 3)) {
                    possible = false;
                    break;
                }
                const rowCounts = [0, 0, 0];
                const colOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a, b) => colCounts[b] - colCounts[a]);
                for (const c of colOrder) {
                    const availableRows = [0, 1, 2]
                        .filter(r => rowCounts[r] < 5)
                        .sort((a, b) => rowCounts[a] - rowCounts[b] || Math.random() - 0.5);
                    if (availableRows.length < colCounts[c]) {
                        possible = false;
                        break;
                    }
                    for (let k = 0; k < colCounts[c]; k++) {
                        const r = availableRows[k];
                        grid[r][c] = true;
                        rowCounts[r]++;
                    }
                }
                if (!possible) break;
            } else {
                let layoutFound = false;
                for (let attempt = 0; attempt < 50; attempt++) {
                    const tempGrid = Array.from({ length: 3 }, () => Array(9).fill(null));
                    const tempCounts = Array(9).fill(0);

                    for (let r = 0; r < 3; r++) {
                        const validCols = [0, 1, 2, 3, 4, 5, 6, 7, 8]
                            .filter(c => tempCounts[c] < colPools[c].length)
                            .sort(() => Math.random() - 0.5)
                            .slice(0, 5);
                        validCols.forEach(c => {
                            tempGrid[r][c] = true;
                            tempCounts[c]++;
                        });
                    }

                    const remainingCardsAfter = numCards - 1 - cardIdx;
                    const validLayout = tempCounts.every((cnt, c) =>
                        cnt >= 1 &&
                        cnt <= colPools[c].length &&
                        (colPools[c].length - cnt) >= remainingCardsAfter
                    );

                    if (validLayout) {
                        for (let r = 0; r < 3; r++) grid[r] = [...tempGrid[r]];
                        for (let c = 0; c < 9; c++) colCounts[c] = tempCounts[c];
                        layoutFound = true;
                        break;
                    }
                }

                if (!layoutFound) {
                    possible = false;
                    break;
                }
            }

            for (let c = 0; c < 9; c++) {
                const chosen = colPools[c].splice(0, colCounts[c]).sort((a, b) => a - b);
                let idx = 0;
                for (let r = 0; r < 3; r++) {
                    if (grid[r][c] === true) {
                        grid[r][c] = chosen[idx++];
                    }
                }
            }

            cards.push(grid);
        }

        if (possible && cards.length === numCards) {
            return cards;
        }
    }
}

function checkPrizes(room, boards, markedSet, winnerName) {
    if (room.gameOver) return;

    const prizeOrder = ['ambo', 'terna', 'quaterna', 'cinquina', 'tombola'];
    const nextPrize = prizeOrder.find(p => !room.prizesWon[p]);
    if (!nextPrize) return;

    const targetPerRow = { ambo: 2, terna: 3, quaterna: 4, cinquina: 5 };
    let won = false;

    for (const board of boards) {
        if (nextPrize === 'tombola') {
            let totalMarked = 0;
            board.forEach(row => row.forEach(num => {
                if (num !== null && markedSet.has(num)) totalMarked++;
            }));
            if (totalMarked === 15) {
                won = true;
                break;
            }
        } else {
            const target = targetPerRow[nextPrize];
            for (const row of board) {
                let rowMarked = 0;
                row.forEach(num => {
                    if (num !== null && markedSet.has(num)) rowMarked++;
                });
                if (rowMarked >= target) {
                    won = true;
                    break;
                }
            }
        }
        if (won) break;
    }

    if (won) {
        const winData = {
            prize: nextPrize.toUpperCase(),
            winner: winnerName,
            atExtraction: room.extractedNumbers.length
        };
        room.prizesWon[nextPrize] = winData;
        io.to(room.pin).emit('prizeWon', {
            winData,
            allPrizes: room.prizesWon
        });

        if (nextPrize === 'tombola') {
            room.gameOver = true;
            room.pendingHostNumber = null;
            io.to(room.pin).emit('gameOver', {
                allPrizes: room.prizesWon
            });
        }
    }
}

function getPublicPlayers(room) {
    return room.players.map(p => ({
        name: p.name,
        cardsCount: p.cardsCount
    }));
}

io.on('connection', (socket) => {
    // 1. CREAZIONE STANZA
    socket.on('createRoom', ({ hostName } = {}) => {
        const cleanHostName = sanitizeName(hostName);
        if (!cleanHostName) {
            return socket.emit('createRoomError', 'Inserisci il tuo nome (max 20 caratteri).');
        }

        const pin = generateUniquePin();
        rooms[pin] = {
            pin,
            hostId: socket.id,
            hostName: cleanHostName,
            disconnectTimeout: null,
            gameStarted: false,
            gameOver: false,
            players: [],
            extractedNumbers: [],
            currentNumber: null,
            pendingHostNumber: null,
            hostBoards: generateHostBoards(),
            prizesWon: { ambo: null, terna: null, quaterna: null, cinquina: null, tombola: null }
        };
        socket.join(pin);
        socket.emit('roomCreated', { pin, hostName: cleanHostName });
    });

    // RICONNESSIONE HOST
    socket.on('reconnectHost', ({ pin, hostName } = {}) => {
        const room = rooms[pin];
        if (room) {
            if (room.disconnectTimeout) {
                clearTimeout(room.disconnectTimeout);
                room.disconnectTimeout = null;
            }
            room.hostId = socket.id;
            if (sanitizeName(hostName)) {
                room.hostName = sanitizeName(hostName);
            }
            socket.join(pin);

            if (room.gameStarted) {
                socket.emit('gameStartedHost', {
                    hostBoards: room.hostBoards,
                    extractedNumbers: room.extractedNumbers,
                    pendingHostNumber: room.pendingHostNumber,
                    allPrizes: room.prizesWon,
                    gameOver: room.gameOver
                });
            } else {
                socket.emit('roomCreated', { pin, hostName: room.hostName });
                io.to(pin).emit('updatePlayersList', getPublicPlayers(room));
            }
        } else {
            const cleanHostName = sanitizeName(hostName) || 'Host';
            rooms[pin] = {
                pin,
                hostId: socket.id,
                hostName: cleanHostName,
                disconnectTimeout: null,
                gameStarted: false,
                gameOver: false,
                players: [],
                extractedNumbers: [],
                currentNumber: null,
                pendingHostNumber: null,
                hostBoards: generateHostBoards(),
                prizesWon: { ambo: null, terna: null, quaterna: null, cinquina: null, tombola: null }
            };
            socket.join(pin);
            socket.emit('roomCreated', { pin, hostName: cleanHostName });
        }
    });

    // RICONNESSIONE GIOCATORE VIA TOKEN
    socket.on('reconnectPlayer', ({ pin, playerToken }) => {
        const room = rooms[pin];
        if (!room || !playerToken) {
            return socket.emit('reconnectPlayerFailed');
        }

        const player = room.players.find(p => p.token === playerToken);
        if (!player) {
            return socket.emit('reconnectPlayerFailed');
        }

        if (player.disconnectTimeout) {
            clearTimeout(player.disconnectTimeout);
            player.disconnectTimeout = null;
        }

        player.id = socket.id;
        socket.join(pin);

        if (room.gameStarted) {
            socket.emit('restorePlayerGame', {
                cards: player.cards,
                markedNumbers: Array.from(player.markedNumbers),
                extractedNumbers: room.extractedNumbers,
                currentNumber: room.currentNumber,
                allPrizes: room.prizesWon,
                gameOver: room.gameOver
            });
        } else {
            socket.emit('joinedRoom', { pin, playerToken: player.token });
            io.to(pin).emit('updatePlayersList', getPublicPlayers(room));
        }
    });

    // 2. VERIFICA PIN
    socket.on('checkPin', (pin) => {
        const room = rooms[pin];
        if (!room) return socket.emit('pinCheckResult', { valid: false, message: 'Stanza inesistente.' });
        if (room.gameStarted) return socket.emit('pinCheckResult', { valid: false, message: 'La partita è già iniziata!' });
        if (room.players.length >= 8) return socket.emit('pinCheckResult', { valid: false, message: 'Stanza piena (massimo 8 giocatori).' });
        socket.emit('pinCheckResult', { valid: true, pin });
    });

    // 3. INGRESSO GIOCATORE
    socket.on('joinRoom', ({ pin, name, cardsCount }) => {
        const room = rooms[pin];
        if (!room || room.gameStarted || room.players.length >= 8) return;

        const cleanName = sanitizeName(name);
        if (!cleanName) return;

        const playerToken = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        const newPlayer = {
            token: playerToken,
            id: socket.id,
            name: cleanName,
            cardsCount: clampCardsCount(cardsCount),
            cards: [],
            markedNumbers: new Set(),
            disconnectTimeout: null
        };

        room.players.push(newPlayer);
        socket.join(pin);
        socket.emit('joinedRoom', { pin, playerToken });
        io.to(pin).emit('updatePlayersList', getPublicPlayers(room));
    });

    // 4. AVVIO PARTITA (Host)
    socket.on('startGame', (pin) => {
        const room = rooms[pin];
        if (!room || room.hostId !== socket.id) return;

        room.gameStarted = true;
        room.gameOver = false;
        room.pendingHostNumber = null;

        room.players.forEach(p => {
            p.cards = generatePlayerCards(p.cardsCount);
            p.markedNumbers = new Set();
            io.to(p.id).emit('gameStartedPlayer', {
                cards: p.cards,
                extractedNumbers: room.extractedNumbers,
                allPrizes: room.prizesWon
            });
        });

        socket.emit('gameStartedHost', {
            hostBoards: room.hostBoards,
            extractedNumbers: room.extractedNumbers,
            pendingHostNumber: room.pendingHostNumber,
            allPrizes: room.prizesWon,
            gameOver: room.gameOver
        });
    });

    // 5. ESTRAZIONE NUMERO (Host)
    socket.on('extractNumber', (pin) => {
        const room = rooms[pin];
        if (!room || room.hostId !== socket.id || !room.gameStarted || room.gameOver) return;
        if (room.pendingHostNumber !== null) {
            return socket.emit('hostMustMarkNumber', room.pendingHostNumber);
        }
        if (room.extractedNumbers.length >= 90 || room.prizesWon.tombola) return;

        let num;
        do {
            num = Math.floor(Math.random() * 90) + 1;
        } while (room.extractedNumbers.includes(num));

        room.extractedNumbers.push(num);
        room.currentNumber = num;
        room.pendingHostNumber = num;

        io.to(pin).emit('numberExtracted', {
            number: num,
            totalExtracted: room.extractedNumbers.length,
            lastSix: room.extractedNumbers.slice(-6).reverse()
        });
    });

    // 5b. HOST CLICCA LA CASELLA SUL TABELLONE
    socket.on('hostMarkNumber', ({ pin, number }) => {
        const room = rooms[pin];
        if (!room || room.hostId !== socket.id || !room.gameStarted || room.gameOver) return;
        if (room.pendingHostNumber !== number) return;

        room.pendingHostNumber = null;
        socket.emit('hostNumberMarked', { number });

        const hostSet = new Set(room.extractedNumbers);
        checkPrizes(room, room.hostBoards, hostSet, room.hostName);
    });

    // 6. GIOCATORE CLICCA UN NUMERO SULLA CARTELLA
    socket.on('markNumber', ({ pin, number }) => {
        const room = rooms[pin];
        if (!room || !room.gameStarted || room.gameOver) return;

        const player = room.players.find(p => p.id === socket.id);
        if (!player) return;

        if (!room.extractedNumbers.includes(number)) return;

        player.markedNumbers.add(number);
        checkPrizes(room, player.cards, player.markedNumbers, player.name);
    });

    // USCITA MANUALE DALLA PARTITA
    socket.on('leaveRoom', ({ pin, playerToken } = {}) => {
        const room = rooms[pin];
        if (!room) return;

        if (room.hostId === socket.id) {
            io.to(pin).emit('roomClosed', 'L\'Host ha terminato la partita.');
            delete rooms[pin];
            return;
        }

        const idx = room.players.findIndex(p => p.id === socket.id || (playerToken && p.token === playerToken));
        if (idx !== -1) {
            room.players.splice(idx, 1);
            io.to(pin).emit('updatePlayersList', getPublicPlayers(room));
        }
    });

    // 7. DISCONNESSIONE CON TOLLERANZA PER REFRESH
    socket.on('disconnect', () => {
        for (const pin in rooms) {
            const room = rooms[pin];
            if (room.hostId === socket.id) {
                room.disconnectTimeout = setTimeout(() => {
                    if (rooms[pin]) {
                        io.to(pin).emit('roomClosed', 'L\'Host ha chiuso la stanza.');
                        delete rooms[pin];
                    }
                }, 4000);
                break;
            }

            const player = room.players.find(p => p.id === socket.id);
            if (player) {
                player.disconnectTimeout = setTimeout(() => {
                    const currentRoom = rooms[pin];
                    if (!currentRoom) return;
                    const idx = currentRoom.players.findIndex(p => p.token === player.token);
                    if (idx !== -1) {
                        currentRoom.players.splice(idx, 1);
                        io.to(pin).emit('updatePlayersList', getPublicPlayers(currentRoom));
                    }
                }, 4000);
                break;
            }
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server avviato sulla porta ${PORT}`));