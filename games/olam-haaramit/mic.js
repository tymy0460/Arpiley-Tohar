/* רץ בתהליכון השמע: אוסף את המיקרופון, מוריד לקצב 12kHz ומוציא מסגרות של 60 אלפיות שנייה */
registerProcessor("mk-mic", class extends AudioWorkletProcessor {
  constructor() { super(); this.o = new Float32Array(720); this.n = 0; this.a = 0; this.c = 0; this.q = 0; }
  process(inp) {
    const x = inp[0] && inp[0][0]; if (!x) return true;
    const step = 12000 / sampleRate;
    for (let i = 0; i < x.length; i++) {
      this.a += x[i]; this.c++; this.q += step;
      if (this.q >= 1) { this.q -= 1; this.o[this.n++] = this.a / this.c; this.a = this.c = 0; if (this.n === 720) { this.port.postMessage(this.o.slice()); this.n = 0; } }
    }
    return true;
  }
});
