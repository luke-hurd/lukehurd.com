/**
 * Embedded terminal for lukehurd.com
 * Uses jQuery Terminal 2.45.0
 * Hot pink on dark, commands ported from /terminal/ site
 */
(function () {
  'use strict';

  var PROMPT = '[[;#ff0058;]luke@lukehurd.com] [[;#888;]$] ';

  function ajaxCommand(terminal, command, args) {
    terminal.pause();
    return $.ajax({
      url: 'terminal.php',
      method: 'POST',
      dataType: 'text',
      data: JSON.stringify({ command: command, args: args || [] }),
      contentType: 'application/json'
    }).then(function (response) {
      response.split('\n').forEach(function (line) { terminal.echo(line); });
    }).catch(function () {
      terminal.error('Failed to load: ' + command);
    }).always(function () {
      terminal.resume();
    });
  }

  function msToTime(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60); s %= 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  // Reveal a multi-line string line-by-line, echoing each with a short
  // delay. Used for game output, which contains rich formatting tokens
  // that don't play nicely with char-by-char typing.
  function typeLines(term, text, lineDelay) {
    var lines = String(text).split('\n');
    var d = typeof lineDelay === 'number' ? lineDelay : 40;
    return new Promise(function (resolve) {
      var i = 0;
      function next() {
        if (i >= lines.length) { resolve(); return; }
        term.echo(lines[i]);
        i++;
        if (i < lines.length) {
          setTimeout(next, d);
        } else {
          resolve();
        }
      }
      next();
    });
  }

  // Type a string out character-by-character into the terminal. Supports
  // jQuery Terminal's [[format;];] tokens by deferring the formatting wrap
  // until all visible characters have been revealed.
  function typeEcho(term, text, delay) {
    return new Promise(function (resolve) {
      // Split into a formatting "shell" (e.g. "[[b;#ff0058;]…]") and the inner text.
      // If no formatting token is present, we just type the raw text.
      var match = text.match(/^(\[\[[^\]]*\])([\s\S]*)\](\s*)$/);
      var prefix = '';
      var body = text;
      var suffix = '';
      if (match) {
        prefix = match[1];
        body = match[2];
        suffix = '';
      }
      term.echo('');
      var index = term.last_index();
      var i = 0;
      function step() {
        i++;
        var partial = body.slice(0, i);
        term.update(index, prefix ? prefix + partial + ']' : partial);
        if (i < body.length) {
          setTimeout(step, delay);
        } else {
          resolve();
        }
      }
      if (body.length === 0) { resolve(); return; }
      setTimeout(step, delay);
    });
  }

  /* ── typeLines helper for game scripts ── */
  window.typeLines = function (terminal, lines, charDelay, lineDelay) {
    lines.forEach(function (line) { terminal.echo(line); });
    return Promise.resolve();
  };

  /* ── Game loading ── */
  function loadGameScript(src, globalName) {
    if (window[globalName]) return $.Deferred().resolve().promise();
    return $.getScript(src).then(function () {
      if (!window[globalName]) throw new Error(globalName + ' not defined after loading ' + src);
    });
  }

  function launchHackers(terminal) {
    terminal.pause();
    loadGameScript('terminal/zork-game.js', 'ZorkGame').then(function () {
      terminal.resume();
      var G = window.ZorkGame;
      if (!G) { terminal.error('Game failed to load.'); return; }

      G.currentRoom = 'character_select';
      G.selectedCharacter = null;
      G.inventory = [];
      G.gameFlags = { laptopBooted: false, accessGranted: false, plagueEvaded: false, gameWon: false };
      Object.keys(G.rooms || {}).forEach(function (k) {
        G.rooms[k].firstVisit = true;
        if (G.rooms[k].isWinRoom) G.rooms[k].firstVisit = true;
      });

      typeLines(terminal, G.start(), 90);

      terminal.push(function (command) {
        if (!command.trim()) return;
        var parts = command.toLowerCase().trim().split(' ');
        var cmd = parts[0];
        var args = parts.slice(1);

        if (cmd === 'exit' || cmd === 'quit') {
          terminal.echo('[[;yellow;]Exiting game. Thanks for playing!]');
          terminal.pop();
          return;
        }

        var full = command.toLowerCase();
        var out;
        if (G.commands[full]) {
          out = G.commands[full].call(G.commands);
        } else if (G.commands[cmd]) {
          out = G.commands[cmd].apply(G.commands, args);
        } else {
          out = '[[;red;]Unknown command. Type "help" for available commands.]';
        }

        var tail = function () {
          if (G.gameFlags.gameWon) {
            terminal.echo('');
            terminal.echo('[[;green;]═══════════════════════════════════════]');
            terminal.echo('[[;yellow;]Thanks for playing! Type "hack" to play again.]');
            terminal.pop();
          }
        };
        if (out) {
          terminal.pause();
          return typeLines(terminal, out, 90).then(function () {
            terminal.resume();
            tail();
          });
        }
        tail();
      }, { prompt: '[[;#ff0058;]game] > ', name: 'hackers_game' });
    }).catch(function (err) {
      terminal.resume();
      terminal.error('Failed to load Hackers adventure: ' + (err && err.message ? err.message : (err && err.statusText || 'unknown error')));
    });
  }

  function launchBTTF(terminal) {
    terminal.pause();
    loadGameScript('terminal/bttf-game.js', 'BTTFGame').then(function () {
      terminal.resume();
      var G = window.BTTFGame;
      if (!G) { terminal.error('Game failed to load.'); return; }

      if (G.hasSave()) {
        terminal.echo('[[;#ff0058;]Saved game found (Chapter ' + (JSON.parse(localStorage.getItem('bttf_save') || '{}').chapter || '?') + ').]');
        terminal.echo('[[;#888;]Type "load" to resume or "restart" to start fresh.]');
        terminal.echo('');
      } else {
        typeLines(terminal, G.start(), 90);
      }

      terminal.push(function (command) {
        if (!command.trim()) return;
        var lower = command.toLowerCase().trim();
        var parts = lower.split(' ');
        var cmd = parts[0];
        var args = parts.slice(1);

        var result;
        if (lower === 'load' && !G.chapter) {
          result = G.load();
        } else if (lower === 'restart' && !G.chapter) {
          result = G.start();
        } else if (G.commands[lower]) {
          result = G.commands[lower].apply(G.commands, []);
        } else if (G.commands[cmd]) {
          result = G.commands[cmd].apply(G.commands, args);
        } else {
          terminal.echo('[[;red;]Unknown command. Type "help" for available commands.]');
          return;
        }

        if (result === '__EXIT__') {
          terminal.echo('[[;yellow;]Thanks for playing Back to the Future!]');
          terminal.pop();
          return;
        }
        if (result === '__CLEAR__') {
          terminal.clear();
          return;
        }
        var tail = function () {
          if (G.gameFlags.gameWon) {
            terminal.echo('');
            terminal.echo('[[;#888;]Type "restart" to play again, or "exit" to return to the terminal.]');
          }
        };
        if (result) {
          terminal.pause();
          return typeLines(terminal, result, 90).then(function () {
            terminal.resume();
            tail();
          });
        }
        tail();
      }, { prompt: '[[;#ff0058;]marty] > ', name: 'bttf_game' });
    }).catch(function (err) {
      terminal.resume();
      terminal.error('Failed to load BTTF: ' + (err && err.message ? err.message : (err && err.statusText || 'unknown error')));
    });
  }

  function launchSneakers(terminal) {
    terminal.pause();
    loadGameScript('terminal/sneakers-game.js', 'SneakersGame').then(function () {
      terminal.resume();
      var G = window.SneakersGame;
      if (!G) { terminal.error('Game failed to load.'); return; }

      G.currentRoom = 'office';
      G.inventory = ['lock_picks', 'binoculars'];
      G.gameFlags = { accessGranted: false, gameWon: false, retrievedBox: false };
      Object.keys(G.rooms || {}).forEach(function (k) { G.rooms[k].firstVisit = true; });

      typeLines(terminal, G.start ? G.start() : 'Sneakers loaded.', 90);

      terminal.push(async function (command) {
        if (!command.trim()) return;
        var parts = command.toLowerCase().trim().split(' ');
        var cmd = parts[0];
        var args = parts.slice(1);

        if (cmd === 'exit' || cmd === 'quit') {
          terminal.echo('[[;yellow;]Exiting game. Thanks for playing!]');
          terminal.pop();
          return;
        }

        // Sneakers commands echo directly to the terminal rather than
        // returning strings, so wrap the underlying echo during typing.
        var queue = [];
        var realEcho = terminal.echo.bind(terminal);
        terminal.echo = function (line) { queue.push(line); return terminal; };

        var full = command.toLowerCase();
        if (G.commands[full]) {
          await G.commands[full].call(terminal);
        } else if (G.commands[cmd]) {
          await G.commands[cmd].call(terminal, args.join(' '));
        } else {
          queue.push('[[;red;]Unknown command. Type "help" for available commands.]');
        }

        terminal.echo = realEcho;
        if (queue.length) {
          terminal.pause();
          await typeLines(terminal, queue.join('\n'), 90);
          terminal.resume();
        }

        if (G.gameFlags && G.gameFlags.gameWon) {
          terminal.echo('');
          terminal.echo('[[;green;]═══════════════════════════════════════]');
          terminal.echo('[[;yellow;]Thanks for playing!]');
          terminal.pop();
        }
      }, { prompt: '[[;#ff0058;]sneakers] > ', name: 'sneakers_game' });
    }).catch(function (err) {
      terminal.resume();
      terminal.error('Failed to load Sneakers adventure: ' + (err && err.message ? err.message : (err && err.statusText || 'unknown error')));
    });
  }

  /* ── Commands ── */
  var commands = {
    help: function () {
      this.echo('');
      this.echo('[[b;#ff0058;]Available commands:]');
      this.echo('');
      this.echo('  [[;#fff;]help]          — This message');
      this.echo('  [[;#fff;]about]         — About Luke');
      this.echo('  [[;#fff;]projects]      — Selected projects');
      this.echo('  [[;#fff;]resume]        — Professional resume');
      this.echo('  [[;#fff;]contact]       — Get in touch');
      this.echo('  [[;#fff;]nowplaying]    — What\'s on Spotify');
      this.echo('  [[;#fff;]weather]       — Current weather');
      this.echo('  [[;#fff;]whoami]        — Info about you');
      this.echo('  [[;#fff;]date]          — Current date/time');
      this.echo('  [[;#fff;]uptime]        — Page uptime');
      this.echo('  [[;#fff;]ping] host     — Ping a host');
      this.echo('  [[;#fff;]ps]            — Process list');
      this.echo('  [[;#fff;]env]           — Environment variables');
      this.echo('  [[;#fff;]ifconfig]      — Network interfaces');
      this.echo('  [[;#fff;]echo] text     — Print text');
      this.echo('  [[;#fff;]clear]         — Clear terminal');
      this.echo('');
      this.echo('[[b;#ff0058;]Games:]');
      this.echo('');
      this.echo('  [[;#fff;]hack]             — Hackers (1995) text adventure');
      this.echo('  [[;#fff;]too many secrets]  — Sneakers (1992) text adventure');
      this.echo('  [[;#fff;]88mph]            — Back to the Future text adventure');
      this.echo('');
    },

    about: function () { return ajaxCommand(this, 'about'); },
    projects: function () { return ajaxCommand(this, 'projects'); },
    resume: function () { return ajaxCommand(this, 'resume'); },
    contact: function () { return ajaxCommand(this, 'contact'); },
    weather: function (city) { return ajaxCommand(this, 'weather', city ? [city] : []); },
    ping: function (target) { return ajaxCommand(this, 'ping', target ? [target] : []); },
    ps: function () { return ajaxCommand(this, 'ps'); },
    env: function () { return ajaxCommand(this, 'env'); },
    ifconfig: function () { return ajaxCommand(this, 'ifconfig'); },
    echo: function () {
      var args = [].slice.call(arguments).join(' ');
      this.echo(args);
    },

    whoami: function () {
      var t = this;
      var ua = navigator.userAgent;
      var plat = navigator.platform || 'Unknown';
      var lang = navigator.language || 'Unknown';
      var scr = screen.width + 'x' + screen.height;
      var vp = window.innerWidth + 'x' + window.innerHeight;
      var cores = navigator.hardwareConcurrency || '?';
      var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

      t.echo('');
      t.echo('[[b;#ff0058;]Visitor Profile]');
      t.echo('  Platform    : ' + plat);
      t.echo('  Language    : ' + lang);
      t.echo('  Screen      : ' + scr + ' @' + (window.devicePixelRatio || 1) + 'x');
      t.echo('  Viewport    : ' + vp);
      t.echo('  CPU cores   : ' + cores);
      t.echo('  Dark mode   : ' + (dark ? 'yes' : 'no'));
      t.echo('  User agent  : [[;#888;]' + ua + ']');
      t.echo('');
    },

    date: function () {
      this.echo(new Date().toString());
    },

    uptime: function () {
      var s = Math.floor(performance.now() / 1000);
      var m = Math.floor(s / 60); s %= 60;
      var h = Math.floor(m / 60); m %= 60;
      this.echo('Page uptime: ' + h + 'h ' + m + 'm ' + s + 's');
    },

    nowplaying: function () {
      var t = this;
      t.pause();
      fetch('spotify-api.php?action=now-playing').then(function (r) { return r.json(); }).then(function (data) {
        if (data && !data.error && data.track) {
          var tr = data.track;
          t.echo('');
          t.echo('[[b;#ff0058;]' + (data.is_playing ? '▶ Now Playing' : '⏸ Paused') + ']');
          t.echo('  ' + (tr.name || 'Unknown'));
          t.echo('  [[;#888;]' + (tr.artists || []).join(', ') + ']');
          if (tr.album) t.echo('  [[;#555;]' + tr.album + ']');
          if (tr.duration_ms) t.echo('  ' + msToTime(tr.progress_ms || 0) + ' / ' + msToTime(tr.duration_ms));
          t.echo('');
        } else {
          return fetch('spotify-api.php?action=recently-played').then(function (r) { return r.json(); }).then(function (d2) {
            if (d2 && !d2.error && d2.track) {
              t.echo('');
              t.echo('[[;#888;]Last played:]');
              t.echo('  ' + d2.track.name);
              t.echo('  [[;#888;]' + (d2.track.artists || []).join(', ') + ']');
              t.echo('');
            } else {
              t.echo('[[;#888;]Nothing playing.]');
            }
          });
        }
      }).catch(function () {
        t.echo('[[;red;]Failed to fetch Spotify data.]');
      }).finally(function () {
        t.resume();
      });
    },

    hack: function () { launchHackers(this); },
    adventure: function () { launchHackers(this); },
    '88mph': function () { launchBTTF(this); },
    delorean: function () { launchBTTF(this); },
    back: function () {
      var args = [].slice.call(arguments).join(' ').toLowerCase();
      if (args === 'to the future') {
        launchBTTF(this);
      } else {
        this.echo('[[;#888;]Did you mean: back to the future]');
      }
    },
    too: function () {
      var args = [].slice.call(arguments).join(' ').toLowerCase();
      if (args === 'many secrets') {
        launchSneakers(this);
      } else {
        this.echo('[[;#888;]Did you mean: too many secrets]');
      }
    },
    games: function () {
      this.echo('');
      this.echo('[[b;#ff0058;]Available games:]');
      this.echo('');
      this.echo('  [[;#fff;]hack]             — Hackers (1995) - Hack the Gibson!');
      this.echo('  [[;#fff;]too many secrets]  — Sneakers (1992) - Retrieve the black box');
      this.echo('  [[;#fff;]88mph]            — Back to the Future - All three films!');
      this.echo('');
      this.echo('[[;#888;]Type a game name to start playing.]');
      this.echo('');
    },

    clear: function () { this.clear(); }
  };

  $(function () {
    var el = document.getElementById('site-terminal');
    if (!el) return;

    $(el).terminal(commands, {
      greetings: false,
      prompt: PROMPT,
      checkArity: false,
      height: 380,
      scrollOnEcho: true,
      // Prevents the terminal from stealing focus on page load, which would
      // scroll the window to the terminal (it lives near the bottom of the page).
      // The terminal auto-enables on first click/tap.
      enabled: false,
      onInit: async function (term) {
        await typeEcho(term, '[[b;#ff0058;]Welcome to lukehurd.com]', 45);
        await new Promise(function (r) { setTimeout(r, 700); });
        await typeEcho(term, '[[;#888;]Type help to see available commands, or games to play.]', 18);
        term.echo('');
      }
    });
  });
})();
