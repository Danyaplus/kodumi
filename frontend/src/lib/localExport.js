// ZIP (store mode), no third-party dependencies or network calls.
const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function header(length,fields){const b=new Uint8Array(length),v=new DataView(b.buffer);for(const [offset,size,value] of fields)v[size===2?'setUint16':'setUint32'](offset,value,true);return b;}
export async function makeZip(entries){
 const enc=new TextEncoder(),parts=[],central=[];let offset=0,centralSize=0;
 for(const [name,blob] of entries){
  const n=enc.encode(name),bytes=new Uint8Array(await blob.arrayBuffer()),crc=crc32(bytes),size=bytes.length;
  const local=header(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x800],[12,2,0x21],[14,4,crc],[18,4,size],[22,4,size],[26,2,n.length]]);
  const dir=header(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x800],[14,2,0x21],[16,4,crc],[20,4,size],[24,4,size],[28,2,n.length],[42,4,offset]]);
  parts.push(local,n,bytes);central.push(dir,n);offset+=local.length+n.length+size;centralSize+=dir.length+n.length;
 }
 const end=header(22,[[0,4,0x06054b50],[8,2,entries.length],[10,2,entries.length],[12,4,centralSize],[16,4,offset]]);
 return new Blob([...parts,...central,end],{type:'application/zip'});
}
export async function downloadMedia(config,files){
 const used=new Set([config.about,...Object.values(config.services),...Object.values(config.projects).flatMap(p=>[p.cover,...p.items.map(i=>i.path)])].filter(Boolean));
 const entries=[['shared/media.json',new Blob([JSON.stringify(config,null,2)+'\n'])],...Object.entries(files).filter(([path])=>used.has(path)).map(([path,file])=>['frontend/public/'+path,file])];
 const zip=await makeZip(entries),url=URL.createObjectURL(zip),a=document.createElement('a');
 a.href=url;a.download='wecandoweb-media-update.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
