/* Order in the Court: eleven events a day, all from different years. */
(function (root) {
  'use strict';
  var HAND = 11;

  function shuffle(list, rnd) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = (rnd() * (i + 1)) | 0, t = list[i];
      list[i] = list[j];
      list[j] = t;
    }
    return list;
  }

  // Days are dealt from a shuffled deck, so events don't come back until it runs low.
  function generate(day, makeRng, events) {
    var perDeck = Math.floor(events.length / HAND);
    var deck = Math.floor((day - 1) / perDeck), at = (day - 1) % perDeck;
    var pool = shuffle(events.slice(), makeRng(deck * 9973 + 31));
    var hand;
    for (var d = 0; d <= at; d++) {
      var years = {};
      hand = [];
      for (var i = 0; i < pool.length && hand.length < HAND; i++) {
        if (!years[pool[i][0]]) {
          years[pool[i][0]] = true;
          hand.push(pool.splice(i--, 1)[0]);
        }
      }
    }
    return hand.map(function (e) { return { year: e[0], title: e[1], text: e[2] }; });
  }

  // Where a year belongs in a sorted list.
  function slotFor(line, year) {
    var i = 0;
    while (i < line.length && line[i].year < year) i++;
    return i;
  }

  var api = { generate: generate, slotFor: slotFor, HAND: HAND };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Puzzle = api;
})(this);
