/*
 * Fantasy Dice Tales — procedural audio (Web Audio, no external files).
 */
(function (root) {
  "use strict";

  var ctx = null;
  var master = null;
  var musicGain = null;
  var musicTimer = null;
  var enabledSfx = true;
  var enabledBgm = true;
  var started = false;

  function ensure() {
    if (ctx) return ctx;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.12;
      musicGain.connect(master);
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function resume() {
    if (!ctx) ensure();
    if (ctx && ctx.state === "suspended") ctx.resume();
    if (!started) {
      started = true;
      if (enabledBgm) startMusic();
    }
  }

  function tone(freq, dur, type, gain, delay, slideTo) {
    if (!ctx || !enabledSfx) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.15), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function noise(dur, gain, delay) {
    if (!ctx || !enabledSfx) return;
    var t0 = ctx.currentTime + (delay || 0);
    var frames = Math.floor(ctx.sampleRate * dur);
    var buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;
    var g = ctx.createGain();
    g.gain.value = gain || 0.15;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  function sfx(name) {
    if (!enabledSfx) return;
    if (!ensure()) return;
    resume();
    switch (name) {
      case "click":
        tone(540, 0.05, "square", 0.06);
        break;
      case "roll":
        noise(0.35, 0.12);
        tone(320, 0.12, "triangle", 0.08, 0.02, 180);
        tone(240, 0.16, "triangle", 0.07, 0.18, 140);
        break;
      case "move":
        tone(360, 0.05, "sine", 0.05);
        break;
      case "coin":
        tone(880, 0.09, "sine", 0.12);
        tone(1320, 0.13, "sine", 0.1, 0.07);
        break;
      case "chest":
        [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, "triangle", 0.09, i * 0.07); });
        break;
      case "win":
        [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.18, "triangle", 0.1, i * 0.09); });
        break;
      case "fail":
        tone(200, 0.22, "sawtooth", 0.08, 0, 110);
        noise(0.12, 0.06);
        break;
      case "upgrade":
        [392, 523, 659, 784].forEach(function (f, i) { tone(f, 0.16, "sine", 0.09, i * 0.06); });
        break;
      case "land":
        tone(160, 0.1, "sine", 0.12, 0, 90);
        break;
      case "error":
        tone(150, 0.12, "square", 0.06);
        break;
      case "star":
        [784, 988, 1175].forEach(function (f, i) { tone(f, 0.2, "sine", 0.08, i * 0.12); });
        break;
      default:
        tone(520, 0.05, "sine", 0.05);
    }
  }

  function startMusic() {
    if (!ctx || !enabledBgm || musicTimer) return;
    var chords = [
      [130.81, 164.81, 196.0],
      [146.83, 174.61, 220.0],
      [110.0, 146.83, 174.61],
      [98.0, 130.81, 164.81]
    ];
    var step = 0;
    function playChord() {
      if (!ctx || !enabledBgm) return;
      var chord = chords[step % chords.length];
      step += 1;
      chord.forEach(function (f, i) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        var filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 900;
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.8);
        g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 3.6);
        osc.connect(filter);
        filter.connect(g);
        g.connect(musicGain);
        osc.start();
        osc.stop(ctx.currentTime + 3.8);
      });
    }
    playChord();
    musicTimer = setInterval(playChord, 3600);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setSfx(on) {
    enabledSfx = !!on;
  }

  function setBgm(on) {
    enabledBgm = !!on;
    if (!on) stopMusic();
    else if (started) startMusic();
  }

  function setMusicVolume(v) {
    if (musicGain) musicGain.gain.value = v;
  }

  root.FDT = root.FDT || {};
  root.FDT.Audio = {
    ensure: ensure,
    resume: resume,
    sfx: sfx,
    setSfx: setSfx,
    setBgm: setBgm,
    setMusicVolume: setMusicVolume
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
