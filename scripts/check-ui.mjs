import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = file => fs.readFileSync(file,'utf8');
const html = read('public/jade-studio.html');
const css = read('public/ui-refresh.css');
const app = read('public/app.js');
const modules = ['teacher','weekly-exam','study-journal','assignments','toeic-library','personal-practice'];
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const duplicates = ids.filter((id,i)=>ids.indexOf(id)!==i);
assert.deepEqual(duplicates,[],'Duplicate HTML IDs');
for(const id of ['toeicSidebar','toeic','subpageBack','focusDashboard','focusTitle','focusCta','focusStat','features','moreToolsBtn','navToggle','sidebarClose','journal','dashboard','detail','accountBtn','profileBtn']){
  assert(html.includes('id="'+id+'"'),'Missing essential element '+id);
}
assert(html.includes('href="/ui-refresh.css"'),'Missing refreshed stylesheet');
assert(html.indexOf('id="toeicSidebar"')<html.indexOf('class="toeic-content"'),'Sidebar must precede content');
assert(html.includes('class="toeic-content"'),'Missing independent page content region');
for(const slug of ['#/toeic/my-practice','#/toeic/library/books','#/toeic/library/vocabulary','#/toeic/library/parts','#/toeic/library/grammar','#/toeic/assignments','#/toeic/journal']){
  assert(html.includes(slug)||read('public/toeic-library.js').includes(slug)||app.includes(slug),'Missing route '+slug);
}
for(const token of ['updateFocus()',"$('#focusTitle')",'dataset.studyMode','toeicLibrary.open(path.slice(2))','personalPractice.open()',"$('#moreToolsBtn').addEventListener"]){
  assert(app.includes(token),'Missing UI behavior '+token);
}
for(const name of modules){
 const source=read('public/'+name+'.js');
 assert(source.includes("document.querySelector('.toeic-content')"),'Module not mounted in content region: '+name);
 assert.equal(source,read(name+'.js'),'Root and public '+name+' are not synchronized');
}
assert.equal(app,read('app.js'),'Root app.js and public app.js not synchronized');
assert(read('public/index.html').includes('action="/access/unlock"'),'The landing page must accept an access code.');
assert.equal(css,read('ui-refresh.css'),'Root and public stylesheet not synchronized');
for(const selector of ['.toeic-side','.focus-dashboard','.weekly-question','.journal-upload','[data-study-mode="focus"]']){
 assert(css.includes(selector),'Missing visual system selector '+selector);
}
console.log('TOEIC UI structural smoke check passed: '+ids.length+' unique HTML IDs, '+modules.length+' mounted modules.');
