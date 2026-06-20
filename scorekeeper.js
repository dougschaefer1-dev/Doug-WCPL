/**
 * WCP Scorekeeper - Pool League Match Scoring System
 * Manages 5-round matches with dynamic scoring
 */

class WCPScorekeeper {
    constructor() {
        this.homeTeam = {
            name: 'HOME',
            players: [],
            score: 0
        };
        this.visitorTeam = {
            name: 'VISITORS',
            players: [],
            score: 0
        };
        this.rounds = [];
        this.currentMatch = null;
        this.matchHistory = [];
        
        this.initializeEventListeners();
        this.renderLineups();
    }

    initializeEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Start match
        document.getElementById('startMatch').addEventListener('click', () => this.startMatch());

        // Reset match
        document.getElementById('resetMatch').addEventListener('click', () => this.resetMatch());
    }

    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Show selected tab
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Refresh scorekeeper view if switching to it
        if (tabName === 'scorekeeper') {
            this.renderScorekeeper();
        }
    }

    renderLineups() {
        // This tab is already rendered in HTML
    }

    startMatch() {
        // Get team names
        this.homeTeam.name = document.getElementById('homeTeamName').value || 'HOME';
        this.visitorTeam.name = document.getElementById('visitorTeamName').value || 'VISITORS';

        // Get players
        this.homeTeam.players = Array.from(document.querySelectorAll('.home-player'))
            .map(input => input.value || 'N/A')
            .filter(name => name !== 'N/A');
        
        this.visitorTeam.players = Array.from(document.querySelectorAll('.visitor-player'))
            .map(input => input.value || 'N/A')
            .filter(name => name !== 'N/A');

        if (this.homeTeam.players.length === 0 || this.visitorTeam.players.length === 0) {
            alert('Please enter at least one player per team!');
            return;
        }

        // Initialize 5 rounds with matches
        this.initializeRounds();

        // Save initial state
        this.saveMatchState();

        // Switch to scorekeeper tab
        this.switchTab('scorekeeper');
    }

    initializeRounds() {
        this.rounds = [];
        this.homeTeam.score = 0;
        this.visitorTeam.score = 0;

        for (let round = 1; round <= 5; round++) {
            const roundMatches = [];
            const maxPlayers = Math.max(this.homeTeam.players.length, this.visitorTeam.players.length);

            for (let match = 0; match < maxPlayers; match++) {
                const homePlayer = this.homeTeam.players[match] || 'BYE';
                const visitorPlayer = this.visitorTeam.players[match] || 'BYE';

                roundMatches.push({
                    id: `${round}-${match}`,
                    round: round,
                    matchNumber: match + 1,
                    homePlayer: homePlayer,
                    visitorPlayer: visitorPlayer,
                    result: null, // 'home-win', 'visitor-win', 'tie', or specific points
                    homePoints: 0,
                    visitorPoints: 0,
                    completed: false
                });
            }

            this.rounds.push({
                round: round,
                matches: roundMatches
            });
        }
    }

    renderScorekeeper() {
        const container = document.getElementById('roundsContainer');
        container.innerHTML = '';

        this.rounds.forEach(roundData => {
            const roundDiv = document.createElement('div');
            roundDiv.className = 'round-card';
            roundDiv.innerHTML = `<div class="round-header"><div class="round-number">Round ${roundData.round}</div></div>`;

            roundData.matches.forEach(match => {
                const matchDiv = document.createElement('div');
                matchDiv.className = 'match-card';
                matchDiv.id = `match-${match.id}`;

                // Skip BYE matches visually but keep them in data
                const isByeMatch = match.homePlayer === 'BYE' || match.visitorPlayer === 'BYE';

                matchDiv.innerHTML = `
                    <div class="match-players">
                        <div class="player-name home">${match.homePlayer}</div>
                        <div class="vs-text">VS</div>
                        <div class="player-name visitor">${match.visitorPlayer}</div>
                    </div>
                    
                    ${!isByeMatch ? `
                        <div class="match-controls">
                            <button class="btn-match btn-winner" onclick="scorekeeper.setWinner('${match.id}', 'home')">
                                ${this.homeTeam.name} Wins (+10)
                            </button>
                            <button class="btn-match btn-loser" onclick="scorekeeper.setWinner('${match.id}', 'visitor')">
                                ${this.visitorTeam.name} Wins (+10)
                            </button>
                        </div>
                        
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(212, 175, 55, 0.2);">
                            <div style="font-size: 0.85rem; color: #D4AF37; margin-bottom: 8px; font-weight: 600;">Score (1-7 points):</div>
                            <div class="points-grid">
                                ${[1, 2, 3, 4, 5, 6, 7].map(points => `
                                    <button class="btn-points" onclick="scorekeeper.setPoints('${match.id}', '${points}')">
                                        ${points}
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <div style="margin-top: 12px; display: flex; gap: 10px; font-size: 0.9rem;">
                            <div style="flex: 1; padding: 8px; background: rgba(212, 175, 55, 0.1); border-radius: 6px;">
                                <div style="color: #D4AF37; font-weight: 600;">${this.homeTeam.name}</div>
                                <div id="home-points-${match.id}">0</div>
                            </div>
                            <div style="flex: 1; padding: 8px; background: rgba(212, 175, 55, 0.1); border-radius: 6px;">
                                <div style="color: #D4AF37; font-weight: 600;">${this.visitorTeam.name}</div>
                                <div id="visitor-points-${match.id}">0</div>
                            </div>
                        </div>
                    ` : `
                        <div style="padding: 10px; text-align: center; color: #D4AF37; opacity: 0.6; font-style: italic;">BYE</div>
                    `}
                `;

                roundDiv.appendChild(matchDiv);
            });

            container.appendChild(roundDiv);
        });
    }

    setWinner(matchId, winner) {
        const match = this.findMatch(matchId);
        if (!match) return;

        if (winner === 'home') {
            match.homePoints = 10;
            match.visitorPoints = 0;
            match.result = 'home-win';
            this.homeTeam.score += 10;
        } else {
            match.homePoints = 0;
            match.visitorPoints = 10;
            match.result = 'visitor-win';
            this.visitorTeam.score += 10;
        }

        match.completed = true;
        this.updateMatchDisplay(matchId);
        this.updateFinalScores();
        this.saveMatchState();
    }

    setPoints(matchId, points) {
        const match = this.findMatch(matchId);
        if (!match) return;

        points = parseInt(points);

        // Toggle: if already set, unset
        if (match.homePoints === points) {
            match.homePoints = 0;
            match.visitorPoints = 0;
            match.result = null;
            this.homeTeam.score -= points;
        } else {
            // Update scores
            this.homeTeam.score -= match.homePoints;
            this.visitorTeam.score -= match.visitorPoints;

            match.homePoints = points;
            match.visitorPoints = 0;
            match.result = 'home-points';
            this.homeTeam.score += points;
        }

        match.completed = match.homePoints > 0 || match.visitorPoints > 0;
        this.updateMatchDisplay(matchId);
        this.updateFinalScores();
        this.saveMatchState();
    }

    findMatch(matchId) {
        for (const round of this.rounds) {
            const match = round.matches.find(m => m.id === matchId);
            if (match) return match;
        }
        return null;
    }

    updateMatchDisplay(matchId) {
        const match = this.findMatch(matchId);
        if (!match) return;

        document.getElementById(`home-points-${matchId}`).textContent = match.homePoints;
        document.getElementById(`visitor-points-${matchId}`).textContent = match.visitorPoints;
    }

    updateFinalScores() {
        document.getElementById('homeFinalTeam').textContent = this.homeTeam.name;
        document.getElementById('visitorFinalTeam').textContent = this.visitorTeam.name;
        document.getElementById('homeFinalScore').textContent = this.homeTeam.score;
        document.getElementById('visitorFinalScore').textContent = this.visitorTeam.score;
    }

    resetMatch() {
        if (confirm('Are you sure you want to reset the match?')) {
            this.rounds = [];
            this.homeTeam.score = 0;
            this.visitorTeam.score = 0;
            this.currentMatch = null;
            localStorage.removeItem('wcpScorekeeper');
            this.switchTab('lineups');
        }
    }

    saveMatchState() {
        const state = {
            homeTeam: this.homeTeam,
            visitorTeam: this.visitorTeam,
            rounds: this.rounds,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('wcpScorekeeper', JSON.stringify(state));
    }

    loadMatchState() {
        const state = localStorage.getItem('wcpScorekeeper');
        if (state) {
            const data = JSON.parse(state);
            this.homeTeam = data.homeTeam;
            this.visitorTeam = data.visitorTeam;
            this.rounds = data.rounds;
            this.updateFinalScores();
        }
    }
}

// Initialize scorekeeper
let scorekeeper;

document.addEventListener('DOMContentLoaded', () => {
    scorekeeper = new WCPScorekeeper();
    scorekeeper.loadMatchState();
});