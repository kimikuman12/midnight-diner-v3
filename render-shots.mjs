// MIDNIGHT DINER v3 screenshot renderer — stdlib only (zlib PNG encoder).
// Bright, dense twin panels; large distinct entities; HUD strip only.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";

const W = 1280, H = 720;
const hex = (s) => [parseInt(s.slice(1,3),16), parseInt(s.slice(3,5),16), parseInt(s.slice(5,7),16)];
class Cv {
  constructor(){ this.p = new Uint8Array(W*H*3); }
  set(x,y,c){ x|=0; y|=0; if(x<0||y<0||x>=W||y>=H) return; const i=(y*W+x)*3; this.p[i]=c[0]; this.p[i+1]=c[1]; this.p[i+2]=c[2]; }
  rect(x,y,w,h,col){ const c=hex(col); for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) this.set(i,j,c); }
  frame(x,y,w,h,col,t=4){ this.rect(x,y,w,t,col); this.rect(x,y+h-t,w,t,col); this.rect(x,y,t,h,col); this.rect(x+w-t,y,t,h,col); }
  circ(cx,cy,r,col){ const c=hex(col); for(let j=cy-r;j<=cy+r;j++) for(let i=cx-r;i<=cx+r;i++) if((i-cx)**2+(j-cy)**2<=r*r) this.set(i,j,c); }
  ring(cx,cy,r,col,t=7){ const c=hex(col); for(let j=cy-r-t;j<=cy+r+t;j++) for(let i=cx-r-t;i<=cx+r+t;i++){ const d=Math.hypot(i-cx,j-cy); if(d>=r-t/2&&d<=r+t/2) this.set(i,j,c); } }
  ell(cx,cy,rx,ry,col){ const c=hex(col); for(let j=cy-ry;j<=cy+ry;j++) for(let i=cx-rx;i<=cx+rx;i++) if(((i-cx)/rx)**2+((j-cy)/ry)**2<=1) this.set(i,j,c); }
  tri(x1,y1,x2,y2,x3,y3,col){ const c=hex(col); const minx=Math.min(x1,x2,x3),maxx=Math.max(x1,x2,x3),miny=Math.min(y1,y2,y3),maxy=Math.max(y1,y2,y3);
    const s=(ax,ay,bx,by,px,py)=>(px-bx)*(ay-by)-(ax-bx)*(py-by);
    for(let j=miny;j<=maxy;j++) for(let i=minx;i<=maxx;i++){ const d1=s(x1,y1,x2,y2,i,j),d2=s(x2,y2,x3,y3,i,j),d3=s(x3,y3,x1,y1,i,j);
      if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))) this.set(i,j,c); } }
  line(x1,y1,x2,y2,col,t=4){ const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1); for(let k=0;k<=n;k++) this.circ(x1+(x2-x1)*k/n, y1+(y2-y1)*k/n, t/2, col); }
  text(str,x,y,scale,col,align="left"){ let cx = align==="center" ? x - textW(str,scale)/2 : align==="right" ? x - textW(str,scale) : x;
    for(const ch of str.toUpperCase()){ const g=FONT[ch]||FONT[" "];
      for(let r=0;r<7;r++) for(let cI=0;cI<5;cI++) if(g[r][cI]==="#") this.rect(cx+cI*scale, y+r*scale, scale, scale, col);
      cx += 6*scale; } }
  png(path){ const raw=Buffer.alloc(H*(1+W*3));
    for(let j=0;j<H;j++){ raw[j*(1+W*3)]=0; Buffer.from(this.p.buffer, j*W*3, W*3).copy(raw, j*(1+W*3)+1); }
    const chunk=(type,data)=>{ const len=Buffer.alloc(4); len.writeUInt32BE(data.length);
      const td=Buffer.concat([Buffer.from(type),data]); const crc=Buffer.alloc(4); crc.writeUInt32BE(crc32(td)>>>0);
      return Buffer.concat([len,td,crc]); };
    const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(W,0); ihdr.writeUInt32BE(H,4); ihdr[8]=8; ihdr[9]=2;
    const out=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk("IHDR",ihdr),
      chunk("IDAT",deflateSync(raw,{level:9})), chunk("IEND",Buffer.alloc(0))]);
    writeFileSync(path,out); console.log(path, out.length, "bytes"); }
}
const CRC_TABLE=(()=>{ const t=[]; for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function crc32(buf){ let c=0xFFFFFFFF; for(const b of buf) c=CRC_TABLE[(c^b)&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
const textW=(s,sc)=>s.length*6*sc-sc;
const F=(...r)=>r;
const FONT={
"A":F(".###.","#...#","#...#","#####","#...#","#...#","#...#"),"B":F("####.","#...#","#...#","####.","#...#","#...#","####."),
"C":F(".####","#....","#....","#....","#....","#....",".####"),"D":F("####.","#...#","#...#","#...#","#...#","#...#","####."),
"E":F("#####","#....","#....","####.","#....","#....","#####"),"F":F("#####","#....","#....","####.","#....","#....","#...."),
"G":F(".####","#....","#....","#.###","#...#","#...#",".###."),"H":F("#...#","#...#","#...#","#####","#...#","#...#","#...#"),
"I":F("#####","..#..","..#..","..#..","..#..","..#..","#####"),"J":F("..###","...#","...#","...#","...#","#..#",".##.."),
"K":F("#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"),"L":F("#....","#....","#....","#....","#....","#....","#####"),
"M":F("#...#","##.##","#.#.#","#.#.#","#...#","#...#","#...#"),"N":F("#...#","##..#","#.#.#","#..##","#...#","#...#","#...#"),
"O":F(".###.","#...#","#...#","#...#","#...#","#...#",".###."),"P":F("####.","#...#","#...#","####.","#....","#....","#...."),
"Q":F(".###.","#...#","#...#","#...#","#.#.#","#..#.",".##.#"),"R":F("####.","#...#","#...#","####.","#.#..","#..#.","#...#"),
"S":F(".####","#....","#....",".###.","....#","....#","####."),"T":F("#####","..#..","..#..","..#..","..#..","..#..","..#.."),
"U":F("#...#","#...#","#...#","#...#","#...#","#...#",".###."),"V":F("#...#","#...#","#...#","#...#","#...#",".#.#.","..#.."),
"W":F("#...#","#...#","#...#","#.#.#","#.#.#","##.##","#...#"),"X":F("#...#",".#.#.","..#..","..#..","..#..",".#.#.","#...#"),
"Y":F("#...#","#...#",".#.#.","..#..","..#..","..#..","..#.."),"Z":F("#####","....#","...#.","..#..",".#...","#....","#####"),
"0":F(".###.","#..##","#.#.#","##..#","#...#","#...#",".###."),"1":F("..#..",".##..","..#..","..#..","..#..","..#..","#####"),
"2":F(".###.","#...#","....#","...#.","..#..",".#...","#####"),"3":F("#####","...#.","..#..","...#.","....#","#...#",".###."),
"4":F("...#.","..##.",".#.#.","#..#.","#####","...#.","...#."),"5":F("#####","#....","####.","....#","....#","#...#",".###."),
"6":F("..#..",".#...","#....","####.","#...#","#...#",".###."),"7":F("#####","....#","...#.","..#..","..#..","..#..","..#.."),
"8":F(".###.","#...#","#...#",".###.","#...#","#...#",".###."),"9":F(".###.","#...#","#...#",".####","....#","...#.","..#.."),
" ":F(".....",".....",".....",".....",".....",".....","....."),":":F(".....","..#..","..#..",".....","..#..","..#..","....."),
"/":F("....#","....#","...#.","..#..",".#...","#....","#...."),"-":F(".....",".....",".....","#####",".....",".....","....."),
".":F(".....",".....",".....",".....",".....",".##..",".##.."),"!":F("..#..","..#..","..#..","..#..","..#..",".....","..#.."),
"+":F(".....","..#..","..#..","#####","..#..","..#..","....."),"'":F("..#..","..#..",".#...",".....",".....",".....","....."),
"?":F(".###.","#...#","....#","...#.","..#..",".....","..#.."),"(":F("...#.","..#..",".#...",".#...",".#...","..#..","...#."),
")":F(".#...","..#..","...#.","...#.","...#.","..#..",".#..."),"&":F(".##..","#..#.","#.#..",".#...","#.#.#","#..#.",".##.#"),
};
const PAL=["#e63946","#f4842c","#f4b41a","#2a9d8f","#118ab2","#7b5ea7","#ef6aa5","#5aa469","#e76f51","#4361ee"];
function pill(cv,x,y,w,h,col){ cv.rect(x+8,y,w-16,h,col); cv.circ(x+8,y+h/2,h/2,col); cv.circ(x+w-8,y+h/2,h/2,col); }
function hud(cv,left,mid,right){
  cv.rect(0,0,W,68,"#fff3d6"); cv.rect(0,64,W,4,"#e63946");
  for(let i=0;i<32;i++) cv.circ(20+i*40,8,5,PAL[i%10]);
  cv.text("MIDNIGHT DINER v3",16,24,3,"#173f5f");
  pill(cv,404,14,424,42,"#173f5f"); cv.text(mid,616,24,3,"#ffffff","center");
  pill(cv,840,14,190,42,"#e63946"); cv.text(left,935,24,3,"#ffffff","center");
  pill(cv,1042,14,224,42,"#f4b41a"); cv.text(right,1154,24,3,"#173f5f","center");
}
// ---- scene entities (large, distinct) ----
function passenger(cv,x,y,skin,hat,hatCol,body,mouth=1){
  cv.rect(x-34,y+34,68,58,body); cv.rect(x-34,y+34,68,10,"#ffffff");
  cv.circ(x,y,32,skin); cv.circ(x-11,y-2,4,"#22223b"); cv.circ(x+11,y-2,4,"#22223b");
  cv.circ(x-20,y+10,7,"#ffb3a7"); cv.circ(x+20,y+10,7,"#ffb3a7");
  if(mouth) cv.line(x-8,y+13,x,y+18,"#9d3b47",4), cv.line(x,y+18,x+8,y+13,"#9d3b47",4);
  else cv.circ(x,y+15,6,"#9d3b47");
  if(hat==="cap"){ cv.ell(x,y-24,34,16,hatCol); cv.rect(x-40,y-26,80,8,hatCol); }
  if(hat==="tall"){ cv.rect(x-20,y-68,40,44,hatCol); cv.rect(x-34,y-26,68,9,hatCol); cv.rect(x-20,y-38,40,9,"#f4b41a"); }
  if(hat==="bow"){ cv.tri(x,y-34,x-30,y-50,x-30,y-18,hatCol); cv.tri(x,y-34,x+30,y-50,x+30,y-18,hatCol); cv.circ(x,y-34,9,"#f4b41a"); }
  if(hat==="chef"){ cv.circ(x-16,y-34,17,"#ffffff"); cv.circ(x+16,y-34,17,"#ffffff"); cv.circ(x,y-46,19,"#ffffff"); cv.rect(x-28,y-30,56,12,hatCol); }
  if(hat==="scarf"){ cv.ell(x,y-22,34,20,hatCol); cv.rect(x+22,y-20,14,44,hatCol); }
}
function cat(cv,x,y,s=1){
  cv.tri(x-26*s,y-18*s,x-30*s,y-46*s,x-6*s,y-30*s,"#f4842c"); cv.tri(x+26*s,y-18*s,x+30*s,y-46*s,x+6*s,y-30*s,"#f4842c");
  cv.circ(x,y,30*s,"#f6a44a"); cv.ell(x,y+12*s,16*s,11*s,"#fff3d6");
  cv.circ(x-11*s,y-4*s,4*s,"#22223b"); cv.circ(x+11*s,y-4*s,4*s,"#22223b");
  cv.tri(x-5*s,y+5*s,x+5*s,y+5*s,x,y+11*s,"#e63946");
  cv.rect(x-24*s,y-42*s,48*s,16*s,"#173f5f"); cv.rect(x-30*s,y-28*s,60*s,7*s,"#173f5f"); cv.circ(x,y-34*s,6*s,"#f4b41a");
  cv.rect(x-22*s,y+26*s,44*s,34*s,"#e63946"); cv.circ(x,y+40*s,6*s,"#f4b41a");
}
function dish(cv,x,y,col,top){
  cv.ell(x,y,42,15,"#ffffff"); cv.ell(x,y-3,34,12,col);
  cv.circ(x-12,y-9,9,top); cv.circ(x+8,y-12,11,top); cv.circ(x+20,y-7,7,"#5aa469");
  cv.line(x-16,y-22,x-12,y-34,"#9ad1d4",4); cv.line(x+4,y-24,x+8,y-36,"#9ad1d4",4);
}
function jar(cv,x,y,col,label){
  cv.rect(x,y,36,50,col); cv.rect(x+3,y-9,30,10,"#8a5a33"); cv.rect(x+6,y+14,24,20,"#fff8e6");
  cv.circ(x+18,y+24,7,label); cv.rect(x+4,y+4,6,40,"#ffffff");
}
function lamp(cv,x,y,col){
  cv.line(x,y-38,x,y,col==="#f4b41a"?"#8a5a33":"#8a5a33",4);
  cv.tri(x-34,y+26,x+34,y+26,x,y-6,col); cv.circ(x,y+30,11,"#ffe9a8"); cv.ring(x,y+30,15,"#f4b41a",3);
}
function plant(cv,x,y,flower){
  cv.tri(x-24,y+34,x+24,y+34,x+15,y+70,"#c65d3b"); cv.tri(x-24,y+34,x-15,y+70,x+15,y+70,"#c65d3b");
  for(const [dx,dy] of [[-18,-10],[0,-24],[18,-10],[-10,4],[10,4]]) cv.ell(x+dx,y+dy,11,17,"#2f9e5f");
  cv.circ(x-16,y-22,8,flower); cv.circ(x+14,y-30,8,flower); cv.circ(x,y-8,7,"#ffffff");
}
function picture(cv,x,y,kind){
  cv.rect(x,y,84,64,"#8a5a33"); cv.rect(x+6,y+6,72,52,"#bfe8f5");
  if(kind===0){ cv.tri(x+10,y+52,x+34,y+18,x+58,y+52,"#2a9d8f"); cv.tri(x+38,y+52,x+58,y+26,x+74,y+52,"#173f5f"); cv.circ(x+62,y+16,9,"#f4b41a"); }
  if(kind===1){ cv.circ(x+42,y+30,20,"#f4842c"); cv.ell(x+42,y+52,34,9,"#118ab2"); }
  if(kind===2){ cv.rect(x+16,y+34,52,18,"#e63946"); cv.circ(x+28,y+54,8,"#22223b"); cv.circ(x+58,y+54,8,"#22223b"); cv.rect(x+26,y+20,30,15,"#f4b41a"); }
  if(kind===3){ cv.circ(x+30,y+26,14,"#ef6aa5"); cv.circ(x+54,y+26,14,"#7b5ea7"); cv.line(x+42,y+38,x+42,y+54,"#2f9e5f",5); }
}

// One diner car panel. swapped=true applies the 9 night swaps.
function panel(cv,ox,oy,swapped){
  // bright cream wall with warm bands + polka dots
  cv.rect(ox,oy,624,636,"#fff3d6");
  const wallShades=["#fff6df","#ffe9c4","#fff1d2","#ffe3b3","#fff8e6","#ffedcb","#fff3d6","#ffe6ba"];
  for(let i=0;i<8;i++) cv.rect(ox,oy+i*80,624,40,wallShades[i]);
  for(let r=0;r<10;r++) for(let cI=0;cI<16;cI++) cv.circ(ox+22+cI*40+(r%2)*18,oy+150+r*48,4,PAL[(r+cI)%10]);
  // window band: dawn sky, hills, sun/moon swap, curtains
  const sky=["#ffd9a0","#ffe3b3","#cdeef7","#a8dff0","#8fd3ea","#7cc7e4"];
  sky.forEach((c,i)=>cv.rect(ox+10,oy+10+i*20,604,20,c));
  for(let i=0;i<4;i++){ const wx=ox+16+i*150;
    cv.tri(wx,oy+128,wx+70,oy+52,wx+140,oy+128,i%2?"#5aa469":"#2a9d8f");
    cv.circ(wx+34,oy+42,7,"#ffffff"); cv.circ(wx+52,oy+36,9,"#ffffff"); cv.circ(wx+70,oy+42,7,"#ffffff");
    cv.line(wx+96,oy+34,wx+106,oy+26,"#173f5f",3); cv.line(wx+106,oy+26,wx+116,oy+34,"#173f5f",3);
    cv.frame(wx,oy+12,140,116,"#8a5a33",7); cv.rect(wx+66,oy+12,7,116,"#8a5a33");
    cv.tri(wx,oy+12,wx+34,oy+12,wx,oy+86,"#e63946"); cv.tri(wx+140,oy+12,wx+106,oy+12,wx+140,oy+86,"#e63946");
    cv.circ(wx+12,oy+34,5,"#ffffff"); cv.circ(wx+128,oy+34,5,"#ffffff");
  }
  if(swapped){ cv.circ(ox+548,oy+52,24,"#f7ead1"); cv.circ(ox+560,oy+44,20,"#ffd9a0"); }
  else { cv.circ(ox+548,oy+52,24,"#f4b41a"); for(let k=0;k<8;k++){ const a=k*Math.PI/4;
    cv.line(ox+548+Math.cos(a)*30,oy+52+Math.sin(a)*30,ox+548+Math.cos(a)*40,oy+52+Math.sin(a)*40,"#f4842c",5); } }
  // bunting
  for(let i=0;i<16;i++) cv.tri(ox+14+i*38,oy+134,ox+48+i*38,oy+134,ox+31+i*38,oy+160,PAL[i%10]);
  // menu board with dish rows
  cv.rect(ox+14,oy+166,158,118,"#173f5f"); cv.frame(ox+14,oy+166,158,118,"#f4b41a",5);
  cv.text("MENU",ox+93,oy+176,3,"#f4b41a","center");
  for(let r=0;r<4;r++){ cv.circ(ox+38,oy+212+r*18,7,PAL[r*2]); cv.rect(ox+54,oy+208+r*18,72-(r%2)*18,7,"#ffffff");
    cv.text(String(3+r),ox+152,oy+204+r*18,2,"#ffe9a8","right"); }
  // shelves of big jars (swap: one jar turns purple / vanishes colour)
  for(let s=0;s<2;s++){ const sy=oy+196+s*72; cv.rect(ox+190,sy+52,420,10,"#8a5a33");
    for(let i=0;i<9;i++){ let col=PAL[(i+s*3)%10];
      if(swapped&&s===0&&i===4) col="#7b5ea7"; if(!swapped&&s===0&&i===4) col="#f4b41a";
      jar(cv,ox+198+i*46,sy,col,PAL[(i+5)%10]); } }
  // pictures (swap: 3rd picture train -> sun) — found #2
  picture(cv,ox+18,oy+300,0); picture(cv,ox+150,oy+300,3);
  picture(cv,ox+400,oy+300,swapped?1:2); picture(cv,ox+522,oy+300,0);
  // lamps (swap: middle lamp red -> teal) — found #1
  lamp(cv,ox+120,oy+286,"#f4842c"); lamp(cv,ox+312,oy+286,swapped?"#118ab2":"#e63946"); lamp(cv,ox+504,oy+286,"#ef6aa5");
  // clock (swap: hands move)
  cv.circ(ox+312,oy+352,36,"#ffffff"); cv.ring(ox+312,oy+352,36,"#173f5f",7);
  for(let k=0;k<12;k++){ const a=k*Math.PI/6; cv.circ(ox+312+Math.cos(a)*27,oy+352+Math.sin(a)*27,3,"#173f5f"); }
  cv.line(ox+312,oy+352,ox+312,oy+330,"#e63946",6);
  if(swapped) cv.line(ox+312,oy+352,ox+292,oy+364,"#173f5f",6); else cv.line(ox+312,oy+352,ox+332,oy+364,"#173f5f",6);
  cv.circ(ox+312,oy+352,6,"#f4b41a");
  // passengers, big and distinct (swap: passenger 3 hat tall navy -> red bow) — found #3
  passenger(cv,ox+78,oy+448,"#ffd9b3","cap","#118ab2","#2a9d8f");
  passenger(cv,ox+212,oy+448,"#c68642","bow","#ef6aa5","#f4b41a");
  if(swapped) passenger(cv,ox+452,oy+448,"#8d5524","bow","#e63946","#7b5ea7",0);
  else passenger(cv,ox+452,oy+448,"#8d5524","tall","#173f5f","#7b5ea7");
  passenger(cv,ox+562,oy+448,"#ffe0bd","chef","#e63946","#118ab2");
  // cat conductor, small, inside the panel
  cat(cv,ox+330,oy+452,0.95);
  plant(cv,ox+140,oy+452,swapped?"#7b5ea7":"#e63946"); plant(cv,ox+510,oy+452,"#f4842c");
  // counter with big dishes (swap: dish 2 soup -> green) — found #4
  cv.rect(ox+8,oy+516,608,58,"#c97b4a"); cv.rect(ox+8,oy+516,608,12,"#8a5a33");
  const grain=["#b96f3e","#d68a52","#a86434","#e09a5f","#bf7440","#ce8148"];
  grain.forEach((c,i)=>cv.rect(ox+8,oy+530+i*7,608,3,c));
  for(let i=0;i<24;i++) cv.circ(ox+24+i*25,oy+544+(i%3)*9,3,grain[i%6]);
  for(let i=0;i<6;i++){ const dx=ox+62+i*102;
    dish(cv,dx,oy+510, swapped&&i===1?"#2f9e5f":PAL[(i*3)%10], PAL[(i*3+4)%10]);
    cv.rect(dx+34,oy+500,22,18,PAL[(i+2)%10]); cv.ring(dx+60,oy+509,8,PAL[(i+2)%10],4); }
  // checkered floor, luggage (swap: stripe colour), stools
  for(let r=0;r<2;r++) for(let cI=0;cI<16;cI++) cv.rect(ox+cI*39,oy+574+r*31,39,31,(r+cI)%2?"#ffd9a0":"#fff8e6");
  cv.rect(ox+24,oy+582,86,46,"#118ab2"); cv.rect(ox+24,oy+598,86,12,swapped?"#e63946":"#f4b41a");
  cv.frame(ox+24,oy+582,86,46,"#173f5f",4); cv.rect(ox+52,oy+570,30,14,"#8a5a33");
  cv.rect(ox+512,oy+582,86,46,"#ef6aa5"); cv.rect(ox+512,oy+598,86,12,"#ffffff");
  cv.frame(ox+512,oy+582,86,46,"#173f5f",4); cv.rect(ox+540,oy+570,30,14,"#8a5a33");
  for(let i=0;i<4;i++){ const sx=ox+170+i*96; cv.ell(sx,oy+592,30,11,PAL[i*2+1]); cv.rect(sx-5,oy+600,10,26,"#8a5a33"); }
  cv.frame(ox,oy,624,636,"#173f5f",6);
}
function shot1(){
  const cv=new Cv(); cv.rect(0,0,W,H,"#fff3d6");
  hud(cv,"4 OF 9","SOUP SLEEPER 01:47","SCORE 1280");
  panel(cv,8,76,false); panel(cv,648,76,true);
  // exactly 4 found rings + checks on the swapped panel
  const found=[[648+312,76+298],[648+442,76+332],[648+452,76+432],[648+164,76+504]];
  for(const [x,y] of found){ cv.ring(x,y,52,"#e63946",9); cv.circ(x+44,y-44,17,"#2f9e5f");
    cv.line(x+35,y-44,x+42,y-36,"#ffffff",6); cv.line(x+42,y-36,x+54,y-53,"#ffffff",6); }
  // hint paws in HUD gap
  for(let i=0;i<3;i++){ const x=336+i*22; cv.ell(x,38,8,10,"#f4842c");
    cv.circ(x-8,26,4,"#f4842c"); cv.circ(x,22,4,"#f4842c"); cv.circ(x+8,26,4,"#f4842c"); }
  return cv;
}
const CARS=[["SOUP SLEEPER","#e63946"],["PANCAKE PARLOR","#f4842c"],["NOODLE NIGHTS","#f4b41a"],["BERRY BERTH","#ef6aa5"],
["CURRY COACH","#2a9d8f"],["PIZZA PLATFORM","#118ab2"],["SUSHI SIDING","#7b5ea7"],["TACO TUNNEL","#5aa469"],
["WAFFLE WAGON","#e76f51"],["RAMEN RIDGE","#4361ee"],["DUMPLING DEPOT","#c65d3b"],["DAWN DINER","#173f5f"]];
function shot2(){
  const cv=new Cv(); cv.rect(0,0,W,H,"#fff3d6");
  hud(cv,"9 SWAPS","12 CARS TO DAWN","STARS 27/36");
  CARS.forEach(([name,col],i)=>{
    const x=14+(i%4)*316, y=82+Math.floor(i/4)*208;
    cv.rect(x,y,300,194,"#ffffff"); cv.frame(x,y,300,194,col,6);
    cv.rect(x+10,y+10,280,86,"#a8dff0"); cv.rect(x+10,y+10,280,30,"#ffd9a0");
    cv.circ(x+252,y+36,16,"#f4b41a");
    cv.tri(x+10,y+96,x+80,y+40,x+150,y+96,"#5aa469"); cv.tri(x+120,y+96,x+190,y+52,x+260,y+96,"#2a9d8f");
    // carriage body with faces + dishes in windows
    cv.rect(x+18,y+78,264,58,col);
    for(let wI=0;wI<4;wI++){ const wx=x+30+wI*64; cv.rect(wx,y+86,52,42,"#fff8e6"); cv.frame(wx,y+86,52,42,"#173f5f",3);
      if((i+wI)%2){ cv.circ(wx+26,y+106,13,["#ffd9b3","#c68642","#8d5524","#ffe0bd"][(i+wI)%4]);
        cv.ell(wx+26,y+94,15,7,PAL[(i+wI)%10]); cv.circ(wx+21,y+105,2,"#22223b"); cv.circ(wx+31,y+105,2,"#22223b"); }
      else dish(cv,wx+26,y+116,PAL[(i+wI)%10],PAL[(i+wI+4)%10]); }
    cv.circ(x+58,y+142,14,"#22223b"); cv.circ(x+242,y+142,14,"#22223b");
    cv.circ(x+58,y+142,6,"#f4b41a"); cv.circ(x+242,y+142,6,"#f4b41a");
    cat(cv,x+150,y+112,0.55);
    cv.text(`${i+1}. ${name}`,x+150,y+162,2,"#173f5f","center");
    cv.rect(x+18,y+180,170,8,"#e5d9bd"); cv.rect(x+18,y+180,170*((i%4)+1)/4,8,"#2f9e5f");
    for(let s=0;s<3;s++) cv.circ(x+216+s*26,y+184,9, s< (i%3)+1 ? "#f4b41a":"#e5d9bd");
  });
  return cv;
}
const RANKS=["DISHWASHER","PORTER","STEWARD","WAITER","COOK","CHEF","CONDUCTOR","CAPTAIN","MAITRE D","NIGHT OWL","DAWN LEGEND","GRAND CONDUCTOR"];
function shot3(){
  const cv=new Cv(); cv.rect(0,0,W,H,"#fff3d6");
  hud(cv,"RANK 7/12","96 DISHES 48 FACES","SCORE 1280");
  // left: 12 ranks ladder
  cv.rect(14,82,430,622,"#ffffff"); cv.frame(14,82,430,622,"#173f5f",6);
  cv.text("12 RANKS TO DAWN",229,94,3,"#173f5f","center");
  RANKS.forEach((r,i)=>{ const y=130+i*47, done=i<7;
    cv.rect(28,y,402,40,done?"#ffe9c4":"#f3ead2");
    cv.circ(58,y+20,16,done?"#f4b41a":"#d9cdb2"); cv.text(String(i+1),58,y+12,2,"#173f5f","center");
    cv.text(r,88,y+12,2,"#173f5f");
    for(let s=0;s<3;s++) cv.circ(352+s*26,y+20,9, done&&s<3-(i%2)?"#f4842c":"#e5d9bd");
    if(i===6) cv.text("YOU",300,y+12,2,"#e63946"); });
  // right top: dish collection (48 shown of 96)
  cv.rect(460,82,806,330,"#ffffff"); cv.frame(460,82,806,330,"#e63946",6);
  cv.text("DISH COLLECTION - 96 TO FIND",863,94,3,"#173f5f","center");
  for(let r=0;r<4;r++) for(let cI=0;cI<12;cI++){ const x=500+cI*66, y=158+r*66, k=r*12+cI;
    if(k<40){ dish(cv,x,y,PAL[k%10],PAL[(k+4)%10]); } else { cv.ell(x,y,34,13,"#e5d9bd"); cv.text("?",x,y-16,3,"#b8a888","center"); } }
  // right bottom: passenger faces
  cv.rect(460,428,806,276,"#ffffff"); cv.frame(460,428,806,276,"#2a9d8f",6);
  cv.text("48 PASSENGERS TO MEET",863,440,3,"#173f5f","center");
  const skins=["#ffd9b3","#c68642","#8d5524","#ffe0bd"], hats=["cap","tall","bow","chef","scarf"];
  for(let r=0;r<2;r++) for(let cI=0;cI<12;cI++){ const x=502+cI*66, y=540+r*104, k=r*12+cI;
    if(k<20){ cv.rect(x-24,y+26,48,30,PAL[(k+3)%10]); cv.circ(x,y,25,skins[k%4]);
      cv.circ(x-9,y-2,3,"#22223b"); cv.circ(x+9,y-2,3,"#22223b");
      cv.circ(x-15,y+8,6,"#ffb3a7"); cv.circ(x+15,y+8,6,"#ffb3a7");
      cv.line(x-6,y+10,x,y+15,"#9d3b47",4); cv.line(x,y+15,x+6,y+10,"#9d3b47",4);
      const ht=hats[k%5], hc=PAL[k%10];
      if(ht==="cap"){ cv.ell(x,y-19,27,12,hc); cv.rect(x-31,y-21,62,7,hc); }
      if(ht==="tall"){ cv.rect(x-15,y-52,30,34,hc); cv.rect(x-26,y-20,52,8,hc); }
      if(ht==="bow"){ cv.tri(x,y-26,x-24,y-40,x-24,y-14,hc); cv.tri(x,y-26,x+24,y-40,x+24,y-14,hc); cv.circ(x,y-26,7,"#f4b41a"); }
      if(ht==="chef"){ cv.circ(x-12,y-26,13,"#ffffff"); cv.circ(x+12,y-26,13,"#ffffff"); cv.circ(x,y-36,14,"#ffffff"); cv.rect(x-21,y-23,42,9,hc); }
      if(ht==="scarf"){ cv.ell(x,y-17,27,15,hc); cv.rect(x+17,y-15,11,34,hc); } }
    else { cv.circ(x,y,25,"#e5d9bd"); cv.text("?",x,y-10,3,"#b8a888","center"); } }
  return cv;
}
mkdirSync("screenshots",{recursive:true});
shot1().png("screenshots/1-play.png");
shot2().png("screenshots/2-cars.png");
shot3().png("screenshots/3-ranks.png");
