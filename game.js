(function () {
  'use strict';
  var K = window.Kit, P = window.Puzzle;
  var STRIKES = 3;

  var game = K.start({
    key: 'order',
    name: 'Order in the Court',
    help: '<p>Build a timeline of legal history, one event at a time.</p>' +
      '<p>Read the card at the top, then tap the spot on the timeline where it belongs. Oldest is at the top.</p>' +
      '<p>Ten cards to place. A wrong spot is a strike, and the card moves to where it really goes. Three strikes and court is adjourned.</p>'
  });
  var state = game.state;
  var hand = P.generate(game.day, K.rng, window.Events);
  var TOTAL = hand.length - 1;
  if (!state.picks) state.picks = [];

  var app = K.$('app');
  var countNode = K.el('span', { id: 'left' });
  var strikeNode = K.el('span', { id: 'strikes' });
  var card = K.el('div', { id: 'card' });
  var head = K.el('div', { id: 'head' }, [K.el('div', { class: 'meta' }, [countNode, strikeNode]), card]);
  var line = K.el('ol', { id: 'line', 'aria-label': 'Timeline, oldest first' });
  app.appendChild(head);
  app.appendChild(line);

  function yearText(y) { return y < 0 ? 'c. ' + -y + ' BCE' : String(y); }

  // Replay the saved picks: the timeline so far and how each placement went.
  function replay() {
    var line = [hand[0]], results = [];
    state.picks.forEach(function (slot, i) {
      var c = hand[i + 1], right = P.slotFor(line, c.year);
      results.push(slot === right);
      line.splice(right, 0, c);
    });
    return { line: line, results: results };
  }

  function place(slot) {
    if (state.done) return;
    var c = hand[state.picks.length + 1];
    var right = P.slotFor(replay().line, c.year);
    state.picks.push(slot);
    var r = replay();
    var strikes = r.results.filter(function (x) { return !x; }).length;
    if (slot === right) K.toast('Sustained. ' + yearText(c.year) + '.');
    else K.toast('Overruled. It was ' + yearText(c.year) + '.');
    if (strikes >= STRIKES) K.finish(false);
    else if (state.picks.length === TOTAL) K.finish(true);
    K.persist();
    paint();
    var item = line.querySelector('[data-new]');
    if (item && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
  }

  function paint() {
    var r = replay();
    var strikes = r.results.filter(function (x) { return !x; }).length;
    countNode.textContent = state.done ? r.results.length - strikes + ' of ' + TOTAL + ' placed correctly' : 'Card ' + (state.picks.length + 1) + ' of ' + TOTAL;
    strikeNode.textContent = '✕'.repeat(strikes) + '·'.repeat(STRIKES - strikes);
    strikeNode.setAttribute('aria-label', strikes + ' of ' + STRIKES + ' strikes');

    card.textContent = '';
    card.hidden = !!state.done;
    head.classList.toggle('over', !!state.done);
    if (!state.done) {
      var c = hand[state.picks.length + 1];
      card.appendChild(K.el('b', { text: c.title }));
      card.appendChild(K.el('span', { text: c.text }));
    }

    line.textContent = '';
    var last = state.picks.length;
    function slot(i) {
      var before = r.line[i - 1], after = r.line[i];
      var label = !before ? 'Before ' + yearText(after.year) : !after ? 'After ' + yearText(before.year) : 'Between ' + yearText(before.year) + ' and ' + yearText(after.year);
      return K.el('li', { class: 'gap' }, [K.el('button', { class: 'slot', 'data-slot': i, 'aria-label': label, text: 'place here', onclick: function () { place(i); } })]);
    }
    r.line.forEach(function (e, i) {
      if (!state.done) line.appendChild(slot(i));
      var at = hand.indexOf(e); // 0 is the starter card, then the turn it was placed
      var cls = 'event' + (at === 0 ? ' start' : r.results[at - 1] ? ' right' : ' wrong');
      var li = K.el('li', { class: cls }, [
        K.el('span', { class: 'year', text: yearText(e.year) }),
        K.el('span', { class: 'what' }, [K.el('b', { text: e.title }), K.el('span', { text: e.text })])
      ]);
      if (at === last && at > 0) li.setAttribute('data-new', '');
      line.appendChild(li);
    });
    if (!state.done) line.appendChild(slot(r.line.length));
    if (state.done) showResult(r, strikes);
  }

  function showResult(r, strikes) {
    var good = r.results.length - strikes;
    var squares = r.results.map(function (x) { return x ? '🟩' : '🟥'; }).join('');
    var survived = strikes < STRIKES;
    K.result({
      title: survived ? (strikes ? 'Order restored' : 'Perfect order') : 'Court is adjourned',
      detail: good + ' of ' + TOTAL + ' in the right place.',
      share: ['⏳ ' + good + '/' + TOTAL, squares]
    });
  }

  paint();
})();
