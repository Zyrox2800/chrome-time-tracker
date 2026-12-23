import test from 'node:test';
import assert from 'node:assert/strict';
import {getDomain,classify,elapsedSeconds,dateKey,previousDateKey} from '../tracking-core.mjs';
test('hostnames preserve public suffixes and meaningful subdomains',()=>{
 assert.equal(getDomain('https://www.example.com.au/a'),'example.com.au');
 assert.equal(getDomain('https://docs.google.com/a'),'docs.google.com');
 assert.equal(getDomain('chrome://settings'),null);
 assert.equal(getDomain('file:///tmp/foo'),null);
});
test('classification matches domain boundaries',()=>{
 assert.equal(classify('docs.google.com'),2);
 assert.equal(classify('www.github.com'),2);
 assert.equal(classify('fakegithub.com'),1);
 assert.equal(classify('github.com.example.org'),1);
 assert.equal(classify('youtube.com'),0);
});
test('checkpoint excludes negative and caps long gaps',()=>{
 assert.equal(elapsedSeconds(1000,31000),30);
 assert.equal(elapsedSeconds(2000,1000),0);
 assert.equal(elapsedSeconds(0,3600000),90);
});
test('calendar day keys cross month boundaries',()=>{
 const t=new Date(2026,2,1,12).getTime();
 assert.equal(dateKey(t),'2026-03-01');
 assert.equal(previousDateKey(t),'2026-02-28');
});
