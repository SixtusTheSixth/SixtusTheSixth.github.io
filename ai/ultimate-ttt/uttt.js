document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.querySelector('.game-board');
    const gameInfo = document.getElementById('gameInfo');
    const gameResultInfo = document.getElementById('gameResultInfo');
    const nextGameBtn = document.getElementById('nextGameBtn');
    const mode2PlayersBtn = document.getElementById('mode2Players');
    const mode1PvRandomBtn = document.getElementById('mode1PvRandom');
    const mode1PvStrategyBtn = document.getElementById('mode1PvStrategy');
    const mode1PvMinimaxBtn = document.getElementById('mode1PvMinimax');

    // Base URL of the netlify proxy for the ultimate tic-tac-toe move API.
    // PLACEHOLDER: set this once ultimate-tic-tac-toe-ai is deployed (like aquilifer-netlify-ttt), e.g.
    // const API_BASE = 'https://aquilifer-netlify-uttt.netlify.app/.netlify/functions/uttt-proxy';
    // While it's null (or if a call fails), the computer plays a random legal move locally (see computerMove).
    const API_BASE = null;

    // State mirrors ultimate-tic-tac-toe-ai/game.py's Board class:
    //   board: 9x9, overall (row, col); big square = (r//3)*3 + c//3, small square = (r%3)*3 + c%3
    //   mini: length 9, 0 unfinished, 1 x won, 2 o won, 3 draw
    //   prevMove: (row, col) of the previous move, (-1, -1) at the start
    let board = emptyBoard();
    let mini = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    let prevMove = [-1, -1];
    let currentPlayer = 'X';
    let isGameActive = true;
    let isSinglePlayerMode = false; // Default to 2-player
    let p1Mode = 'random'; // Default 1-player mode (can be 'random', 'strategy', 'minimax')
    let playerIsX = false; // For alternating which player starts in 1p mode. X always starts in any case, but player may not be X.
    let gameId = 0; // Bumped on every reset, so a computer move that returns after a reset is dropped

    // Messages for display
    const PLAYER_TURN_MESSAGE = (player) => `It's ${player}'s turn`;
    const WIN_MESSAGE = (player) => `Player ${player} has won!`;
    const DRAW_MESSAGE = 'Game ended in a draw!';

    // Winning conditions (indices 0-8, used both within a small board and on the mini board)
    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];

    function emptyBoard() {
        return Array.from({ length: 9 }, () => Array(9).fill(''));
    }

    // --- Coordinate helpers (same conventions as ultimate_utils.py) ---

    const bigSquare = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
    const smallSquare = (r, c) => (r % 3) * 3 + (c % 3);
    // (big square, small square) -> overall (row, col)
    const toRowCol = (big, small) => [Math.floor(big / 3) * 3 + Math.floor(small / 3), (big % 3) * 3 + (small % 3)];

    function isValidMove(r, c) {
        // Port of valid_move() in ultimate_utils.py
        if (r < 0 || r > 8 || c < 0 || c > 8) return false;
        if (board[r][c] !== '') return false; // spot already taken
        if (mini[bigSquare(r, c)] !== 0) return false; // big square already completed
        if (prevMove[0] === -1) return true; // first move can go anywhere
        const directedTo = smallSquare(prevMove[0], prevMove[1]);
        if (mini[directedTo] !== 0) return true; // directed to a completed square, so anywhere goes
        return bigSquare(r, c) === directedTo;
    }

    function lineWinner(cells) {
        // cells: length-9 array; returns [winner, combination] or [null, null]
        for (const combo of winningConditions) {
            const [a, b, c] = combo;
            if (cells[a] !== '' && cells[a] === cells[b] && cells[b] === cells[c]) return [cells[a], combo];
        }
        return [null, null];
    }

    function smallBoardCells(big) {
        const cells = [];
        for (let s = 0; s < 9; s++) {
            const [r, c] = toRowCol(big, s);
            cells.push(board[r][c]);
        }
        return cells;
    }

    // --- Game Initialization and Reset ---

    function initializeGame() {
        // Clear board and reset state
        board = emptyBoard();
        mini = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        prevMove = [-1, -1];
        isGameActive = true;
        gameId++;
        gameResultInfo.style.display = 'none';
        nextGameBtn.style.display = 'none';
        gameBoard.innerHTML = ''; // Clear previous squares and winning line

        // Determine starting player for the new game
        currentPlayer = 'X';
        if (isSinglePlayerMode) {
            playerIsX = !playerIsX; // Alternate which side the player is on. X always starts.
        }

        // Create the 3x3 grid of small boards, each a 3x3 grid of cells
        for (let big = 0; big < 9; big++) {
            const smallBoard = document.createElement('div');
            smallBoard.classList.add('small-board');
            smallBoard.dataset.big = big;
            const smallGrid = document.createElement('div');
            smallGrid.classList.add('small-grid');
            for (let s = 0; s < 9; s++) {
                const [r, c] = toRowCol(big, s);
                const cell = document.createElement('button');
                cell.classList.add('board-cell');
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.addEventListener('click', handleCellClick);
                smallGrid.appendChild(cell);
            }
            smallBoard.appendChild(smallGrid);
            gameBoard.appendChild(smallBoard);
        }

        refreshBoard();

        if (isSinglePlayerMode && !playerIsX) { // Computer is X, so it moves first
            setTimeout(computerMove, 100);
        }
    }

    // --- Game Logic ---

    function isComputerTurn() {
        return isSinglePlayerMode && currentPlayer === (playerIsX ? 'O' : 'X');
    }

    function handleCellClick(e) {
        const cell = e.target.closest('.board-cell');
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);

        if (!isGameActive || isComputerTurn() || !isValidMove(r, c)) {
            return;
        }

        makeMove(r, c);

        if (isGameActive && isComputerTurn()) {
            setTimeout(computerMove, 500);
        }
    }

    function makeMove(r, c) {
        board[r][c] = currentPlayer;
        prevMove = [r, c];

        // Update mini for the big square that was just played in
        const big = bigSquare(r, c);
        const [winner] = lineWinner(smallBoardCells(big));
        if (winner) {
            mini[big] = winner === 'X' ? 1 : 2;
        } else if (!smallBoardCells(big).includes('')) {
            mini[big] = 3;
        }

        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        checkResult();
        refreshBoard();
    }

    function checkResult() {
        const miniCells = mini.map(v => (v === 1 ? 'X' : v === 2 ? 'O' : ''));
        const [winner, winningCombination] = lineWinner(miniCells);

        if (winner) {
            isGameActive = false;
            gameResultInfo.textContent = WIN_MESSAGE(winner);
            gameResultInfo.style.display = 'block';
            nextGameBtn.style.display = 'block';
            drawWinningLine(winningCombination);
            return;
        }

        if (!mini.includes(0)) {
            isGameActive = false;
            gameResultInfo.textContent = DRAW_MESSAGE;
            gameResultInfo.style.display = 'block';
            nextGameBtn.style.display = 'block';
        }
    }

    function refreshBoard() {
        // Sync the DOM with board/mini/prevMove: cell contents, which cells are clickable,
        // which small boards are active, and the overlays on completed small boards.
        const humanCanMove = isGameActive && !isComputerTurn();

        document.querySelectorAll('.board-cell').forEach(cell => {
            const r = parseInt(cell.dataset.row);
            const c = parseInt(cell.dataset.col);
            cell.textContent = board[r][c];
            cell.disabled = !(humanCanMove && isValidMove(r, c));
            cell.classList.toggle('last-move', r === prevMove[0] && c === prevMove[1]);
        });

        document.querySelectorAll('.small-board').forEach(smallBoard => {
            const big = parseInt(smallBoard.dataset.big);
            const isActive = isGameActive && mini[big] === 0 &&
                (prevMove[0] === -1 || mini[smallSquare(prevMove[0], prevMove[1])] !== 0 ||
                 smallSquare(prevMove[0], prevMove[1]) === big);
            smallBoard.classList.toggle('active', isActive);

            if (mini[big] !== 0 && !smallBoard.querySelector('.mini-result')) {
                const overlay = document.createElement('div');
                overlay.classList.add('mini-result');
                if (mini[big] === 3) overlay.classList.add('draw');
                else overlay.textContent = mini[big] === 1 ? 'X' : 'O';
                smallBoard.appendChild(overlay);
            }
        });

        updateGameInfo();
    }

    function updateGameInfo() {
        const modeText = isSinglePlayerMode ? '1-Player Game' : '2-Player Game';
        if (isGameActive) {
            gameInfo.textContent = `${modeText} - ${PLAYER_TURN_MESSAGE(currentPlayer)}`;
        }
        // If game is not active, info will be handled by gameResultInfo
    }

    function drawWinningLine(winningCombination) {
        const line = document.createElement('div');
        line.classList.add('winning-line');

        // Determine line class based on combination (same classes as the tic-tac-toe page)
        const i = winningConditions.findIndex(w => w.every((v, k) => v === winningCombination[k]));
        const lineClasses = ['win-row-0', 'win-row-1', 'win-row-2', 'win-col-0', 'win-col-1', 'win-col-2', 'win-diag-0', 'win-diag-1'];
        line.classList.add(lineClasses[i]);

        gameBoard.appendChild(line);
    }

    // --- Computer Player Logic ---

    async function computerMove() {
        if (!isGameActive || !isComputerTurn()) return;
        const thisGame = gameId;

        // Convert local state to the API format used by ultimate-tic-tac-toe-ai's get_move():
        //   board: 9x9 of ' ', 'x', 'o'; mini: length 9 of 0-3; prev_move: [row, col]; cur_player: 1 for x, 2 for o
        const apiBoard = board.map(row => row.map(v => (v === '' ? ' ' : v.toLowerCase())));
        const apiCurPlayer = currentPlayer === 'X' ? 1 : 2;

        let move; // [row, col]
        if (API_BASE) {
            try {
                const response = await fetch(`${API_BASE}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        player: p1Mode,
                        board: apiBoard,
                        mini: mini.slice(),
                        prev_move: prevMove.slice(),
                        cur_player: apiCurPlayer,
                    }),
                });
                if (!response.ok) throw new Error(`API returned status ${response.status}`);
                const data = await response.json();
                move = data.move;
            } catch (err) {
                console.warn(`Failed to get computer move (${err.message}); playing a random move instead`);
            }
        }
        if (move === undefined) {
            // FALLBACK: while API_BASE is unset (placeholder until the API is deployed), or if the API call fails,
            // the computer plays a random legal move instead, whatever mode is selected.
            const options = [];
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (isValidMove(r, c)) options.push([r, c]);
                }
            }
            move = options[Math.floor(Math.random() * options.length)];
        }

        // Bail if the game was reset while we were waiting.
        if (thisGame !== gameId || !isGameActive) return;

        if (!Array.isArray(move) || !isValidMove(move[0], move[1])) {
            alert(`Computer returned an invalid move: ${JSON.stringify(move)}`);
            return;
        }

        makeMove(move[0], move[1]);
    }

    // --- Event Listeners ---

    nextGameBtn.addEventListener('click', initializeGame);

    mode2PlayersBtn.addEventListener('change', () => {
        isSinglePlayerMode = false;
        initializeGame();
    });

    mode1PvRandomBtn.addEventListener('change', () => {
        isSinglePlayerMode = true;
        p1Mode = 'random';
        initializeGame();
    });

    mode1PvStrategyBtn.addEventListener('change', () => {
        isSinglePlayerMode = true;
        p1Mode = 'strategy';
        initializeGame();
    });

    mode1PvMinimaxBtn.addEventListener('change', () => {
        isSinglePlayerMode = true;
        p1Mode = 'minimax';
        initializeGame();
    });

    // Initial game setup
    initializeGame();
});
