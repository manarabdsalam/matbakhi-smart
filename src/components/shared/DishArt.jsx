import { cn } from 'cn'

// رسومات أطباق من فوق، كلها SVG في مساحة 200×200

const ring = (n, r, offset = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + offset
    return { x: 100 + Math.cos(a) * r, y: 100 + Math.sin(a) * r, deg: (a * 180) / Math.PI }
  })
const Dot = ({ x, y, r, fill }) => <circle cx={x} cy={y} r={r} fill={fill} />
const Leaf = ({ x, y, deg = 0, s = 1, fill = '#4c8b3b' }) => (
  <path d="M0 0C5-9 17-9 23 0 17 9 5 9 0 0Z" fill={fill} transform={`translate(${x} ${y}) rotate(${deg}) scale(${s})`} />
)
const Plate = ({ children, rim = '#ffffff', inner = '#f3ebe6' }) => (
  <>
    <circle cx="100" cy="100" r="94" fill={rim} />
    <circle cx="100" cy="100" r="76" fill={inner} />
    {children}
  </>
)
const Tray = ({ children, fill }) => (
  <>
    <path d="M4 82h14v36H4a4 4 0 0 1-4-4V86a4 4 0 0 1 4-4ZM196 82h-14v36h14a4 4 0 0 0 4-4V86a4 4 0 0 0-4-4Z" fill="#8d9499" />
    <rect x="12" y="30" width="176" height="140" rx="20" fill="#b9c0c4" />
    <rect x="22" y="40" width="156" height="120" rx="12" fill={fill} />
    {children}
  </>
)
const PizzaTop = () => (
  <>
    <circle cx="100" cy="100" r="92" fill="#d99444" />
    <circle cx="100" cy="100" r="79" fill="#c9301f" />
    <circle cx="100" cy="100" r="74" fill="#ffd567" />
    {ring(7, 50).map((p) => <g key={p.deg}><Dot {...p} r={13} fill="#c0281f" /><Dot x={p.x - 3} y={p.y - 3} r={4} fill="#dd5a45" /></g>)}
    <circle cx="103" cy="98" r="13" fill="#c0281f" />
    {ring(7, 34, 0.5).map((p) => <Leaf key={p.deg} {...p} s={0.65} />)}
    {ring(4, 1).map((p) => <path key={p.deg} d="M100 100h92" stroke="#b8712c" strokeWidth="2.5" transform={`rotate(${p.deg + 22} 100 100)`} />)}
  </>
)

const art = {
  chickenRice: (
    <Plate>
      <circle cx="100" cy="100" r="68" fill="#f7cf6a" />
      {[...ring(16, 58), ...ring(12, 44, 0.2), ...ring(8, 28)].map((p, i) => (
        <rect key={i} x={-6} y={-2} width="12" height="4" rx="2" fill={i % 2 ? '#fff0bd' : '#e5ac35'} transform={`translate(${p.x} ${p.y}) rotate(${p.deg * 3})`} />
      ))}
      {[[78, 82, -35], [122, 88, 40], [98, 124, 5]].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect x="16" y="-4" width="24" height="8" rx="4" fill="#fff6e6" />
          <ellipse rx="25" ry="17" fill="#a84f20" />
          <ellipse cx="-5" cy="-5" rx="13" ry="6" fill="#cd7433" />
        </g>
      ))}
      {ring(5, 56, 0.7).map((p) => <Leaf key={p.deg} {...p} s={0.7} />)}
    </Plate>
  ),
  shakshuka: (
    <>
      <rect x="150" y="90" width="50" height="20" rx="8" fill="#2d2624" />
      <circle cx="92" cy="100" r="88" fill="#3b3230" />
      <circle cx="92" cy="100" r="76" fill="#cf3320" />
      {ring(10, 62).map((p, i) => <path key={i} d="M-9 0q9-8 18 0" fill="none" stroke={i % 2 ? '#f0a02e' : '#5c9a40'} strokeWidth="5" strokeLinecap="round" transform={`translate(${p.x - 8} ${p.y}) rotate(${p.deg})`} />)}
      {[[70, 76], [120, 86], [84, 130]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-25-3C-25-20-9-26 5-23 22-22 28-8 24 6 21 21 4 25-9 21-23 19-27 9-25-3Z" fill="#fffaf0" />
          <circle r="11" fill="#fdb71c" /><circle cx="-3" cy="-4" r="3" fill="#ffe08a" />
        </g>
      ))}
      <Leaf x={92} y={52} deg={30} s={0.7} /><Leaf x={122} y={122} deg={-40} s={0.8} /><Leaf x={42} y={108} deg={70} s={0.7} />
    </>
  ),
  pasta: (
    <Plate>
      {[66, 57, 48, 39, 30].map((r, i) => (
        <circle key={r} cx={100 + (i % 2) * 3} cy={100 - (i % 2) * 3} r={r} fill={i === 0 ? '#eab54c' : 'none'} stroke={i % 2 ? '#ffe09a' : '#f6c965'} strokeWidth="6" strokeDasharray={`${r * 1.7} 5`} />
      ))}
      <path d="M62 96c0-24 22-36 42-32 24 2 38 20 34 40-2 22-22 34-42 31-22-1-34-18-34-39Z" fill="#cf3320" />
      {ring(9, 24, 0.3).map((p, i) => <rect key={i} x="-7" y="-2" width="14" height="4.5" rx="2" fill="#fff4cf" transform={`translate(${p.x} ${p.y}) rotate(${p.deg * 2})`} />)}
      <Leaf x={98} y={100} deg={-60} /><Leaf x={100} y={102} deg={20} /><Leaf x={97} y={102} deg={160} />
    </Plate>
  ),
  koshari: (
    <Plate rim="#26647a" inner="#1d5163">
      <circle cx="100" cy="100" r="74" fill="#b27a3c" />
      {[...ring(16, 64), ...ring(12, 50, 0.3)].map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="5" ry="3.5" fill={i % 3 ? '#f4dfb0' : '#5f3a1a'} transform={`rotate(${p.deg} ${p.x} ${p.y})`} />)}
      {ring(9, 44, 0.1).map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.deg * 2.3})`}><rect x="-13" y="-6" width="26" height="12" rx="6" fill="#ffd980" /><ellipse cx="11" rx="3" ry="4" fill="#c98f2c" /></g>
      ))}
      <circle cx="100" cy="100" r="34" fill="#cf3320" />
      {ring(9, 17).map((p, i) => <path key={i} d="M-10 0q10-12 20 0" fill="none" stroke={i % 2 ? '#5a2c10' : '#8a4a1b'} strokeWidth="4.5" strokeLinecap="round" transform={`translate(${p.x} ${p.y}) rotate(${p.deg * 1.7})`} />)}
      {ring(5, 56, 0.4).map((p) => <Dot key={p.deg} {...p} r={6} fill="#efc27a" />)}
    </Plate>
  ),
  bread: (
    <>
      <circle cx="100" cy="100" r="94" fill="#8a5a33" />
      <circle cx="100" cy="100" r="86" fill="#a06b3f" />
      <circle cx="100" cy="100" r="70" fill="#c67a2c" />
      <circle cx="98" cy="97" r="62" fill="#dd9743" />
      {[-34, -12, 12, 34].map((y) => <path key={y} d={`M${58 + Math.abs(y) / 3} ${100 + y}q40-14 ${84 - Math.abs(y) / 1.5} 0`} fill="none" stroke="#fbe3b4" strokeWidth="7" strokeLinecap="round" />)}
      {ring(12, 55).map((p) => <Dot key={p.deg} {...p} r={2} fill="#fff3d9" />)}
    </>
  ),
  cake: (
    <Plate>
      <circle cx="100" cy="100" r="66" fill="#d58a35" />
      <circle cx="100" cy="100" r="58" fill="#f2bd62" />
      {[...ring(14, 48), ...ring(9, 34, 0.2), ...ring(5, 18)].map((p, i) => <Dot key={i} {...p} r={i % 3 ? 2 : 3.5} fill="#fff7e4" />)}
      <path d="M100 100 138 38A72 72 0 0 1 170 84Z" fill="#f3ebe6" />
      <path d="M112 97 149 46A68 68 0 0 1 176 82Z" fill="#d58a35" /><path d="M116 94 147 53A60 60 0 0 1 168 81Z" fill="#f7cd7d" />
      {[[88, 86], [102, 78], [96, 98]].map(([x, y]) => <g key={x}><Dot x={x} y={y} r={9} fill="#c8202f" /><Dot x={x - 3} y={y - 3} r={2.5} fill="#f28a90" /></g>)}
      <Leaf x={78} y={98} deg={150} s={0.8} />
    </Plate>
  ),
  beefPotato: (
    <Tray fill="#b93a1e">
      {[0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3, 4].map((col) => {
        const x = 42 + col * 29, y = 56 + row * 29
        if ((row + col) % 3 === 1) return <path key={x + y * 200} d={`M${x - 14} ${y - 6}q4-11 16-8 13 1 11 12 0 13-13 12-15 1-14-16Z`} fill="#6b321b" stroke="#8e4a2a" strokeWidth="3" />
        if ((row + col) % 3 === 2 && row % 2) return <g key={x + y * 200}><Dot x={x} y={y} r={14} fill="#e2452f" /><Dot x={x} y={y} r={9} fill="#f2765c" /></g>
        return <g key={x + y * 200}><Dot x={x} y={y} r={16} fill="#d9973a" /><Dot x={x} y={y} r={13} fill="#fbd97f" /></g>
      }))}
      <Leaf x={60} y={74} deg={20} s={0.8} /><Leaf x={118} y={104} deg={-50} s={0.8} /><Leaf x={138} y={138} deg={190} s={0.8} />
    </Tray>
  ),
  pizza: <PizzaTop />,
  mahshi: (
    <Plate>
      {[62, 84, 106, 128].map((y, i) => [0, 1].map((c) => (
        <g key={`${y}${c}`} transform={`translate(${74 + c * 50 + (i % 2) * 3} ${y + 4}) rotate(${c ? -6 : 7})`}>
          <rect x="-24" y="-9" width="48" height="18" rx="9" fill="#4e7431" /><path d="M-14-8q5 8 0 16M2-8q5 8 0 16" fill="none" stroke="#7ba04f" strokeWidth="3" />
        </g>
      )))}
      {[[60, 146], [142, 58]].map(([x, y]) => <g key={x}><Dot x={x} y={y} r={19} fill="#d8321f" /><Dot x={x} y={y} r={12} fill="#f9dc92" /><Dot x={x - 3} y={y + 2} r={3} fill="#4c8b3b" /></g>)}
      <path d="M112 156a20 20 0 0 1 36-14Z" fill="#ffd93b" stroke="#f0b400" strokeWidth="3" />
    </Plate>
  ),
  bechamel: (
    <Tray fill="#f4c768">
      {[[50, 66, 15], [92, 58, 10], [140, 70, 17], [70, 108, 12], [118, 112, 16], [158, 122, 10], [48, 140, 11], [98, 146, 13]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.65} fill="#c97a2a" opacity=".75" />)}
      <path d="M74 40v120M126 40v120M22 100h156" stroke="#fff0c2" strokeWidth="4" />
      <rect x="126" y="100" width="52" height="60" fill="#8f979c" />
      {[112, 128, 144].map((y) => <rect key={y} x="136" y={y - 5} width="32" height="10" rx="5" fill="#ffe29a" />)}
    </Tray>
  ),
  molokhia: (
    <Plate rim="#fff" inner="#f3ebe6">
      <circle cx="78" cy="100" r="50" fill="#fff" /><circle cx="78" cy="100" r="43" fill="#3f6b22" />
      {ring(9, 26).map((p, i) => <ellipse key={i} cx={p.x - 22} cy={p.y} rx="6" ry="3" fill={i % 2 ? '#6b963b' : '#2f5417'} />)}
      <path d="M60 96q10-9 20 0t20 0" fill="none" stroke="#e9c46a" strokeWidth="4" strokeLinecap="round" />
      <path d="M134 52c32 10 40 60 8 92-14-20-20-70-8-92Z" fill="#fffaf0" />
      {[[142, 74], [150, 92], [144, 110], [150, 122]].map(([x, y]) => <rect key={y} x={x - 5} y={y} width="10" height="3.5" rx="2" fill="#dfc88f" />)}
      <g transform="translate(118 146) rotate(-18)"><rect x="18" y="-4" width="24" height="8" rx="4" fill="#fff6e6" /><ellipse rx="26" ry="16" fill="#b8602a" /><ellipse cx="-5" cy="-4" rx="13" ry="5" fill="#dc8c44" /></g>
    </Plate>
  ),
  feteer: (
    <Plate>
      {[72, 60, 48, 36, 24, 12].map((r, i) => <circle key={r} cx="100" cy="100" r={r} fill={i % 2 ? '#f6cf7e' : '#dc9a3e'} />)}
      {ring(8, 52).map((p) => <path key={p.deg} d="M-10 0q10-10 20 0" fill="none" stroke="#b36c20" strokeWidth="4" strokeLinecap="round" transform={`translate(${p.x} ${p.y}) rotate(${p.deg + 90})`} />)}
      <rect x="88" y="88" width="24" height="24" rx="5" fill="#fff3b8" transform="rotate(20 100 100)" />
    </Plate>
  ),
  basbousa: (
    <Tray fill="#7b3f16">
      {[0, 1, 2].flatMap((row) => [0, 1, 2, 3].map((col) => (
        <g key={`${row}${col}`} transform={`translate(${26 + col * 38} ${44 + row * 38})`}><rect width="34" height="34" rx="4" fill="#e0922f" /><rect x="3" y="3" width="28" height="20" rx="3" fill="#f0b04e" /><ellipse cx="17" cy="17" rx="9" ry="5.5" fill="#fff0d2" transform="rotate(-30 17 17)" /></g>
      )))}
    </Tray>
  ),
  chocolateCake: (
    <Plate>
      <circle cx="100" cy="100" r="68" fill="#3c1c10" /><circle cx="100" cy="100" r="56" fill="#5c2c18" />
      {ring(12, 57).map((p) => <g key={p.deg}><Dot {...p} r={10} fill="#fff4ea" /><Dot {...p} r={5.5} fill="#c8202f" /></g>)}
      {ring(5, 18).map((p, i) => <g key={i}><rect x={p.x - 2.5} y={p.y - 12} width="5" height="24" rx="2.5" fill={i % 2 ? '#ffd567' : '#f7a7a0'} /><Dot x={p.x} y={p.y - 14} r={4} fill="#ffb31a" /></g>)}
    </Plate>
  ),
  miniPizza: (
    <>
      <rect x="6" y="6" width="188" height="188" rx="24" fill="#a06b3f" />
      {[[14, 14], [102, 14], [14, 102], [102, 102]].map(([x, y]) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(.42)`}><PizzaTop /></g>)}
    </>
  ),
}

art.homeBread = art.bread

const tiles = {
  homeBread: 'bg-[#f9dfa9]',
  chickenRice: 'bg-[#8fb573]', shakshuka: 'bg-[#ffcf5c]', pasta: 'bg-[#e2574c]', koshari: 'bg-[#ffc9a8]',
  bread: 'bg-[#f9dfa9]', cake: 'bg-[#f4a9a8]', beefPotato: 'bg-[#ffcf5c]', pizza: 'bg-[#8fb573]',
  mahshi: 'bg-[#ffcf5c]', bechamel: 'bg-[#e2574c]', molokhia: 'bg-[#ffc9a8]', feteer: 'bg-[#8fb573]',
  basbousa: 'bg-[#f4a9a8]', chocolateCake: 'bg-[#ffcf5c]', miniPizza: 'bg-[#f9dfa9]',
}

export function DishArt({ name, className }) {
  return <svg viewBox="0 0 200 200" className={cn('shrink-0', className)} aria-hidden="true">{art[name]}</svg>
}

// غلاف ملون والطبق أكبر منه سنة، فبيتقص من الأطراف. الأب لازم يكون عليه class باسم group
export function DishDrawing({ name, className }) {
  return (
    <div className={cn('grid h-44 place-items-center overflow-hidden', tiles[name], className)}>
      <DishArt name={name} className="size-52 transition-transform duration-500 ease-out group-hover:rotate-12" />
    </div>
  )
}
