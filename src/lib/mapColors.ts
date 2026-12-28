// white numbers sit on these, so each is dark enough to read in both themes
const COLORS = ['#173ef3', '#c2255c', '#0f766e', '#7c3aed', '#c2410c', '#0369a1'];
export const dayColor = (day: number) => COLORS[(day - 1) % COLORS.length];
