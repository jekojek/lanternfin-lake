// Panels: catch log + day's worth, tackle shop, fishing spots, quests.
import { SPOTS, GEAR, QUESTS, SPECIES } from './config.js';
import { buyGear, dayWorth, say } from './state.js';
import { sfx } from './audio.js';

export function renderPanel(g, tab, el, refresh) {
  if (tab === 'fish') { el.className = ''; el.innerHTML = ''; return; }
  el.className = 'open';
  if (tab === 'log') {
    const rows = g.log.slice(0, 14).map((l) =>
      `<div class="row"><span>${l.rarity === 'legendary' ? '👑' : l.rarity === 'rare' ? '⭐' : '🐟'} <b>${l.name}</b> · ${l.kg} kg<br><small>Day ${l.day} ${l.time} · ${l.spot}</small></span><b>+${l.value} 🪙</b></div>`).join('');
    const seen = new Set(g.caught.map((c) => c.species.name));
    el.innerHTML = `<h2>📖 Catch Log</h2>
      <p>${g.caught.length} fish landed · ${seen.size}/${SPECIES.length} species discovered</p>
      ${rows || '<p>No fish yet — the lake is waiting.</p>'}
      <div class="total">Day ${g.day} is worth ${dayWorth(g)} coins so far</div>
      <h2 style="margin-top:14px">🏆 Today's Quests</h2>
      ${QUESTS.map((q, i) => `<div class="row"><span>${g.questDone[i] ? '✅' : '⬜'} ${q.text}</span><b>+${q.reward}</b></div>`).join('')}`;
  } else if (tab === 'shop') {
    el.innerHTML = `<h2>🛒 Tackle Shop</h2><p>You have <b>${g.coins} 🪙</b>. Better gear, bigger fish.</p>` +
      GEAR.map((gear) => {
        const lvl = g.gear[gear.id], next = lvl + 1;
        return `<div class="row"><span><b>${gear.name}:</b> ${gear.levels[lvl]}<br><small>${gear.note}</small></span>
          ${next <= 3 ? `<button class="buy" data-buy="${gear.id}" ${g.coins < gear.costs[next] ? 'disabled' : ''}>${gear.levels[next]} · ${gear.costs[next]} 🪙</button>` : '<b>MAX</b>'}</div>`;
      }).join('');
    el.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => { if (buyGear(g, b.dataset.buy)) sfx.coin(); refresh(); });
  } else if (tab === 'spots') {
    el.innerHTML = `<h2>🗺 Fishing Spots</h2><p>Spots and times matter: rare fish feed at golden hour and dusk.</p>` +
      SPOTS.map((s) => `<div class="spotcard ${g.spot.id === s.id ? 'on' : ''}" data-spot="${s.id}">
        <h3>${s.name} ${g.spot.id === s.id ? '· you are here' : ''}</h3><p>${s.note}</p></div>`).join('');
    el.querySelectorAll('[data-spot]').forEach((c) => c.onclick = () => {
      if (g.phase !== 'aim') { say(g, 'Finish this cast before moving spots'); refresh(); return; }
      g.spot = SPOTS.find((s) => s.id === c.dataset.spot);
      say(g, `🗺 ${g.spot.name}`); refresh();
    });
  }
}
