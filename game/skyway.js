// The skyway is built from studded plates. One shared mesh per prop,
// recycled beyond the camera like the other three environments.
function buildSkyway() {
  const B = BABYLON, make = B.MeshBuilder;
  const dome = make.CreateSphere('daylight', {diameter:900, segments:24},scene);
  dome.infiniteDistance = true;
  dome.isPickable = dome.applyFog = false;
  const blue = new B.StandardMaterial('skyGradient',scene);
  blue.disableLighting = true;
  blue.backFaceCulling = false;
  const map = new B.DynamicTexture('daylight', {width:8,height:256},scene,false);
  const ctx = map.getContext();
  const gradient = ctx.createLinearGradient(0,0,0,256);
  for (const [h,c] of [[0,'#174bba'],[.33,'#1671d9'],[.5,'#73d5ff'],[.56,'#c8eeff'],[.69,'#5ab4f3'],[1,'#1c77d6']]) gradient.addColorStop(1-h,c);
  ctx.fillStyle = gradient; ctx.fillRect(0,0,8,256); map.update();
  blue.emissiveTexture = map;
  dome.material = blue;

  let parts = [];
  function block(hex,x,y,z,w,h,d,studs=false) {
    const color = B.Color3.FromHexString(hex).asArray();
    const p = make.CreateBox('plate',{width:w-.018,height:h-.018,depth:d-.018},scene);
    p.position.set(x,y+h/2,z);
    parts.push(paint(p,color));
    if (!studs) return;
    for(let a=0;a<w;a++) for(let b=0;b<d;b++) {
      const stud = make.CreateCylinder('stud',{height:.18,diameter:.62,tessellation:10},scene);
      stud.position.set(x+a-(w-1)/2,y+h+.08,z+b-(d-1)/2);
      parts.push(paint(stud,color));
    }
  }
  function prefab(name) {
    const m = mergeProp(name,parts,{flat:false,spec:.16});
    parts = [];
    return m;
  }
  function ledge() {
    block('#573745',0,-2.8,0,2,1,2);
    block('#a25728',0,-1.8,0,4,1,3);
    block('#5eaf13',0,-.8,0,6,.8,4,true);
  }
  ledge();
  for(const [x,z,h] of [[-1.55,0,1],[.5,.6,1.45],[1.8,-.7,.7]]) {
    block('#864227',x,0,z,.55,h,.55);
    block('#008351',x,h,z,1.7,.92,1.7);
    block('#0aba65',x,h+.92,z,1.3,.8,1.3);
    block('#85d927',x,h+1.72,z,1,.68,1,true);
  }
  const trees = prefab('grove');
  ledge();
  block('#ffefd1',0,0,0,3,3.8,3);
  block('#0985db',0,3.8,0,3.4,.68,3.4);
  block('#ffefd1',0,4.48,0,3.4,.6,3.4);
  for(const x of [-1.2,1.2]) for(const z of [-1.2,1.2]) block('#ffffff',x,5.08,z,1,.8,1,true);
  for(const s of [-1,1]) {
    block('#153063',0,1.5,s*1.5,.55,1.5,.16);
    block('#153063',s*1.5,1.5,0,.16,1.5,.55);
  }
  block('#ffae09',0,5,0,.16,3,.16);
  block('#f62230',.95,6.8,0,1.9,1.2,.12);
  const fort = prefab('tower');
  block('#dbf3ff',0,0,0,7,1,2);
  block('#fffefe',-.5,1,0,4,1,2);
  block('#ffffff',0,2,0,2,1,2,true);
  const cloud = prefab('cloudBank');
  for(const s of [-1,1]) {
    for(const model of [fort,trees]) {
      addProp(3, model, LOW_FX ? 4 : 6, 460, (m,z)=>{
        m.position.set(s*rnd(28,42),rnd(-5,6),z);
        m.scaling.setAll(rnd(1.6,3.1)); m.rotation.y=-s*.55;
      });
    }
    addProp(3,cloud,LOW_FX?6:10,520,(m,z)=>{
      m.position.set(s*rnd(36,84),rnd(22,53),z); m.scaling.setAll(rnd(2,5));
    });
    // Edge lights give a sense of speed and define the safe width.
    block('#007cde',0,0,0,2,1,4);
    block('#ffd322',0,1,0,2,.4,4,true);
    const marker = prefab('buoy');
    addProp(3,marker,12,240,(m,z)=>m.position.set(s*17.5,FLOOR_Y,z));
  }

  // A flying start through a red and white chequered arch.
  for(const s of [-1,1]) {
    for(let j=0;j<8;j++) block(j%2?'#f22127':'#fffcea',s*18,j*3,0,3,3,3);
  }
  for(let i=-6;i<=6;i++) for(let j=0;j<2;j++)
    block((i+j)%2?'#153064':'#ffffff',i*3,24+j*3,0,3,3,3,j===1);
  const gate = prefab('arch');
  addProp(3,gate,3,660,(m,z)=>m.position.set(0,FLOOR_Y,z));
  return dome;
}
