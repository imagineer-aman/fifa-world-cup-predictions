// ==========================================================================
// FIFA World Cup 2026 Predictor - Application Engine
// ==========================================================================

// 1. Teams Database
const TEAMS = {
  // Group A
  'MEX': { name: 'Mexico', code: 'mx', group: 'A', rating: 82 },
  'RSA': { name: 'South Africa', code: 'za', group: 'A', rating: 72 },
  'KOR': { name: 'South Korea', code: 'kr', group: 'A', rating: 78 },
  'CZE': { name: 'Czech Republic', code: 'cz', group: 'A', rating: 77 },
  // Group B
  'CAN': { name: 'Canada', code: 'ca', group: 'B', rating: 76 },
  'BIH': { name: 'Bosnia-Herzegovina', code: 'ba', group: 'B', rating: 73 },
  'QAT': { name: 'Qatar', code: 'qa', group: 'B', rating: 71 },
  'SUI': { name: 'Switzerland', code: 'ch', group: 'B', rating: 81 },
  // Group C
  'BRA': { name: 'Brazil', code: 'br', group: 'C', rating: 92 },
  'MAR': { name: 'Morocco', code: 'ma', group: 'C', rating: 86 },
  'HAI': { name: 'Haiti', code: 'ht', group: 'C', rating: 65 },
  'SCO': { name: 'Scotland', code: 'gb-sct', group: 'C', rating: 76 },
  // Group D
  'USA': { name: 'United States', code: 'us', group: 'D', rating: 83 },
  'PAR': { name: 'Paraguay', code: 'py', group: 'D', rating: 76 },
  'AUS': { name: 'Australia', code: 'au', group: 'D', rating: 77 },
  'TUR': { name: 'Turkey', code: 'tr', group: 'D', rating: 80 },
  // Group E
  'GER': { name: 'Germany', code: 'de', group: 'E', rating: 88 },
  'CUW': { name: 'Curaçao', code: 'cw', group: 'E', rating: 68 },
  'CIV': { name: 'Ivory Coast', code: 'ci', group: 'E', rating: 80 },
  'ECU': { name: 'Ecuador', code: 'ec', group: 'E', rating: 80 },
  // Group F
  'NED': { name: 'Netherlands', code: 'nl', group: 'F', rating: 88 },
  'JPN': { name: 'Japan', code: 'jp', group: 'F', rating: 83 },
  'TUN': { name: 'Tunisia', code: 'tn', group: 'F', rating: 74 },
  'SWE': { name: 'Sweden', code: 'se', group: 'F', rating: 80 },
  // Group G
  'BEL': { name: 'Belgium', code: 'be', group: 'G', rating: 89 },
  'EGY': { name: 'Egypt', code: 'eg', group: 'G', rating: 78 },
  'IRN': { name: 'Iran', code: 'ir', group: 'G', rating: 76 },
  'NZL': { name: 'New Zealand', code: 'nz', group: 'G', rating: 69 },
  // Group H
  'ESP': { name: 'Spain', code: 'es', group: 'H', rating: 91 },
  'CPV': { name: 'Cape Verde', code: 'cv', group: 'H', rating: 73 },
  'KSA': { name: 'Saudi Arabia', code: 'sa', group: 'H', rating: 74 },
  'URU': { name: 'Uruguay', code: 'uy', group: 'H', rating: 85 },
  // Group I
  'FRA': { name: 'France', code: 'fr', group: 'I', rating: 93 },
  'SEN': { name: 'Senegal', code: 'sn', group: 'I', rating: 81 },
  'IRQ': { name: 'Iraq', code: 'iq', group: 'I', rating: 73 },
  'NOR': { name: 'Norway', code: 'no', group: 'I', rating: 82 },
  // Group J
  'ARG': { name: 'Argentina', code: 'ar', group: 'J', rating: 94 },
  'ALG': { name: 'Algeria', code: 'dz', group: 'J', rating: 77 },
  'AUT': { name: 'Austria', code: 'at', group: 'J', rating: 81 },
  'JOR': { name: 'Jordan', code: 'jo', group: 'J', rating: 67 },
  // Group K
  'POR': { name: 'Portugal', code: 'pt', group: 'K', rating: 89 },
  'COD': { name: 'DR Congo', code: 'cd', group: 'K', rating: 74 },
  'UZB': { name: 'Uzbekistan', code: 'uz', group: 'K', rating: 73 },
  'COL': { name: 'Colombia', code: 'co', group: 'K', rating: 84 },
  // Group L
  'ENG': { name: 'England', code: 'gb-eng', group: 'L', rating: 92 },
  'CRO': { name: 'Croatia', code: 'hr', group: 'L', rating: 85 },
  'GHA': { name: 'Ghana', code: 'gh', group: 'L', rating: 76 },
  'PAN': { name: 'Panama', code: 'pa', group: 'L', rating: 72 }
};

const GROUP_IDS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

// State
let groupMatches = []; // List of all 72 group stage matches
let manualGroupStandings = {}; // Tracks manual drag-and-drop overrides per group: { 'A': ['MEX', 'KOR', 'CZE', 'RSA'], ... }
let thirdPlaceStandings = []; // 12 entries ranking third-place teams
let knockoutMatches = {}; // State of matches 73 to 104: { 73: { home: '2A', away: '2B', homeScore: null, awayScore: null, pkWinner: null }, ... }
let dragSrcEl = null;
let expandedGroups = new Set(); // Tracks which groups have match list open

// Initialize state
function init() {
  groupMatches = [];
  manualGroupStandings = {};
  thirdPlaceStandings = [];
  knockoutMatches = {};
  expandedGroups.clear();

  // 1. Generate Group Match Fixtures
  GROUP_IDS.forEach(groupId => {
    const teamsInGroup = Object.keys(TEAMS).filter(code => TEAMS[code].group === groupId);
    // Standard Round-Robin Matchdays
    // Matchday 1
    groupMatches.push({ id: `G-${groupId}-1`, group: groupId, home: teamsInGroup[0], away: teamsInGroup[1], homeScore: null, awayScore: null });
    groupMatches.push({ id: `G-${groupId}-2`, group: groupId, home: teamsInGroup[2], away: teamsInGroup[3], homeScore: null, awayScore: null });
    // Matchday 2
    groupMatches.push({ id: `G-${groupId}-3`, group: groupId, home: teamsInGroup[0], away: teamsInGroup[2], homeScore: null, awayScore: null });
    groupMatches.push({ id: `G-${groupId}-4`, group: groupId, home: teamsInGroup[1], away: teamsInGroup[3], homeScore: null, awayScore: null });
    // Matchday 3
    groupMatches.push({ id: `G-${groupId}-5`, group: groupId, home: teamsInGroup[3], away: teamsInGroup[0], homeScore: null, awayScore: null });
    groupMatches.push({ id: `G-${groupId}-6`, group: groupId, home: teamsInGroup[1], away: teamsInGroup[2], homeScore: null, awayScore: null });
  });

  // 2. Initialize Knockout Structure (Matches 73 to 104)
  // Define slots
  const ro32MatchesDef = {
    73: { home: '2A', away: '2B' },
    74: { home: '1E', away: '3_M74' }, // 3rd A/B/C/D/F
    75: { home: '1F', away: '2C' },
    76: { home: '1C', away: '2F' },
    77: { home: '1I', away: '3_M77' }, // 3rd C/D/F/G/H
    78: { home: '2E', away: '2I' },
    79: { home: '1A', away: '3_M79' }, // 3rd C/E/F/H/I
    80: { home: '1L', away: '3_M80' }, // 3rd E/H/I/J/K
    81: { home: '1D', away: '3_M81' }, // 3rd B/E/F/I/J
    82: { home: '1G', away: '3_M82' }, // 3rd A/E/H/I/J
    83: { home: '2K', away: '2L' },
    84: { home: '1H', away: '2J' },
    85: { home: '1B', away: '3_M85' }, // 3rd E/F/G/I/J
    86: { home: '1J', away: '2H' },
    87: { home: '1K', away: '3_M87' }, // 3rd D/E/I/J/L
    88: { home: '2D', away: '2G' }
  };

  const ro16MatchesDef = {
    89: { home: 'W74', away: 'W77' },
    90: { home: 'W73', away: 'W75' },
    91: { home: 'W76', away: 'W78' },
    92: { home: 'W79', away: 'W80' },
    93: { home: 'W83', away: 'W84' },
    94: { home: 'W81', away: 'W82' },
    95: { home: 'W86', away: 'W88' },
    96: { home: 'W85', away: 'W87' }
  };

  const qfMatchesDef = {
    97: { home: 'W89', away: 'W90' },
    98: { home: 'W93', away: 'W94' },
    99: { home: 'W91', away: 'W92' },
    100: { home: 'W95', away: 'W96' }
  };

  const sfMatchesDef = {
    101: { home: 'W97', away: 'W98' },
    102: { home: 'W99', away: 'W100' }
  };

  const finalMatchDef = {
    104: { home: 'W101', away: 'W102' }
  };

  const allKnockoutDef = { ...ro32MatchesDef, ...ro16MatchesDef, ...qfMatchesDef, ...sfMatchesDef, ...finalMatchDef };

  Object.keys(allKnockoutDef).forEach(matchId => {
    knockoutMatches[matchId] = {
      homeSlot: allKnockoutDef[matchId].home,
      awaySlot: allKnockoutDef[matchId].away,
      homeTeam: null,
      awayTeam: null,
      homeScore: null,
      awayScore: null,
      pkWinner: null
    };
  });
}

// 2. Main Logic: Calculate Standings
function calculateGroupStandings(groupId) {
  const teamsInGroup = Object.keys(TEAMS).filter(code => TEAMS[code].group === groupId);
  const stats = {};
  
  teamsInGroup.forEach(code => {
    stats[code] = { code, name: TEAMS[code].name, pld: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, rating: TEAMS[code].rating };
  });

  const matches = groupMatches.filter(m => m.group === groupId);
  matches.forEach(m => {
    if (m.homeScore !== null && m.awayScore !== null) {
      const h = m.home;
      const a = m.away;
      const hs = parseInt(m.homeScore, 10);
      const as = parseInt(m.awayScore, 10);

      stats[h].pld++;
      stats[a].pld++;
      stats[h].gf += hs;
      stats[h].ga += as;
      stats[a].gf += as;
      stats[a].ga += hs;
      stats[h].gd = stats[h].gf - stats[h].ga;
      stats[a].gd = stats[a].gf - stats[a].ga;

      if (hs > as) {
        stats[h].w++;
        stats[h].pts += 3;
        stats[a].l++;
      } else if (hs < as) {
        stats[a].w++;
        stats[a].pts += 3;
        stats[h].l++;
      } else {
        stats[h].d++;
        stats[h].pts += 1;
        stats[a].d++;
        stats[a].pts += 1;
      }
    }
  });

  // Convert to array
  let sortedTeams = Object.values(stats);

  // If there's a manual override, we keep stats but sort by the manual order
  if (manualGroupStandings[groupId]) {
    const order = manualGroupStandings[groupId];
    sortedTeams.sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
  } else {
    // Standard sorting: Points -> GD -> GF -> Rating -> Alpha
    sortedTeams.sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.gd !== a.gd) return b.gd - a.gd;
      if (b.gf !== a.gf) return b.gf - a.gf;
      if (b.rating !== a.rating) return b.rating - a.rating;
      return a.name.localeCompare(b.name);
    });
  }

  return sortedTeams;
}

// Calculate the 8 best 3rd placed teams
function calculateThirdPlaceStandings() {
  const thirds = [];
  GROUP_IDS.forEach(groupId => {
    const standings = calculateGroupStandings(groupId);
    // standings[2] is the 3rd placed team
    thirds.push({
      groupId,
      team: standings[2],
      pts: standings[2].pts,
      gd: standings[2].gd,
      gf: standings[2].gf,
      pld: standings[2].pld,
      rating: standings[2].rating
    });
  });

  // Sort them
  thirds.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    if (b.rating !== a.rating) return b.rating - a.rating;
    return a.team.name.localeCompare(b.team.name);
  });

  thirdPlaceStandings = thirds;
  return thirds;
}

// Constraint solver for 3rd placed teams allocation in RO32
function allocateThirdPlacedTeams(qualifiedThirds) {
  // Slots definition
  const slots = [
    { id: 74, allowed: ['A', 'B', 'C', 'D', 'F'] },
    { id: 77, allowed: ['C', 'D', 'F', 'G', 'H'] },
    { id: 79, allowed: ['C', 'E', 'F', 'H', 'I'] },
    { id: 80, allowed: ['E', 'H', 'I', 'J', 'K'] },
    { id: 82, allowed: ['A', 'E', 'H', 'I', 'J'] },
    { id: 81, allowed: ['B', 'E', 'F', 'I', 'J'] },
    { id: 85, allowed: ['E', 'F', 'G', 'I', 'J'] },
    { id: 87, allowed: ['D', 'E', 'I', 'J', 'L'] }
  ];

  const result = {}; // slotId -> teamCode
  const usedIndices = new Set();

  function backtrack(slotIdx) {
    if (slotIdx === slots.length) return true;
    const slot = slots[slotIdx];
    for (let i = 0; i < qualifiedThirds.length; i++) {
      if (usedIndices.has(i)) continue;
      const third = qualifiedThirds[i];
      if (slot.allowed.includes(third.groupId)) {
        result[slot.id] = third.team.code;
        usedIndices.add(i);
        if (backtrack(slotIdx + 1)) return true;
        usedIndices.delete(i);
        delete result[slot.id];
      }
    }
    return false;
  }

  const success = backtrack(0);
  if (success) {
    return result;
  }

  // Fallback: Greedy assignment ignoring constraints if no mathematically valid matching exists
  const fallback = {};
  slots.forEach((slot, index) => {
    if (index < qualifiedThirds.length) {
      fallback[slot.id] = qualifiedThirds[index].team.code;
    } else {
      fallback[slot.id] = null;
    }
  });
  return fallback;
}

// 3. Tournament progression solver
function updateKnockoutTeams() {
  // Calculate standings of all groups
  const standings = {};
  GROUP_IDS.forEach(groupId => {
    standings[groupId] = calculateGroupStandings(groupId);
  });

  // Calculate 3rd placed teams
  const thirds = calculateThirdPlaceStandings();
  const qualifiedThirds = thirds.slice(0, 8);
  const thirdPlaceAllocation = allocateThirdPlacedTeams(qualifiedThirds);

  // Helper function to resolve slot to team code
  function resolveSlot(slotCode) {
    if (!slotCode) return null;
    
    // Group winners/runners-up: e.g., '1A', '2B'
    if (slotCode.match(/^[12][A-L]$/)) {
      const pos = parseInt(slotCode[0], 10) - 1;
      const grp = slotCode[1];
      return standings[grp][pos]?.code || null;
    }

    // Third placed team slots: e.g., '3_M74'
    if (slotCode.startsWith('3_M')) {
      const matchId = parseInt(slotCode.substring(3), 10);
      return thirdPlaceAllocation[matchId] || null;
    }

    // Previous match winners: e.g., 'W74'
    if (slotCode.startsWith('W')) {
      const prevMatchId = parseInt(slotCode.substring(1), 10);
      const prevMatch = knockoutMatches[prevMatchId];
      if (!prevMatch) return null;
      
      // Determine winner of previous match
      if (prevMatch.homeScore !== null && prevMatch.awayScore !== null) {
        const hs = parseInt(prevMatch.homeScore, 10);
        const as = parseInt(prevMatch.awayScore, 10);
        if (hs > as) return prevMatch.homeTeam;
        if (as > hs) return prevMatch.awayTeam;
        // Draw: relies on penalty winner
        if (prevMatch.pkWinner === 'home') return prevMatch.homeTeam;
        if (prevMatch.pkWinner === 'away') return prevMatch.awayTeam;
      }
      return null;
    }

    return null;
  }

  // Iterate over matches to resolve teams in order of matches (dependencies are resolved because matches are computed sequentially)
  const matchOrder = [
    // RO32
    73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88,
    // RO16
    89, 90, 91, 92, 93, 94, 95, 96,
    // QF
    97, 98, 99, 100,
    // SF
    101, 102,
    // Final
    104
  ];

  matchOrder.forEach(matchId => {
    const match = knockoutMatches[matchId];
    const prevHome = match.homeTeam;
    const prevAway = match.awayTeam;
    
    match.homeTeam = resolveSlot(match.homeSlot);
    match.awayTeam = resolveSlot(match.awaySlot);

    // If teams changed, reset score prediction to avoid invalid state
    if (match.homeTeam !== prevHome || match.awayTeam !== prevAway) {
      match.homeScore = null;
      match.awayScore = null;
      match.pkWinner = null;
    }
  });

  // Calculate champion
  let champion = null;
  const finalMatch = knockoutMatches[104];
  if (finalMatch && finalMatch.homeScore !== null && finalMatch.awayScore !== null) {
    const hs = parseInt(finalMatch.homeScore, 10);
    const as = parseInt(finalMatch.awayScore, 10);
    if (hs > as) champion = finalMatch.homeTeam;
    else if (as > hs) champion = finalMatch.awayTeam;
    else if (finalMatch.pkWinner === 'home') champion = finalMatch.homeTeam;
    else if (finalMatch.pkWinner === 'away') champion = finalMatch.awayTeam;
  }
  
  return champion;
}

// 4. UI Rendering Functions

// Render the 12 group stage cards
function renderGroups() {
  const container = document.getElementById('groups-container');
  container.innerHTML = '';

  GROUP_IDS.forEach(groupId => {
    const card = document.createElement('div');
    card.className = 'group-card';
    card.dataset.group = groupId;

    const standings = calculateGroupStandings(groupId);

    // Group Title & Manual Override Badge
    const isOverridden = !!manualGroupStandings[groupId];
    const badgeHTML = isOverridden ? `
      <span class="override-badge" id="badge-${groupId}" style="cursor:pointer;" title="Click to reset to points-based order">
        Override ✕
      </span>` : '';

    const isExpanded = expandedGroups.has(groupId);

    // Generate table rows
    let tableRows = '';
    standings.forEach((teamStats, index) => {
      tableRows += `
        <tr class="drag-row" draggable="true" data-code="${teamStats.code}" data-group="${groupId}">
          <td class="pos-col">${index + 1}</td>
          <td class="team-col">
            <div class="team-info">
              <span class="drag-handle">☰</span>
              <img class="team-flag" src="https://flagcdn.com/w80/${TEAMS[teamStats.code].code}.png" alt="${teamStats.name} Flag">
              <span class="team-name" title="${teamStats.name}">${teamStats.name}</span>
            </div>
          </td>
          <td>${teamStats.pld}</td>
          <td>${teamStats.gd > 0 ? '+' + teamStats.gd : teamStats.gd}</td>
          <td><strong>${teamStats.pts}</strong></td>
        </tr>
      `;
    });

    // Match list toggle button
    card.innerHTML = `
      <div class="group-header">
        <h3 class="group-name">Group ${groupId}</h3>
        ${badgeHTML}
      </div>
      <table class="group-table">
        <thead>
          <tr>
            <th class="pos-col">#</th>
            <th class="team-col align-left">Team</th>
            <th>P</th>
            <th>GD</th>
            <th>PTS</th>
          </tr>
        </thead>
        <tbody id="tbody-group-${groupId}">
          ${tableRows}
        </tbody>
      </table>
      <button class="group-matches-toggle" data-group="${groupId}">
        ${isExpanded ? '⚽ Hide Matches' : '⚽ Show Matches'}
      </button>
      <div class="matches-list ${isExpanded ? 'active' : ''}" id="matches-${groupId}">
        <!-- Populated dynamically -->
      </div>
    `;

    container.appendChild(card);

    // Populate matches for this group
    const matchesDiv = card.querySelector(`#matches-${groupId}`);
    const matches = groupMatches.filter(m => m.group === groupId);
    
    matches.forEach(m => {
      const matchRow = document.createElement('div');
      matchRow.className = 'match-item';
      
      const homeVal = m.homeScore === null ? '' : m.homeScore;
      const awayVal = m.awayScore === null ? '' : m.awayScore;

      matchRow.innerHTML = `
        <div class="match-team team-home">
          <span class="team-name" title="${TEAMS[m.home].name}">${TEAMS[m.home].name}</span>
          <img class="team-flag" src="https://flagcdn.com/w80/${TEAMS[m.home].code}.png" alt="Flag">
        </div>
        <div class="match-scores-input">
          <input type="number" min="0" max="99" class="score-input group-score-input" data-match-id="${m.id}" data-type="home" value="${homeVal}">
          <span class="match-score-divider">-</span>
          <input type="number" min="0" max="99" class="score-input group-score-input" data-match-id="${m.id}" data-type="away" value="${awayVal}">
        </div>
        <div class="match-team team-away">
          <img class="team-flag" src="https://flagcdn.com/w80/${TEAMS[m.away].code}.png" alt="Flag">
          <span class="team-name" title="${TEAMS[m.away].name}">${TEAMS[m.away].name}</span>
        </div>
      `;
      matchesDiv.appendChild(matchRow);
    });
  });

  // Attach event listeners for Group Tab elements
  attachGroupEventListeners();
}

// Render the 3rd place rankings
function renderThirdPlaceStandings() {
  const tbody = document.getElementById('third-place-tbody');
  tbody.innerHTML = '';

  thirdPlaceStandings.forEach((entry, index) => {
    const isQualified = index < 8;
    const row = document.createElement('tr');
    if (isQualified) row.className = 'qualified';

    row.innerHTML = `
      <td>${index + 1}</td>
      <td class="align-left">
        <div class="team-info">
          <img class="team-flag" src="https://flagcdn.com/w80/${TEAMS[entry.team.code].code}.png" alt="Flag">
          <span class="team-name">${entry.team.name}</span>
        </div>
      </td>
      <td><strong>${entry.groupId}</strong></td>
      <td>${entry.pld}</td>
      <td>${entry.gd > 0 ? '+' + entry.gd : entry.gd}</td>
      <td>${entry.gf}</td>
      <td><strong>${entry.pts}</strong></td>
    `;
    tbody.appendChild(row);
  });
}

// Render the knockout matches in the 5 bracket columns
function renderBracket() {
  const columns = {
    ro32: { el: document.getElementById('ro32-matches-container'), list: [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88] },
    ro16: { el: document.getElementById('ro16-matches-container'), list: [89, 90, 91, 92, 93, 94, 95, 96] },
    qf: { el: document.getElementById('qf-matches-container'), list: [97, 98, 99, 100] },
    sf: { el: document.getElementById('sf-matches-container'), list: [101, 102] },
    final: { el: document.getElementById('final-matches-container'), list: [104] }
  };

  Object.keys(columns).forEach(colKey => {
    const col = columns[colKey];
    col.el.innerHTML = '';

    col.list.forEach(matchId => {
      const match = knockoutMatches[matchId];
      const matchDiv = document.createElement('div');
      matchDiv.className = 'bracket-match';
      matchDiv.dataset.matchId = matchId;

      // Formatting text descriptions
      let homeText = 'TBD';
      let awayText = 'TBD';
      let homeFlag = 'https://flagcdn.com/w80/un.png';
      let awayFlag = 'https://flagcdn.com/w80/un.png';

      if (match.homeTeam) {
        homeText = TEAMS[match.homeTeam].name;
        homeFlag = `https://flagcdn.com/w80/${TEAMS[match.homeTeam].code}.png`;
      } else {
        homeText = getSlotPlaceholderText(match.homeSlot);
      }

      if (match.awayTeam) {
        awayText = TEAMS[match.awayTeam].name;
        awayFlag = `https://flagcdn.com/w80/${TEAMS[match.awayTeam].code}.png`;
      } else {
        awayText = getSlotPlaceholderText(match.awaySlot);
      }

      // Check if match has scores and winner
      let homeWinClass = '';
      let awayWinClass = '';
      let homeDisplayScore = match.homeScore !== null ? match.homeScore : '';
      let awayDisplayScore = match.awayScore !== null ? match.awayScore : '';

      if (match.homeScore !== null && match.awayScore !== null) {
        const hs = parseInt(match.homeScore, 10);
        const as = parseInt(match.awayScore, 10);
        if (hs > as || (hs === as && match.pkWinner === 'home')) {
          homeWinClass = 'winner';
          awayWinClass = 'loser';
        } else if (as > hs || (hs === as && match.pkWinner === 'away')) {
          awayWinClass = 'winner';
          homeWinClass = 'loser';
        }
      }

      // Show PK inputs if it's a tie
      const isTie = match.homeScore !== null && match.awayScore !== null && parseInt(match.homeScore, 10) === parseInt(match.awayScore, 10);
      const pkHTML = isTie ? `
        <div class="pk-input-container">
          <span class="pk-label">PK:</span>
          <button class="btn-pk-winner ${match.pkWinner === 'home' ? 'active' : ''}" data-match-id="${matchId}" data-winner="home" style="padding: 0.1rem 0.3rem; font-size: 0.7rem; cursor: pointer;">Home</button>
          <button class="btn-pk-winner ${match.pkWinner === 'away' ? 'active' : ''}" data-match-id="${matchId}" data-winner="away" style="padding: 0.1rem 0.3rem; font-size: 0.7rem; cursor: pointer;">Away</button>
        </div>
      ` : '';

      matchDiv.innerHTML = `
        <div class="match-info-tag">Match ${matchId}</div>
        
        <div class="bracket-team-row ${homeWinClass}" data-match-id="${matchId}" data-team="home">
          <div class="bracket-team-left">
            <img class="team-flag" src="${homeFlag}" alt="Flag">
            <span class="team-name" title="${homeText}">${homeText}</span>
          </div>
          <span class="bracket-score-display">${homeDisplayScore}</span>
        </div>

        <div class="bracket-team-row ${awayWinClass}" data-match-id="${matchId}" data-team="away">
          <div class="bracket-team-left">
            <img class="team-flag" src="${awayFlag}" alt="Flag">
            <span class="team-name" title="${awayText}">${awayText}</span>
          </div>
          <span class="bracket-score-display">${awayDisplayScore}</span>
        </div>

        <div class="bracket-match-inputs">
          <span class="bracket-label">Score:</span>
          <div class="bracket-inputs-wrap">
            <input type="number" min="0" max="99" class="score-input bracket-score-input" data-match-id="${matchId}" data-type="home" value="${homeDisplayScore}" ${(!match.homeTeam || !match.awayTeam) ? 'disabled' : ''}>
            <span class="match-score-divider">-</span>
            <input type="number" min="0" max="99" class="score-input bracket-score-input" data-match-id="${matchId}" data-type="away" value="${awayDisplayScore}" ${(!match.homeTeam || !match.awayTeam) ? 'disabled' : ''}>
          </div>
          ${pkHTML}
        </div>
      `;

      col.el.appendChild(matchDiv);
    });
  });
}

function getSlotPlaceholderText(slotCode) {
  if (slotCode.match(/^[12][A-L]$/)) {
    const pos = slotCode[0];
    const grp = slotCode[1];
    return `${pos === '1' ? '1st' : '2nd'} Group ${grp}`;
  }
  if (slotCode.startsWith('3_M')) {
    const mId = slotCode.substring(3);
    const slotsDef = {
      74: 'A/B/C/D/F',
      77: 'C/D/F/G/H',
      79: 'C/E/F/H/I',
      80: 'E/H/I/J/K',
      82: 'A/E/H/I/J',
      81: 'B/E/F/I/J',
      85: 'E/F/G/I/J',
      87: 'D/E/I/J/L'
    };
    return `3rd Group ${slotsDef[mId] || ''}`;
  }
  if (slotCode.startsWith('W')) {
    return `Winner Match ${slotCode.substring(1)}`;
  }
  return 'TBD';
}

function renderChampion(championCode) {
  const nameEl = document.getElementById('champion-display-name');
  const flagEl = document.getElementById('champion-display-flag');
  
  if (championCode) {
    nameEl.textContent = TEAMS[championCode].name;
    flagEl.src = `https://flagcdn.com/w160/${TEAMS[championCode].code}.png`;
    
    // Add glowing shine animation
    document.querySelector('.champion-box').style.borderColor = 'var(--color-gold)';
    document.querySelector('.champion-box').style.boxShadow = '0 0 40px var(--color-gold-glow)';
  } else {
    nameEl.textContent = '???';
    flagEl.src = 'https://flagcdn.com/w160/un.png';
    document.querySelector('.champion-box').style.borderColor = 'rgba(255, 215, 0, 0.3)';
    document.querySelector('.champion-box').style.boxShadow = '0 0 40px rgba(0,0,0,0.5)';
  }
}

// 5. Event Handlers & Event Listeners Attachments

function attachGroupEventListeners() {
  // Drag and drop event listeners
  const rows = document.querySelectorAll('.drag-row');
  rows.forEach(row => {
    row.addEventListener('dragstart', handleDragStart, false);
    row.addEventListener('dragover', handleDragOver, false);
    row.addEventListener('dragleave', handleDragLeave, false);
    row.addEventListener('drop', handleDrop, false);
    row.addEventListener('dragend', handleDragEnd, false);
  });

  // Reset override badge click
  const badges = document.querySelectorAll('.override-badge');
  badges.forEach(badge => {
    badge.addEventListener('click', (e) => {
      const grp = e.target.id.substring(6);
      delete manualGroupStandings[grp];
      fullRecalculate();
    });
  });

  // Matches panel collapse toggler
  const togglers = document.querySelectorAll('.group-matches-toggle');
  togglers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const grp = e.target.dataset.group;
      const list = document.getElementById(`matches-${grp}`);
      
      const isActive = list.classList.contains('active');
      if (isActive) {
        list.classList.remove('active');
        expandedGroups.delete(grp);
        e.target.textContent = '⚽ Show Matches';
      } else {
        list.classList.add('active');
        expandedGroups.add(grp);
        e.target.textContent = '⚽ Hide Matches';
      }
    });
  });

  // Group Score Inputs Change
  const scoreInputs = document.querySelectorAll('.group-score-input');
  scoreInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      const matchId = e.target.dataset.matchId;
      const type = e.target.dataset.type; // 'home' or 'away'
      const val = e.target.value === '' ? null : parseInt(e.target.value, 10);
      
      const match = groupMatches.find(m => m.id === matchId);
      if (match) {
        // Clear manual standings override for this group because user entered match scores
        delete manualGroupStandings[match.group];
        
        if (type === 'home') match.homeScore = val;
        else match.awayScore = val;
        
        fullRecalculate();
      }
    });
  });
}

function attachBracketEventListeners() {
  // Bracket Score Inputs Change
  const scoreInputs = document.querySelectorAll('.bracket-score-input');
  scoreInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      const matchId = parseInt(e.target.dataset.matchId, 10);
      const type = e.target.dataset.type;
      const val = e.target.value === '' ? null : parseInt(e.target.value, 10);
      
      const match = knockoutMatches[matchId];
      if (match) {
        if (type === 'home') match.homeScore = val;
        else match.awayScore = val;

        // If scores are level, default to home penalty winner if not already selected
        if (match.homeScore !== null && match.awayScore !== null && match.homeScore === match.awayScore) {
          if (!match.pkWinner) match.pkWinner = 'home';
        } else {
          match.pkWinner = null;
        }

        fullRecalculate();
      }
    });
  });

  // Penalty Shootout Winner Click
  const pkBtns = document.querySelectorAll('.btn-pk-winner');
  pkBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const matchId = parseInt(e.target.dataset.matchId, 10);
      const winner = e.target.dataset.winner;
      
      const match = knockoutMatches[matchId];
      if (match) {
        match.pkWinner = winner;
        fullRecalculate();
      }
    });
  });

  // Clicking team row in bracket advances them (alternative quick-select winner)
  const teamRows = document.querySelectorAll('.bracket-team-row');
  teamRows.forEach(row => {
    row.addEventListener('click', (e) => {
      const matchId = parseInt(row.dataset.matchId, 10);
      const teamSide = row.dataset.team; // 'home' or 'away'
      const match = knockoutMatches[matchId];

      if (match && match.homeTeam && match.awayTeam) {
        // Quick simulate scores to advance
        if (teamSide === 'home') {
          match.homeScore = 2;
          match.awayScore = 1;
          match.pkWinner = null;
        } else {
          match.homeScore = 1;
          match.awayScore = 2;
          match.pkWinner = null;
        }
        fullRecalculate();
      }
    });
  });
}

// 6. Drag & Drop Event Callbacks
function handleDragStart(e) {
  dragSrcEl = this;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', this.dataset.code);
}

function handleDragOver(e) {
  if (e.preventDefault) {
    e.preventDefault();
  }
  // Check if we are in same group
  if (dragSrcEl && dragSrcEl.dataset.group === this.dataset.group && dragSrcEl !== this) {
    this.style.backgroundColor = 'rgba(0, 255, 135, 0.08)';
  }
  return false;
}

function handleDragLeave(e) {
  this.style.backgroundColor = '';
}

function handleDrop(e) {
  if (e.stopPropagation) {
    e.stopPropagation();
  }

  const draggedCode = e.dataTransfer.getData('text/plain');
  const targetCode = this.dataset.code;
  const groupId = this.dataset.group;

  if (dragSrcEl && dragSrcEl.dataset.group === groupId && draggedCode !== targetCode) {
    // Reorder array for manual standings override
    const currentOrder = calculateGroupStandings(groupId).map(t => t.code);
    
    // Swap/re-index
    const draggedIdx = currentOrder.indexOf(draggedCode);
    const targetIdx = currentOrder.indexOf(targetCode);
    
    currentOrder.splice(draggedIdx, 1);
    currentOrder.splice(targetIdx, 0, draggedCode);
    
    manualGroupStandings[groupId] = currentOrder;
    
    fullRecalculate();
  }
  this.style.backgroundColor = '';
  return false;
}

function handleDragEnd(e) {
  this.classList.remove('dragging');
  const rows = document.querySelectorAll('.drag-row');
  rows.forEach(row => {
    row.style.backgroundColor = '';
  });
}

// 7. Simulation Engine
function simulateAllGroups() {
  groupMatches.forEach(m => {
    const homeRating = TEAMS[m.home].rating;
    const awayRating = TEAMS[m.away].rating;
    
    // Simulate score based on ratings
    const diff = homeRating - awayRating;
    const baseHome = 1.25 + (diff / 25);
    const baseAway = 1.05 - (diff / 25);
    
    let homeScore = Math.max(0, Math.floor(baseHome + (Math.random() * 2 - 1) + (Math.random() > 0.85 ? 1 : 0)));
    let awayScore = Math.max(0, Math.floor(baseAway + (Math.random() * 2 - 1) + (Math.random() > 0.85 ? 1 : 0)));

    m.homeScore = homeScore;
    m.awayScore = awayScore;
  });

  // Clear manual standings overrides upon full simulation
  manualGroupStandings = {};
  fullRecalculate();
}

// 8. State Persistence Helpers
function saveState() {
  const data = {
    groupMatches: groupMatches.map(m => ({ id: m.id, homeScore: m.homeScore, awayScore: m.awayScore })),
    manualGroupStandings: manualGroupStandings,
    knockoutMatches: Object.keys(knockoutMatches).reduce((acc, matchId) => {
      const m = knockoutMatches[matchId];
      acc[matchId] = { homeScore: m.homeScore, awayScore: m.awayScore, pkWinner: m.pkWinner };
      return acc;
    }, {}),
    expandedGroups: Array.from(expandedGroups)
  };
  localStorage.setItem('wc2026_predictor_state', JSON.stringify(data));
}

function loadState() {
  try {
    const saved = localStorage.getItem('wc2026_predictor_state');
    if (!saved) return false;
    const data = JSON.parse(saved);
    
    // Restore group matches scores
    if (data.groupMatches && Array.isArray(data.groupMatches)) {
      data.groupMatches.forEach(savedMatch => {
        const match = groupMatches.find(m => m.id === savedMatch.id);
        if (match) {
          match.homeScore = savedMatch.homeScore;
          match.awayScore = savedMatch.awayScore;
        }
      });
    }

    // Restore manual standings
    if (data.manualGroupStandings) {
      manualGroupStandings = data.manualGroupStandings;
    }

    // Restore knockout matches
    if (data.knockoutMatches) {
      Object.keys(data.knockoutMatches).forEach(matchId => {
        const savedK = data.knockoutMatches[matchId];
        if (knockoutMatches[matchId]) {
          knockoutMatches[matchId].homeScore = savedK.homeScore;
          knockoutMatches[matchId].awayScore = savedK.awayScore;
          knockoutMatches[matchId].pkWinner = savedK.pkWinner;
        }
      });
    }

    // Restore expanded groups
    if (data.expandedGroups && Array.isArray(data.expandedGroups)) {
      expandedGroups = new Set(data.expandedGroups);
    }
    
    return true;
  } catch (e) {
    console.error('Error loading state from localStorage', e);
    return false;
  }
}

// 9. Re-evaluation Loop
function fullRecalculate() {
  // Save focused input details to restore later
  const activeEl = document.activeElement;
  let activeMatchId = null;
  let activeInputType = null;
  let activeInputClass = null;

  if (activeEl && activeEl.tagName === 'INPUT') {
    activeMatchId = activeEl.dataset.matchId;
    activeInputType = activeEl.dataset.type;
    activeInputClass = activeEl.classList.contains('group-score-input') ? 'group-score-input' : 'bracket-score-input';
  }

  // 1. Solve Bracket Progression
  const championCode = updateKnockoutTeams();

  // 2. Refresh UI Elements
  renderGroups();
  renderThirdPlaceStandings();
  renderBracket();
  renderChampion(championCode);

  // 3. Attach Bracket Event listeners (since elements got re-rendered)
  attachBracketEventListeners();

  // Restore focus to input to prevent keyboard loss
  if (activeMatchId && activeInputType) {
    const selector = `input[data-match-id="${activeMatchId}"][data-type="${activeInputType}"].${activeInputClass}`;
    const newInput = document.querySelector(selector);
    if (newInput) {
      newInput.focus();
      // Keep cursor position stable
      const val = newInput.value;
      newInput.value = '';
      newInput.value = val;
    }
  }

  // Save current state to localStorage
  saveState();
}

// Global Initialization and Navigation Events
document.addEventListener('DOMContentLoaded', () => {
  init();
  loadState();
  fullRecalculate();

  // Navigation tabs handler
  const tabButtons = document.querySelectorAll('.nav-tabs .tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      tabButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));

      const targetTab = btn.dataset.tab;
      btn.classList.add('active');
      document.getElementById(targetTab).classList.add('active');
    });
  });

  // Global control button events
  document.getElementById('btn-simulate-groups').addEventListener('click', () => {
    simulateAllGroups();
  });

  document.getElementById('btn-reset-all').addEventListener('click', () => {
    localStorage.removeItem('wc2026_predictor_state');
    init();
    fullRecalculate();
  });
});
