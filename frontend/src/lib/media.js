import publishedConfig from '../../../shared/media.json' with { type: 'json' };
import serviceBackgrounds from '../../../shared/service-backgrounds.json' with { type: 'json' };
const config = { ...publishedConfig, services: { ...serviceBackgrounds, ...publishedConfig.services } };
import { href, siteBase } from './site.js';
export const media = structuredClone(config);
export const serviceIds = ['web','games','software','telegram','ai','backend','database','admin','ui','accounts','commerce','custom'];
const urls = new Map();
let savedFiles = {};
const listeners = new Set();
let initialized;
const dbName = `kodumi-media:${siteBase}`;
export const mediaUrl = path => urls.get(path) || href(path);
export const getProjectMedia = slug => media.projects?.[slug] || {};
export const subscribeMedia = listener => { listeners.add(listener); return () => listeners.delete(listener); };
export const getLocalMedia = () => structuredClone(media);
export const getLocalFiles = () => ({...savedFiles});
function apply(record) {
  for (const url of urls.values()) URL.revokeObjectURL(url);
  urls.clear();
  savedFiles = record.files || {};
  for (const [path,file] of Object.entries(savedFiles)) urls.set(path,URL.createObjectURL(file));
  Object.assign(media,structuredClone({...record.config, services: {...config.services, ...record.config.services}}));
  for(const listener of listeners) listener();
}
function openDB() {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(dbName,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('draft');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('Хранилище заблокировано другой вкладкой.'));
  });
}
async function access(mode, fn) {
  const db=await openDB();
  try { return await new Promise((resolve,reject)=>{
    const tx=db.transaction('draft',mode);
    const req=fn(tx.objectStore('draft'));
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error || Error('Не удалось сохранить данные.'));
    tx.onerror=()=>reject(tx.error || req.error);
  }); } finally { db.close(); }
}
export function initLocalMedia() {
  if(typeof window==='undefined') return Promise.resolve();
  if(!initialized) initialized=access('readonly',store=>store.get('current')).then(record=>{if(record)apply(record);}).catch(error=>{initialized=undefined;throw error;});
  return initialized;
}
export async function saveLocalMedia(next, files) {
  const used=new Set([next.about,...Object.values(next.services),...Object.values(next.projects).flatMap(p=>[p.cover,...p.items.map(i=>i.path)])].filter(Boolean));
  const record={config:structuredClone(next),files:Object.fromEntries(Object.entries({...savedFiles,...files}).filter(([path])=>used.has(path)))};
  await access('readwrite',store=>store.put(record,'current'));
  apply(record);
}
export async function resetLocalMedia() {
  await access('readwrite',store=>store.delete('current'));
  apply({config,files:{}});
}
