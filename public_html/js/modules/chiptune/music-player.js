/*
  Copyright 2020 David Whiting
  This work is licensed under a Creative Commons Attribution 4.0 International License
  https://creativecommons.org/licenses/by/4.0/
  
  Simplified music player for game screen background music
*/

import {choose, rndInt, rnd, seedRNG} from './utils.js';
import Audio from './audio.js';
import * as music from './theory.js';
import * as Generators from './generators.js';

const PatternSize = 64;

const progressions = [
    [1,1,1,1,6,6,6,6,4,4,4,4,3,3,5,5],
    [1,1,1,1,6,6,6,6,1,1,1,1,6,6,6,6],
    [4,4,4,4,5,5,5,5,1,1,1,1,1,1,3,3],
    [1,1,6,6,4,4,5,5,1,1,6,6,3,3,5,5],
    [5,5,4,4,1,1,1,1,5,5,6,6,1,1,1,1],
    [6,6,6,6,5,5,5,5,4,4,4,4,5,5,5,5],
    [1,1,1,1,3,3,3,3,4,4,4,4,5,5,5,5],
    [6,6,6,6,4,4,4,4,1,1,1,1,1,1,5,5],
    [1,1,1,1,1,1,1,1,4,4,4,4,4,4,4,4]
];

function hex(v) { 
    return Math.floor(v).toString(16).toUpperCase().padStart(2,'0'); 
}

function createSeedCode() {
    return hex(rndInt(255)) + hex(rndInt(255)) + hex(rndInt(255)) + hex(rndInt(255));
}

function createInitialState(seed = null) {
    const seedString = seed || "" + Math.random();
    seedRNG(seedString);
    return {
        key: rndInt(12),
        scale: music.scales.minor,
        progression: progressions[0],
        bpm: 112,
        seedCode: createSeedCode(),
        songIndex: 0
    };
}

function mutateState(state) {
    state.songIndex++;
    if (state.songIndex % 8 === 0) {
        state.bpm = Math.floor(rnd() * 80) + 100;
    }
    if (state.songIndex % 4 === 0) {
        [state.key, state.scale] = music.modulate(state.key, state.scale);
    }
    if (state.songIndex % 2 === 0) {
        state.progression = choose(progressions);
    }
    state.seedCode = hex(rndInt(255)) + hex(rndInt(255)) + hex(rndInt(255)) + hex(rndInt(255));
    seedRNG(state.seedCode);
}

function bpmClock() {
    let intervalHandle = {
        bpmClock: 0
    };
    let fN = 0;
    function set(bpm, frameFunction) {
        window.clearInterval(intervalHandle.bpmClock);
        intervalHandle.bpmClock = window.setInterval(() => frameFunction(fN++), (60000 / bpm) / 4);
    }
    function stop() {
        window.clearInterval(intervalHandle.bpmClock);
    }
    return {
        set,
        stop
    }
}

class ChiptunePlayer {
    constructor() {
        this.ctx = null;
        this.audio = null;
        this.synths = null;
        this.clock = null;
        this.state = null;
        this.patterns = null;
        this.frameFunction = null;
        this.isPlaying = false;
    }

    async start(seed = null) {
        if (this.isPlaying) {
            return; // Already playing
        }

        try {
            // Create AudioContext
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume context if suspended (required for autoplay policies)
            if (this.ctx.state === 'suspended') {
                await this.ctx.resume();
            }

            this.audio = Audio(this.ctx);
            this.clock = bpmClock();
            this.state = createInitialState(seed);

            this.synths = [
                this.audio.SquareSynth(),
                this.audio.SquareSynth(-0.5),
                this.audio.SquareSynth(),
                this.audio.SquareSynth(0.5),
                this.audio.DrumSynth()
            ];

            const newPatterns = () => {
                seedRNG(this.state.seedCode);
                this.patterns = [
                    choose([Generators.bass, Generators.bass2, Generators.emptyNote])(this.state),
                    rnd() < 0.7 ? Generators.arp(this.state) : Generators.emptyNote(),
                    rnd() < 0.7 ? Generators.melody1(this.state) : Generators.emptyNote(),
                    choose([Generators.emptyNote, Generators.arp, Generators.melody1])(this.state),
                    rnd() < 0.8 ? Generators.drum() : Generators.emptyDrum(),
                ];
            };

            // Create initial patterns
            newPatterns();

            this.frameFunction = (f) => {
                const positionInPattern = f % PatternSize;
                if (f % 128 === 0 && f !== 0) {
                    mutateState(this.state);
                    newPatterns();
                    this.clock.set(this.state.bpm, this.frameFunction);
                }

                // Play notes
                if (this.synths && this.patterns) {
                    this.synths[0].play(this.patterns[0][positionInPattern]);
                    this.synths[1].play(this.patterns[1][positionInPattern]);
                    this.synths[2].play(this.patterns[2][positionInPattern]);
                    this.synths[3].play(this.patterns[3][positionInPattern]);
                    this.synths[4].play(this.patterns[4][positionInPattern]);
                }
            };

            this.clock.set(this.state.bpm, this.frameFunction);
            this.isPlaying = true;
        } catch (error) {
            console.error('Error starting chiptune player:', error);
            throw error;
        }
    }

    stop() {
        if (!this.isPlaying) {
            return;
        }

        if (this.clock) {
            this.clock.stop();
        }

        if (this.ctx && this.ctx.state !== 'closed') {
            this.ctx.close().catch(err => console.error('Error closing audio context:', err));
        }

        this.ctx = null;
        this.audio = null;
        this.synths = null;
        this.clock = null;
        this.state = null;
        this.patterns = null;
        this.frameFunction = null;
        this.isPlaying = false;
    }
}

export default ChiptunePlayer;

