// Draws the two project illustrations. The page reads fine without them.
{
  const skin = ['#8a5a3c', '#a86f4a', '#6f452d', '#94623f'];
  let seats = '';
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 80 + col * 133, y = 168 + row * 112, empty = row === 1 && col === 2;
      if (!empty) {
        seats += `<path d="M${x - 30} ${y + 44}C${x - 30} ${y + 12} ${x + 30} ${y + 12} ${x + 30} ${y + 44}Z" fill="#fff"/>
          <circle cx="${x}" cy="${y}" r="17" fill="${skin[(row + col) % 4]}"/>
          <path d="M${x - 18} ${y}a18 18 0 0 1 36 0c-8-9-26-9-36 0Z" fill="#1b1420"/>
          <rect x="${x - 27}" y="${y - 26}" width="54" height="50" rx="4" fill="none" stroke="#ff9d00" stroke-width="3.5"/>`;
      }
      seats += `<path d="M${x - 50} ${y + 42}h100v14h-100Z" fill="#c98f4b"/><path d="M${x - 50} ${y + 56}h100v6h-100Z" fill="#9a6830"/>`;
    }
  }
  document.getElementById('seats').innerHTML = seats;

  // [open, close, high, low] as heights above the base line; decorative only
  const bars = [[40, 62, 72, 32], [62, 52, 70, 42], [52, 80, 92, 48], [80, 72, 90, 60], [72, 104, 112, 66], [104, 88, 116, 78],
    [88, 96, 108, 80], [96, 130, 140, 90], [130, 118, 144, 104], [118, 150, 160, 112], [150, 140, 166, 128], [140, 172, 184, 134]];
  document.getElementById('candles').innerHTML = bars.map(([o, c, h, l], i) => {
    const x = 40 + i * 43.5, up = c > o, color = up ? '#7d92ff' : '#ffffff';
    return `<path d="M${x} ${216 - h}V${216 - l}" stroke="${color}" stroke-width="3"/><rect x="${x - 12}" y="${216 - Math.max(o, c)}" width="24" height="${Math.abs(c - o)}" rx="2" fill="${color}"/>`;
  }).join('');
}
