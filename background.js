import { getDomain, classify, elapsedSeconds, dateKey, previousDateKey } from './tracking-core.mjs';

const ALARM = 'trackingCheckpoint';
const KEYS = ['domainTimes','trackingPaused','activeTrackingSession','streak','lastTrackedDate','nightSessions','weekendTracking'];
let queue = Promise.resolve();
function enqueue(task) {
    const next = queue.then(task);
    queue = next.catch(error => console.error('Tracking:', error));
    return next;
}
async function ensureAlarm() {
    if (!await chrome.alarms.get(ALARM)) await chrome.alarms.create(ALARM,{periodInMinutes:0.5});
}
async function currentDomain() {
    if (await chrome.idle.queryState(60) !== 'active') return null;
    const win = await chrome.windows.getLastFocused();
    if (!win?.focused || win.type !== 'normal' || win.incognito) return null;
    const [tab] = await chrome.tabs.query({active:true,windowId:win.id});
    return tab && !tab.incognito ? getDomain(tab.url) : null;
}
async function checkpoint({fresh=false,toggle,reset=false}={}) {
    const now = Date.now();
    const data = await chrome.storage.local.get(KEYS);
    let times = data.domainTimes || {};
    let streak = data.streak || 0, lastTrackedDate = data.lastTrackedDate || null;
    let nightSessions = data.nightSessions || 0, weekendTracking = !!data.weekendTracking;
    let paused = !!data.trackingPaused;
    const previous = data.activeTrackingSession;
    const domain = await currentDomain();
    if (reset) {
        times = {}; streak = 0; lastTrackedDate = null; nightSessions = 0; weekendTracking = false;
    } else if (!fresh && !paused && previous?.domain && Number.isFinite(previous.since)) {
        const seconds = elapsedSeconds(previous.since,now);
        if (seconds) {
            const key = previous.domain;
            const entry = Object.hasOwn(times,key) ? times[key] : {total:0,sessions:0,productivity:classify(key)};
            entry.total += seconds;
            entry.lastVisited = now;
            Object.defineProperty(times,key,{value:entry,enumerable:true,writable:true,configurable:true});
            const day = dateKey(now);
            if (lastTrackedDate !== day) {
                streak = lastTrackedDate === previousDateKey(now) ? streak + 1 : 1;
                lastTrackedDate = day;
            }
            const d = new Date(now);
            if (d.getHours() >= 22 || d.getHours() < 5) nightSessions = 1;
            if ([0,6].includes(d.getDay())) weekendTracking = true;
        }
    }
    if (typeof toggle === 'boolean') paused = !toggle;
    const active = !paused && domain ? {domain,since:now} : null;
    if (active && (fresh || reset || paused !== !!data.trackingPaused || previous?.domain !== domain)) {
        const entry = Object.hasOwn(times,domain) ? times[domain] : {total:0,sessions:0,lastVisited:now,productivity:classify(domain)};
        entry.sessions = (entry.sessions || 0) + 1;
        Object.defineProperty(times,domain,{value:entry,enumerable:true,writable:true,configurable:true});
    }
    const update = {domainTimes:times,trackingPaused:paused,activeTrackingSession:active,streak,lastTrackedDate,nightSessions,weekendTracking};
    if (reset) Object.assign(update,{goals:[],achievements:[],focusSessions:0,completedGoals:0});
    await chrome.storage.local.set(update);
    return {success:true,domainTimes:times,isTracking:!paused};
}
const refresh = () => { enqueue(()=>checkpoint()); };
chrome.runtime.onInstalled.addListener(()=>{enqueue(async()=>{await ensureAlarm();await checkpoint({fresh:true});});});
chrome.runtime.onStartup.addListener(()=>{enqueue(async()=>{await ensureAlarm();await checkpoint({fresh:true});});});
chrome.tabs.onActivated.addListener(refresh);
chrome.tabs.onUpdated.addListener((_id,change,tab)=>{if(tab.active && change.url) refresh();});
chrome.tabs.onRemoved.addListener(refresh);
chrome.windows.onFocusChanged.addListener(refresh);
chrome.idle.setDetectionInterval(60);
chrome.idle.onStateChanged.addListener(refresh);
chrome.alarms.onAlarm.addListener(alarm=>{if(alarm.name===ALARM) refresh();});
chrome.runtime.onMessage.addListener((message,_sender,sendResponse)=>{
    if (!['reset','getData','toggleTracking','getStats'].includes(message.action)) return false;
    enqueue(async()=>{
        const result = await checkpoint({reset:message.action==='reset',toggle:message.action==='toggleTracking'?!!message.tracking:undefined});
        if(message.action==='getStats') {
            const entries=Object.values(result.domainTimes);
            Object.assign(result,{totalDomains:entries.length,productiveCount:entries.filter(d=>d.productivity===2).length,distractingCount:entries.filter(d=>d.productivity===0).length,neutralCount:entries.filter(d=>d.productivity===1).length});
        }
        return result;
    }).then(sendResponse,error=>sendResponse({success:false,error:String(error)}));
    return true;
});
enqueue(ensureAlarm);
