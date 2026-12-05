import {createHmac} from 'node:crypto';
const invalid=()=>Object.assign(Error('Некорректное событие аналитики.'),{status:400});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const categories={device:['desktop','mobile','tablet','unknown'],browser:['Chrome','Safari','Firefox','Edge','Opera','Samsung Internet','Other'],source:['direct','google','bing','duckduckgo','yahoo','social','telegram','other','internal']};
export const schema=`CREATE TABLE IF NOT EXISTS wcdw_analytics_pages (
 page_id text PRIMARY KEY, visitor_id text NOT NULL, session_id text NOT NULL,
 path text NOT NULL, device text NOT NULL, browser text NOT NULL, source text NOT NULL,
 lang text NOT NULL, started_at timestamptz NOT NULL DEFAULT now(), last_seen timestamptz NOT NULL DEFAULT now(),
 active_seconds integer NOT NULL DEFAULT 0 CHECK(active_seconds BETWEEN 0 AND 86400));
 CREATE INDEX IF NOT EXISTS wcdw_analytics_started_idx ON wcdw_analytics_pages(started_at);
 CREATE INDEX IF NOT EXISTS wcdw_analytics_seen_idx ON wcdw_analytics_pages(last_seen);`;
const hash=(kind,id)=>createHmac('sha256',process.env.SESSION_SECRET).update(kind+':'+id.toLowerCase()).digest('hex');
export function validateEvent(b){
 if(!b||typeof b!=='object'||!['view','heartbeat'].includes(b.type)||![b.pageId,b.visitor,b.session].every(v=>typeof v==='string'&&uuid.test(v))||typeof b.path!=='string'||b.path.length>180||!/^\/(?:[a-z0-9-]+\/)*$/.test(b.path)||b.path.startsWith('/admin/')||!Number.isInteger(b.active)||b.active<0||b.active>86400)throw invalid();
 return {type:b.type,page:hash('page',b.pageId),visitor:hash('visitor',b.visitor),session:hash('session',b.session),path:b.path,device:categories.device.includes(b.device)?b.device:'unknown',browser:categories.browser.includes(b.browser)?b.browser:'Other',source:categories.source.includes(b.source)?b.source:'other',lang:['en','ru','uk'].includes(b.lang)?b.lang:'unknown',active:b.active};
}
export async function record(p,input){const b=validateEvent(input);
 // A heartbeat can arrive before its initial view on a cold server. Both use the same ID.
 await p.query(`INSERT INTO wcdw_analytics_pages(page_id,visitor_id,session_id,path,device,browser,source,lang,active_seconds)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,LEAST($9::int,45))
 ON CONFLICT(page_id) DO UPDATE SET
 active_seconds=GREATEST(wcdw_analytics_pages.active_seconds,LEAST($9::int,wcdw_analytics_pages.active_seconds+LEAST(90,GREATEST(0,EXTRACT(EPOCH FROM now()-wcdw_analytics_pages.last_seen)::int)+5))),
 last_seen=CASE WHEN $10='view' OR $9::int>wcdw_analytics_pages.active_seconds THEN now() ELSE wcdw_analytics_pages.last_seen END
 WHERE wcdw_analytics_pages.visitor_id=EXCLUDED.visitor_id AND wcdw_analytics_pages.session_id=EXCLUDED.session_id AND wcdw_analytics_pages.path=EXCLUDED.path`,[b.page,b.visitor,b.session,b.path,b.device,b.browser,b.source,b.lang,b.active,b.type]);
}
export async function report(p,days){const n=[7,30,90].includes(days)?days:7;
 const range="started_at >= (date_trunc('day',now() AT TIME ZONE 'UTC') - ($1::int-1)*interval '1 day') AT TIME ZONE 'UTC'";
 const sessions=`WITH sessions AS (SELECT session_id,min(source) AS source,sum(active_seconds)::bigint AS seconds,count(*)::int AS pages FROM wcdw_analytics_pages WHERE ${range} GROUP BY session_id)`;
 const queries=[
 `SELECT count(*)::int AS views,count(DISTINCT visitor_id)::int AS visitors,count(DISTINCT session_id)::int AS sessions FROM wcdw_analytics_pages WHERE ${range}`,
 `${sessions} SELECT COALESCE(round(avg(seconds)),0)::int AS average,COALESCE(round(avg(pages),2),0)::float AS pages_per_session,COALESCE(round(100.0*count(*) FILTER (WHERE pages=1)/NULLIF(count(*),0),1),0)::float AS single_page_percent FROM sessions`,
 `SELECT (started_at AT TIME ZONE 'UTC')::date::text AS day,count(*)::int AS views,count(DISTINCT visitor_id)::int AS visitors,count(DISTINCT session_id)::int AS sessions FROM wcdw_analytics_pages WHERE ${range} GROUP BY 1 ORDER BY 1`,
 ...['path','device','browser','lang'].map(k=>`SELECT ${k} AS name,count(*)::int AS views FROM wcdw_analytics_pages WHERE ${range} GROUP BY 1 ORDER BY 2 DESC,1 LIMIT 30`),
 `${sessions} SELECT source AS name,count(*)::int AS views FROM sessions GROUP BY 1 ORDER BY 2 DESC,1`,
 `SELECT count(DISTINCT visitor_id)::int AS online FROM wcdw_analytics_pages WHERE last_seen >= now()-interval '75 seconds'`,
 `SELECT count(*)::int AS requests FROM wcdw_private CROSS JOIN LATERAL jsonb_array_elements(COALESCE(data->'leads','[]'::jsonb)) AS leads(lead) WHERE lead->>'source'='site' AND (lead->>'date')::timestamptz >= (date_trunc('day',now() AT TIME ZONE 'UTC') - ($1::int-1)*interval '1 day') AT TIME ZONE 'UTC'`,
 `SELECT sum(views)::int AS views FROM wcdw_views WHERE day >= (now() AT TIME ZONE 'UTC')::date - ($1::int-1)`
 ];
 const out=await Promise.all(queries.map((q,i)=>p.query(q,i===8?[]:[n]).then(x=>x.rows)));
 return {days:n,timezone:'UTC',updatedAt:new Date().toISOString(),totals:{...out[0][0],...out[1][0],...out[8][0],...out[9][0]},daily:out[2],paths:out[3],devices:out[4],browsers:out[5],languages:out[6],sources:out[7],legacyViews:out[10][0]?.views||0};
}
