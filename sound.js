(() => {
  let audio, musicBus, scheduler;
  const player = document.querySelector('#music');
  function unlock() {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
  }
  function tone(bus, midi, time, volume, duration) {
    const pitch = 440 * 2 ** ((midi - 69) / 12);
    for (const [partial, level] of [[1,1],[2.002,.22],[3.01,.055]]) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      const end = time + duration / Math.sqrt(partial);
      oscillator.frequency.value = pitch * partial;
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(volume * level, time + .023);
      envelope.gain.exponentialRampToValueAtTime(.0001, end);
      oscillator.connect(envelope).connect(bus);
      oscillator.start(time);
      oscillator.stop(end);
    }
  }

  // Four beats per bar. The last notes ring across the loop boundary.
  const chords = [[41,48,57,60,64],[40,47,55,59,62],[38,45,53,60,64],[43,50,55,57,62],
                  [41,48,57,60,64],[40,47,55,59,62],[45,52,55,60,64],[43,50,57,60,62]];
  const melody = [[72,0,76,0,79,0,76,74],[71,0,0,0,67,0,0,0],
                  [69,0,72,0,76,74,72,0],[74,0,0,0,0,67,69,71],
                  [72,0,76,0,81,0,79,0],[76,0,0,74,71,0,67,0],
                  [69,0,72,0,76,0,79,76],[74,0,0,0,0,0,67,71]];
  function play() {
    unlock();
    musicBus = audio.createGain();
    musicBus.gain.value = .72;
    musicBus.connect(audio.destination);
    let step = 0, next = audio.currentTime + .04;
    function schedule() {
      if (next < audio.currentTime) next = audio.currentTime + .02;
      while (next < audio.currentTime + .6) {
        const bar = Math.floor(step / 8), beat = step % 8;
        const note = melody[bar][beat];
        if (note) tone(musicBus, note, next, .135, 3.8);
        const i = [0,1,2,4,3,1,2,4][beat];
        tone(musicBus, chords[bar][i], next, i === 0 ? .14 : .067, i === 0 ? 5 : 2.65);
        step = (step + 1) % 64;
        next += 60 / 76 / 2;
      }
    }
    schedule();
    scheduler = setInterval(schedule, 180);
  }
  function stop() {
    clearInterval(scheduler);
    const fading = musicBus;
    fading.gain.setTargetAtTime(0, audio.currentTime, .045);
    setTimeout(() => fading.disconnect(), 300);
  }
  const playPath = player.querySelector('path');
  const triangle = playPath.getAttribute('d');
  player.addEventListener('click', () => {
    const wasPlaying = player.getAttribute('aria-pressed') === 'true';
    if (wasPlaying) stop(); else play();
    player.setAttribute('aria-pressed', String(!wasPlaying));
    player.setAttribute('aria-label', wasPlaying ? '播放海风来信' : '停止海风来信');
    playPath.setAttribute('d', wasPlaying ? triangle : 'M5 4h3.5v12H5zM11.5 4H15v12h-3.5z');
  });

})();