// Simple Web Audio API Synth for Retro Sound Effects
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const masterGain = audioCtx.createGain();
masterGain.gain.value = 0.7;
masterGain.connect(audioCtx.destination);

const SoundFX = {
    setVolume: function(value) {
        const safeValue = Math.max(0, Math.min(1, value));
        masterGain.gain.setValueAtTime(safeValue, audioCtx.currentTime);
    },

    playTone: function(freq, type, duration, vol=0.1) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

        osc.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    },

    jump: function() {
        if (audioCtx.state === 'suspended') return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
        
        osc.connect(gainNode);
        gainNode.connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    },

    coin: function() {
        if (audioCtx.state === 'suspended') return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, audioCtx.currentTime); // B5
        osc.frequency.setValueAtTime(1318.51, audioCtx.currentTime + 0.05); // E6
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1 + 0.3); // Let ring
        
        osc.connect(gainNode);
        gainNode.connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
    },

    hit: function() {
        if (audioCtx.state === 'suspended') return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.2);
        
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);
        
        osc.connect(gainNode);
        gainNode.connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
    },

    stomp: function() {
        if (audioCtx.state === 'suspended') return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
        
        osc.connect(gainNode);
        gainNode.connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    },

    punch: function() {
        if (audioCtx.state === 'suspended') return;

        const time = audioCtx.currentTime;
        const bodyOsc = audioCtx.createOscillator();
        const bodyGain = audioCtx.createGain();
        bodyOsc.type = 'square';
        bodyOsc.frequency.setValueAtTime(190, time);
        bodyOsc.frequency.exponentialRampToValueAtTime(82, time + 0.08);
        bodyGain.gain.setValueAtTime(0.14, time);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
        bodyOsc.connect(bodyGain);
        bodyGain.connect(masterGain);
        bodyOsc.start(time);
        bodyOsc.stop(time + 0.08);

        const clickOsc = audioCtx.createOscillator();
        const clickGain = audioCtx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(920, time);
        clickOsc.frequency.exponentialRampToValueAtTime(280, time + 0.045);
        clickGain.gain.setValueAtTime(0.05, time);
        clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
        clickOsc.connect(clickGain);
        clickGain.connect(masterGain);
        clickOsc.start(time);
        clickOsc.stop(time + 0.045);
    },

    powerup: function() {
        if (audioCtx.state === 'suspended') return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.1);
        osc.frequency.linearRampToValueAtTime(1200, audioCtx.currentTime + 0.2);
        osc.frequency.linearRampToValueAtTime(1600, audioCtx.currentTime + 0.4);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
        
        osc.connect(gainNode);
        gainNode.connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
    },

    powerdown: function() {
        if (audioCtx.state === 'suspended') return;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(200, audioCtx.currentTime + 0.4);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4);
        
        osc.connect(gainNode);
        gainNode.connect(masterGain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
    },

    chords: [
        ['C4','E4','G4'], 
        ['A3','C4','E4'], 
        ['F3','A3','C4'], 
        ['G3','B3','D4'], 
        ['C4','E4','G4'], 
        ['E4','G4','B4'], 
        ['F4','A4','C5'], 
        ['G4','B4','D5']
    ],
    
    melody: [
        'C5', null, 'E5', 'G5', 'C6', null, 'G5', 'E5',
        'A5', null, 'E5', 'C5', 'A4', null, 'C5', 'E5',
        'F5', null, 'C5', 'A4', 'F4', null, 'A4', 'C5',
        'G5', null, 'D5', 'B4', 'G4', null, 'B4', 'D5',
        
        'C6', 'G5', 'E5', 'C5', 'G5', 'E5', 'C5', 'G4',
        'B5', 'G5', 'E5', 'B4', 'G5', 'E5', 'B4', 'G4',
        'C6', 'A5', 'F5', 'C5', 'A5', 'F5', 'C5', 'A4',
        'D6', 'B5', 'G5', 'D5', 'B5', 'G5', 'D5', 'B4'
    ],
    bgmStep: 0,
    isPlayingBGM: false,

    startBGM: function() {
        if (this.isPlayingBGM) return;
        this.isPlayingBGM = true;
        this.scheduleNextNote(audioCtx.currentTime + 0.1);
    },

    stopBGM: function() {
        this.isPlayingBGM = false;
    },

    scheduleNextNote: function(time) {
        if (!this.isPlayingBGM) return;
        
        const notes = {
            C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
            C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
            C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
            C6: 1046.50, D6: 1174.66
        };

        let totalSteps = this.melody.length;
        let step = this.bgmStep % totalSteps;
        let bar = Math.floor(step / 8);
        
        // Melody (Lead Synth)
        let mNote = this.melody[step];
        if (mNote) {
            let osc = audioCtx.createOscillator();
            let gain = audioCtx.createGain();
            osc.type = 'square';
            osc.frequency.value = notes[mNote];
            gain.gain.setValueAtTime(0.03, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
            osc.connect(gain); gain.connect(masterGain);
            osc.start(time); osc.stop(time + 0.12);
        }
        
        // Bass (Sawtooth pulse)
        let chord = this.chords[bar];
        if (step % 2 === 0) {
            let bNote = chord[0];
            let osc = audioCtx.createOscillator();
            let gain = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = notes[bNote] / 2;
            gain.gain.setValueAtTime(0.04, time);
            gain.gain.linearRampToValueAtTime(0, time + 0.2);
            osc.connect(gain); gain.connect(masterGain);
            osc.start(time); osc.stop(time + 0.2);
        }
        
        // Arpeggio (Triangle backdrop)
        let arpNote = chord[step % 3];
        {
            let osc = audioCtx.createOscillator();
            let gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = notes[arpNote];
            gain.gain.setValueAtTime(0.02, time);
            gain.gain.linearRampToValueAtTime(0, time + 0.15);
            osc.connect(gain); gain.connect(masterGain);
            osc.start(time); osc.stop(time + 0.15);
        }
        
        // Percussion (Hi-hat/Snare simulator)
        if (step % 4 === 2) {
            let osc = audioCtx.createOscillator();
            let gain = audioCtx.createGain();
            osc.type = 'square';
            osc.frequency.value = 800;
            osc.frequency.exponentialRampToValueAtTime(100, time + 0.08); // Sweep down noise
            gain.gain.setValueAtTime(0.04, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
            osc.connect(gain); gain.connect(masterGain);
            osc.start(time); osc.stop(time + 0.08);
        }

        this.bgmStep++;
        let nextTime = time + 0.14; // Faster tempo! (140ms per step)
        
        setTimeout(() => {
            this.scheduleNextNote(nextTime);
        }, Math.max(0, (nextTime - audioCtx.currentTime) * 1000 - 20));
    }
};
