(() => {
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const soundToggle = document.getElementById('soundToggle');
  const soundLabel = document.getElementById('soundLabel');
  const printButton = document.getElementById('printButton');

  let soundEnabled = false;
  let audioContext = null;

  // Menú adaptable para pantallas pequeñas.
  menuToggle?.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    playUiSound('soft');
  });

  mainNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Efectos sonoros sintetizados: no descarga ni reproduce música de terceros.
  function playUiSound(kind = 'soft') {
    if (!soundEnabled) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      audioContext ||= new AudioContextClass();
      if (audioContext.state === 'suspended') audioContext.resume();

      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      const frequencies = kind === 'confirm' ? [660, 880] : [520];
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequencies[0], now);
      if (frequencies.length > 1) {
        oscillator.frequency.setValueAtTime(frequencies[1], now + 0.075);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.17);
    } catch (error) {
      // Si el navegador bloquea el audio, la página sigue funcionando normalmente.
    }
  }

  soundToggle?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundLabel.textContent = soundEnabled ? 'Sonido: activado' : 'Sonido: apagado';
    soundToggle.title = soundEnabled ? 'Silenciar sonidos de interfaz' : 'Activar sonidos de interfaz';
    if (soundEnabled) playUiSound('confirm');
  });

  printButton?.addEventListener('click', () => {
    playUiSound('confirm');
    window.print();
  });

  // Sonidos discretos solo en controles interactivos, nunca al cargar la página.
  document.querySelectorAll('.button, .text-link, .social-link').forEach((element) => {
    element.addEventListener('click', () => playUiSound('soft'));
  });
})();
