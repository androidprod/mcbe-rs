"use client";

import { useEffect, useRef, useState } from "react";

type Point = [number, number, number];
type Model = {name:string; properties:Record<string,string|number>; boxes:number[][]};
export type Volume = { layers: string[][]; player: Point; bottom: number;
  cells?: (number[]|null)[]; palette?: Record<string,Model>; origin?:Point; registry_size?:number };
type Face = { corners: Point[]; color: string; depth: number; texture?:string; side:boolean };
let available = new Set<string>();
const images = new Map<string, HTMLImageElement>();
function texture(name?:string) {
  if(!name || !available.has(name)) return;
  let img=images.get(name);
  if(!img) {
    img=new Image(); images.set(name,img);
    img.onload=()=>window.dispatchEvent(new Event("voxel-texture"));
    img.src=`/block-textures/${encodeURIComponent(name)}.png`;
  }
  return img.complete && img.naturalWidth ? img : undefined;
}
function names(id?:string):[string,string] | undefined {
  if(!id) return;
  const n=id.replace(/^minecraft:/,"");
  if(n==="grass_block") return ["grass_carried","grass_side_carried"];
  if(n==="grass_path" || n==="dirt_path") return ["grass_path_top","grass_path_side"];
  if(n==="short_grass" || n==="tall_grass") return ["tallgrass","tallgrass"];
  if(n.endsWith("_log")) {const log="log_"+n.slice(0,-4);return [log+"_top",log];}
  if(n.endsWith("_planks")) {const wood="planks_"+n.slice(0,-7);return [wood,wood];}
  // Bedrock's vanilla pack names many block textures after the block, but
  // also uses a few common suffix conventions. Prefer an exact texture when
  // present and let the renderer fall back to the name-derived material.
  return [n,n];
}
const materials: Record<string, [number, number, number]> = {
  "#": [121, 156, 99], "=": [170, 143, 94], "-": [146, 148, 144],
  "^": [146, 148, 144], "+": [63, 130, 103], u: [128, 124, 143],
  b:[117,169,76], g:[92,164,64], s:[153,143,127],
};

function draw(canvas: HTMLCanvasElement, volume: Volume, yaw: number, pitch: number, zoom: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const dpi = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpi);
  canvas.height = Math.round(h * dpi);
  ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
  const scale = Math.min(w / 17, h / 14) * zoom;
  const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const faces: Face[] = [];
  let textures: [string,string] | undefined;
  const depth = ([x,y,z]: Point) => (x*s + z*c)*cp + y*sp;
  const project = ([x,y,z]: Point) => {
    x -= 5.5; z -= 5.5; y -= volume.player[1];
    return [w/2 + (x*c-z*s)*scale, h*.50 + ((x*s+z*c)*sp-y*cp)*scale];
  };
  function box(x:number,y:number,z:number,a:number,b:number,d:number,
               rgb:number[], visible: boolean[]) {
    const x1=x+a,y1=y+b,z1=z+d;
    function face(corners: Point[], shade:number) {
      faces.push({corners, depth: corners.reduce((n,p)=>n+depth(p),0)/4,
        color:`rgb(${rgb.map(v=>Math.round(v*shade)).join(",")})`,
        texture:textures?.[shade===1?0:1],side:shade!==1});
    }
    if (visible[0]) face([[x,y1,z],[x1,y1,z],[x1,y1,z1],[x,y1,z1]],1);
    const sx = s>=0 ? x1 : x, sz = c>=0 ? z1 : z;
    if (visible[1]) face([[sx,y,z],[sx,y1,z],[sx,y1,z1],[sx,y,z1]],.68);
    if (visible[2]) face([[x,y,sz],[x,y1,sz],[x1,y1,sz],[x1,y,sz]],.83);
  }
  const tile = (x:number,y:number,z:number) => volume.layers[y]?.[z]?.[x];
  volume.layers.forEach((rows,y)=>rows.forEach((row,z)=>[...row].forEach((t,x)=>{
    // The API terrain includes the complete Bedrock palette, so symbols
    // outside the small legacy ASCII palette must still produce geometry.
    // The palette's block name below supplies its texture when available.
    const rgb = materials[t] ?? [128, 128, 128];
    const full = (v:string|undefined) => v==="#" || v==="b";
    const ids = volume.cells?.[(y*11+z)*11+x];
    const model = ids?.map(id=>volume.palette?.[id]).find(m=>m && m.name!=="minecraft:air");
    textures=names(model?.name);
    if(t==="g") {
      if(texture(textures?.[1])) {
        box(x+.1,y,z+.5,.8,.9,.005,rgb,[false,false,true]);
        box(x+.5,y,z+.1,.005,.9,.8,rgb,[false,true,false]);
        return;
      }
      for(const [off,height] of [[.2,.49],[.45,.72],[.7,.53]]) {
        box(x+off,y,z+off,.09,height,.12,rgb,[true,true,true]);
      }
      return;
    }
    if(t==="b") {
      const sideX=!full(tile(x+(s>=0?1:-1),y,z)),sideZ=!full(tile(x,y,z+(c>=0?1:-1)));
      box(x,y,z,1,1,1,rgb,[!full(tile(x,y+1,z)),sideX,sideZ]);
      return;
    }
    if((t==="s" || t==="u") && model?.boxes.length) {
      for(const [x0,y0,z0,x1,y1,z1] of model.boxes)
        box(x+x0,y+y0,z+z0,x1-x0,y1-y0,z1-z0,rgb,[true,true,true]);
      return;
    }
    const top = t==="-" ? .5 : t==="=" ? .9375 : 1;
    const base = t==="^" ? .5 : 0;
    const margin = t==="+" ? .35 : 0;
    box(x+margin,y+base,z+margin,1-2*margin,top-base,1-2*margin,rgb,[
      top<1 || !full(tile(x,y+1,z)),
      !full(tile(x+(s>=0?1:-1),y,z)), !full(tile(x,y,z+(c>=0?1:-1))),
    ]);
  })));
  const [x,y,z]=volume.player;
  textures=undefined;
  box(x-.28,y,z-.2,.56,1.22,.4,[47,111,153],[true,true,true]);
  box(x-.28,y+1.22,z-.28,.56,.56,.56,[255,207,118],[true,true,true]);
  faces.sort((a,b)=>a.depth-b.depth);
  for (const face of faces) {
    ctx.beginPath();
    face.corners.forEach((point,i)=>{
      const [px,py]=project(point);
      if (i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    });
    ctx.closePath();
    const img=texture(face.texture);
    if(img) {
      const points=face.corners.map(project);
      const [o,u,v]=face.side ? [points[1],points[2],points[0]] : [points[0],points[1],points[3]];
      ctx.save();ctx.clip();ctx.imageSmoothingEnabled=false;
      ctx.transform(u[0]-o[0],u[1]-o[1],v[0]-o[0],v[1]-o[1],o[0],o[1]);
      const frame=Math.min(img.naturalWidth,img.naturalHeight);
      ctx.drawImage(img,0,0,frame,frame,0,0,1,1);
      ctx.restore();
    } else {
      ctx.fillStyle=face.color; ctx.fill();
      ctx.strokeStyle="rgba(19,35,38,.23)"; ctx.lineWidth=.65; ctx.stroke();
    }
  }
}

export default function VoxelView({volume,onLook}:{volume:Volume; onLook?:(pitch:number,yaw:number)=>void}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{id:number;x:number;y:number}|null>(null);
  const [camera,setCamera] = useState({yaw:.55,pitch:.60,zoom:1});
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/block-textures.json",{signal:controller.signal}).then(r=>r.json()).then((items:string[])=>{
      if(Array.isArray(items)) {available=new Set(items);window.dispatchEvent(new Event("voxel-texture"));}
    }).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  const [offset,setOffset] = useState<Point>([0,0,0]);
  const [dx,dy,dz]=offset;
  const ids=volume.cells?.[((5+dy)*11+5+dz)*11+5+dx];
  useEffect(()=>{
    const canvas=ref.current;
    if (!canvas) return;
    const redraw=()=>draw(canvas,volume,camera.yaw,camera.pitch,camera.zoom);
    redraw();
    const observer=new ResizeObserver(redraw);
    observer.observe(canvas);
    let frame=0;
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(redraw);};
    window.addEventListener("voxel-texture",schedule);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("voxel-texture",schedule);};
  },[volume,camera]);
  return <div className="voxel">
    <canvas ref={ref} aria-label="Bot 周辺の立体地形。ドラッグでカメラを回転します。"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};}}
      onLostPointerCapture={()=>{drag.current=null;}}
      onPointerUp={e=>{if(drag.current?.id===e.pointerId) onLook?.(camera.pitch*180/Math.PI,180-camera.yaw*180/Math.PI);}}
      onPointerMove={e=>{
        const p=drag.current; if(!p || p.id!==e.pointerId) return;
        const dx=e.clientX-p.x,dy=e.clientY-p.y;
        drag.current={id:p.id,x:e.clientX,y:e.clientY};
        setCamera(v=>({...v,yaw:v.yaw-dx*.012,pitch:Math.max(.18,Math.min(1.45,v.pitch+dy*.009))}));
      }}/>
    <div className="camera" aria-label="カメラ操作">
      <button onClick={()=>setCamera(v=>({...v,yaw:v.yaw-.4}))}>左回転</button>
      <button onClick={()=>setCamera(v=>({...v,yaw:v.yaw+.4}))}>右回転</button>
      <button onClick={()=>setCamera(v=>({...v,zoom:Math.min(2,v.zoom+.2)}))}>拡大</button>
      <button onClick={()=>setCamera(v=>({...v,zoom:Math.max(.6,v.zoom-.2)}))}>縮小</button>
      <button disabled={!onLook} onClick={()=>onLook?.(camera.pitch*180/Math.PI,180-camera.yaw*180/Math.PI)}>Bot をこの向きにする</button>
      <button disabled={!onLook} onClick={()=>onLook?.(0,180-camera.yaw*180/Math.PI)}>水平を見る</button>
    </div>
    <details><summary>周辺ブロックを調べる</summary>
      <p>足場のマスからの差（Y +1 はその上）</p>
      {["X","Y","Z"].map((label,i)=><label key={label}>{label} <select value={offset[i]}
        onChange={e=>{const next:Point=[...offset]; next[i]=Number(e.target.value); setOffset(next);}}>
        {Array.from({length:i===1?10:11},(_,j)=>j-5).map(v=><option key={v}>{v}</option>)}
      </select> </label>)}
      {volume.origin && <p>座標：{volume.origin.map((n,i)=>n+5+offset[i]).join(" / ")}</p>}
      {!volume.registry_size && <p>完全版レジストリ未読込。地形データを準備して API を再ビルドしてください。</p>}
      {ids?.length ? ids.map((id,i)=>{
        const m=volume.palette?.[id];
        return <p key={i}>レイヤー {i}：{m?.name ?? "未登録"}（ID {id}）
          {m && <> · {Object.entries(m.properties).map(([k,v])=>`${k}=${v}`).join(", ") || "状態値なし"}
          {" · "}{m.boxes.length ? `衝突ボックス ${m.boxes.length} 個` : "衝突ボックスなし"}</>}</p>;
      }) : <p>ブロック情報なし</p>}
    </details>
  </div>;
}
