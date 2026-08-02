/* ═══════════════════════════════════════════════════════════════
   AUDIO — Web Audio API music & sound effects
   Synthesized ambient piano, birthday melody, and SFX
   ═══════════════════════════════════════════════════════════════ */
window.Birthday = window.Birthday || {};

Birthday.Audio = (function () {
    'use strict';

    var ctx = null;
    var masterGain, musicGain, sfxGain;
    var isPlaying = false;
    var isMuted = false;
    var melodyTimeout = null;
    var currentPhase = 'ambient'; // ambient | emotional | climax

    /* ── Note frequency map ── */
    var NOTES = {
        C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
        C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
    };

    /* ── Ensure AudioContext exists ── */
    function ensureContext() {
        if (!ctx) {
            var AC = window.AudioContext || window.webkitAudioContext;
            ctx = new AC();

            masterGain = ctx.createGain();
            musicGain = ctx.createGain();
            sfxGain = ctx.createGain();

            // Add reverb-like effect with delay
            var delay = ctx.createDelay(0.5);
            var delayGain = ctx.createGain();
            delay.delayTime.value = 0.3;
            delayGain.gain.value = 0.15;

            musicGain.connect(delay);
            delay.connect(delayGain);
            delayGain.connect(masterGain);
            musicGain.connect(masterGain);
            sfxGain.connect(masterGain);
            masterGain.connect(ctx.destination);

            masterGain.gain.value = 0.25;
            musicGain.gain.value = 0.4;
            sfxGain.gain.value = 0.5;
        }
        if (ctx.state === 'suspended') ctx.resume();
    }

    /* ── Play a single note with ADSR envelope ── */
    function playNote(freq, duration, startTime, opts) {
        opts = opts || {};
        var type = opts.type || 'sine';
        var gainNode = opts.gain || musicGain;
        var volume = opts.volume || 0.15;
        var attack = opts.attack || 0.08;
        var release = Math.min(opts.release || duration * 0.4, duration * 0.8);

        var osc = ctx.createOscillator();
        var env = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);

        // ADSR envelope
        env.gain.setValueAtTime(0, startTime);
        env.gain.linearRampToValueAtTime(volume, startTime + attack);
        env.gain.setValueAtTime(volume, startTime + duration - release);
        env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(env);
        env.connect(gainNode);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);

        return osc;
    }

    /* ── Play an ambient chord (pad sound) ── */
    function playPadChord(frequencies, duration, startTime) {
        frequencies.forEach(function (freq) {
            // Main sine wave
            playNote(freq, duration, startTime, {
                type: 'sine', volume: 0.08, attack: 0.8, release: duration * 0.5
            });
            // Subtle octave doubling
            playNote(freq * 2, duration, startTime, {
                type: 'sine', volume: 0.03, attack: 1.2, release: duration * 0.6
            });
            // Very subtle triangle for warmth
            playNote(freq, duration, startTime, {
                type: 'triangle', volume: 0.02, attack: 1.0, release: duration * 0.4
            });
        });
    }

    /* ── Play a melody note (piano-like) ── */
    function playMelodyNote(freq, duration, startTime) {
        // Fundamental
        playNote(freq, duration, startTime, {
            type: 'sine', volume: 0.12, attack: 0.02, release: duration * 0.6
        });
        // 2nd harmonic for brightness
        playNote(freq * 2, duration * 0.5, startTime, {
            type: 'sine', volume: 0.04, attack: 0.01, release: duration * 0.3
        });
        // 3rd harmonic for character
        playNote(freq * 3, duration * 0.3, startTime, {
            type: 'sine', volume: 0.015, attack: 0.01, release: duration * 0.2
        });
    }

    /* ── Ambient chord progression loop ── */
    function playAmbientLoop() {
        if (isMuted || !ctx) return;

        var now = ctx.currentTime + 0.1;
        var chordDur = 5; // seconds per chord

        // Dreamy emotional chord progression
        var progressions = {
            ambient: [
                [NOTES.A3, NOTES.C4, NOTES.E4],       // Am
                [NOTES.F3, NOTES.A3, NOTES.C4],       // F
                [NOTES.C4, NOTES.E4, NOTES.G4],       // C
                [NOTES.G3, NOTES.B3, NOTES.D4],       // G
            ],
            emotional: [
                [NOTES.A3, NOTES.C4, NOTES.E4],       // Am
                [NOTES.F3, NOTES.A3, NOTES.C4, NOTES.E4], // Fmaj7
                [NOTES.D3, NOTES.F3, NOTES.A3],       // Dm
                [NOTES.E3, NOTES.G3, NOTES.B3],       // Em
            ],
            climax: [
                [NOTES.C4, NOTES.E4, NOTES.G4, NOTES.B4], // Cmaj7
                [NOTES.A3, NOTES.C4, NOTES.E4, NOTES.A4], // Am
                [NOTES.F3, NOTES.A3, NOTES.C4, NOTES.F4], // F
                [NOTES.G3, NOTES.B3, NOTES.D4, NOTES.G4], // G
            ]
        };

        var chords = progressions[currentPhase] || progressions.ambient;
        var time = now;

        // Play a simple arpeggio melody over the chords
        chords.forEach(function (chord, ci) {
            playPadChord(chord, chordDur, time);

            // Add gentle arpeggio notes
            var melodyNotes = [chord[chord.length - 1] * 2]; // top note octave up
            if (chord.length > 2) melodyNotes.push(chord[1] * 2);

            melodyNotes.forEach(function (mNote, mi) {
                var noteTime = time + 1 + mi * 1.2;
                if (noteTime < time + chordDur - 1) {
                    playMelodyNote(mNote, 1.5, noteTime);
                }
            });

            time += chordDur;
        });

        var totalDuration = chordDur * chords.length;

        // Schedule next loop
        melodyTimeout = setTimeout(function () {
            playAmbientLoop();
        }, (totalDuration - 0.5) * 1000);

        isPlaying = true;
    }

    /* ── Sound Effects ── */
    function playSFX(type) {
        ensureContext();
        var now = ctx.currentTime;

        switch (type) {
            case 'sparkle':
                var sparkleFreq = 1200 + Math.random() * 1200;
                playNote(sparkleFreq, 0.4, now, { gain: sfxGain, volume: 0.08, attack: 0.01 });
                playNote(sparkleFreq * 1.5, 0.3, now + 0.05, { gain: sfxGain, volume: 0.04, attack: 0.01 });
                break;

            case 'heartbeat':
                playNote(55, 0.12, now, { type: 'sine', gain: sfxGain, volume: 0.15, attack: 0.01 });
                playNote(45, 0.12, now + 0.22, { type: 'sine', gain: sfxGain, volume: 0.10, attack: 0.01 });
                break;

            case 'whoosh':
                var wosc = ctx.createOscillator();
                var wgain = ctx.createGain();
                wosc.type = 'sawtooth';
                wosc.frequency.setValueAtTime(300, now);
                wosc.frequency.exponentialRampToValueAtTime(50, now + 0.4);
                wgain.gain.setValueAtTime(0.06, now);
                wgain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                wosc.connect(wgain);
                wgain.connect(sfxGain);
                wosc.start(now);
                wosc.stop(now + 0.5);
                break;

            case 'pop':
                playNote(900, 0.08, now, { type: 'sine', gain: sfxGain, volume: 0.12, attack: 0.005 });
                playNote(1400, 0.06, now + 0.03, { type: 'sine', gain: sfxGain, volume: 0.06, attack: 0.005 });
                break;

            case 'chime':
                [NOTES.C5, NOTES.E5, NOTES.G5].forEach(function (f, i) {
                    playNote(f, 1.0, now + i * 0.12, { gain: sfxGain, volume: 0.06, attack: 0.01 });
                });
                break;

            case 'firework':
                for (var i = 0; i < 6; i++) {
                    playNote(
                        300 + Math.random() * 1200,
                        0.15 + Math.random() * 0.15,
                        now + Math.random() * 0.3,
                        { type: 'sawtooth', gain: sfxGain, volume: 0.04, attack: 0.005 }
                    );
                }
                break;

            case 'blowout':
                // Breath-like noise for candle blowout
                var bufferSize = ctx.sampleRate * 0.5;
                var buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                var data = buffer.getChannelData(0);
                for (var j = 0; j < bufferSize; j++) {
                    data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (ctx.sampleRate * 0.1));
                }
                var noise = ctx.createBufferSource();
                var noiseGain = ctx.createGain();
                noise.buffer = buffer;
                noiseGain.gain.setValueAtTime(0.08, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                noise.connect(noiseGain);
                noiseGain.connect(sfxGain);
                noise.start(now);
                break;

            case 'paper':
                // Paper rustle
                var pBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
                var pData = pBuf.getChannelData(0);
                for (var k = 0; k < pData.length; k++) {
                    pData[k] = (Math.random() * 2 - 1) * 0.3 * Math.sin(k / (ctx.sampleRate * 0.05));
                }
                var pSrc = ctx.createBufferSource();
                var pGain = ctx.createGain();
                pSrc.buffer = pBuf;
                pGain.gain.setValueAtTime(0.06, now);
                pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                pSrc.connect(pGain);
                pGain.connect(sfxGain);
                pSrc.start(now);
                break;

            case 'click':
                playNote(600, 0.05, now, { type: 'square', gain: sfxGain, volume: 0.03, attack: 0.002 });
                break;
        }
    }

    /* ── Public API ── */
    return {
        init: function () { /* Lazy init — context created on first user interaction */ },

        startMusic: function () {
            ensureContext();
            if (!isPlaying && !isMuted) {
                playAmbientLoop();
            }
        },

        stopMusic: function () {
            isPlaying = false;
            clearTimeout(melodyTimeout);
        },

        setPhase: function (phase) {
            currentPhase = phase; // Changes take effect on next loop iteration
        },

        toggleMute: function () {
            ensureContext();
            isMuted = !isMuted;
            if (isMuted) {
                masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
                clearTimeout(melodyTimeout);
                isPlaying = false;
            } else {
                masterGain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.5);
                playAmbientLoop();
            }
            return !isMuted; // returns true if now playing
        },

        playSFX: playSFX,

        get isMuted() { return isMuted; },
        get isPlaying() { return isPlaying; }
    };
})();
