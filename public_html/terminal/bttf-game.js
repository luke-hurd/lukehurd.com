/**
 * Back to the Future: The Text Adventure
 * All three films from Marty Prime's perspective
 * ~100 rooms across 8 eras/timelines
 */
window.BTTFGame = (function () {
  'use strict';

  // ─── Formatting helpers ───
  function y(t) { return '[[;yellow;]' + t + ']'; }
  function c(t) { return '[[;cyan;]' + t + ']'; }
  function g(t) { return '[[;green;]' + t + ']'; }
  function r(t) { return '[[;red;]' + t + ']'; }
  function m(t) { return '[[;magenta;]' + t + ']'; }
  function o(t) { return '[[;#ff0058;]' + t + ']'; }
  function b(t) { return '[[b;#ff0058;]' + t + ']'; }
  function dim(t) { return '[[;#888;]' + t + ']'; }
  function bold(t) { return '[[b;#fff;]' + t + ']'; }

  // ─── State ───
  var G = {
    currentRoom: 'docs_garage',
    chapter: 1,
    inventory: [],
    gameFlags: {
      amplifierTested: false,
      lateForSchool: false,
      auditionDone: false,
      metJennifer: false,
      gotFlyer: false,
      seenDelorean: false,
      libyansAttack: false,
      arrivedIn1955: false,
      crashedBarn: false,
      metYoungDoc: false,
      convincedDoc: false,
      metYoungGeorge: false,
      metYoungLorraine: false,
      georgeAskedLorraine: false,
      skateboardChase: false,
      biffManured: false,
      atTheDance: false,
      georgeKissedLorraine: false,
      playedGuitar: false,
      lightningReady: false,
      backTo1985: false,
      seenOtherMarty: false,
      familyImproved: false,
      docReturns: false,
      arrivedIn2015: false,
      griffDefeated: false,
      gotAlmanac: false,
      almanacStolen: false,
      arrivedIn1985a: false,
      foundGrave: false,
      confrontedBiff85a: false,
      learnedAboutAlmanac: false,
      backTo1955b: false,
      avoidedSelf: false,
      almanacRecovered: false,
      almanacBurned: false,
      docStruckByLightning: false,
      gotWesternUnionLetter: false,
      foundDeLoreanInMine: false,
      arrivedIn1885: false,
      metDoc1885: false,
      fuelLineBroken: false,
      metClara: false,
      madDogDebt: false,
      trainPlanReady: false,
      showdownWon: false,
      docStayedWithClara: false,
      trainSequenceDone: false,
      backToFinal1985: false,
      didntRaceNeedles: false,
      gameWon: false,
      dead: false
    },
    deathCount: 0,
    visitedRooms: {},
    checkpoint: null,

    // ─── Save / Load ───
    save: function () {
      var data = {
        currentRoom: this.currentRoom,
        chapter: this.chapter,
        inventory: this.inventory.slice(),
        gameFlags: JSON.parse(JSON.stringify(this.gameFlags)),
        deathCount: this.deathCount,
        visitedRooms: JSON.parse(JSON.stringify(this.visitedRooms))
      };
      try {
        localStorage.setItem('bttf_save', JSON.stringify(data));
        return g('Game saved at Chapter ' + this.chapter + '.');
      } catch (e) {
        return r('Failed to save game.');
      }
    },

    load: function () {
      try {
        var raw = localStorage.getItem('bttf_save');
        if (!raw) return r('No saved game found.');
        var data = JSON.parse(raw);
        this.currentRoom = data.currentRoom;
        this.chapter = data.chapter;
        this.inventory = data.inventory;
        this.gameFlags = data.gameFlags;
        this.deathCount = data.deathCount || 0;
        this.visitedRooms = data.visitedRooms || {};
        return g('Game loaded! Chapter ' + this.chapter + '.') + '\n\n' + this.describeRoom();
      } catch (e) {
        return r('Failed to load saved game.');
      }
    },

    hasSave: function () {
      return !!localStorage.getItem('bttf_save');
    },

    autoSave: function () {
      this.checkpoint = {
        currentRoom: this.currentRoom,
        chapter: this.chapter,
        inventory: this.inventory.slice(),
        gameFlags: JSON.parse(JSON.stringify(this.gameFlags)),
        deathCount: this.deathCount,
        visitedRooms: JSON.parse(JSON.stringify(this.visitedRooms))
      };
      this.save();
    },

    restoreCheckpoint: function () {
      if (!this.checkpoint) return this.load();
      this.currentRoom = this.checkpoint.currentRoom;
      this.chapter = this.checkpoint.chapter;
      this.inventory = this.checkpoint.inventory.slice();
      this.gameFlags = JSON.parse(JSON.stringify(this.checkpoint.gameFlags));
      this.visitedRooms = JSON.parse(JSON.stringify(this.checkpoint.visitedRooms));
      this.gameFlags.dead = false;
      return '';
    },

    // ─── Death System ───
    die: function (cause, quote) {
      this.deathCount++;
      this.gameFlags.dead = true;
      var art = [
        '',
        r('═══════════════════════════════════════════════'),
        '',
        r('  ██████  ███████  █████  ██████  '),
        r('  ██   ██ ██      ██   ██ ██   ██ '),
        r('  ██   ██ █████   ███████ ██   ██ '),
        r('  ██   ██ ██      ██   ██ ██   ██ '),
        r('  ██████  ███████ ██   ██ ██████  '),
        ''
      ];
      art.push(r(cause));
      art.push('');
      if (quote) art.push(y('"' + quote + '"'));
      art.push('');
      art.push(dim('Deaths: ' + this.deathCount));
      art.push('');
      art.push(r('═══════════════════════════════════════════════'));
      art.push('');
      art.push(dim('Type "continue" to restore from last checkpoint, or "restart" to start over.'));
      art.push('');
      return art.join('\n');
    },

    // ─── Chapter Progression ───
    advanceChapter: function (newChapter) {
      this.chapter = newChapter;
      this.autoSave();
      return '';
    },

    // ─── Room Description ───
    describeRoom: function () {
      var room = this.rooms[this.currentRoom];
      if (!room) return r('You are nowhere. This is a bug.');
      var lines = [];
      var era = room.era || '';
      var eraLabel = era ? dim(' [' + era + ']') : '';
      var name = typeof room.name === 'function' ? room.name() : room.name;
      lines.push(b(name) + eraLabel);
      lines.push('');

      var isFirst = !this.visitedRooms[this.currentRoom];
      if (isFirst) this.visitedRooms[this.currentRoom] = true;

      if (isFirst && room.onFirst) {
        var firstText = room.onFirst.call(this);
        if (firstText) lines.push(firstText);
        lines.push('');
      }

      var desc = typeof room.description === 'function' ? room.description.call(this) : room.description;
      lines.push(desc);
      lines.push('');

      if (room.items && room.items.length > 0) {
        var itemNames = room.items.map(function (k) {
          return c(G.items[k] ? G.items[k].name : k);
        });
        lines.push('You see: ' + itemNames.join(', '));
      }

      if (room.npcs && room.npcs.length > 0) {
        var npcNames = room.npcs.map(function (k) {
          return o(G.npcs[k] ? G.npcs[k].name : k);
        });
        lines.push('Present: ' + npcNames.join(', '));
      }

      var exitKeys = Object.keys(room.exits || {});
      if (exitKeys.length > 0) {
        lines.push(g('Exits: ' + exitKeys.join(', ')));
      }

      if (room.onEnter) {
        var enterText = room.onEnter.call(this);
        if (enterText) { lines.push(''); lines.push(enterText); }
      }

      return lines.join('\n');
    },

    // ─── Movement ───
    move: function (dir) {
      var room = this.rooms[this.currentRoom];
      if (!room || !room.exits) return r('You can\'t go anywhere from here.');
      var dest = room.exits[dir];
      if (!dest) return r('You can\'t go that way.');
      if (typeof dest === 'function') dest = dest.call(this);
      if (!dest) return r('You can\'t go that way right now.');
      var destRoom = this.rooms[dest];
      if (!destRoom) return r('That path leads nowhere.');
      if (destRoom.requires) {
        if (destRoom.requires.chapter && this.chapter < destRoom.requires.chapter) {
          return destRoom.requires.message || r('You can\'t go there yet.');
        }
        if (destRoom.requires.flag && !this.gameFlags[destRoom.requires.flag]) {
          return destRoom.requires.message || r('Something is blocking your way.');
        }
      }
      this.currentRoom = dest;
      return this.describeRoom();
    },

    // ─── Items ───
    takeItem: function (name) {
      if (!name) return r('Take what?');
      var room = this.rooms[this.currentRoom];
      if (!room || !room.items) return r('Nothing to take here.');
      var key = room.items.find(function (k) {
        var item = G.items[k];
        return item && (k === name || item.name.toLowerCase().indexOf(name) !== -1);
      });
      if (!key) return r('You don\'t see that here.');
      var item = this.items[key];
      if (!item) return r('You can\'t take that.');
      if (item.takeable === false) return item.cantTake || r('You can\'t take that.');
      room.items = room.items.filter(function (k) { return k !== key; });
      this.inventory.push(key);
      var msg = g('You take the ' + item.name + '.');
      if (item.onTake) {
        var extra = item.onTake.call(this);
        if (extra) msg += '\n' + extra;
      }
      return msg;
    },

    useItem: function (name) {
      if (!name) return r('Use what?');
      var key = this.inventory.find(function (k) {
        var item = G.items[k];
        return item && (k === name || item.name.toLowerCase().indexOf(name) !== -1);
      });
      if (!key) return r('You don\'t have that.');
      var item = this.items[key];
      if (!item.onUse) return r('You can\'t figure out how to use that right now.');
      return item.onUse.call(this);
    },

    examineItem: function (name) {
      if (!name) return r('Examine what?');
      var key = this.inventory.find(function (k) {
        var item = G.items[k];
        return item && (k === name || item.name.toLowerCase().indexOf(name) !== -1);
      });
      if (!key) {
        var room = this.rooms[this.currentRoom];
        if (room && room.items) {
          key = room.items.find(function (k) {
            var item = G.items[k];
            return item && (k === name || item.name.toLowerCase().indexOf(name) !== -1);
          });
        }
      }
      if (!key && this.rooms[this.currentRoom]) {
        var npcs = this.rooms[this.currentRoom].npcs || [];
        var npcKey = npcs.find(function (k) {
          var npc = G.npcs[k];
          return npc && (k === name || npc.name.toLowerCase().indexOf(name) !== -1);
        });
        if (npcKey && this.npcs[npcKey]) {
          var npc = this.npcs[npcKey];
          return c(npc.name + ': ') + (typeof npc.examine === 'function' ? npc.examine.call(this) : (npc.examine || 'Nothing remarkable.'));
        }
      }
      if (!key) return r('You don\'t see that.');
      var item = this.items[key];
      return c(item.name + ': ') + (typeof item.description === 'function' ? item.description.call(this) : item.description);
    },

    showInventory: function () {
      if (this.inventory.length === 0) return y('Your pockets are empty.');
      var lines = [y('You are carrying:')];
      this.inventory.forEach(function (k) {
        var item = G.items[k];
        lines.push('  ' + c(item ? item.name : k));
      });
      return lines.join('\n');
    },

    hasItem: function (key) {
      return this.inventory.indexOf(key) !== -1;
    },

    removeItem: function (key) {
      this.inventory = this.inventory.filter(function (k) { return k !== key; });
    },

    // ─── NPCs ───
    talkTo: function (name) {
      if (!name) return r('Talk to whom?');
      name = name.replace(/^to\s+/i, '');
      var room = this.rooms[this.currentRoom];
      if (!room || !room.npcs) return r('Nobody here to talk to.');
      var key = room.npcs.find(function (k) {
        var npc = G.npcs[k];
        return npc && (k === name || npc.name.toLowerCase().indexOf(name.toLowerCase()) !== -1);
      });
      if (!key) return r('They\'re not here.');
      var npc = this.npcs[key];
      if (!npc || !npc.dialogue) return dim(npc.name + ' has nothing to say.');
      return typeof npc.dialogue === 'function' ? npc.dialogue.call(this) : npc.dialogue;
    },

    // ─── Help ───
    showHelp: function () {
      return [
        '', b('BACK TO THE FUTURE - COMMANDS'), '',
        c('Movement:  ') + 'north/n, south/s, east/e, west/w, go <direction>',
        c('Look:      ') + 'look/l, examine/ex <thing>',
        c('Items:     ') + 'take/get <item>, use <item>, inventory/i',
        c('People:    ') + 'talk/talk to <person>',
        c('Special:   ') + 'drive, play, skate',
        c('Game:      ') + 'save, load, chapter, hint, exit/quit',
        '', dim('Type "look" to see your surroundings again.'), ''
      ].join('\n');
    },

    showChapter: function () {
      var chapterNames = {
        1: 'Doc\'s Garage - October 25, 1985',
        2: 'Hill Valley High - A Day in the Life',
        3: 'Twin Pines Mall - The Experiment',
        4: 'Peabody Farm - November 5, 1955',
        5: '1955 Hill Valley - Fish Out of Water',
        6: 'The Plan - Getting Back to the Future',
        7: 'Enchantment Under the Sea',
        8: 'The Clock Tower - 10:04 PM',
        9: 'Lone Pine Mall - Welcome Home',
        10: '2015 - The Future',
        11: 'Cafe 80s - Griff Tannen',
        12: 'Back to 1985... Sort Of',
        13: 'Hell Valley - 1985-A',
        14: 'Back to 1955 - Round Two',
        15: 'The Almanac Chase',
        16: 'Western Union - A Letter From the Past',
        17: '1885 - The Old West',
        18: 'Hill Valley 1885 - Mad Dog Tannen',
        19: 'The Train Plan',
        20: 'The Showdown',
        21: 'The Locomotive',
        22: '1985 - Home At Last'
      };
      var name = chapterNames[this.chapter] || 'Chapter ' + this.chapter;
      return b('Chapter ' + this.chapter + ': ' + name);
    },

    getHint: function () {
      var hints = {
        1: 'Try examining things around Doc\'s garage. When you\'re ready, head south to go to school.',
        2: 'Explore the school, try out for the band, then head to the town square to meet Jennifer.',
        3: 'Go to Twin Pines Mall when you\'re ready. Doc has something to show you.',
        4: 'You\'ve crashed in 1955! Head south to find civilization.',
        5: 'Find Doc Brown. He lives in the big mansion. Try talking to people at Lou\'s Cafe.',
        6: 'Doc needs to know about the lightning strike. Do you have the flyer? Talk to him.',
        7: 'George needs to kiss Lorraine at the dance. Get them together on the dance floor.',
        8: 'Get to the DeLorean near the clock tower. Doc is handling the wire.',
        9: 'You made it back! But things have changed. Look around your new and improved life.',
        10: 'Welcome to 2015. Head to the town square and find Cafe 80s.',
        11: 'Deal with Griff, then check out Blast from the Past. Doc needs you to stay focused.',
        12: 'Something is very wrong with 1985. Find out what Biff did.',
        13: 'Get to Biff\'s penthouse. He has the almanac. You need to learn when he got it.',
        14: 'You\'re back in 1955. Young Biff has the almanac. Don\'t let your other self see you!',
        15: 'Follow Biff. The almanac is in his car. You need to get it back.',
        16: 'Read Doc\'s letter. Find the DeLorean he hid in the Delgado mine.',
        17: 'You\'re in 1885! Find Doc at his blacksmith shop.',
        18: 'The DeLorean has no fuel. You need another way to hit 88mph. What about the train?',
        19: 'Talk to Doc about the train plan. You still have a score to settle with Mad Dog.',
        20: 'Mad Dog Tannen wants a showdown. Remember what Seamus said about courage.',
        21: 'The train is pushing the DeLorean. Hold on and get ready for 88mph!',
        22: 'Needles wants to race. Think about what you\'ve learned about being called chicken.'
      };
      return dim(hints[this.chapter] || 'Keep exploring. Talk to everyone. Examine everything.');
    },

    // ─── Start ───
    start: function () {
      this.currentRoom = 'docs_garage';
      this.chapter = 1;
      this.inventory = [];
      this.deathCount = 0;
      this.visitedRooms = {};
      this.checkpoint = null;
      var f = this.gameFlags;
      Object.keys(f).forEach(function (k) { f[k] = false; });

      var intro = [
        '',
        o('═══════════════════════════════════════════════════════'),
        '',
        o('           ██████   █████   ██████ ██   ██'),
        o('           ██   ██ ██   ██ ██      ██  ██ '),
        o('           ██████  ███████ ██      █████  '),
        o('           ██   ██ ██   ██ ██      ██  ██ '),
        o('           ██████  ██   ██  ██████ ██   ██'),
        '',
        y('                »   TO THE FUTURE   «'),
        '',
        dim('               The Text Adventure'),
        dim('            All Three Films. One Marty.'),
        '',
        o('        ┌─────────────────────────────────────┐'),
        o('        │') + r('  DESTINATION     ??? ?? ???? ??:??  ') + o('│'),
        o('        │') + g('  PRESENT TIME    OCT 25 1985 08:00  ') + o('│'),
        o('        │') + y('  LAST DEPARTED      — — — —         ') + o('│'),
        o('        └─────────────────────────────────────┘'),
        '',
        o('═══════════════════════════════════════════════════════'),
        '',
        dim('                Hill Valley, California.'),
        '',
        dim('     Type "help" for commands, "hint" if you get stuck.'),
        ''
      ].join('\n');

      this.autoSave();
      return intro + '\n' + this.describeRoom();
    },

    // ═══════════════════════════════════════════════════════════
    //  ROOMS
    // ═══════════════════════════════════════════════════════════
    rooms: {

      // ──────────────────────────────────
      //  ACT I: 1985 PRIME (Chapters 1-3)
      // ──────────────────────────────────
      docs_garage: {
        name: 'Doc Brown\'s Garage Laboratory',
        era: '1985',
        description: function () {
          return 'The garage is a controlled explosion of scientific ambition. Dozens of clocks tick in imperfect unison along every wall — analog, digital, cuckoo, grandfather. A massive amplifier ' +
            (G.gameFlags.amplifierTested ? '(now smoking slightly) ' : '') +
            'dominates one corner, cables snaking across the floor to a guitar left propped against it. Dog food cans are stacked by the door — Einstein\'s breakfast. ' +
            'A television flickers with the morning news. The whole place smells like burnt circuits and cold pizza.' +
            '\n\n' + dim('The phone rings. It\'s Doc. He wants you to meet him at Twin Pines Mall tonight, 1:15 AM. Something about a major breakthrough.');
        },
        exits: { south: 'school_exterior' },
        items: ['amplifier_guitar'],
        npcs: [],
        onFirst: function () {
          return y('Wow - there are a lot of clocks in here. Good. You can\'t be late for school. Again.');
        }
      },

      school_exterior: {
        name: 'Hill Valley High School',
        era: '1985',
        description: 'The beige institutional sprawl of Hill Valley High. Students mill about near the entrance, the parking lot is packed, and you can hear the muffled drone of morning announcements through the open windows. Your skateboard would be great for getting around here.',
        exits: {
          north: 'docs_garage',
          east: 'school_hallway',
          south: 'town_square_1985'
        },
        items: ['skateboard'],
        npcs: [],
        onFirst: function () {
          G.gameFlags.lateForSchool = true;
          return r('You\'re late. Again. Mr. Strickland is going to have words.');
        }
      },

      school_hallway: {
        name: 'School Hallway',
        era: '1985',
        description: function () {
          var base = 'Fluorescent lights buzz overhead. Lockers line both sides of the hallway, decorated with peeling stickers and combination locks. The smell of floor wax and cafeteria mystery meat hangs in the air.';
          if (!G.gameFlags.auditionDone) {
            base += '\n\nTo the east, you can hear instruments warming up in the ' + c('audition room') + '. The band auditions for the school dance are happening today.';
          }
          return base;
        },
        exits: {
          west: 'school_exterior',
          east: 'audition_room',
          north: 'school_cafeteria'
        },
        items: [],
        npcs: ['mr_strickland'],
        onFirst: function () {
          return o('Mr. Strickland') + ' materializes from nowhere, as if he has a sixth sense for tardiness.\n' +
            y('"You\'re late again, McFly. I\'m starting to think you\'re a slacker! You remind me of your father when he went here. He was a slacker too."');
        }
      },

      audition_room: {
        name: 'Band Audition Room',
        era: '1985',
        description: function () {
          if (G.gameFlags.auditionDone) {
            return 'The audition room is quiet now. Just empty chairs and music stands. A panel of judges\' notes sits on the table. One reads: "Marty McFly - The Pinheads - TOO LOUD."';
          }
          return 'A small stage area is set up with microphones, amps, and a drum kit. Three judges sit behind a folding table with clipboards, looking bored. A banner reads: "BATTLE OF THE BANDS AUDITIONS." Your band, The Pinheads, is up next.';
        },
        exits: { west: 'school_hallway' },
        items: [],
        npcs: [],
        onEnter: function () {
          if (!G.gameFlags.auditionDone && G.hasItem('amplifier_guitar')) {
            G.gameFlags.auditionDone = true;
            return y('You plug in, count off, and The Pinheads launch into a blistering rendition. The sound is enormous — the judges\' papers fly off the table, their hair blown back by the sheer wall of sound.\n\n') +
              r('The head judge holds up her hand: "I\'m sorry, boys. I\'m afraid you\'re just too darn loud."\n\n') +
              dim('Your bandmates shuffle out, dejected. But the music... the music was perfect.');
          }
          if (!G.gameFlags.auditionDone) {
            return dim('You\'ll need your guitar to audition. It\'s back at Doc\'s garage.');
          }
          return '';
        }
      },

      school_cafeteria: {
        name: 'School Cafeteria',
        era: '1985',
        description: 'Formica tables stretch across a linoleum wasteland. The lunch ladies patrol behind the sneeze guard. A handful of your classmates pick at rubbery pizza and cartons of milk. Nobody you really know.',
        exits: { south: 'school_hallway' },
        items: [],
        npcs: [],
        onFirst: function () {
          return dim('You grab a soda and bail. The cafeteria always kind of depresses you. Your dad supposedly ate here every day of his high school life — getting his fries stolen by some guy named Biff. Thirty years later, Biff is still stealing from him. Some things don\'t change.');
        }
      },

      town_square_1985: {
        name: 'Hill Valley Town Square',
        era: '1985',
        description: function () {
          var desc = 'The courthouse dominates the north end of the square, its clock tower frozen at 10:04 — struck by lightning thirty years ago and never repaired. The once-vibrant downtown is showing its age: ';
          desc += c('Statler Toyota') + ' occupies the corner where the old Studebaker dealership used to be. ' + c('Lou\'s Aerobics') + ' has replaced what was once a popular cafe. ';
          desc += 'A ' + c('Burger King') + ' and various run-down storefronts fill the rest of the square. The park has been paved over into a parking lot.';
          if (!G.gameFlags.metJennifer) {
            desc += '\n\n' + dim('Jennifer is waiting for you on the bench near the courthouse.');
          }
          return desc;
        },
        exits: {
          north: 'school_exterior',
          east: 'courthouse_bench',
          south: 'mcfly_house_1985',
          west: function () {
            if (G.chapter >= 3) return 'twin_pines_mall';
            return null;
          }
        },
        items: [],
        npcs: ['clock_tower_lady'],
        onFirst: function () {
          return dim('A woman with a tin can approaches you. "Save the clock tower! Save the clock tower! Mayor Wilson is sponsoring an initiative to replace that clock. Thirty years ago, lightning struck that clock tower..."');
        }
      },

      courthouse_bench: {
        name: 'Courthouse Square Bench',
        era: '1985',
        description: function () {
          if (G.gameFlags.metJennifer) {
            return 'The bench where you sat with Jennifer. Her perfume still lingers in the afternoon air. The flyer from the clock tower lady crinkles in your pocket.';
          }
          return 'A wooden bench facing the courthouse, partially shaded by an old oak. Jennifer Parker is here, her school bag at her feet, looking at you with those eyes that make you forget you just got rejected from the Battle of the Bands.';
        },
        exits: { west: 'town_square_1985' },
        items: [],
        npcs: ['jennifer'],
        onFirst: function () {
          G.gameFlags.metJennifer = true;
          if (!G.hasItem('clock_tower_flyer')) {
            G.inventory.push('clock_tower_flyer');
            return y('Jennifer is here. She smiles as you sit down.\n"I heard about the audition. It\'s okay, Marty. One rejection isn\'t the end of the world."\n\n') +
              dim('The clock tower lady presses a flyer into your hand: "SAVE THE CLOCK TOWER" with the date and time of the lightning strike: November 12, 1955, 10:04 PM.\n\n') +
              g('Obtained: Clock Tower Flyer') + '\n' +
              dim('Jennifer scribbles her grandmother\'s phone number on the back: "I love you."');
          }
          return '';
        }
      },

      mcfly_house_1985: {
        name: 'McFly Residence - Lyon Estates',
        era: '1985',
        description: function () {
          return 'A modest split-level on a quiet street in Lyon Estates. The family car — a battered sedan — sits in the driveway with a massive dent in the fender, courtesy of Biff. Inside, the living room is cramped and dated. ' +
            'Your brother Dave works at a fast food joint. Your sister Linda can\'t get a date. Your dad watches reruns and lets Biff push him around. Your mom...' +
            '\n\n' + dim('Lorraine McFly sits at the kitchen table with a vodka, reminiscing about how she and your father met. "It was the night of that terrible thunderstorm..."');
        },
        exits: {
          north: 'town_square_1985',
          west: function () {
            if (G.chapter >= 3) return 'twin_pines_mall';
            return null;
          }
        },
        items: [],
        npcs: ['lorraine_1985', 'george_mcfly_1985'],
        onEnter: function () {
          if (G.gameFlags.auditionDone && G.gameFlags.metJennifer && G.chapter < 3) {
            G.advanceChapter(3);
            return y('The evening passes. Dinner is awkward as usual. Biff stops by to harass your dad about some reports. Uncle Joey didn\'t make parole again.\n\n') +
              dim('It\'s getting late. Doc\'s message said to meet him at Twin Pines Mall at 1:15 AM. You should head west to the mall when you\'re ready.');
          }
          return '';
        }
      },

      twin_pines_mall: {
        name: 'Twin Pines Mall - Parking Lot',
        era: '1985',
        requires: { chapter: 3, message: r('It\'s not time yet. Doc said 1:15 AM.') },
        description: function () {
          if (G.gameFlags.seenDelorean) {
            return 'The mall parking lot is empty except for Doc\'s van and the DeLorean. Plutonium canisters are loaded in the back of the van. Einstein, Doc\'s dog, is in the DeLorean. The time circuits glow blue, amber, and red.\n\n' +
              dim('Doc has set the destination time to November 5, 1955. Einstein is about to become the world\'s first time traveler.\n\n"If my calculations are correct, when this baby hits 88 miles per hour, you\'re gonna see some serious stuff."');
          }
          return 'The mall parking lot is vast and empty at this hour. A lone Econoline van is parked at the far end. You can hear a dog barking from somewhere nearby. The "TWIN PINES MALL" sign glows orange against the night sky.\n\nDoc Brown is here, pacing excitedly next to something covered by a tarp.';
        },
        exits: {
          east: function () {
            if (G.gameFlags.libyansAttack) return null;
            return 'town_square_1985';
          }
        },
        items: [],
        npcs: ['doc_brown_1985'],
        onFirst: function () {
          G.gameFlags.seenDelorean = true;
          return y('Doc Brown pulls back the tarp with a flourish, revealing a modified DeLorean DMC-12. Stainless steel body. Flux capacitor visible through the vents. Wires and cables everywhere.\n\n') +
            c('"The way I see it, if you\'re gonna build a time machine into a car, why not do it with some style?"') + '\n\n' +
            dim('Doc sends Einstein one minute into the future. You watch the DeLorean hit 88mph, twin fire trails blazing across the asphalt, and then — FLASH — the car vanishes. One minute later, it reappears in a shower of ice crystals, Einstein safe inside.\n\nThe time machine works.');
        },
        onEnter: function () {
          if (G.gameFlags.seenDelorean && !G.gameFlags.libyansAttack) {
            G.gameFlags.libyansAttack = true;
            return r('\nHeadlights sweep across the parking lot. A VW van screeches around the corner. The Libyans — the ones Doc stole the plutonium from — they\'ve found him!\n\n') +
              r('BANG! BANG! Doc goes down.\n\n') +
              y('"NO! DOC!"') + '\n\n' +
              r('The Libyans turn toward you. Their van bears down on you. The only escape is the DeLorean.\n\n') +
              dim('Type "drive" to escape in the DeLorean!');
          }
          return '';
        }
      },

      // ──────────────────────────────────
      //  ACT I: 1955 (Chapters 4-9)
      // ──────────────────────────────────
      peabody_barn: {
        name: 'Peabody Farm - Inside the Barn',
        era: '1955',
        description: 'You\'ve crashed through the barn doors of Old Man Peabody\'s farm. Chickens squawk in every direction. Hay bales are scattered everywhere. The DeLorean idles amid the wreckage, steam pouring from its vents. Through the shattered barn door, you can see a farmhouse with a light turning on upstairs.',
        exits: { south: 'peabody_farm' },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.crashedBarn = true;
          G.gameFlags.arrivedIn1955 = true;
          G.advanceChapter(4);
          return y('The DeLorean materializes at 88mph — directly into a scarecrow, through a fence, and into the barn. You sit gasping at the wheel. The time circuits read: NOVEMBER 5, 1955.\n\n') +
            r('Young Peabody appears with a shotgun! His son screams, "It\'s a spaceman, Pa! From the planet Pluto!"') + '\n\n' +
            dim('The DeLorean is out of plutonium. You\'re stuck in 1955. You need to get out of here — the Peabodys are NOT happy.');
        }
      },

      peabody_farm: {
        name: 'Peabody Farm - Yard',
        era: '1955',
        description: 'Open farmland under a starlit sky. The Peabody farmhouse sits with lights blazing and a very angry farmer looking out the window. A single pine tree stands at the end of the driveway. Two miles south, you can see the distant glow of a small town.',
        exits: { south: 'town_square_1955', north: 'peabody_barn' },
        items: [],
        npcs: [],
        onFirst: function () {
          return dim('You drive the DeLorean over one of Peabody\'s twin pines on the way out. Oops.\n\nThe DeLorean sputters to a stop — completely out of plutonium. You\'ll have to walk into town. You stash the car behind a billboard advertising "Lyon Estates - Live in the Home of Tomorrow!" Not a single house has been built yet.');
        }
      },

      town_square_1955: {
        name: 'Hill Valley Town Square',
        era: '1955',
        description: function () {
          var desc = 'The town square is alive with 1950s Americana. The courthouse stands proud with its ' + y('clock tower ticking perfectly') +
            ' — no lightning strike yet. ' + c('Lou\'s Cafe') + ' sits on the corner, packed with teenagers. ' +
            c('Statler Studebaker') + ' gleams with chrome-laden cars in the window. The ' + c('Essex Theater') +
            ' marquee advertises the latest picture. ' + c('Roy\'s Records') + ' has a display of new 45s. ' +
            c('Ruth\'s Frock Shop') + ' shows off the latest fashions.\n\n';
          desc += 'The park is beautiful — a ' + c('gazebo') + ' sits among manicured lawns and old oaks. ' +
            'A banner stretches across the street: "' + y('HILL VALLEY FESTIVAL - ENCHANTMENT UNDER THE SEA DANCE - NOV 12') + '"';
          return desc;
        },
        exits: {
          north: 'lous_cafe',
          east: 'docs_mansion_1955',
          south: 'high_school_1955',
          west: 'essex_theater'
        },
        items: [],
        npcs: [],
        onFirst: function () {
          G.advanceChapter(5);
          return dim('Everything is... different. The storefronts gleam. The cars are all curves and chrome. People wear hats. The soda shop is packed. There\'s no litter. The clock tower actually works.\n\nYou stare at it all, a kid from the future who looks like he got dressed in the dark.');
        }
      },

      lous_cafe: {
        name: 'Lou\'s Cafe',
        era: '1955',
        description: function () {
          var desc = 'A bustling soda shop and diner. Chrome stools line the counter, booths along the window. The jukebox plays Perry Como. A sign above the counter reads: "NO TABS." The smell of fresh coffee and grilled cheese fills the air.';
          if (!G.gameFlags.metYoungGeorge) {
            desc += '\n\nA skinny teenager in glasses sits alone at the counter, scribbling in a composition book and nervously watching the door.';
          }
          return desc;
        },
        exits: { south: 'town_square_1955' },
        items: ['pepsi_bottle'],
        npcs: ['george_mcfly_1955', 'goldie_wilson', 'biff_tannen_1955'],
        onFirst: function () {
          G.gameFlags.metYoungGeorge = true;
          return y('You sit down at the counter. Lou looks at you funny.\n"Give me a Tab." "I can\'t give you a tab unless you order something."\n"Okay, Pepsi Free." "If you want a Pepsi, pal, you\'re gonna pay for it."\n\n') +
            dim('The skinny kid at the counter is... your father. George McFly. Seventeen years old, writing science fiction stories in a notebook while the world pushes him around.\n\nBiff Tannen swaggers in with his gang and starts in on George immediately. Some things never change.');
        }
      },

      essex_theater: {
        name: 'Essex Theater',
        era: '1955',
        description: 'The Essex Theater\'s art deco facade is gorgeous — all neon and chrome. The marquee advertises "CATTLE QUEEN OF MONTANA - Starring Barbara Stanwyck and Ronald Reagan." A poster for next week\'s showing reads "TARANTULA."',
        exits: { east: 'town_square_1955' },
        items: [],
        npcs: [],
        onFirst: function () {
          return dim('Ronald Reagan. The actor. You can\'t help but smile.');
        }
      },

      roys_records: {
        name: 'Roy\'s Records',
        era: '1955',
        description: 'Racks of 45s and LPs fill the small shop. The latest from Chuck Berry, Fats Domino, and Little Richard are prominently displayed. A listening booth in the corner lets customers preview records.',
        exits: { south: 'town_square_1955' },
        items: [],
        npcs: []
      },

      statler_studebaker: {
        name: 'Statler Studebaker',
        era: '1955',
        description: 'Gleaming Studebakers sit in the showroom — Commander V-8s and Champion Starliners with their bullet-nose chrome. A salesman in a plaid jacket eyes you suspiciously. A sign reads: "Honest Joe Statler — Three Generations of Fine Automobiles."',
        exits: { south: 'town_square_1955' },
        items: [],
        npcs: []
      },

      hill_valley_park_1955: {
        name: 'Hill Valley Park',
        era: '1955',
        description: 'The park gazebo is freshly painted white, surrounded by benches and flowerbeds. Kids play on the grass. Old men sit reading newspapers. This is the heart of Hill Valley — or it was. In your time, this is all parking lot.',
        exits: { north: 'town_square_1955' },
        items: [],
        npcs: []
      },

      docs_mansion_1955: {
        name: 'Doc Brown\'s Mansion',
        era: '1955',
        description: function () {
          if (G.gameFlags.convincedDoc) {
            return 'The Brown mansion is a sprawling Victorian packed floor to ceiling with inventions, gadgets, and prototypes. Doc has cleared space in the study for planning. A model of the town square sits on the table with a miniature clock tower and a wire running to a miniature DeLorean.\n\n' +
              dim('Doc is hard at work on the plan to channel the lightning.');
          }
          return 'A once-grand Victorian mansion surrounded by a wrought iron fence. The front gate has a sign reading "DR. E.L. BROWN - SCIENTIST." The garage is a laboratory overflowing with equipment. You can hear the sound of power tools inside.';
        },
        exits: {
          west: 'town_square_1955',
          north: 'docs_lab_1955'
        },
        items: [],
        npcs: ['doc_brown_1955'],
        onFirst: function () {
          return dim('This is Doc\'s mansion — before the fire that will destroy it and leave only the garage standing. Right now, in 1955, Doc Brown is a younger man, recently inspired by a vision of the flux capacitor.');
        }
      },

      docs_lab_1955: {
        name: 'Doc\'s Laboratory',
        era: '1955',
        requires: { flag: 'convincedDoc', message: r('Doc hasn\'t let you in yet. You need to convince him you\'re from the future first.') },
        description: function () {
          return 'The lab is a glorious mess of vacuum tubes, oscilloscopes, and hand-drawn schematics. The centerpiece is a large model of the Hill Valley town square with a wire running from the clock tower to a toy car representing the DeLorean. ' +
            'Doc has calculated every variable. The lightning will strike at exactly 10:04 PM on November 12.\n\n' +
            dim('A calendar on the wall is circled: November 12, 1955. Six days away.');
        },
        exits: { south: 'docs_mansion_1955' },
        items: ['walkie_talkie'],
        npcs: ['doc_brown_1955']
      },

      mcfly_house_1955: {
        name: 'Baines Residence',
        era: '1955',
        description: function () {
          return 'A cozy two-story home on Sycamore Street. The Baines family lives here — Sam, Stella, and their children, including a teenage girl named Lorraine. The living room has a brand new Packard Bell television. The family gathers around it like it\'s a campfire. Uncle Milton sits in the corner, muttering about Joey being a troublemaker.\n\n' +
            dim('This is your mother\'s childhood home. She\'s seventeen and has an enormous crush on... you. This is extremely uncomfortable.');
        },
        exits: { north: 'town_square_1955' },
        items: [],
        npcs: ['lorraine_1955'],
        onFirst: function () {
          G.gameFlags.metYoungLorraine = true;
          return y('"Isn\'t he a dream?" Lorraine whispers to her friend on the phone, staring at you through the kitchen doorway.\n\n') +
            dim('Your photo is starting to feel lighter in your pocket. If your parents don\'t fall in love, you\'re going to be erased from existence.');
        }
      },

      baines_dinner_table: {
        name: 'Baines Family Dinner Table',
        era: '1955',
        description: 'The dinner table is set with roast chicken and all the fixings. Sam Baines sits at the head. Stella bustles back and forth from the kitchen. Uncle Milton sips bourbon. Lorraine can\'t take her eyes off you. Baby Joey cries in his playpen.',
        exits: { south: 'mcfly_house_1955' },
        items: [],
        npcs: ['lorraine_1955'],
        onFirst: function () {
          return y('"Sam, here\'s the young man you hit with your car this afternoon," Stella says. Sam grunts.\n\n"Isn\'t he dreamy?" Lorraine sighs.\n\n') +
            dim('You look at your family photo. Your brother\'s image is starting to fade. Time is running out.');
        }
      },

      high_school_1955: {
        name: 'Hill Valley High School',
        era: '1955',
        description: function () {
          var desc = 'The school looks... exactly the same, but newer. Same hallways, same lockers, same Mr. Strickland patrolling with his trusty clipboard. The main difference is the fashion — poodle skirts, letter jackets, crew cuts.';
          if (G.chapter >= 7) {
            desc += '\n\nThe gym is decorated for tonight\'s Enchantment Under the Sea dance. A banner with starfish and seahorses hangs over the entrance.';
          }
          return desc;
        },
        exits: {
          north: 'town_square_1955',
          east: function () {
            if (G.chapter >= 7) return 'enchantment_exterior';
            return null;
          },
          west: 'high_school_parking'
        },
        items: [],
        npcs: ['mr_strickland_1955']
      },

      high_school_parking: {
        name: 'High School Parking Lot',
        era: '1955',
        description: function () {
          if (G.gameFlags.skateboardChase) {
            return 'The parking lot is quiet now. Biff\'s car is in the shop after that little incident with the manure truck. The makeshift skateboard you borrowed from a kid\'s scooter lies abandoned by the curb.';
          }
          return 'The school parking lot. Biff\'s gleaming 1946 Ford Super De Luxe is parked crookedly across two spots, as always. His goons are hanging around, harassing anyone who walks by.';
        },
        exits: { east: 'high_school_1955' },
        items: [],
        npcs: ['biff_tannen_1955'],
        onEnter: function () {
          if (!G.gameFlags.skateboardChase && G.gameFlags.metYoungGeorge && G.hasItem('skateboard')) {
            G.gameFlags.skateboardChase = true;
            G.gameFlags.biffManured = true;
            return y('Biff spots you across the lot. "Hey kid! I\'m talking to you, McFly!"\n\n') +
              r('Biff and his gang chase you through the square! You grab a kid\'s scooter, pop off the handle — instant skateboard. You weave through traffic, grind across the courthouse steps, and lead Biff\'s car on a wild chase through town.\n\n') +
              g('CRASH! Biff plows his prized convertible directly into a manure truck. He sits there, covered in it, shaking with rage.\n\n') +
              y('"I\'m gonna get you for this, McFly! I will GET you!"') + '\n\n' +
              dim('You\'re a legend now. George watched the whole thing. Maybe there\'s hope for him after all.');
          }
          return '';
        }
      },

      enchantment_exterior: {
        name: 'Enchantment Under the Sea Dance - Parking Lot',
        era: '1955',
        requires: { chapter: 7, message: r('The dance isn\'t until November 12.') },
        description: function () {
          return 'The gym parking lot is packed with cars. Inside, you can hear the Starlighters playing. Crepe paper streamers and paper lanterns decorate the entrance. Couples arrive arm in arm.\n\n' +
            dim('The plan: George walks in, "rescues" Lorraine from you in the parking lot, and they go inside together. Then at 10:04 PM, you need to be at the clock tower with the DeLorean.');
        },
        exits: {
          west: 'high_school_1955',
          north: 'enchantment_interior'
        },
        items: [],
        npcs: ['george_mcfly_1955'],
        onEnter: function () {
          if (G.chapter === 7 && !G.gameFlags.atTheDance) {
            G.gameFlags.atTheDance = true;
            return y('Lorraine arrives looking stunning. The plan is in motion. You sit in the car with her, waiting for George to show up and "rescue" her.\n\n') +
              r('But it\'s not George who opens the car door — it\'s BIFF. He pulls you out, and his goons drag you to the trunk of a car. You hear Lorraine shouting.\n\n') +
              dim('From inside the trunk, you hear a commotion. A thud. Silence. Then cheering.\n\n') +
              g('Marvin Berry and the band let you out. George actually punched Biff. Knocked him flat. George McFly finally stood up for himself.');
          }
          return '';
        }
      },

      enchantment_interior: {
        name: 'Enchantment Under the Sea Dance',
        era: '1955',
        description: function () {
          if (G.gameFlags.georgeKissedLorraine) {
            return 'The dance floor is magical — crepe streamers, spinning mirror ball, and the Starlighters are playing beautifully. George and Lorraine are dancing together, lost in each other\'s eyes. Your photo feels solid in your pocket. You exist. Your family exists.\n\n' +
              dim('The stage is open. Marvin Berry is nursing his injured hand. The band needs a guitar player...');
          }
          return 'The gym is transformed into an underwater wonderland. Paper seahorses and starfish hang from the ceiling. A mirror ball scatters light across the dance floor. The Starlighters are on stage. George and Lorraine are supposed to be dancing, but they\'re standing apart, awkward and uncertain.\n\n' +
            r('Your hand is flickering. Translucent. Your photo shows everyone fading. George needs to kiss Lorraine or you cease to exist.');
        },
        exits: {
          south: 'enchantment_exterior',
          east: 'dance_stage'
        },
        items: [],
        npcs: ['george_mcfly_1955', 'lorraine_1955', 'marvin_berry'],
        onEnter: function () {
          if (G.gameFlags.atTheDance && !G.gameFlags.georgeKissedLorraine) {
            return dim('George and Lorraine are on the dance floor, but they\'re not dancing. Some bully cuts in. Lorraine looks miserable. George looks lost.\n\nYou\'re fading. You need to help them somehow. Try talking to George.');
          }
          return '';
        }
      },

      dance_stage: {
        name: 'Enchantment Under the Sea Dance - Stage',
        era: '1955',
        description: function () {
          if (G.gameFlags.playedGuitar) {
            return 'The stage is quiet now. Your guitar performance was... something. The crowd loved the first song. They were less sure about the second one. Marvin Berry is on the phone: "Chuck! Chuck, it\'s Marvin — your cousin, Marvin Berry? You know that new sound you\'re looking for? Well, listen to this!"';
          }
          return 'The stage is set up for the Starlighters. Amps, a drum kit, a stand-up bass, and a beautiful Gibson ES-345 guitar sitting on a stand. Marvin Berry is holding his injured hand.';
        },
        exits: { west: 'enchantment_interior' },
        items: [],
        npcs: ['marvin_berry'],
        onEnter: function () {
          if (G.gameFlags.georgeKissedLorraine && !G.gameFlags.playedGuitar) {
            return dim('Marvin Berry hurt his hand during the scuffle with Biff\'s guys. The band can\'t play. If nobody plays, the dance ends early.\n\nType "play guitar" to sit in with the Starlighters.');
          }
          return '';
        }
      },

      clock_tower_street: {
        name: 'Clock Tower Street',
        era: '1955',
        requires: { chapter: 8 },
        description: function () {
          return 'The street in front of the courthouse is deserted at this hour. A wire stretches from the top of the clock tower, across the street, down to a lamppost where a hook dangles. At the far end of the street sits the DeLorean, aimed directly at the wire.\n\n' +
            y('The wind is picking up. Storm clouds churn overhead. Lightning flashes in the distance.\n\n') +
            dim('The clock reads 9:56 PM. Eight minutes until the lightning strikes. Doc is up on the clock tower, connecting the cable.');
        },
        exits: {},
        items: [],
        npcs: ['doc_brown_1955'],
        onEnter: function () {
          if (!G.gameFlags.lightningReady) {
            G.gameFlags.lightningReady = true;
            return dim('The DeLorean is ready. The time circuits are set for October 26, 1985, 1:24 AM. All you need to do is hit 88mph at the exact moment the lightning strikes the clock tower and sends 1.21 gigawatts down the wire into the flux capacitor.\n\nType "drive" when you\'re ready.');
          }
          return '';
        }
      },

      // ──────────────────────────────────
      //  ACT I: 1985 LONE PINE (Ch 9-10)
      // ──────────────────────────────────
      lone_pine_mall: {
        name: 'Lone Pine Mall',
        era: '1985 - Lone Pine',
        description: function () {
          return 'The parking lot. The sign reads "LONE PINE MALL" — it used to say Twin Pines. You can see yourself — the other you, from this timeline — fleeing in the DeLorean as the Libyans chase. Doc is on the ground.\n\n' +
            y('FLASH! The other DeLorean vanishes, leaving twin fire trails.\n\nYou run to Doc. He\'s not moving. Then... he sits up. Under his radiation suit — a bulletproof vest. He read your letter.') + '\n\n' +
            g('"What about all that talk about screwing up future events — the space-time continuum?"') + '\n' +
            c('"Well, I figured, what the hell."');
        },
        exits: { east: 'mcfly_house_1985b' },
        items: [],
        npcs: ['doc_brown_1985'],
        onFirst: function () {
          G.gameFlags.seenOtherMarty = true;
          G.advanceChapter(9);
          return '';
        }
      },

      mcfly_house_1985b: {
        name: 'McFly Residence - Lyon Estates',
        era: '1985 - Lone Pine',
        description: function () {
          return 'The house is the same address, but everything has changed. The landscaping is immaculate. A BMW sits in the driveway next to... your dream truck. A brand new Toyota 4x4, black and chrome.\n\n' +
            'Inside, your dad\'s first published novel sits on the coffee table: "A Match Made in Space" by George McFly. Your brother Dave works in an office. Linda has three boyfriends. Your parents are happy, in love, and clearly doing well.\n\n' +
            g('Biff is outside, waxing your family\'s car. He looks up with a nervous grin. "Say, are your reports ready, Mr. McFly?"');
        },
        exits: {
          west: 'lone_pine_mall',
          south: 'lyon_estates_1985b'
        },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.familyImproved = true;
          return y('Everything you did in 1955 worked. Standing up to Biff changed your father forever. Your whole family is different. Better. Happier.\n\nYou have the truck. You have Jennifer. Life is good.') + '\n\n' +
            dim('Go south to Lyon Estates to see Jennifer. Doc said he\'d meet you there.');
        }
      },

      lyon_estates_1985b: {
        name: 'Lyon Estates Entrance',
        era: '1985 - Lone Pine',
        description: 'The Lyon Estates subdivision entrance with its stone-pillared gate. The neighborhood is quiet and suburban. Jennifer is here, waiting for you by the entrance.',
        exits: { north: 'mcfly_house_1985b' },
        items: [],
        npcs: ['jennifer', 'doc_brown_1985'],
        onEnter: function () {
          if (G.gameFlags.familyImproved && !G.gameFlags.docReturns) {
            G.gameFlags.docReturns = true;
            G.advanceChapter(10);
            return y('Just as you and Jennifer are about to enjoy a quiet moment—\n\n') +
              r('THREE SONIC BOOMS. The DeLorean materializes out of thin air, skidding to a halt. Doc Brown leaps out, wearing a bizarre outfit — future clothes.\n\n') +
              c('"Marty! You\'ve got to come back with me!"') + '\n' +
              y('"Where?"') + '\n' +
              c('"Back to the future!"') + '\n\n' +
              dim('Doc pushes you and Jennifer into the DeLorean. He pulls on a flight suit. "Roads? Where we\'re going, we don\'t need roads."\n\nThe DeLorean lifts off, converts to flight mode, and rockets into the sky.\n\nType "drive" to travel to 2015.');
          }
          return '';
        }
      },

      town_square_1985b: {
        name: 'Hill Valley Town Square',
        era: '1985 - Lone Pine',
        description: 'The town square looks a little different from how you remember it. Some of the stores have changed. The clock tower still reads 10:04, but there\'s a plaque now commemorating the event. Everything just feels... a little bit brighter.',
        exits: { south: 'mcfly_house_1985b' },
        items: [],
        npcs: []
      },

      // ──────────────────────────────────
      //  ACT II: 2015 (Chapters 10-12)
      // ──────────────────────────────────
      skyway_2015: {
        name: 'Skyway - Above Hill Valley',
        era: '2015',
        description: 'Flying cars zip past on designated sky-lanes. The landscape below has been transformed — solar panels on every roof, automated everything. Hill Valley spreads out beneath you, simultaneously familiar and alien. Holographic billboards advertise things you don\'t understand.\n\n' +
          dim('Doc brings the DeLorean down for a landing near the courthouse.'),
        exits: { south: 'town_square_2015' },
        items: [],
        npcs: ['doc_brown_2015'],
        onFirst: function () {
          G.gameFlags.arrivedIn2015 = true;
          return y('October 21, 2015. The future.\n\n') +
            c('Doc explains: "Your son, Marty Jr., is about to make a terrible mistake. He\'s going to help Griff Tannen — Biff\'s grandson — commit a robbery. He\'ll be sentenced to fifteen years. It destroys your family, Marty. We have to prevent it."') + '\n\n' +
            dim('Jennifer is unconscious on the back seat — Doc sedated her. "She asked too many questions."');
        }
      },

      town_square_2015: {
        name: 'Hill Valley Town Square',
        era: '2015',
        description: function () {
          var desc = 'The future is wild. The courthouse has been converted into a ' + c('Courthouse Mall') +
            ' — shops and restaurants fill every floor. A reflecting pond with a submerged gazebo-like structure has replaced the parking lot. ' +
            c('Cafe 80s') + ' — a retro nostalgia diner — sits where Lou\'s used to be. The ' +
            c('Holomax Theater') + ' advertises "JAWS 19 - This Time It\'s Really, Really Personal" with a holographic shark that lunges at passersby. ' +
            c('Blast from the Past') + ' is an antique store filled with things from your era. ';
          desc += 'Hover lanes replace the roads. A USA Today drone drops newspapers from the sky. A Texaco station with robotic attendants hums on the corner.';
          return desc;
        },
        exits: {
          north: 'skyway_2015',
          east: 'cafe_80s',
          south: 'courthouse_mall',
          west: 'blast_from_past'
        },
        items: [],
        npcs: [],
        onFirst: function () {
          G.advanceChapter(11);
          return dim('Everything floats, folds, or talks. Shoes that lace themselves. Jackets that auto-dry. Pepsi Perfect in bottles.\n\nDoc gave you Marty Jr.\'s clothes and cap. You need to impersonate your own son to refuse Griff\'s offer.');
        }
      },

      cafe_80s: {
        name: 'Cafe 80s',
        era: '2015',
        description: function () {
          var desc = 'A retro-themed diner where everything from the 1980s is treated as quaint nostalgia. Digital waiters appear as Ronald Reagan and Ayatollah Khomeini on screens. The decor is all neon and synthesizer music. A Pac-Man machine sits in the corner.';
          if (!G.gameFlags.griffDefeated) {
            desc += '\n\n' + r('Griff Tannen and his gang are here. Griff looks like Biff, but with cybernetic implants and a meaner streak. He spots you — thinking you\'re Marty Jr.\n\n"Hey McFly! Your shoe\'s untied." WHAM. "Don\'t be so gullible, McFly."');
          }
          return desc;
        },
        exits: { west: 'town_square_2015', north: 'hoverboard_plaza' },
        items: [],
        npcs: ['griff_tannen'],
        onEnter: function () {
          if (!G.gameFlags.griffDefeated) {
            return dim('Griff wants you to participate in a robbery tonight. You need to refuse. Stand firm.\n\nType "refuse" or say "no" to Griff.');
          }
          return '';
        }
      },

      hoverboard_plaza: {
        name: 'Courthouse Square - Hover Lane',
        era: '2015',
        description: function () {
          if (G.gameFlags.griffDefeated) {
            return 'The plaza is settling down after the chase. Griff and his gang crashed through the front window of the Courthouse Mall. The cops are arriving on flying motorcycles. A newspaper headline in a nearby USA Today rack updates: "GANG JAILED - Griff Tannen and three accomplices arrested."\n\nYou kept the hoverboard from the chase.';
          }
          return 'The open plaza in front of the courthouse, now a hover zone. Kids on hoverboards zip past. A little girl glares at you as you grab her pink hoverboard mid-chase.';
        },
        exits: { south: 'town_square_2015' },
        items: ['hoverboard'],
        npcs: [],
        onFirst: function () {
          if (!G.gameFlags.griffDefeated) {
            G.gameFlags.griffDefeated = true;
            return y('Griff chases you across the plaza on hoverboards! You grab a kid\'s board and lead them on a wild ride across the reflecting pond, over hover-cars, and through the square.\n\n') +
              g('CRASH! Griff and his entire gang smash through the courthouse facade.\n\n') +
              dim('A newspaper headline updates in real-time: "GANG JAILED." The future is safe. Your son won\'t go to prison.\n\nYou also found a hoverboard during the chase. Nice.');
          }
          return '';
        }
      },

      courthouse_mall: {
        name: 'Courthouse Mall',
        era: '2015',
        description: 'The old courthouse has been gutted and turned into a mini-mall. The main hall retains the grand architecture, but now houses trendy shops, a fro-yo place, and a drone-delivery hub. The clock tower above still shows 10:04, preserved as a historical landmark.',
        exits: { north: 'town_square_2015' },
        items: [],
        npcs: []
      },

      holomax_theater: {
        name: 'Holomax Theater',
        era: '2015',
        description: 'The theater facade features a massive holographic shark that leaps out and "swallows" you as you walk by. The marquee reads "JAWS 19 - Directed by Max Spielberg." The shark effect is laughably bad.\n\n' +
          dim('"The shark still looks fake."'),
        exits: { east: 'town_square_2015' },
        items: [],
        npcs: []
      },

      blast_from_past: {
        name: 'Blast from the Past - Antique Store',
        era: '2015',
        description: function () {
          var desc = 'An antique store selling relics from the 1980s like they\'re archaeological artifacts. A dusty NES sits in a glass case labeled "priceless." A lava lamp goes for $500. The complete set of Miami Vice on "laser disc" is treated like a Dead Sea Scroll.';
          if (!G.gameFlags.gotAlmanac) {
            desc += '\n\n' + y('On the counter: a sports almanac. "Grays Sports Almanac: Complete Sports Statistics 1950-2000." Every game, every score, every winner.');
          }
          return desc;
        },
        exits: { east: 'town_square_2015' },
        items: ['sports_almanac'],
        npcs: [],
        onFirst: function () {
          return dim('You pick up the sports almanac and flip through it. Every World Series, every Super Bowl, every horse race from 1950 to 2000. If you took this back with you...');
        }
      },

      mcfly_house_2015: {
        name: 'McFly Residence',
        era: '2015',
        description: 'Your future home in Hilldale. The neighborhood is nice enough. The house is automated — "Welcome home, Marty!" the house chirps as you enter. A dusty guitar hangs on the wall. A fax machine on the desk has a printout: "YOU\'RE FIRED." Apparently future-you got into trouble with someone named Needles.\n\n' +
          dim('Your future is... not great. A car accident ruined your guitar-playing hand. You gave up music. Life didn\'t turn out how you hoped.'),
        exits: { north: 'town_square_2015' },
        items: [],
        npcs: ['jennifer_2015']
      },

      alley_2015: {
        name: 'Alley Behind Blast from the Past',
        era: '2015',
        description: 'A narrow alley behind the storefronts. Dumpsters and hover-crates are stacked against the walls. Something feels wrong here — like you\'re being watched.',
        exits: { north: 'town_square_2015' },
        items: [],
        npcs: [],
        onFirst: function () {
          return dim('You thought you saw an old man watching the DeLorean earlier. Looked like... Biff? No. Couldn\'t be.');
        }
      },

      // ──────────────────────────────────
      //  ACT II: 1985-A (Chapters 12-14)
      // ──────────────────────────────────
      town_square_1985a: {
        name: 'Hill Valley Town Square',
        era: '1985-A',
        description: function () {
          return r('This is wrong. All wrong.') + '\n\nThe town square is a nightmare. ' +
            c('Biff\'s Pleasure Paradise') + ' — a towering casino hotel — dominates the skyline where the courthouse used to be, its neon signage gaudy and blinding. ' +
            'Toxic waste barrels line the alley. The storefronts are boarded up or converted to strip clubs and adult bookstores. Graffiti covers everything. A police siren wails in the distance.\n\n' +
            'A billboard shows Biff Tannen in a tuxedo: "' + r('AMERICA\'S GREATEST LIVING FOLK HERO') + '"';
        },
        exits: {
          north: 'biffs_casino_exterior',
          south: 'mcfly_house_1985a',
          east: 'cemetery_1985a',
          west: 'docs_garage_1985a'
        },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.arrivedIn1985a = true;
          G.advanceChapter(13);
          return r('What happened?! You left 2015 and came back to 1985, but this isn\'t your 1985. Biff is a billionaire. The town is a hellhole. What did Old Biff DO?');
        }
      },

      mcfly_house_1985a: {
        name: 'McFly Residence - 1985-A',
        era: '1985-A',
        description: 'You go to your house on Lyon Estates. A different family answers the door. They\'ve never heard of the McFlys. The whole neighborhood has gone downhill — chain link fences, barking dogs, broken streetlights.',
        exits: { north: 'town_square_1985a' },
        items: [],
        npcs: [],
        onFirst: function () {
          return r('Your family doesn\'t live here anymore. In this timeline, your mother married Biff Tannen. And your father...\n\nYou need to find out what happened to your father.');
        }
      },

      cemetery_1985a: {
        name: 'Oak Park Cemetery',
        era: '1985-A',
        description: function () {
          return 'A windswept cemetery on the edge of town. Headstones lean at angles. The grass is overgrown.\n\n' +
            r('GEORGE DOUGLAS McFLY\n1938 - 1973\nBELOVED HUSBAND AND FATHER') + '\n\n' +
            dim('Your father is dead. In this timeline, Biff Tannen murdered George McFly on March 15, 1973.');
        },
        exits: { west: 'town_square_1985a' },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.foundGrave = true;
          return r('No. No, no, no. This is wrong. All of this is wrong. Biff killed your father. In this timeline, Lorraine married Biff. Doc was committed. Everything fell apart.\n\nYou need to find out HOW Biff became rich and powerful. You need to get to his penthouse.');
        }
      },

      docs_garage_1985a: {
        name: 'Doc Brown\'s Garage',
        era: '1985-A',
        description: 'The garage is boarded up and condemned. A sign reads "KEEP OUT BY ORDER OF TANNEN INDUSTRIES." Through a crack in the boards, you can see the lab has been stripped bare. Doc was committed to a psychiatric institution in this timeline.\n\n' +
          dim('There\'s nothing for you here. The answers are at Biff\'s casino.'),
        exits: { east: 'town_square_1985a' },
        items: [],
        npcs: []
      },

      biffs_casino_exterior: {
        name: 'Biff\'s Pleasure Paradise - Entrance',
        era: '1985-A',
        description: 'The Pleasure Paradise is a 27-story monument to one man\'s ego. Gold-plated letters spell "BIFF\'S" across the entrance. Limos pull up to the valet. Muscle-bound security guards patrol the doors. A hot tub is visible through the window of the penthouse at the very top.\n\n' +
          dim('You need to get to Biff\'s penthouse. The elevator requires a key card.'),
        exits: {
          south: 'town_square_1985a',
          north: 'biffs_casino_floor'
        },
        items: ['matchbook_biffs'],
        npcs: []
      },

      biffs_casino_floor: {
        name: 'Biff\'s Pleasure Paradise - Casino Floor',
        era: '1985-A',
        description: 'Slot machines ring and flash in every direction. The air is thick with smoke and desperation. A portrait of Biff Tannen smiling smugly hangs over the cashier\'s cage. High rollers in leisure suits toss dice. Cocktail waitresses in tiny outfits navigate the chaos.\n\n' +
          dim('The elevator to the penthouse is in the back. A security guard stands by it.'),
        exits: {
          south: 'biffs_casino_exterior',
          north: 'biffs_penthouse'
        },
        items: [],
        npcs: [],
        onEnter: function () {
          if (!G.gameFlags.confrontedBiff85a) {
            return dim('The penthouse elevator is guarded. You might be able to bluff your way past, or find another way up. Try going north.');
          }
          return '';
        }
      },

      biffs_penthouse: {
        name: 'Biff\'s Penthouse',
        era: '1985-A',
        description: function () {
          if (G.gameFlags.learnedAboutAlmanac) {
            return 'The penthouse is a gaudy shrine to excess — gold fixtures, animal print everything, a hot tub on the balcony. Biff has told you everything. Now you know when and where Old Biff gave Young Biff the almanac: November 12, 1955.';
          }
          return 'The penthouse is palatial and tasteless. Gold everywhere. A hot tub bubbles on the terrace. Biff sits in a bathrobe, sipping champagne, admiring himself in a mirror.\n\n' +
            dim('Biff is right there. You need to find out the truth about the almanac. Talk to him.');
        },
        exits: {
          south: 'biffs_casino_floor',
          north: 'biff_rooftop'
        },
        items: [],
        npcs: ['biff_tannen_1985a'],
        onEnter: function () {
          if (!G.gameFlags.confrontedBiff85a) {
            G.gameFlags.confrontedBiff85a = true;
            return y('You confront Biff. He\'s so confident, so smug, he actually tells you everything.\n\n') +
              c('"November 12, 1955. A crazy old man with a cane showed up at my door. Gave me a book. Grays Sports Almanac. Said if I bet on every game, I\'d never lose. And he was right."') + '\n\n' +
              dim('November 12, 1955. The same day as the Enchantment Under the Sea dance. The same day you originally went back to the future. Old Biff traveled back in time and gave Young Biff the almanac.');
          }
          return '';
        }
      },

      biff_rooftop: {
        name: 'Biff\'s Casino - Rooftop',
        era: '1985-A',
        description: 'The casino rooftop, wind whipping at this height. The Hill Valley skyline is a corrupted version of what you know — Biff\'s neon empire stretching in every direction.',
        exits: {},
        items: [],
        npcs: ['doc_brown_1985a'],
        onFirst: function () {
          G.gameFlags.learnedAboutAlmanac = true;
          return r('Biff\'s goons chase you to the roof!\n\n') +
            g('Just when all seems lost, the DeLorean descends from above. Doc Brown at the controls!\n\n') +
            c('"Get in, Marty! I know where we need to go!"') + '\n\n' +
            y('November 12, 1955. You need to go back and stop Old Biff from giving the almanac to Young Biff. You need to fix the timeline without disrupting the events of your first trip.') + '\n\n' +
            dim('Type "drive" to travel back to 1955.');
        }
      },

      // ──────────────────────────────────
      //  ACT II: 1955 SECOND VISIT (Ch 14-16)
      // ──────────────────────────────────
      town_square_1955b: {
        name: 'Hill Valley Town Square',
        era: '1955 - Second Visit',
        description: function () {
          return 'The town square again. November 12, 1955. The Enchantment Under the Sea dance is tonight. Everything looks exactly as it did before — but now you have a critical advantage: you know exactly what happens and when.\n\n' +
            r('CRITICAL: Your other self is here somewhere. If you run into yourself, it could create a temporal paradox that would destroy the entire universe. Or at the very least, it would be really confusing.') + '\n\n' +
            dim('You need to find Young Biff and get the almanac from him. Old Biff will give it to him sometime today.');
        },
        exits: {
          north: 'docs_mansion_1955b',
          east: 'gym_exterior_1955b',
          south: function () {
            if (G.gameFlags.almanacRecovered) return 'western_union_1955b';
            return 'biff_car_1955b';
          }
        },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.backTo1955b = true;
          G.advanceChapter(14);
          return y('Back to 1955. Again. But this time, you\'re not here to get your parents together — you\'re here to stop an old man from ruining the timeline with a sports almanac.\n\nAnd you absolutely cannot let your other self see you.');
        }
      },

      docs_mansion_1955b: {
        name: 'Doc Brown\'s Mansion',
        era: '1955 - Second Visit',
        description: function () {
          return 'Doc\'s mansion, same as before. But tonight, Doc is up at the clock tower preparing for the lightning strike that will send the other you back to 1985. You need to stay away from the clock tower area.\n\n' +
            dim('Inside the lab, you can see Doc\'s model of the town square. The plan to catch the lightning is already in motion.');
        },
        exits: { south: 'town_square_1955b' },
        items: [],
        npcs: ['doc_brown_1955b']
      },

      gym_exterior_1955b: {
        name: 'High School Gym - Exterior',
        era: '1955 - Second Visit',
        description: function () {
          return 'The Enchantment Under the Sea dance is in full swing. Through the gym windows you can see the Starlighters playing. Somewhere inside, the other you is about to play that guitar solo.\n\n' +
            y('You spot Biff! He\'s outside, near his car. And he\'s reading something — the almanac!') + '\n\n' +
            dim('You need to follow Biff to get the almanac. Be careful — your other self could walk out those doors at any moment.');
        },
        exits: {
          west: 'town_square_1955b',
          north: 'gym_roof_1955b'
        },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.avoidedSelf = true;
          return dim('You crouch behind a car as the other you walks past with Lorraine. Close call. Way too close.');
        }
      },

      gym_roof_1955b: {
        name: 'High School Gym - Roof',
        era: '1955 - Second Visit',
        description: 'From the gym roof, you can see through the skylight. The dance floor is below. You can see the other you on stage, absolutely shredding a guitar solo. The crowd is going wild.\n\n' +
          dim('"I guess you guys aren\'t ready for that yet. But your kids are gonna love it."\n\nYour other self walks off stage. Focus — you need to follow Biff.'),
        exits: { south: 'gym_exterior_1955b' },
        items: [],
        npcs: []
      },

      biff_car_1955b: {
        name: 'Following Biff\'s Car',
        era: '1955 - Second Visit',
        description: function () {
          return 'You tail Biff through the streets of Hill Valley. He drives to the tunnel under the highway overpass. The almanac is on the dashboard of his car.\n\n' +
            dim('The hoverboard from 2015 would be really useful right about now. Type "skate" to pursue on the hoverboard, or "take almanac" if you can reach it.');
        },
        exits: { north: 'tunnel_1955b' },
        items: [],
        npcs: ['biff_tannen_1955'],
        onEnter: function () {
          G.advanceChapter(15);
          return '';
        }
      },

      tunnel_1955b: {
        name: 'Highway Tunnel',
        era: '1955 - Second Visit',
        description: function () {
          if (G.gameFlags.almanacRecovered) {
            return 'The tunnel is empty now. Biff is unconscious, slumped over his steering wheel after crashing into a manure truck. Again. You have the almanac.\n\n' +
              dim('Now you need to destroy it. And find Doc. Head north to the town square.');
          }
          return 'The highway tunnel. Biff\'s car is here. You need the almanac from his dashboard. But Biff is in the car and he\'s not happy to see you.';
        },
        exits: {
          south: 'biff_car_1955b',
          north: function () {
            if (G.gameFlags.almanacRecovered) return 'town_square_1955b';
            return null;
          }
        },
        items: [],
        npcs: ['biff_tannen_1955'],
        onEnter: function () {
          if (!G.gameFlags.almanacRecovered && G.hasItem('hoverboard')) {
            G.gameFlags.almanacRecovered = true;
            G.inventory.push('sports_almanac');
            return y('You grab onto the back of Biff\'s car with the hoverboard! A wild ride through the tunnel — Biff swerving, trying to shake you. You reach through the window and GRAB the almanac!\n\n') +
              g('Biff loses control and plows into another manure truck. History has a sense of humor.\n\n') +
              g('Got the almanac!') + '\n\n' +
              dim('Now burn it. Type "use almanac" to destroy it.');
          }
          if (!G.gameFlags.almanacRecovered) {
            return dim('You need a way to chase Biff\'s car. Do you have anything fast?');
          }
          return '';
        }
      },

      western_union_1955b: {
        name: 'Western Union Office',
        era: '1955 - Second Visit',
        description: function () {
          return 'The Western Union office on the edge of the town square. Rain pours down. Lightning flashes.\n\n' +
            y('Just as you burn the almanac, lightning strikes the clock tower! The DeLorean — with Doc inside — is hit! Sparks fly, temporal energy cascades, and the DeLorean vanishes!\n\n') +
            r('Doc is gone. Sent somewhere — somewhen — in time.') + '\n\n' +
            dim('A man in a Western Union uniform runs up to you through the rain.\n\n"Are you Marty McFly? I have a letter for you. It\'s been in our office for seventy years. We had strict instructions to deliver it to a young man matching your description at this exact location, at this exact time."');
        },
        exits: { north: 'delgado_mine_1955' },
        items: ['western_union_letter'],
        npcs: [],
        onFirst: function () {
          G.gameFlags.docStruckByLightning = true;
          G.gameFlags.gotWesternUnionLetter = true;
          G.advanceChapter(16);
          return g('The letter is from Doc. Dated September 1, 1885. He\'s alive — stranded in the Old West. He\'s happy, he says. He\'s set up a blacksmith shop.\n\n') +
            dim('But you know something Doc doesn\'t. When you visited the graveyard with him, you saw a tombstone: "HERE LIES EMMETT BROWN - SHOT IN THE BACK BY BUFORD TANNEN ON SEPTEMBER 7, 1885."\n\nDoc will be murdered in six days unless you go back and save him.\n\nYou need to find the DeLorean. Doc says in his letter that he hid it in the Delgado Mine.');
        }
      },

      delgado_mine_1955: {
        name: 'Delgado Mine',
        era: '1955',
        description: function () {
          return 'An abandoned silver mine on the outskirts of Hill Valley. You and the 1955 Doc (who is bewildered by this turn of events) break through a boarded-up shaft and find it: the DeLorean, wrapped in a tarp, sealed behind a wall of rock for the past 70 years.\n\n' +
            g('The DeLorean is intact. Dusty, but intact.') + '\n\n' +
            dim('You and 1955 Doc repair the time circuits and prepare the car for one more trip. Destination: September 2, 1885.\n\nType "drive" to travel to 1885.');
        },
        exits: {},
        items: [],
        npcs: ['doc_brown_1955b'],
        onFirst: function () {
          G.gameFlags.foundDeLoreanInMine = true;
          return '';
        }
      },

      // ──────────────────────────────────
      //  ACT III: 1885 OLD WEST (Ch 17-21)
      // ──────────────────────────────────
      desert_1885: {
        name: 'Desert Mesa',
        era: '1885',
        description: function () {
          return 'The DeLorean materializes on a desert mesa overlooking a valley. The landscape is vast and empty — no roads, no power lines, no buildings except a distant cluster of structures that must be Hill Valley. Dust devils swirl across the hardpan.\n\n' +
            r('THWACK! An arrow lodges in the DeLorean\'s hood! A line of cavalry on horseback crests the ridge, pursuing a band of Native Americans across the plain!\n\n') +
            dim('You floor it off the mesa, but the DeLorean hits a rock and ruptures the fuel line. Gas sprays everywhere. The engine dies.\n\nYou\'re stuck. Again. No gasoline in 1885.');
        },
        exits: { south: 'town_square_1885' },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.arrivedIn1885 = true;
          G.gameFlags.fuelLineBroken = true;
          G.advanceChapter(17);
          return y('September 2, 1885. You\'re in the Old West. And the DeLorean just lost its fuel line.\n\nNo gas stations for another... fifty years or so. You need to find Doc and figure out how to get home.');
        }
      },

      town_square_1885: {
        name: 'Hill Valley Town Square',
        era: '1885',
        description: function () {
          return 'The town square is a dirt street surrounded by wooden buildings. The courthouse is here but newer, the clock tower freshly installed. ' +
            c('Palace Saloon') + ' dominates one side of the street, its swinging doors constantly in motion. ' +
            c('Honest Joe Statler\'s') + ' horse dealership occupies the corner — "You can trust an honest Joe!" ' +
            c('The General Mercantile') + ' sells everything from flour to dynamite. The ' + c('Marshal\'s Office') + ' has a WANTED poster on the board outside. ' +
            c('The Telegraph Office') + ' ticks away with Morse code. A ' + c('livery stable') + ' and ' + c('blacksmith') + ' complete the strip.\n\n' +
            dim('Horses are tied to hitching posts. Cowboys, farmers, and prospectors move through the dust. The smell of horses, whiskey, and leather.');
        },
        exits: {
          north: 'palace_saloon',
          east: 'docs_blacksmith',
          south: 'general_store_1885',
          west: 'livery_stable'
        },
        items: [],
        npcs: ['marshal_strickland'],
        onFirst: function () {
          G.advanceChapter(18);
          return dim('You walk into town dressed in what passes for Western wear — you raided a costume from a drive-in theater. People stare. Someone asks if you\'re from back East. You mumble something about San Francisco.');
        }
      },

      palace_saloon: {
        name: 'Palace Saloon and Hotel',
        era: '1885',
        description: function () {
          var desc = 'The Palace Saloon is the center of social life in 1885 Hill Valley. Sawdust on the floor, a long mahogany bar, tables for cards, and a honky-tonk piano in the corner. Chester tends bar with a handlebar mustache and practiced indifference.';
          if (!G.gameFlags.madDogDebt) {
            desc += '\n\n' + r('A mean-looking cowboy with a scar sits at the head table, cleaning his revolver. That\'s Buford "Mad Dog" Tannen. He looks just like Biff — but with a six-shooter.');
          }
          return desc;
        },
        exits: { south: 'town_square_1885' },
        items: [],
        npcs: ['mad_dog_tannen', 'chester_bartender', 'seamus_mcfly'],
        onFirst: function () {
          G.gameFlags.madDogDebt = true;
          return y('Mad Dog Tannen looks up from his whiskey.\n\n') +
            r('"You owe me money, blacksmith. And if I don\'t get it..." He fires his revolver into the floor. Everyone flinches.\n\n') +
            dim('Wait — he\'s talking to Doc! Doc Brown owes Mad Dog Tannen $80 for a horse that threw a shoe. In six days, Mad Dog will shoot Doc over this debt.\n\n') +
            o('Seamus McFly') + dim(' — your great-great-grandfather — sits in the corner, nursing a sarsaparilla. He gives you a nod.');
        }
      },

      docs_blacksmith: {
        name: 'Doc Brown\'s Blacksmith Shop',
        era: '1885',
        description: function () {
          if (G.gameFlags.metDoc1885) {
            var desc = 'Doc\'s blacksmith shop is a 19th-century version of his garage lab — organized chaos. Horse shoes hang on the walls next to hand-drawn schematics of the flux capacitor. A refrigerator made from an ice block sits in the corner. Doc has adapted surprisingly well to 1885.';
            if (G.gameFlags.trainPlanReady) {
              desc += '\n\n' + g('A hand-drawn diagram of the train plan is pinned to the wall. Push the DeLorean with a locomotive to 88mph before reaching the unfinished bridge over the ravine.');
            }
            return desc;
          }
          return 'A blacksmith shop on the edge of town. Smoke rises from the chimney. A familiar-looking figure hunts through a pile of horseshoes.';
        },
        exits: {
          west: 'town_square_1885',
          north: 'doc_cabin_1885'
        },
        items: [],
        npcs: ['doc_brown_1885'],
        onFirst: function () {
          G.gameFlags.metDoc1885 = true;
          return y('Doc Brown\'s eyes go wide when he sees you.\n\n') +
            c('"Marty?! What are you doing here?! I specifically told you NOT to come rescue me!"') + '\n' +
            y('"I know, Doc, but I had to. I found your tombstone. Mad Dog Tannen shoots you on September 7th."') + '\n' +
            c('"...Great Scott."') + '\n\n' +
            dim('Doc examines the DeLorean. No fuel, ruptured fuel line. No gasoline exists yet. But Doc has an idea — a locomotive could push the DeLorean to 88mph.\n\nThe railroad tracks run straight through the valley toward Shonash Ravine. An unfinished bridge ends right at the cliff edge. If the DeLorean hits 88mph before the bridge... you go home. If not...');
        }
      },

      general_store_1885: {
        name: 'General Mercantile',
        era: '1885',
        description: 'The general store has everything from pickaxes to penny candy. Barrels of flour and sugar, shelves of canned goods, bolts of fabric, and a glass case with revolvers and ammunition. A pot-bellied stove heats the room. The shopkeeper eyes you from behind the counter.',
        exits: { north: 'town_square_1885' },
        items: [],
        npcs: []
      },

      livery_stable: {
        name: 'Livery Stable',
        era: '1885',
        description: 'A large wooden stable housing a dozen horses. Hay bales are stacked to the rafters. A mare whinnies softly. The stable master tends to a beautiful roan stallion. The smell of horse, hay, and leather is overpowering in the best possible way.',
        exits: { east: 'town_square_1885' },
        items: [],
        npcs: []
      },

      train_station_1885: {
        name: 'Hill Valley Train Station',
        era: '1885',
        description: 'The small wooden train station sits at the edge of town. A schedule board lists departures for Sacramento and San Francisco. The tracks stretch east toward the mountains and west toward Shonash Ravine, where the new bridge is still under construction.',
        exits: {
          north: 'town_square_1885',
          west: 'train_tracks'
        },
        items: [],
        npcs: []
      },

      cemetery_1885: {
        name: 'Boot Hill Cemetery',
        era: '1885',
        description: function () {
          return 'The hilltop cemetery overlooking town. Wooden crosses and carved headstones mark the graves of pioneers, prospectors, and gunfighters. One plot is freshly dug — the gravedigger seems to be preparing.\n\n' +
            (G.gameFlags.showdownWon ? dim('The fresh grave will go unused. Doc Brown will live.') :
              r('A headstone reads: "HERE LIES EMMETT BROWN - SHOT IN THE BACK BY BUFORD TANNEN - SEPTEMBER 7, 1885"\n\nUnless you change history.'));
        },
        exits: { south: 'town_square_1885' },
        items: ['tombstone_photo'],
        npcs: []
      },

      festival_grounds: {
        name: 'Hill Valley Festival',
        era: '1885',
        requires: { chapter: 20, message: dim('The festival isn\'t happening yet.') },
        description: 'The Hill Valley Festival is in full swing! Bunting and banners decorate every post. Contests for pie-eating, horseshoes, and sharpshooting line the main street. A stage for musicians and speakers sits at the end. The whole town has turned out.\n\n' +
          dim('But the celebration has a dark edge. Mad Dog Tannen is here, and he\'s looking for a fight.'),
        exits: {
          south: 'town_square_1885',
          east: 'ravine_bridge'
        },
        items: [],
        npcs: ['mad_dog_tannen', 'seamus_mcfly']
      },

      clara_schoolhouse: {
        name: 'Clara\'s Schoolhouse',
        era: '1885',
        description: 'A one-room schoolhouse on the hill above town. Wooden desks, a chalkboard, and a pot-bellied stove. A telescope sits by the window — Clara and Doc have been stargazing together.',
        exits: { south: 'town_square_1885' },
        items: [],
        npcs: ['clara_clayton'],
        onFirst: function () {
          G.gameFlags.metClara = true;
          return dim('Clara Clayton. The schoolteacher who was supposed to fall into the ravine, giving it its name. But Doc saved her, and now they\'re falling in love.\n\nDoc is going to have to leave her behind when you go back to 1985. He doesn\'t want to talk about it.');
        }
      },

      doc_cabin_1885: {
        name: 'Doc\'s Cabin',
        era: '1885',
        description: function () {
          return 'A small cabin behind the blacksmith shop. Doc has built it himself — simple but functional. Star charts cover one wall. A model of the solar system hangs from the ceiling made from horseshoes and wire. A daguerreotype of Clara Clayton sits on the nightstand.\n\n' +
            dim('Doc stares at the photograph of Clara. He\'s found love in the past, and now he has to leave her to save the future.');
        },
        exits: { south: 'docs_blacksmith' },
        items: [],
        npcs: ['doc_brown_1885'],
        onEnter: function () {
          if (G.gameFlags.metClara && !G.gameFlags.trainPlanReady) {
            G.gameFlags.trainPlanReady = true;
            G.advanceChapter(19);
            return c('"The plan is simple, Marty. We hijack a locomotive and push the DeLorean along the spur line to 88 miles per hour. But the tracks end at an incomplete bridge over Shonash Ravine. If we don\'t reach 88mph before the ravine..."') + '\n\n' +
              y('"I know, Doc."') + '\n\n' +
              c('"We\'ll use these special logs to supercharge the locomotive. Three color-coded stages: green, yellow, red. At red, we should hit 88."') + '\n\n' +
              dim('The plan is set for September 7th. The same day Mad Dog Tannen plans to shoot Doc. You need to deal with Mad Dog first.\n\nGo to the festival grounds when you\'re ready.');
          }
          return '';
        }
      },

      ravine_bridge: {
        name: 'Shonash Ravine - Incomplete Bridge',
        era: '1885',
        description: 'The railroad tracks end abruptly at a half-built bridge spanning a deep ravine. Three hundred feet straight down. The river is a thin silver ribbon at the bottom. Railroad ties jut out over nothing.\n\n' +
          dim('The DeLorean will have to reach 88mph on these tracks before the bridge runs out. Doc\'s logs will provide the extra speed. It will be very, very close.'),
        exits: { west: 'festival_grounds', south: 'train_tracks' },
        items: [],
        npcs: []
      },

      train_tracks: {
        name: 'Railroad Tracks',
        era: '1885',
        requires: { chapter: 21 },
        description: 'The straight stretch of railroad leading to the ravine. The DeLorean sits on the tracks. Behind it, a stolen locomotive builds up steam. Doc is in the locomotive cab. Clara is running toward the train.\n\n' +
          dim('This is it. Type "drive" to begin the final run.'),
        exits: {},
        items: [],
        npcs: ['doc_brown_1885', 'clara_clayton'],
        onFirst: function () {
          return y('Everything is in place. The DeLorean on the tracks. The locomotive behind it. Presto logs loaded. Time circuits set for October 27, 1985.\n\nDoc waves from the locomotive. "Ready, Marty?"\n\n') +
            dim('Type "drive" for the final time travel.');
        }
      },

      // ──────────────────────────────────
      //  ACT III: 1985 FINAL (Ch 22)
      // ──────────────────────────────────
      eastwood_ravine: {
        name: 'Eastwood Ravine',
        era: '1985 - Final',
        description: function () {
          return 'You\'re back! October 27, 1985. The DeLorean coasts to a stop on the tracks... right as a modern freight train comes around the bend.\n\n' +
            r('WHAM! The train plows through the DeLorean, obliterating it. Pieces scatter everywhere. The flux capacitor sparks and dies in the weeds.') + '\n\n' +
            dim('The DeLorean is gone. The time machine is destroyed. Time travel is over.\n\n') +
            g('The sign on the bridge reads: "EASTWOOD RAVINE" — named after the mysterious Clint Eastwood who drove a train off the bridge in 1885. That was you.');
        },
        exits: { north: 'town_square_1985c' },
        items: [],
        npcs: [],
        onFirst: function () {
          G.gameFlags.backToFinal1985 = true;
          G.advanceChapter(22);
          return '';
        }
      },

      town_square_1985c: {
        name: 'Hill Valley Town Square',
        era: '1985 - Final',
        description: function () {
          return 'The town square looks right. The correct kind of right. ' + c('Statler Toyota') + ' is here. The courthouse clock reads 10:04. ' +
            c('Lou\'s Aerobics') + ' is on the corner. Normal cars on normal roads. No hover lanes, no casino, no saloon.\n\n' +
            g('Home. You\'re finally, truly home.') + '\n\nJennifer is waiting at her house. You should go see her.';
        },
        exits: {
          south: 'mcfly_house_1985c',
          east: 'intersection_1985c'
        },
        items: [],
        npcs: []
      },

      mcfly_house_1985c: {
        name: 'McFly Residence',
        era: '1985 - Final',
        description: 'The McFly house — the good version. Your dad\'s novel is published. The family is happy. The 4x4 truck sits in the driveway. Everything your parents became because George McFly stood up to Biff Tannen in 1955 is intact.',
        exits: { north: 'town_square_1985c' },
        items: [],
        npcs: []
      },

      intersection_1985c: {
        name: 'Hilldale Intersection',
        era: '1985 - Final',
        description: function () {
          if (G.gameFlags.didntRaceNeedles) {
            return g('You stopped. You didn\'t race Needles.\n\n') +
              dim('In another timeline, you would have raced, crashed, and ruined your hand. Ruined your music career. Ruined everything.\n\nBut you learned something in 1885. Courage isn\'t proving you\'re not a coward. Courage is knowing when not to fight.\n\n') +
              y('Jennifer pulls out a fax from the future. The "YOU\'RE FIRED" text fades and disappears. The future has changed.\n\nHead east to Jennifer\'s porch. It\'s time to go home.');
          }
          return 'A quiet suburban intersection. You\'re driving the 4x4 with Jennifer. At the red light, a black truck pulls up next to you. The window rolls down.\n\n' +
            r('Needles. "Hey McFly, nice set of wheels. I bet you\'re too chicken to race me."') + '\n\n' +
            dim('There\'s that word. Chicken. The word that has gotten you into trouble your entire life. In 2015, you raced Needles and it destroyed your future.\n\nType "race" to race Needles, or "refuse" to walk away.');
        },
        exits: {
          west: 'town_square_1985c',
          east: function () {
            if (G.gameFlags.didntRaceNeedles) return 'jennifer_porch_1985c';
            return null;
          }
        },
        items: [],
        npcs: ['needles']
      },

      jennifer_porch_1985c: {
        name: 'Jennifer\'s Porch',
        era: '1985 - Final',
        description: function () {
          return 'Jennifer\'s front porch, dappled in afternoon sunlight. You sit together on the steps. The future is unwritten. No fired fax. No car accident. No ruined hand. The possibilities are infinite.\n\n' +
            dim('THREE SONIC BOOMS shake the neighborhood.\n\n') +
            g('A locomotive — a 19th century steam engine, modified with hover-conversion technology and covered in steampunk gadgetry — materializes on the railroad tracks nearby. In the cab: Doc Brown, Clara, and their two sons, Jules and Verne.') + '\n\n' +
            c('"Hey, Doc! Where are you going now? Back to the future?"') + '\n\n' +
            y('"Already been there."');
        },
        exits: {},
        items: [],
        npcs: ['doc_brown_final', 'jennifer'],
        onFirst: function () {
          G.gameFlags.gameWon = true;
          return [
            '',
            o('═══════════════════════════════════════════════════════'),
            '',
            g('  ██    ██  ██████  ██    ██'),
            g('   ██  ██  ██    ██ ██    ██'),
            g('    ████   ██    ██ ██    ██'),
            g('     ██    ██    ██ ██    ██'),
            g('     ██     ██████   ██████ '),
            '',
            y('              DID IT!'),
            '',
            b('BACK TO THE FUTURE: COMPLETE'),
            '',
            dim('All three films. Every timeline. One Marty Prime.'),
            '',
            dim('Deaths: ' + G.deathCount),
            dim('Rooms visited: ' + Object.keys(G.visitedRooms).length),
            '',
            c('"Your future hasn\'t been written yet. No one\'s has.'),
            c(' Your future is whatever you make it. So make it a good one."'),
            dim('                                        — Doc Brown'),
            '',
            o('═══════════════════════════════════════════════════════'),
            ''
          ].join('\n');
        }
      }
    },

    // ═══════════════════════════════════════════════════════════
    //  ITEMS
    // ═══════════════════════════════════════════════════════════
    items: {
      amplifier_guitar: {
        name: 'electric guitar',
        description: 'Your trusty electric guitar. A Gibson ES-345, cherry sunburst. Connected to Doc\'s amplifier, this thing could rattle windows.',
        takeable: true,
        onTake: function () {
          return dim('You unplug it from the giant amplifier. The speaker pops and crackles.');
        }
      },
      skateboard: {
        name: 'skateboard',
        description: 'Your skateboard. Beat up, well-loved, perfect for hitching rides off the backs of cars.',
        takeable: true
      },
      clock_tower_flyer: {
        name: 'Save the Clock Tower flyer',
        description: function () {
          var base = 'A xeroxed flyer: "SAVE THE CLOCK TOWER - Lightning struck the Hill Valley Courthouse Clock Tower at precisely 10:04 PM on the evening of November 12, 1955."';
          if (G.chapter >= 5) base += '\n\n' + y('This date and time is your ticket home. 1.21 gigawatts of electricity, channeled through the clock tower.');
          return base;
        },
        takeable: true,
        onUse: function () {
          if (G.chapter >= 5 && G.gameFlags.metYoungDoc && !G.gameFlags.convincedDoc) {
            return dim('You need to show this to Doc. Talk to him about the lightning strike.');
          }
          return dim('A reminder of the lightning strike. November 12, 1955, 10:04 PM.');
        }
      },
      pepsi_bottle: {
        name: 'Pepsi bottle',
        description: 'A glass bottle of Pepsi-Cola. The 1955 version — no high-fructose corn syrup, just real sugar.',
        takeable: true
      },
      walkie_talkie: {
        name: 'walkie-talkie',
        description: 'Doc\'s walkie-talkie. For communicating during the clock tower operation.',
        takeable: true,
        onUse: function () {
          if (G.chapter === 8) return c('Doc crackles over the radio: "Marty! The wind is picking up! Are you in position?"');
          return dim('Static. Nobody\'s on the other end right now.');
        }
      },
      sports_almanac: {
        name: 'Grays Sports Almanac',
        description: function () {
          if (G.currentRoom === 'blast_from_past' || G.chapter <= 12) {
            return 'Grays Sports Almanac: Complete Sports Statistics 1950-2000. Every game, every score, every winner. A goldmine of information for anyone who travels through time.';
          }
          return 'The almanac that ruined everything. Biff used this to become a billionaire and destroy Hill Valley. It must be destroyed.';
        },
        takeable: true,
        onTake: function () {
          G.gameFlags.gotAlmanac = true;
          return dim('Doc isn\'t going to like this...');
        },
        onUse: function () {
          if (G.gameFlags.almanacRecovered && !G.gameFlags.almanacBurned) {
            G.gameFlags.almanacBurned = true;
            G.removeItem('sports_almanac');
            return y('You light a match and touch it to the corner of the almanac. It catches immediately, curling and blackening. The stats of fifty years of sports turn to ash.\n\n') +
              g('The almanac is destroyed. The timeline should be restored.') + '\n\n' +
              dim('Now you need to find Doc and get home.');
          }
          return dim('Better not open this. The temptation is too great.');
        }
      },
      hoverboard: {
        name: 'hoverboard',
        description: 'A pink Mattel hoverboard from 2015. Floats on magnetic repulsion. It doesn\'t work on water... unless you\'ve got power.',
        takeable: true,
        onUse: function () {
          return dim('The hoverboard hums to life, floating a foot off the ground. The future\'s coolest toy.');
        }
      },
      matchbook_biffs: {
        name: 'Biff\'s Pleasure Paradise matchbook',
        description: 'A matchbook from Biff\'s casino. Gold foil. The back reads: "Biff Tannen\'s Pleasure Paradise - Where Dreams Come True."',
        takeable: true
      },
      western_union_letter: {
        name: 'Western Union letter',
        description: function () {
          return 'A yellowed envelope, sealed with wax. Inside, a letter from Doc Brown dated September 1, 1885:\n\n' +
            c('"Dear Marty, if my calculations are correct, you will receive this letter immediately after you saw the DeLorean struck by lightning. First, let me assure you that I am alive and well. I\'ve been living happily in the year 1885 for the past eight months..."') + '\n\n' +
            dim('Doc hid the DeLorean in the Delgado Mine for you to find in 1955.');
        },
        takeable: true
      },
      tombstone_photo: {
        name: 'tombstone photograph',
        description: 'A photograph of a tombstone in the 1885 Hill Valley cemetery. It reads: "HERE LIES EMMETT BROWN - SHOT IN THE BACK BY BUFORD TANNEN - SEPTEMBER 7, 1885."\n\nUnless you stop it.',
        takeable: true
      }
    },

    // ═══════════════════════════════════════════════════════════
    //  NPCs
    // ═══════════════════════════════════════════════════════════
    npcs: {
      doc_brown_1985: {
        name: 'Doc Brown',
        examine: 'Wild white hair, Hawaiian shirt under a radiation suit. His eyes are electric with excitement. This man built a time machine out of a DeLorean.',
        dialogue: function () {
          if (G.gameFlags.seenDelorean && !G.gameFlags.libyansAttack) {
            return c('"Marty! This is the one I\'ve been waiting for! I\'m going to demonstrate the temporal displacement capabilities of this vehicle. Einstein is my guinea pig — he\'ll be the world\'s first time traveler!"');
          }
          if (G.currentRoom === 'lone_pine_mall') {
            return c('"I thought, what the hell. Besides, the vest actually looks pretty good on me."');
          }
          return c('"I\'ll be at the mall tonight, Marty. 1:15 AM. Don\'t be late."');
        }
      },
      doc_brown_1955: {
        name: 'Doc Brown',
        examine: 'Younger, darker hair, but the same manic energy. He hasn\'t built the time machine yet, but the dream is already in his eyes.',
        dialogue: function () {
          if (!G.gameFlags.convincedDoc) {
            return c('"Who are you and why are you calling me Doc? And why are you dressed like a sailor?"') + '\n\n' +
              dim('You need to convince Doc you\'re from the future. Show him the flyer or tell him about the flux capacitor. Type "use flyer" or tell him about "flux capacitor".');
          }
          if (G.chapter === 8) {
            return c('"The storm is building! Get to the starting point, Marty! Remember — at 88 miles per hour, the flux capacitor will be hit with 1.21 gigawatts of electricity and you\'ll be sent back to 1985!"');
          }
          return c('"We\'re going to use the lightning bolt from the clock tower to generate the 1.21 gigawatts we need. I\'ve calculated the exact moment of the strike. November 12, 10:04 PM."');
        }
      },
      doc_brown_1955b: {
        name: 'Doc Brown',
        examine: 'The 1955 Doc, bewildered by the fact that you\'ve returned. He\'s busy preparing the clock tower wire for your other self.',
        dialogue: function () {
          if (G.currentRoom === 'delgado_mine_1955') {
            return c('"Remarkable! The DeLorean has been sealed in this mine for seventy years, yet it\'s in perfect condition! The wonders of stainless steel construction."');
          }
          return c('"I don\'t understand any of this, Marty, and frankly, I\'m a little worried about the implications for the space-time continuum. But I trust you."');
        }
      },
      doc_brown_1885: {
        name: 'Doc Brown',
        examine: 'Doc Brown in full 1885 attire — a blacksmith\'s apron, rolled sleeves, and a cowboy hat that looks entirely natural on him. He\'s happy here. Maybe too happy.',
        dialogue: function () {
          if (!G.gameFlags.trainPlanReady) {
            return c('"Marty! I can\'t believe you came back. The situation is dire — there\'s no gasoline for another hundred years. But I have a plan. A locomotive can push the DeLorean to 88mph."');
          }
          if (G.gameFlags.showdownWon && !G.gameFlags.trainSequenceDone) {
            return c('"The train is ready. The DeLorean is on the tracks. Marty, I have to tell you something. Clara and I... I\'m going to stay. I\'m going to stay in 1885."');
          }
          return c('"We hijack the locomotive September 7th. The same day that Mad Dog Tannen... well. We\'ll deal with that first."');
        }
      },
      doc_brown_1985a: {
        name: 'Doc Brown',
        examine: 'Doc in the DeLorean, hovering above the casino rooftop. He found you just in time.',
        dialogue: function () {
          return c('"I know! I know exactly what happened! Old Biff stole the time machine, went back to 1955, and gave Young Biff the almanac! We have to go back to November 12, 1955, and stop him!"');
        }
      },
      doc_brown_2015: {
        name: 'Doc Brown',
        examine: 'Doc in future clothes — a silver jumpsuit with an iridescent collar. He looks worried.',
        dialogue: function () {
          return c('"Marty, your son is about to make a terrible mistake. We have to stop him from helping Griff. Put on these clothes — you need to impersonate Marty Jr."');
        }
      },
      doc_brown_final: {
        name: 'Doc Brown',
        examine: 'Doc Brown, standing in the cab of a time-traveling locomotive. Clara beside him, two boys at his feet. He\'s never looked happier.',
        dialogue: function () {
          return c('"Your future hasn\'t been written yet. No one\'s has. Your future is whatever you make it. So make it a good one, both of you."');
        }
      },
      jennifer: {
        name: 'Jennifer Parker',
        examine: 'Jennifer Parker. Smart, kind, and way too good for a guy who just got rejected from a Battle of the Bands audition.',
        dialogue: function () {
          if (G.chapter <= 3) return y('"Marty, one rejection isn\'t the end of the world. You\'ll find your way."');
          if (G.chapter >= 22) return y('"Marty? What does this mean?" She holds up the fax from the future. The text is fading. Blank.');
          return y('"Be careful, Marty."');
        }
      },
      jennifer_2015: {
        name: 'Jennifer Parker (future)',
        examine: 'An older Jennifer, asleep on the porch — Doc sedated her to avoid future-knowledge complications.',
        dialogue: function () { return dim('She\'s unconscious. Doc knocked her out. Probably for the best.'); }
      },
      mr_strickland: {
        name: 'Mr. Strickland',
        examine: 'Vice Principal Gerald Strickland. Bald, humorless, clipboard-wielding. He has called every student a "slacker" since the Eisenhower administration.',
        dialogue: function () {
          return r('"You\'ve got a real attitude problem, McFly. You\'re a slacker! You remind me of your father when he went here. He was a slacker too."');
        }
      },
      mr_strickland_1955: {
        name: 'Mr. Strickland',
        examine: 'A younger Mr. Strickland. More hair. Same clipboard. Same vocabulary.',
        dialogue: function () {
          return r('"No student is allowed to be in the hallways during school hours without a hall pass. Are you a slacker, son?"');
        }
      },
      george_mcfly_1985: {
        name: 'George McFly',
        examine: 'Your father. Hunched, nervous, perpetually apologetic. He lets Biff push him around, just like he has since high school.',
        dialogue: function () {
          return dim('"Well, I\'m not very good at... confrontations."');
        }
      },
      george_mcfly_1955: {
        name: 'George McFly',
        examine: 'Your father at seventeen. Skinny, bespectacled, with his nose perpetually in a sci-fi notebook. Currently terrified of everything.',
        dialogue: function () {
          if (G.gameFlags.biffManured) {
            return y('"Marty, did you see that? Biff crashed right into a manure truck! Maybe... maybe he\'s not so tough after all."');
          }
          if (G.gameFlags.georgeAskedLorraine) {
            return y('"I\'m going to do it. I\'m going to ask Lorraine to the dance. I know it sounds crazy but... you make me feel like I can do it."');
          }
          return y('"Oh, I\'m not really good at talking to girls. Or talking to anyone, really. I just like to write my stories."');
        }
      },
      lorraine_1985: {
        name: 'Lorraine McFly',
        examine: 'Your mother. She looks tired, and there\'s a vodka by her elbow. She keeps telling the story of how she and your father met.',
        dialogue: function () {
          return y('"It was the night of that terrible thunderstorm. Your father came to our door and he... well, he took me to the dance. And the rest is history."');
        }
      },
      lorraine_1955: {
        name: 'Lorraine Baines',
        examine: function () {
          return 'Your mother at seventeen. Pretty, confident, and looking at you in a way that makes you profoundly uncomfortable.';
        },
        dialogue: function () {
          if (G.gameFlags.atTheDance) return y('"Isn\'t this dance wonderful? I just love dancing. Don\'t you, Calvin?"');
          return y('"Isn\'t he a dream? I\'m going to marry that man someday."\n\n') + dim('She\'s looking at you. This is so wrong.');
        }
      },
      biff_tannen_1985: {
        name: 'Biff Tannen',
        examine: 'Biff Tannen. Big, dumb, and mean. He\'s been bullying your father since high school. He seems to think George McFly exists solely to do his homework.',
        dialogue: function () {
          return r('"Hey McFly! I thought I told you never to come in here! What are you, stupid?"');
        }
      },
      biff_tannen_1955: {
        name: 'Biff Tannen',
        examine: 'Young Biff. Same face, same attitude, different haircut. He drives a 1946 Ford Super De Luxe like he owns the road.',
        dialogue: function () {
          if (G.gameFlags.biffManured) return r('"I\'m gonna get you for this! I spent four hours waxing that car!"');
          return r('"Hey kid! What are you, stupid? Get outta here!"');
        }
      },
      biff_tannen_1985a: {
        name: 'Biff Tannen',
        examine: 'Biff in a silk robe and gold chains. Powerful, arrogant, and dangerous. He murdered your father in this timeline.',
        dialogue: function () {
          if (G.gameFlags.confrontedBiff85a) {
            return r('"November 12, 1955. Some old codger with a cane came to my door and gave me this book. He said if I bet on every game, I\'d never lose. He was right."');
          }
          return r('"Kid, I own this town. I own the cops. I own the mayor. What makes you think you can walk into MY penthouse?"');
        }
      },
      griff_tannen: {
        name: 'Griff Tannen',
        examine: 'Biff\'s grandson. Cybernetic implants on his face, bionic arm, and the same Tannen family charm — none whatsoever.',
        dialogue: function () {
          if (G.gameFlags.griffDefeated) return dim('Griff is being hauled away by the cops, screaming obscenities.');
          return r('"McFly! What are you doing? You chicken? Nobody calls me chicken, McFly! NOBODY!"');
        }
      },
      clock_tower_lady: {
        name: 'Clock Tower Lady',
        examine: 'An earnest woman with a tin can collecting donations to save the clock tower from being replaced.',
        dialogue: function () {
          return y('"Save the clock tower! Mayor Wilson wants to replace that beautiful clock tower with a modern monstrosity. Don\'t let it happen! Here, take a flyer."');
        }
      },
      goldie_wilson: {
        name: 'Goldie Wilson',
        examine: 'A young man sweeping the floor at Lou\'s Cafe. He has big dreams and bigger ambition. Someday, he\'ll be mayor.',
        dialogue: function () {
          return y('"I\'m gonna make something of myself. I\'m going to clean up this town, and I\'m going to be mayor! Mayor Goldie Wilson!"');
        }
      },
      marvin_berry: {
        name: 'Marvin Berry',
        examine: 'Lead singer and guitarist of the Starlighters. Currently nursing a hurt hand from the scuffle with Biff\'s goons.',
        dialogue: function () {
          if (G.gameFlags.playedGuitar) return y('"Man, that was something else! You gotta tell me — where did you learn to play like that?"');
          return y('"Hey man, my hand is all messed up. Think you can fill in on guitar? We need someone who can play."');
        }
      },
      mad_dog_tannen: {
        name: 'Buford "Mad Dog" Tannen',
        examine: 'Biff\'s great-grandfather. Same face under a filthy cowboy hat. Except this one carries a real gun and has a body count.',
        dialogue: function () {
          if (G.gameFlags.showdownWon) return dim('Mad Dog is unconscious in a manure cart. The sheriff is hauling him to jail.');
          return r('"I hate manure. And I hate you, blacksmith\'s runt. I\'ll give you till sunup to get out of town, or it\'s you I\'m plugging."');
        }
      },
      clara_clayton: {
        name: 'Clara Clayton',
        examine: 'The Hill Valley schoolteacher. Intelligent, strong-willed, and deeply in love with Doc. She\'s not from this era either — not in spirit, anyway.',
        dialogue: function () {
          return y('"Your friend Emmett is the most remarkable man I\'ve ever met. His mind is like nothing I\'ve ever encountered. He showed me the stars through his telescope and... I could listen to him talk about science forever."');
        }
      },
      seamus_mcfly: {
        name: 'Seamus McFly',
        examine: 'Your great-great-grandfather. An Irish immigrant farmer. He looks exactly like you, but with a bushy red beard.',
        dialogue: function () {
          return y('"Lad, I know what it means to have someone call ye a coward. It\'s tempting to prove \'em wrong. But a real man knows when to walk away. My brother Martin was called a coward once. He didn\'t walk away. They buried him on Boot Hill."');
        }
      },
      maggie_mcfly: {
        name: 'Maggie McFly',
        examine: 'Seamus\'s wife. A strong Irish woman who keeps the farm and family together.',
        dialogue: function () {
          return y('"Would ye have some stew, Mr. Eastwood? Ye look like ye haven\'t eaten in a hundred years."');
        }
      },
      chester_bartender: {
        name: 'Chester the Bartender',
        examine: 'Handlebar mustache, white apron, seen-it-all eyes. He serves whiskey and keeps his opinions to himself.',
        dialogue: function () {
          return y('"What\'ll it be, stranger?" He polishes a glass. "And we don\'t serve none of that \'Pepsi Free\' nonsense here."');
        }
      },
      marshal_strickland: {
        name: 'Marshal Strickland',
        examine: 'The town marshal. Badge, rifle, and the same humorless Strickland family demeanor. Different century, same attitude.',
        dialogue: function () {
          return r('"I\'ve got my eye on you, stranger. I don\'t like troublemakers in my town. Are you a slacker?"');
        }
      },
      needles: {
        name: 'Needles',
        examine: 'Douglas Needles. Smug, reckless, always looking for a race. He\'s the kind of guy who peaks in high school.',
        dialogue: function () {
          return r('"What\'s the matter, McFly? Chicken?"');
        }
      }
    },

    // ═══════════════════════════════════════════════════════════
    //  COMMANDS
    // ═══════════════════════════════════════════════════════════
    commands: {
      look: function (target) {
        if (!target) return G.describeRoom();
        return G.examineItem(target);
      },
      l: function (target) { return this.look(target); },
      examine: function (target) { return G.examineItem(target); },
      ex: function (target) { return G.examineItem(target); },
      go: function (dir) {
        if (!dir) return r('Go where?');
        return G.move(dir.toLowerCase());
      },
      north: function () { return G.move('north'); },
      n: function () { return G.move('north'); },
      south: function () { return G.move('south'); },
      s: function () { return G.move('south'); },
      east: function () { return G.move('east'); },
      e: function () { return G.move('east'); },
      west: function () { return G.move('west'); },
      w: function () { return G.move('west'); },
      take: function () {
        var item = [].slice.call(arguments).join(' ');
        return G.takeItem(item.toLowerCase());
      },
      get: function () {
        var item = [].slice.call(arguments).join(' ');
        return G.takeItem(item.toLowerCase());
      },
      use: function () {
        var item = [].slice.call(arguments).join(' ');
        return G.useItem(item.toLowerCase());
      },
      drop: function () { return dim('You don\'t want to leave anything behind. You might need it later.'); },
      inventory: function () { return G.showInventory(); },
      i: function () { return G.showInventory(); },
      talk: function () {
        var name = [].slice.call(arguments).join(' ');
        return G.talkTo(name);
      },
      help: function () { return G.showHelp(); },
      hint: function () { return G.getHint(); },
      save: function () { return G.save(); },
      load: function () { return G.load(); },
      chapter: function () { return G.showChapter(); },

      // ── Special Actions ──
      drive: function () {
        if (G.currentRoom === 'twin_pines_mall' && G.gameFlags.libyansAttack) {
          G.currentRoom = 'peabody_barn';
          return y('You slam the DeLorean into gear and floor it across the parking lot. The Libyans\' van is right behind you. The speedometer climbs: 70... 75... 80... 85...\n\n') +
            r('Lightning cascades across the body of the car. The flux capacitor flares. 88mph.\n\n') +
            g('FLASH!') + '\n\n' +
            dim('November 5, 1955.') + '\n\n' + G.describeRoom();
        }
        if (G.currentRoom === 'clock_tower_street' && G.gameFlags.lightningReady) {
          G.currentRoom = 'lone_pine_mall';
          G.gameFlags.backTo1985 = true;
          return y('You gun the engine. The DeLorean roars down the street toward the wire. The clock ticks toward 10:04. Doc is on the tower, desperately reconnecting the cable that came loose.\n\n') +
            r('70... 80... 85... 87... The tree branch falls on the wire! Doc slides down the rope, reconnects it just in time!\n\n88 MPH!\n\n') +
            g('CRACK! Lightning hits the clock tower. 1.21 gigawatts surge down the wire. The flux capacitor ignites. Time breaks open.\n\nFLASH!') + '\n\n' +
            dim('October 26, 1985. 1:24 AM.') + '\n\n' + G.describeRoom();
        }
        if (G.currentRoom === 'lyon_estates_1985b' && G.gameFlags.docReturns) {
          G.currentRoom = 'skyway_2015';
          return y('The DeLorean lifts off the ground, retracts its wheels, and rockets into the sky. The roads vanish beneath you. The speedometer hits 88 and the sky turns to fire.\n\n') +
            g('FLASH!') + '\n\n' +
            dim('October 21, 2015.') + '\n\n' + G.describeRoom();
        }
        if (G.currentRoom === 'biff_rooftop' && G.gameFlags.learnedAboutAlmanac) {
          G.currentRoom = 'town_square_1955b';
          return y('Doc brings the DeLorean in low. You jump in. Time circuits set: November 12, 1955.\n\n') +
            g('FLASH!') + '\n\n' +
            dim('November 12, 1955. Again.') + '\n\n' + G.describeRoom();
        }
        if (G.currentRoom === 'delgado_mine_1955' && G.gameFlags.foundDeLoreanInMine) {
          G.currentRoom = 'desert_1885';
          return y('The repaired DeLorean fires up. Time circuits set: September 2, 1885. 1955 Doc waves goodbye.\n\n"Vaya con Dios, Marty."\n\n') +
            g('FLASH!') + '\n\n' +
            dim('September 2, 1885.') + '\n\n' + G.describeRoom();
        }
        if (G.currentRoom === 'train_tracks' && G.gameFlags.trainPlanReady && G.gameFlags.showdownWon) {
          G.gameFlags.trainSequenceDone = true;
          G.gameFlags.docStayedWithClara = true;
          G.currentRoom = 'eastwood_ravine';
          return y('The locomotive pushes the DeLorean down the tracks. The speedometer climbs.\n\n') +
            g('Green log ignites! 50mph...') + '\n' +
            y('Yellow log ignites! 70mph...') + '\n' +
            r('RED LOG! 80... 85... 87...') + '\n\n' +
            y('Clara appears on the locomotive! She\'s come to stop Doc from leaving. Doc climbs out onto the engine to reach her.\n\n"CLARA! TAKE MY HAND!"') + '\n\n' +
            r('The bridge is RIGHT THERE. 88 MPH!') + '\n\n' +
            g('FLASH!') + '\n\n' +
            dim('Doc and Clara leap clear as the locomotive plunges into the ravine. You\'re in the time stream. The flux capacitor blazes.\n\nOctober 27, 1985.') + '\n\n' + G.describeRoom();
        }
        return dim('There\'s nothing to drive right now.');
      },

      play: function () {
        var what = [].slice.call(arguments).join(' ').toLowerCase();
        if (what.indexOf('guitar') !== -1) {
          if (G.currentRoom === 'dance_stage' && G.gameFlags.georgeKissedLorraine && !G.gameFlags.playedGuitar) {
            G.gameFlags.playedGuitar = true;
            G.advanceChapter(8);
            return y('You strap on the guitar, count the band in, and play an incredible set. You start with something the crowd knows, something smooth and danceable.\n\nThen you get carried away. You go full rock and roll — windmilling, duck-walking, playing behind your head. The crowd stares in shock.\n\n') +
              dim('"I guess you guys aren\'t ready for that yet. But your kids are gonna love it."\n\nTime to get to the clock tower! Go west to the dance floor, then south to head to the clock tower.');
          }
          if (G.hasItem('amplifier_guitar')) {
            return dim('You strum a few chords. Sounds great, but this isn\'t really the time.');
          }
          return dim('You don\'t have a guitar handy.');
        }
        return dim('Play what?');
      },

      skate: function () {
        if (G.hasItem('hoverboard')) {
          if (G.currentRoom === 'biff_car_1955b') {
            G.currentRoom = 'tunnel_1955b';
            return y('You hop on the hoverboard and grab onto the bumper of Biff\'s car!') + '\n\n' + G.describeRoom();
          }
          return dim('The hoverboard hums to life. Where do you want to go?');
        }
        if (G.hasItem('skateboard')) {
          return dim('You flip the skateboard down and ride. The familiar rumble of urethane on asphalt.');
        }
        return dim('You don\'t have anything to ride.');
      },

      refuse: function () {
        if (G.currentRoom === 'cafe_80s' && !G.gameFlags.griffDefeated) {
          G.currentRoom = 'hoverboard_plaza';
          return y('"No, Griff. The answer is no."\n\n') +
            r('Griff\'s cybernetic eye twitches. "What did you say? CHICKEN?!"\n\nHe lunges at you. You dodge and bolt out the door toward the square.') + '\n\n' + G.describeRoom();
        }
        if (G.currentRoom === 'intersection_1985c' && !G.gameFlags.didntRaceNeedles) {
          G.gameFlags.didntRaceNeedles = true;
          return y('"No thanks, Needles. I think I\'ll pass."\n\nNeedles scoffs. "Chicken!" He peels out alone.\n\nA Rolls-Royce runs the red light from the cross street. It would have hit you.') + '\n\n' + G.describeRoom();
        }
        return dim('There\'s nothing to refuse right now.');
      },

      no: function () { return G.commands.refuse.apply(this, arguments); },

      race: function () {
        if (G.currentRoom === 'intersection_1985c' && !G.gameFlags.didntRaceNeedles) {
          return G.die(
            'You raced Needles. A Rolls-Royce ran the red light. The collision shattered your hand. Your music career is over. Your future is ruined.',
            'What are you, chicken?'
          );
        }
        return dim('There\'s nobody to race.');
      },

      // ── Story Triggers ──
      convince: function () {
        if (G.currentRoom === 'docs_mansion_1955' && !G.gameFlags.convincedDoc && G.hasItem('clock_tower_flyer')) {
          G.gameFlags.convincedDoc = true;
          G.advanceChapter(6);
          return y('You show Doc the flyer. He reads the date — November 12, 1955. Lightning strikes the clock tower. 1.21 gigawatts.\n\n') +
            c('"This is it! This is the answer! It says here that a bolt of lightning will strike the clock tower at precisely 10:04 PM next Saturday night! If we could somehow harness this lightning — channel it into the flux capacitor — it just might work!"') + '\n\n' +
            g('Doc believes you! He\'s going to help you get home.') + '\n\n' +
            dim('Go north to Doc\'s lab to help with the plan.');
        }
        return dim('Convince who of what?');
      },

      show: function () {
        var what = [].slice.call(arguments).join(' ').toLowerCase();
        if (what.indexOf('flyer') !== -1 || what.indexOf('clock') !== -1) {
          return G.commands.convince();
        }
        return dim('Show what to whom?');
      },

      ask: function () {
        var what = [].slice.call(arguments).join(' ').toLowerCase();
        if (what.indexOf('george') !== -1 || what.indexOf('lorraine') !== -1 || what.indexOf('dance') !== -1) {
          if (G.currentRoom === 'lous_cafe' && G.gameFlags.metYoungGeorge && !G.gameFlags.georgeAskedLorraine) {
            G.gameFlags.georgeAskedLorraine = true;
            G.advanceChapter(7);
            return y('You convince George that he needs to ask Lorraine to the Enchantment Under the Sea dance. It takes a LOT of convincing.\n\n') +
              c('"But what if she says no? I don\'t think I can take that kind of rejection."') + '\n' +
              y('"George, you\'re never gonna find out if you don\'t ask. Destiny is what you make of it."') + '\n\n' +
              g('George agrees to go to the dance.') + '\n\n' +
              dim('Head south to the school when the dance starts.');
          }
        }
        return dim('Ask who about what?');
      },

      kiss: function () {
        if (G.currentRoom === 'enchantment_interior' && G.gameFlags.atTheDance && !G.gameFlags.georgeKissedLorraine) {
          G.gameFlags.georgeKissedLorraine = true;
          return y('You talk to George. Encourage him. Push him toward the dance floor. He takes Lorraine\'s hand. The band plays softly. They dance, slowly.\n\nAnd then — George McFly leans in and kisses Lorraine Baines.\n\n') +
            g('Your hand solidifies. You look at the photo — everyone is back. Sharp and clear. You exist.\n\nYour parents will fall in love. Your family will be born. Time is healing.') + '\n\n' +
            dim('The band needs a guitar player. Head east to the stage.');
        }
        return dim('This isn\'t really the time for that.');
      },

      showdown: function () {
        if (G.currentRoom === 'festival_grounds' && G.gameFlags.trainPlanReady && !G.gameFlags.showdownWon) {
          G.gameFlags.showdownWon = true;
          G.advanceChapter(21);
          return r('Mad Dog Tannen stands in the middle of the street. "Draw, runt!"\n\n') +
            y('You step out to face him. He fires. You dodge behind a door. The bullet hits metal — a stove door under your poncho, placed there on purpose. You fall.\n\n') +
            dim('Mad Dog walks up, gloating. "Never liked that name anyway."\n\n') +
            g('You stand up. The bullet is in the metal plate. You\'re alive. In one motion, you punch Mad Dog square in the jaw. He flies backwards into a manure cart.\n\n') +
            y('The Tannens and manure. A family tradition.') + '\n\n' +
            dim('The sheriff arrests Mad Dog. Doc\'s tombstone will never exist. History is changed.\n\nThe train is ready. Go to the train tracks to begin the final time travel.');
        }
        return dim('Nobody to fight right now.');
      },

      fight: function () { return G.commands.showdown.apply(this, arguments); },

      // ── Easter Eggs ──
      great: function () {
        var args = [].slice.call(arguments).join(' ').toLowerCase();
        if (args === 'scott' || args === 'scott!') {
          var responses = [
            c('"Great Scott!" Doc would approve.'),
            c('"This is heavy."'),
            c('"1.21 GIGAWATTS?!"'),
            c('"If my calculations are correct..."'),
            c('"Great Scott! The temporal junction is overloading!"')
          ];
          return responses[Math.floor(Math.random() * responses.length)];
        }
        return dim('Great what?');
      },
      heavy: function () {
        return c('"There\'s that word again — heavy. Why are things so heavy in the future? Is there a problem with the Earth\'s gravitational pull?"');
      },
      chicken: function () {
        if (G.chapter >= 17) {
          return y('You flinch at the word. Then you remember what Seamus said about his brother Martin. Real courage is knowing when to walk away.');
        }
        return r('"Nobody... calls me... CHICKEN."');
      },
      mcfly: function () {
        var eraResponses = {
          1: r('"Hey McFly!" — Biff\'s voice echoes in your head.'),
          5: y('"Hey, you! McFly!" — Young Biff, same as always.'),
          13: r('"Hey McFly! Your shoe\'s untied!" WHAM. — Griff, just like his grandpa.'),
          17: r('"McFly. Or should I say... Eastwood." — Mad Dog squints.'),
          22: dim('The name McFly carries weight in Hill Valley. Across every era.')
        };
        var era = G.chapter <= 3 ? 1 : G.chapter <= 9 ? 5 : G.chapter <= 12 ? 13 : G.chapter <= 16 ? 5 : G.chapter <= 21 ? 17 : 22;
        return eraResponses[era] || dim('"McFly."');
      },
      roads: function () {
        return c('"Roads? Where we\'re going, we don\'t need roads."');
      },
      flux: function () {
        var args = [].slice.call(arguments).join(' ').toLowerCase();
        if (args.indexOf('capacitor') !== -1 || args === '') {
          if (G.currentRoom === 'docs_mansion_1955' && !G.gameFlags.convincedDoc) {
            G.gameFlags.convincedDoc = true;
            G.advanceChapter(6);
            return c('"The flux capacitor! That\'s what makes time travel possible! How do you know about the flux capacitor?! I haven\'t told anyone!"') + '\n\n' +
              g('Doc believes you now. He knows you\'re from the future.') + '\n\n' +
              dim('Go north to Doc\'s lab to help plan your return.');
          }
          return c('"The flux capacitor — it\'s what makes time travel possible. It requires 1.21 gigawatts of electrical power."');
        }
        return dim('Flux what?');
      },
      gigawatts: function () { return c('"1.21 gigawatts! 1.21 GIGAWATTS! Great Scott!"'); },
      jigawatts: function () { return c('"1.21 jigawatts! ...however you pronounce it."'); },
      manifesto: function () {
        return y('"This is our world now. The world of the electron and the switch. We exist without nationality, without religious bias."') + '\n' + dim('Wait, wrong movie.');
      },
      tab: function () { return y('"I can\'t give you a tab unless you order something."'); },
      pepsi: function () {
        var args = [].slice.call(arguments).join(' ').toLowerCase();
        if (args === 'free') return y('"If you want a Pepsi, pal, you\'re gonna pay for it."');
        return dim('Pepsi. The choice of a new generation. Or an old one, depending on your era.');
      },

      // ── Continue / Restart (death recovery) ──
      continue: function () {
        if (G.gameFlags.dead) {
          var msg = G.restoreCheckpoint();
          return g('Restored from checkpoint.') + '\n\n' + msg + G.describeRoom();
        }
        return dim('Nothing to continue from.');
      },
      restart: function () {
        return G.start();
      },

      exit: function () { return '__EXIT__'; },
      quit: function () { return '__EXIT__'; },
      clear: function () { return '__CLEAR__'; }
    }
  };

  return G;
})();
