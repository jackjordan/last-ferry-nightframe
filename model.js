'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FerryModel=api})(globalThis,function(){
  const levels=[
    {name:'THE BREAKWATER',fuel:23,map:['#######','#S..C.#','#.##..#','#..>..#','#.#...#','#C..D.#','#######']},
    {name:'THE BLACK CHANNEL',fuel:27,map:['#######','#S...C#','#.#.#.#','#..v..#','#.###.#','#C...D#','#######']},
    {name:'THE LOST LIGHT',fuel:30,map:['#######','#S..#C#','#.#...#','#.>...#','#...#.#','#C...D#','#######']},
    {name:'THE FINAL CROSSING',fuel:34,map:['#######','#S...C#','#.##..#','#..v#.#','#.#...#','#C...D#','#######']}
  ];
  const vectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}, currents={'>':'right','<':'left','^':'up','v':'down'};
  function make(level=0){const def=levels[level];if(!def)throw Error('Invalid level');let start,dock,crew=[];def.map.forEach((row,y)=>{if(row.length!==7)throw Error('Invalid map');[...row].forEach((cell,x)=>{if(cell==='S')start=[x,y];if(cell==='D')dock=[x,y];if(cell==='C')crew.push([x,y])})});if(!start||!dock||crew.length!==2)throw Error('Incomplete map');return {level,x:start[0],y:start[1],fuel:def.fuel,turn:0,mask:0,status:'playing',pushed:false,crew,dock}}
  function cell(state,x,y){return levels[state.level].map[y]?.[x]||'#'}
  function step(state,direction){if(state.status!=='playing'||!vectors[direction])return state;const [dx,dy]=vectors[direction];let x=state.x+dx,y=state.y+dy;if(cell(state,x,y)==='#')return state;const next={...state,x,y,fuel:state.fuel-1,turn:state.turn+1,pushed:false};if(next.turn%3===0){const current=currents[cell(next,x,y)];if(current){const [cx,cy]=vectors[current];if(cell(next,x+cx,y+cy)!=='#'){next.x=x+cx;next.y=y+cy;next.pushed=true}}}state.crew.forEach(([sx,sy],i)=>{if((sx===x&&sy===y)||(sx===next.x&&sy===next.y))next.mask|=1<<i});if(next.x===state.dock[0]&&next.y===state.dock[1]&&next.mask===3)next.status='won';else if(next.fuel<=0)next.status='lost';return next}
  function solve(level){const start=make(level),queue=[start],seen=new Set();for(let i=0;i<queue.length;i++){const s=queue[i],key=[s.x,s.y,s.mask,s.turn%3].join(',');if(seen.has(key))continue;seen.add(key);if(s.status==='won')return s.turn;if(s.status!=='playing')continue;for(const d of Object.keys(vectors)){const n=step(s,d);if(n!==s)queue.push(n)}}return null}
  return {levels,make,cell,step,solve};
});
