// icon(variant) -> inline SVG string. variant 'ink' (Ink bubble, Marker bars) or 'marker' (Marker bubble, Ink bars)
module.exports = function icon(v = 'ink', size = 100, extra = '') {
  const b = v === 'ink' ? '#1B1A2E' : '#FFD23F', r = v === 'ink' ? '#FFD23F' : '#1B1A2E';
  return `<svg ${extra} width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path fill="${b}" d="M28 10H72A20 20 0 0 1 92 30V58A20 20 0 0 1 72 78H62L44 94V78H28A20 20 0 0 1 8 58V30A20 20 0 0 1 28 10Z"/><rect class="b1" x="27" y="48" width="12" height="16" rx="3" fill="${r}"/><rect class="b2" x="44" y="37" width="12" height="27" rx="3" fill="${r}"/><rect class="b3" x="61" y="25" width="12" height="39" rx="3" fill="${r}"/></svg>`;
};
