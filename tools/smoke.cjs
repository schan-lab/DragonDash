// Run against a local static server. Playwright is only needed for this test.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function run(browser) {
  const page = await browser.newPage({viewport:{width:850,height:580}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type()==='error' || /render frame skipped|load failed|boot failed/.test(m.text())) errors.push(m.text());
  });
  const evaluate = fn => page.evaluate(fn);
  const ready = () => page.waitForFunction(() => typeof phase !== 'undefined' && phase === 'menu' && assetsLoaded === assetsTotal, null, {timeout:90000});
  await page.goto(process.argv[2] || 'http://127.0.0.1:8100/game/');
  await ready();
  assert.equal(await evaluate(() => selectableChars().length),7);
  await page.click('#selNext');
  assert.equal(await page.isDisabled('#startBtn'),true);
  await page.click('#selPrev');
  await page.click('#helpBtn');
  await page.keyboard.press('Enter');
  assert.equal(await evaluate(()=>phase),'menu');
  await page.keyboard.press('Escape');
  await page.click('#startBtn');
  await page.keyboard.press('p');
  assert.equal(await evaluate(()=>phase),'paused');
  await evaluate(()=>engine.stopRenderLoop());
  await page.click('#resumeBtn');
  await page.mouse.move(270,400);
  await page.mouse.down();
  await page.mouse.move(340,400);
  assert.ok(await evaluate(()=>dragVX > 20));
  await page.mouse.up();
  assert.equal(await evaluate(()=>dragVX),0);
  await evaluate(()=>{
    resetGame();
    for (let i=0;i<400 && distance<164;i++) {
      const u=Math.max(0,(distance-56)/26);
      target.x=Math.max(0,4-2*Math.abs(2-u));
      target.y=Y_CENTER+Math.min(1,u);
      advance(1/60);
    }
  });
  const first=await evaluate(()=>[runStats.chain,runStats.rings,runStats.rushes,lives]);
  assert.deepEqual(first,[19,5,1,3]);
  assert.equal(await evaluate(()=>{
    const before = runStars;
    x2T=1; addStars(1);
    return runStars-before;
  }),4);
  await evaluate(()=>{
    fireSpecial();
    for (let i=0;i<16;i++) advance(.1);
  });
  assert.ok(await evaluate(()=>specialActive>9 && rushT>5));
  const campaign=await evaluate(()=>{
    const stages=new Set();
    let forkSeen=false;
    for(let i=0;i<900 && distance<4050;i++) {
      invuln=1;
      advance(.1);
      stages.add(currentStageIndex);
      if (ringPool[0].active && !ringPool[0].done && ringPool[0].m.position.z>300) {
        const p=ringPool[0].m.position;
        if (starPool.some(s=>s.active && Math.abs(s.m.position.z-p.z)<.1 && s.m.position.x*p.x<0)) forkSeen=true;
      }
    }
    if (!forkSeen) throw Error("Expected a fork with two distinct paths");
    gameOver();
    return [[...stages],getBest(),getUnlockedIds().length,progress.stars,earnedStars];
  });
  assert.deepEqual(campaign[0],[0,1,2,3]);
  assert.ok(campaign[1]>=4050);
  assert.equal(campaign[3],campaign[4]);
  assert.ok(campaign[2]>=2);
  console.log('Route, rush, mission rewards and character unlock passed', campaign);
  await page.click('#retryBtn');
  assert.deepEqual(await evaluate(()=>[phase,distance,rushT,bricks,currentStageIndex,daylight.isEnabled()]),['playing',0,0,0,0,true]);
  await evaluate(()=>{
    pauseGame(); quitToMenu(); saveBest(12000); selectMode(true); startGame();
    distance=3000;
    for (const m of obstacles) m.position.set(14,14,3200);
    obstacles[0].position.set(0,Y_CENTER,3008);
    obstacles[1].position.set(0,Y_CENTER,3080);
    advance(.01); showDanger();
    if ($('danger').hidden) throw Error("No warning before impact");
    advance(.1);
    showDanger();
  });
  assert.deepEqual(await evaluate(()=>[speed,lives,stageTgt.name,$('danger').hidden]),[180,2,'宇宙空間',true]);
  await evaluate(async()=>{
    pauseGame(); quitToMenu();
    await navigator.serviceWorker.ready;
    await new Promise(resolve=>{
      if(navigator.serviceWorker.controller) resolve();
      else navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true});
    });
  });
  await page.context().setOffline(true);
  await page.reload();
  await ready();
  assert.deepEqual(await evaluate(()=>[getBest(),getUnlockedIds().length,progress.stars,selectableChars().length]),[12000,campaign[2],campaign[3],7]);
  assert.deepEqual(errors,[]);
  console.log('Retry, high-speed collision, warning, offline reload and save data passed');
}

(async () => {
  const browser=await chromium.launch({
    executablePath:process.env.CHROME,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
  });
  try { await run(browser); }
  finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
