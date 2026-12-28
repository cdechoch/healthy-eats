import type { ReactNode } from 'react';
import type { SceneKind } from '../data/findings';
import type { Product } from '../types';

/** Plain drawn packages. They show the kind of food, never a real brand's pack design. */
const TONES: [RegExp, string, string][] = [
  [/chocolate|cacao|cocoa|tiramisu|coffee/i, '#6B3F2A', '#4A2A1B'], [/strawberry|cherry/i, '#E4788A', '#C4566B'], [/mint/i, '#8CCFB0', '#5FAE8B'], [/blueberr/i, '#6577B8', '#48589A'], [/lemon|banana/i, '#EBCB55', '#CFA92C'],
  [/vanilla/i, '#EAD9A9', '#D2BB7C'], [/honey|ginger|praline|pecan/i, '#D79A4A', '#B47A2E'], [/ketchup|buffalo/i, '#CF3E33', '#A82D25'], [/peanut|almond/i, '#C98D4B', '#A56F33'], [/green bean/i, '#5E9E52', '#437A3A'], [/chip|cheddar/i, '#E39B33', '#BF7A1C'], [/rice|chicken|cheese|brie|feta/i, '#E3C58A', '#C7A462'],
];
const toneOf = (p: Product) => { const t = TONES.find(([re]) => re.test(p.name)); return t ? [t[1], t[2]] : ['#7F9A8A', '#5E7A6A']; };

export function ProductArt({ p, size = 72 }: { p: Product; size?: number }) {
  if (p.photo) return <img className="photo" src={p.photo} width={size} height={size} alt="" />;
  const [a, b] = toneOf(p);
  const label = (x: number, y: number, w: number, h: number) => (<g><rect x={x} y={y} width={w} height={h} rx="2" fill="#FFFDF6" /><path d={`M${x + 4} ${y + h * 0.38}h${w - 8}M${x + 4} ${y + h * 0.66}h${(w - 8) * 0.6}`} stroke={b} strokeWidth="2.400" strokeLinecap="round" /></g>);
  const art = {
    bottle: <><path d="M41 12h18v10H41z" fill="#fff" stroke="#D9D4C5" /><path d="M40 22h20c1 9 10 12 10 24v36a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V46c0-12 9-15 10-24z" fill={a} /><path d="M62 30c3 5 8 8 8 16v36a6 6 0 0 1-6 6h-6c4-20 6-40 4-58z" fill={b} />{label(35, 52, 30, 22)}</>,
    jar: <><rect x="28" y="16" width="44" height="13" rx="3" fill="#3C6E54" /><path d="M62 16h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7z" fill="#2C5640" /><rect x="25" y="29" width="50" height="58" rx="8" fill={a} /><path d="M64 29h3a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8h-5c4-18 5-38 2-58z" fill={b} />{label(29, 44, 42, 26)}</>,
    bag: <><path d="M26 16h48l-3 8 4 56-3 8H28l-3-8 4-56z" fill={a} /><path d="M62 16h12l-3 8 4 56-3 8H60c5-24 6-48 2-72z" fill={b} /><path d="M27 21h46M27 83h46" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeDasharray="3 3" />{label(33, 40, 34, 26)}</>,
    bar: <><g transform="rotate(-14 50 50)"><path d="M32 8h36v34H32z" fill={b} /><path d="M32 19.500h36M32 31h36M44 8v34M56 8v34" stroke={a} strokeWidth="2.500" /><path d="M28 38l5-4 5 4 6-5 6 5 6-5 6 5 5-4 5 4v52H28z" fill="#E9E4D6" /><rect x="28" y="46" width="44" height="46" rx="2" fill={a} />{label(34, 56, 32, 22)}</g></>,
    tub: <><path d="M24 26h52l-6 58a5 5 0 0 1-5 4H35a5 5 0 0 1-5-4z" fill={a} /><path d="M65 26h11l-6 58a5 5 0 0 1-5 4h-6c5-20 7-42 6-62z" fill={b} /><rect x="20" y="14" width="60" height="13" rx="4" fill="#FFFDF6" stroke="#DCD6C6" />{label(33, 42, 33, 25)}</>,
    cup: <><path d="M26 34h48l-5 48a5 5 0 0 1-5 4H36a5 5 0 0 1-5-4z" fill={a} /><path d="M64 34h10l-5 48a5 5 0 0 1-5 4h-5c4-16 6-34 5-52z" fill={b} /><path d="M23 28h54v6H23z" fill="#C9CED0" /><path d="M23 28c12-5 42-5 54 0z" fill="#E1E5E6" />{label(35, 46, 30, 22)}</>,
    pouch: <><path d="M28 14h44v9l4 58c0 4-2 7-6 7H30c-4 0-6-3-6-7l4-58z" fill={a} /><path d="M61 14h11v9l4 58c0 4-2 7-6 7H60c5-24 6-50 1-74z" fill={b} /><path d="M28 24h44" stroke="#fff" strokeOpacity=".5" strokeWidth="2.500" />{label(33, 38, 34, 32)}</>,
    wedge: <><path d="M12 66L74 26c10 5 14 14 14 24L12 66z" fill="#F4DFA3" /><path d="M12 66l76-16v22L12 82z" fill={a} /><circle cx="40" cy="70" r="4.500" fill={b} /><circle cx="62" cy="64" r="3.500" fill={b} /><circle cx="78" cy="66" r="2.500" fill={b} /></>,
    box: <><path d="M24 20h40v66H24z" fill={a} /><path d="M64 20l13 7v52l-13 7z" fill={b} /><path d="M24 20l12-7h40l1 14-13-7z" fill="#EFE6CF" />{label(29, 40, 30, 26)}</>,
    can: <><rect x="28" y="18" width="44" height="66" rx="4" fill={a} /><path d="M61 18h7a4 4 0 0 1 4 4v58a4 4 0 0 1-4 4h-8c4-20 4-46 1-66z" fill={b} /><ellipse cx="50" cy="18" rx="22" ry="5" fill="#D9DDDE" /><ellipse cx="50" cy="18" rx="16" ry="3" fill="#BFC5C7" />{label(33, 36, 33, 28)}</>,
    orange: <><circle cx="50" cy="55" r="32" fill="#F08A24" /><path d="M66 27a32 32 0 0 1-32 56 38 38 0 0 0 32-56z" fill="#D9741A" /><path d="M50 25c0-8 6-14 16-14 0 9-6 14-16 14z" fill="#38B062" /><path d="M50 25c-1-5-4-8-10-9 0 5 4 9 10 9z" fill="#22804A" /></>,
  }[p.art];
  return <svg className="art" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">{art}</svg>;
}

const Grain = ({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0v-120" stroke="#9A6A12" strokeWidth="4" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(0 ${-60 - i * 15})`}><path d="M0 8C-16 4-18-10-12-18 0-12 3-2 0 8z" fill="#E9B23A" /><path d="M0 8C16 4 18-10 12-18 0-12-3-2 0 8z" fill="#C98A1E" /></g>)}
    <path d="M0-122c-8-8-7-20 0-30 7 10 8 22 0 30z" fill="#E9B23A" />
  </g>
);
const Fish = ({ x, y, s, c, d }: { x: number; y: number; s: number; c: string; d: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M150 0c22-22 40-28 52-28-10 18-10 38 0 56-12 0-30-6-52-28z" fill={d} />
    <path d="M-40-34c30-30 66-28 92-8l-60 14z" fill={d} />
    <path d="M-110 4C-80-46 40-58 160 0 40 56-70 50-110 4z" fill={c} />
    <path d="M-110 4C-70 50 40 56 160 0 60 20-40 26-110 4z" fill={d} />
    <path d="M-52-30c14 18 14 44 0 62" fill="none" stroke={d} strokeWidth="4" />
    <circle cx="-78" cy="-7" r="7" fill="#fff" /><circle cx="-79" cy="-7" r="3.500" fill="#12282C" />
  </g>
);

const SCENES: Record<SceneKind, { bg: string; art: ReactNode }> = {
  cinnamon: { bg: '#A8482A', art: <>
    <path d="M0 176c80-26 250-34 400-6v130H0z" fill="#8C3820" />
    <path d="M214 214c28-54 66-72 96-72s66 26 88 72z" fill="#D88A4E" /><path d="M310 142c30 0 66 26 88 72h-60c4-30-8-56-28-72z" fill="#BF7038" />
    {[[60, 96, -18], [74, 126, -12], [58, 158, -7]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect width="176" height="30" rx="6" fill="#C97B42" /><rect y="17" width="176" height="13" rx="6" fill="#9E5628" /><path d="M8 8h150" stroke="#E6A36B" strokeWidth="3" strokeLinecap="round" /><ellipse cx="176" cy="15" rx="8" ry="15" fill="#7A3D1B" /><path d="M176 5c6 4 6 16 0 20-5-4-5-12 0-14" fill="none" stroke="#D99358" strokeWidth="3" /></g>)}
    <path d="M128 62l26 122M140 58l26 122" stroke="#F0DDB4" strokeWidth="6" /></> },
  fish: { bg: '#0E5A66', art: <><path d="M0 0h400v96C300 74 120 116 0 88z" fill="#1A7480" /><Fish x={300} y={70} s={0.42} c="#4E9AA3" d="#3A828C" /><Fish x={92} y={58} s={0.3} c="#4E9AA3" d="#3A828C" /><Fish x={188} y={160} s={1.05} c="#DDE8E6" d="#94B4B6" /><g fill="none" stroke="#7FBAC0" strokeWidth="3"><circle cx="52" cy="130" r="7" /><circle cx="38" cy="106" r="4" /></g></> },
  field: { bg: '#7FB6C9', art: <><circle cx="318" cy="62" r="30" fill="#FBE7A2" /><path d="M0 150c120-34 260-34 400-6v156H0z" fill="#8FB45C" /><path d="M0 196c120-26 260-26 400 0v104H0z" fill="#D9A431" />{[24, 78, 132, 190, 246, 300, 356].map((x, i) => <Grain key={x} x={x} y={262 + (i % 2) * 14} s={0.98 + (i % 3) * 0.1} r={(i % 3) * 5 - 5} />)}</> },
  tea: { bg: '#C7812F', art: <><path d="M0 206h400v94H0z" fill="#A5651E" /><ellipse cx="196" cy="236" rx="150" ry="17" fill="#8A5216" /><path d="M280 110c52-6 60 70-10 76" fill="none" stroke="#F3EEE2" strokeWidth="16" /><path d="M100 88h188c0 78-20 140-94 140s-94-62-94-140z" fill="#FFFDF6" /><path d="M252 88h36c0 78-20 140-94 140 44-26 60-78 58-140z" fill="#E4DCC9" /><ellipse cx="194" cy="88" rx="94" ry="20" fill="#F3EEE2" /><ellipse cx="194" cy="90" rx="82" ry="15" fill="#8E4A17" /><path d="M150 94c-14 20-28 34-30 60" fill="none" stroke="#fff" strokeWidth="3" /><path d="M106 152h28v34h-28z" fill="#38B062" /><path d="M120 160c6 4 6 12 0 17-6-5-6-13 0-17z" fill="#fff" /><path d="M176 54c-8-12 8-18 0-32M214 54c-8-12 8-18 0-32" stroke="#F3DDB8" strokeWidth="5" fill="none" strokeLinecap="round" /></> },
  chocolate: { bg: '#D8B48A', art: <><path d="M0 212c130-24 270-24 400 0v88H0z" fill="#C49A6C" /><g transform="rotate(-10 200 140)"><rect x="70" y="60" width="250" height="150" rx="6" fill="#3A2016" />{[0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => <g key={`${c}${r}`}><rect x={78 + c * 60} y={68 + r * 47} width="54" height="41" rx="4" fill="#5A3422" /><path d={`M${78 + c * 60} ${105 + r * 47}l8-8h38V${76 + r * 47}l8-8v41z`} fill="#472717" /></g>))}<path d="M196 50l14 14 16-14 14 16 16-14 18 14 16-14 16 14 16-10v174H196z" fill="#E7E3DA" /><path d="M214 74l14 12 14-12 16 12 16-12 14 12 14-10v140h-88z" fill="#8E2F3C" /><path d="M322 56v174h-20c6-60 6-120 0-168z" fill="#C9C3B6" /></g></> },
  fastfood: { bg: '#D9503E', art: <><path d="M0 200h400v100H0z" fill="#B93F2F" /><path d="M56 128c0-46 40-66 84-66s84 20 84 66z" fill="#E9A345" /><path d="M176 70c30 10 48 30 48 58h-34c2-24-2-44-14-58z" fill="#CC8229" /><path d="M46 128h188c6 0 6 14-6 14-10 0-10 9-22 9s-12-9-24-9-12 9-24 9-12-9-24-9-12 9-24 9-12-9-24-9-10 6-22 6-24-20-18-20z" fill="#6DB457" /><rect x="52" y="152" width="176" height="24" rx="10" fill="#6B3A22" /><path d="M54 178h172c0 22-10 32-28 32H82c-18 0-28-10-28-32z" fill="#E9A345" />{[[104, 88], [136, 78], [168, 92], [122, 106], [152, 108]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="3.500" fill="#FBE3B0" />)}{[262, 278, 294, 310, 326, 342].map((x, i) => <rect key={x} x={x} y={56 + ((i * 17) % 34)} width="13" height="110" rx="2" fill={i % 2 ? '#F2C14A' : '#E2A92C'} transform={`rotate(${(i - 2.5) * 3} ${x} 160)`} />)}<path d="M250 118c20 14 86 14 106 0l-12 94h-82z" fill="#FFFDF6" /><path d="M336 126c8-2 15-4 20-8l-12 94h-20z" fill="#E4DCC9" /></> },
  jar: { bg: '#E08A2E', art: <><path d="M0 210h400v90H0z" fill="#C2721D" /><ellipse cx="180" cy="238" rx="112" ry="13" fill="#A65E14" /><rect x="96" y="44" width="160" height="34" rx="8" fill="#FFFDF6" /><path d="M224 44h24a8 8 0 0 1 8 8v18a8 8 0 0 1-8 8h-24z" fill="#DED6C3" /><rect x="88" y="78" width="176" height="156" rx="24" fill="#F6D9AF" /><path d="M98 118h156v92a14 14 0 0 1-14 14H112a14 14 0 0 1-14-14z" fill="#E8641E" /><path d="M226 118h28v92a14 14 0 0 1-14 14h-22c8-30 12-70 8-106z" fill="#C64E12" /><rect x="112" y="138" width="108" height="58" rx="6" fill="#FFFDF6" /><path d="M166 150c14 0 20 10 16 20s-10 18-16 18-12-8-16-18 2-20 16-20z" fill="#E8641E" /><path d="M166 150c0-6 5-9 10-9 0 6-4 9-10 9z" fill="#38B062" /><path d="M300 90l24 128" stroke="#D3D8D9" strokeWidth="11" strokeLinecap="round" /><ellipse cx="295" cy="70" rx="17" ry="27" transform="rotate(-10 295 70)" fill="#E9EDED" /></> },
  sunflower: { bg: '#2B6B46', art: <><path d="M0 224c140-26 280-18 400 6v70H0z" fill="#1F5235" /><path d="M200 150c4 60 4 100-4 150" stroke="#5DA35C" strokeWidth="13" fill="none" /><path d="M202 236c34-34 70-38 104-26-16 32-56 46-104 26z" fill="#4C9350" /><path d="M196 262c-34-30-66-34-98-22 16 30 54 40 98 22z" fill="#63AF60" /><g transform="translate(200 116)">{Array.from({ length: 18 }, (_, i) => <path key={i} d="M0-46c13-18 13-42 0-62-13 20-13 44 0 62z" transform={`rotate(${i * 20})`} fill={i % 2 ? '#F5C22E' : '#DFA014'} />)}<circle r="52" fill="#5B3417" /><circle r="37" fill="#74461F" />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * Math.sqrt(i) * 8.600} cy={Math.sin(i * 2.4) * Math.sqrt(i) * 8.600} r="2.800" fill="#E9C27C" />)}</g></> },
  rice: { bg: '#2C4A78', art: <><path d="M0 214h400v86H0z" fill="#213A61" /><ellipse cx="196" cy="246" rx="118" ry="12" fill="#182C4C" /><path d="M92 128c10-56 56-78 104-78s94 22 104 78z" fill="#FFFDF6" /><path d="M232 58c40 12 62 36 68 70h-52c4-28-2-52-16-70z" fill="#E1DCCD" />{[[130, 104, 20], [156, 82, -30], [186, 70, 10], [214, 84, 40], [170, 108, 60], [206, 110, -15], [240, 104, 25], [146, 122, -10]].map(([x, y, r]) => <ellipse key={`${x}`} cx={x} cy={y} rx="8" ry="3.200" transform={`rotate(${r} ${x} ${y})`} fill="#CFC8B4" />)}<path d="M78 128h236c-4 66-46 108-118 108S82 194 78 128z" fill="#E85D4A" /><path d="M272 128h42c-4 66-46 108-118 108 46-20 74-58 76-108z" fill="#C04636" /><path d="M84 150h224" stroke="#FFFDF6" strokeWidth="5" opacity=".85" /><path d="M236 104L366 18M250 112L380 34" stroke="#C98D4B" strokeWidth="7" strokeLinecap="round" /></> },
};
export const sceneColor = (k: SceneKind) => SCENES[k].bg;
export function Scene({ kind }: { kind: SceneKind }) {
  return <svg className="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="400" height="300" fill={SCENES[kind].bg} />{SCENES[kind].art}</svg>;
}
