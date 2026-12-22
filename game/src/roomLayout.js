export const ROOM_DIMENSIONS={width:14.0,depth:11.0,height:8.8,well:{x:[-3.2,3.2],z:[-1.2,3.6],floorY:0.0
  },catwalkY:2.2,balconyY:3.4,window:{w:4.2,h:5.4,y:[2.4,7.8]},vista:{poleZ:-18,rocksZ:-90,lighthouseZ:-260,horizonZ:-420
  },
}
export const STATIONS=Object.fromEntries([
[1,'LOCK 1 · SLUICE VALVE',[-5.6,3.35,.2],
[1.1,1.5,.5]],
[2,'SURVEYOR DESK',[5.1,2.75,1.4],
[2.1,1.1,1]],
[3,'LOCK 2 · TELEGRAPH KEYPAD',[5.5,3.45,-1.6],[.9,1.3,.4]],
[4,'CISTERN WELL',[0,.1,.9],
[6.4,2.2,4.8]],
[5,'STORM WINDOW · BAROGRAPH',[-3.2,4.3,-5.3],
[4.2,5.4,.4]],
[6,'LOCK 3 · BULKHEAD',[0,4.85,-5.2],
[2.6,2.8,.6]],
].map(([n,name,setPosition,size])=>[n,{name,setPosition,size}
]))
export const STATION_CAMERAS=Object.fromEntries([
[0,[0,5.7,10.6],
[0,3.05,-2.8],51],
[1,[-3.4,3.7,2.6],[-5.6,3.2,-.4],46],
[2,[3,3.6,3.4],
[5.3,2.8,.8],46],
[3,[-.6,5.4,5.8],
[2.4,2.9,-3],50],
[4,[0,5.4,5.2],
[0,.6,.4],50],
[5,[.4,4.8,.6],[-3.5,4.5,-5.4],48],
[6,[0,6,4.8],
[0,3.3,-5],54],
].map(([n,setPosition,look,fov])=>[n,{setPosition,look,fov}
]));
export const INTERACTIVE_HOTSPOTS=[
...Object.entries(STATIONS).map(([n,s])=>({
  stn:+n,setPosition:s.setPosition,addBox:[Math.max(1.4,s.size[0]),Math.max(1.6,s.size[1]),1.2]
})),// stn, position, addBox
...[[3,[4.72,4.72,-5],
[1.5,2,1]],
[3,[5.8,3.6,-2.55],
[2.3,2.8,1.2]],
[1,[-2.52,2.7,-.92],
[1.4,3.6,.9]],
[6,[2.35,4.6,-5.1],[.9,1.3,.8]],
[5,[-6,3.7,-3.8],
[1.3,1.6,1]],
[4,[0,1.3,1.2],
[6.4,2.6,4.8]],
[1,[-5.35,3.7,.55],
[1.9,2.6,1.2]],
[6,[.35,2.9,-2.42],
[2.6,.8,.6]],
].map(([stn,setPosition,addBox])=>({stn,setPosition,addBox}))];
export const CLUE_PLAQUES={
  pilaster:'1.8M · V-5',floorP:'SEAL = [A] SEA−WELL | [B] BARO DRIFT | [C] BEACON | [D] VANE',chalk:'KEYPAD = MANO + CARD',
  log:'0 = DRY · 5 = 1.8M · 9 = 3.0M — never open the seal dry. — E. Voss, keeper',interkom:'STALL MONITOR · HINTS UNLOCK ONLY AFTER 90s STALL OR 5 WRONG TRIES',
}
