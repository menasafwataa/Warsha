// Fixed-timestamp, silent VP8 WebM for browsers with WebCodecs.
const flatten=parts=>{const total=parts.reduce((n,p)=>n+p.length,0);const b=new Uint8Array(total);let off=0;for(const p of parts){b.set(p,off);off+=p.length;}return b;};
const uint=n=>{const a=[];do{a.unshift(n%256);n=Math.floor(n/256);}while(n>0);return Uint8Array.from(a);};
const ascii=s=>new TextEncoder().encode(s);
const float=n=>{const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,n);return b;};
const size=n=>{let k=1;while(n>=2**(7*k)-1)k++;const b=new Uint8Array(k);for(let i=k-1;i>=0;i--){b[i]=n%256;n=Math.floor(n/256);}b[0]|=1<<(8-k);return b;};
const tag=(id,payload)=>flatten([uint(id),size(payload.length),payload]);
const value=(id,n)=>tag(id,uint(n));
const group=(id,...parts)=>tag(id,flatten(parts));
export function webmTimeline(frames,{width,height,fps,duration}){
  const head=group(0x1a45dfa3,value(0x4286,1),value(0x42f7,1),value(0x42f2,4),value(0x42f3,8),tag(0x4282,ascii('webm')),value(0x4287,4),value(0x4285,2));
  const info=group(0x1549a966,value(0x2ad7b1,1000000),tag(0x4489,float(duration*1000)),tag(0x4d80,ascii('Warsha')),tag(0x5741,ascii('Warsha')));
  const track=group(0x1654ae6b,group(0xae,value(0xd7,1),value(0x73c5,1),value(0x83,1),tag(0x86,ascii('V_VP8')),value(0x23e383,Math.round(1e9/fps)),group(0xe0,value(0xb0,width),value(0xba,height))));
  const clusters=[];let base=0,items=[];
  for(const f of frames){
    const ms=Math.round(f.timestamp/1000);
    if(f.key&&items.length){clusters.push(group(0x1f43b675,value(0xe7,base),...items));items=[];base=ms;}
    const rel=ms-base;if(rel<0||rel>32767)throw new Error('video-timestamp');
    items.push(tag(0xa3,flatten([Uint8Array.of(0x81,rel>>8,rel&255,f.key?0x80:0),f.data])));
  }
  if(items.length)clusters.push(group(0x1f43b675,value(0xe7,base),...items));
  return new Blob([head,group(0x18538067,info,track,...clusters)],{type:'video/webm'});
}
export async function recordFixedTimeline(canvas,{width,height,fps,seconds,draw,active}){
  if(!globalThis.VideoEncoder||!globalThis.VideoFrame)return null;
  const config={codec:'vp8',width,height,bitrate:2800000,framerate:fps,latencyMode:'realtime'};
  try{if(!(await VideoEncoder.isConfigSupported(config)).supported)return null;}catch{return null;}
  const frames=[];let failure;
  const enc=new VideoEncoder({output(chunk){const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);frames.push({timestamp:chunk.timestamp,key:chunk.type==='key',data});},error(e){failure=e;}});
  const period=1e6/fps;
  try{
    enc.configure(config);
    for(let i=0;i<Math.round(seconds*fps);i++){
      if(!active())throw new Error('video-screen-left');
      if(failure)throw failure;
      draw(i/fps);
      const frame=new VideoFrame(canvas,{timestamp:Math.round(i*period),duration:Math.round(period)});
      try{enc.encode(frame,{keyFrame:i%(fps*2)===0});}finally{frame.close();}
      if(enc.encodeQueueSize>3) await enc.flush();
      if(i%2===0)await new Promise(r=>setTimeout(r,0));
    }
    await enc.flush();if(failure)throw failure;
    frames.sort((a,b)=>a.timestamp-b.timestamp);
    if(frames.length!==Math.round(seconds*fps)||!frames[0]?.key)throw new Error('video-frames');
    return webmTimeline(frames,{width,height,fps,duration:seconds});
  }finally{if(enc.state!=='closed')enc.close();}
}
