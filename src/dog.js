import * as THREE from 'three';

// 犬の5段階の見た目（コードで組み立てる3Dモデル）
export const dogForms = [
  // 子いぬ: 大きい頭、たれ耳、短い足
  {size:.72, fur:'#ecc792', belly:'#fff5e4', ears:'flop', snout:.68, tail:'puppy', legs:.82, head:1.2, eye:'#2b211d'},
  // わんぱくいぬ: 赤いバンダナ、くるんとしっぽ
  {size:.86, fur:'#dc9b57', belly:'#fff1dc', ears:'flop', snout:.85, tail:'curl', legs:.92, head:1.08, bandana:'#e0475b', eye:'#2b211d'},
  // かけっこいぬ: 立ち耳の柴犬ふう、青いバンダナ
  {size:.98, fur:'#d9783a', belly:'#fff3e0', ears:'up', snout:1, tail:'curl', legs:1.04, head:1, bandana:'#3f7fd6', eye:'#2b211d'},
  // 炎の若竜: 赤いうろこ、角、つばさ、背中のとげ、炎をはく
  {size:1.75, fur:'#8e2a24', belly:'#d99449', ears:'none', snout:1.55, tail:'dragon', legs:1.12, head:1.05,
    dragon:true, wings:.85, horn:'#eadbbc', spike:'#3b1410', eye:'#ffc21f', aura:'fire'},
  // 黒炎の魔竜: 黒いうろこ、大きな角とつばさ、赤く光る目、黒い炎のオーラ
  {size:2.45, fur:'#21182b', belly:'#5e2331', ears:'none', snout:1.7, tail:'dragon', legs:1.2, head:1.1,
    dragon:true, wings:1.3, horn:'#d8c6a3', spike:'#8a1222', eye:'#ff2626', aura:'dark', crown:true}
];

const labels = {
  walk:'おさんぽ中', sit:'おすわり中', sniff:'くんくん探検中',
  play:'しっぽをふってごきげん', eat:'エサを食べています'
};
const dragonLabels = {
  walk:'ずしん、ずしん…のし歩いている', sit:'じっとこちらをにらんでいる', sniff:'えものをさがしている',
  play:'ほのおをはいた！', eat:'エサをむさぼっている'
};

// world: シーン、edge: 部屋の端、pathClear(sx,sz,x,z): 家具にぶつからないか、catPosition(): 猫の位置
export function createDog({world, edge, pathClear, catPosition}) {
  const sphere = new THREE.SphereGeometry(1, 22, 14);
  const material = color => new THREE.MeshStandardMaterial({color, roughness:.9});
  function mesh(parent, geometry, color, x, y, z) {
    const part = new THREE.Mesh(geometry, color instanceof THREE.Material ? color : material(color));
    part.position.set(x, y, z);
    part.castShadow = true;
    parent.add(part);
    return part;
  }
  function oval(parent, color, x, y, z, sx, sy, sz) {
    const part = mesh(parent, sphere, color, x, y, z);
    part.scale.set(sx, sy, sz);
    return part;
  }

  const fur = material('#ecc792');
  const belly = material('#fff5e4');
  const dark = material('#2b211d');
  const eyeColor = new THREE.MeshStandardMaterial({color:'#2b211d', roughness:.4});
  const ruffColor = material('#a5aebd');
  const bandanaColor = material('#e0475b');

  const dog = new THREE.Group();
  const body = new THREE.Group();
  dog.add(body);
  dog.visible = false;
  world.add(dog);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32),
    new THREE.MeshBasicMaterial({color:'#654636', opacity:.19, transparent:true, depthWrite:false}));
  shadow.rotation.x = -Math.PI / 2;
  shadow.visible = false;
  world.add(shadow);

  const torso = oval(body, fur, 0, .62, -.1, .34, .31, .62);
  oval(body, belly, 0, .52, .27, .27, .26, .25);
  const neck = oval(body, fur, 0, .82, .35, .2, .25, .2);

  const head = new THREE.Group();
  head.position.set(0, 1.0, .52);
  body.add(head);
  oval(head, fur, 0, 0, 0, .35, .32, .33);
  const snout = new THREE.Group();
  head.add(snout);
  const muzzle = oval(snout, belly, 0, -.1, .26, .17, .14, .2);
  const nose = oval(snout, dark, 0, -.05, .45, .065, .05, .045);
  oval(snout, dark, 0, -.17, .4, .05, .012, .02);
  const tongue = oval(snout, '#ef8a9b', 0, -.21, .38, .06, .025, .07);
  const masks = [];
  const cheeks = [];
  const eyes = [];
  for (const side of [-1, 1]) {
    const mask = oval(head, belly, side * .13, .02, .25, .11, .1, .06);
    masks.push(mask);
    const eye = new THREE.Group();
    eye.position.set(side * .14, .06, .29);
    head.add(eye);
    oval(eye, eyeColor, 0, 0, 0, .052, .062, .03);
    oval(eye, '#ffffff', -.015, .022, .024, .015, .017, .009);
    eyes.push(eye);
    cheeks.push(oval(head, '#f2a3b0', side * .21, -.1, .25, .05, .03, .02)); // ほっぺ
  }

  // たれ耳と立ち耳を両方作っておき、段階で切りかえる
  const floppyEars = [];
  const pointyEars = [];
  for (const side of [-1, 1]) {
    const flop = new THREE.Group();
    flop.position.set(side * .28, .13, -.03);
    head.add(flop);
    const lobe = oval(flop, fur, side * .04, -.16, 0, .085, .2, .06);
    lobe.rotation.z = side * .25;
    floppyEars.push(flop);
    const point = new THREE.Group();
    point.position.set(side * .19, .3, -.03);
    head.add(point);
    const outer = mesh(point, new THREE.ConeGeometry(.12, .3, 4), fur, 0, .1, 0);
    outer.rotation.y = Math.PI / 4;
    const inner = mesh(point, new THREE.ConeGeometry(.065, .19, 4), '#f0b7b1', 0, .07, .045);
    inner.rotation.y = Math.PI / 4;
    point.rotation.z = -side * .2;
    pointyEars.push(point);
  }

  const legs = [];
  for (const z of [.28, -.46]) {
    for (const side of [-1, 1]) {
      const joint = new THREE.Group();
      joint.position.set(side * .2, .52, z);
      body.add(joint);
      oval(joint, fur, 0, -.17, 0, .1, .24, .11);
      oval(joint, belly, 0, -.39, .04, .11, .07, .14);
      legs.push(joint);
    }
  }

  // しっぽ（子いぬ・くるん・ふさふさ）
  const tail = new THREE.Group();
  tail.position.set(0, .78, -.66);
  body.add(tail);
  const tube = (points, radius) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 24, radius, 10, false);
  const tails = {
    puppy: mesh(tail, tube([[0,0,0],[0,.14,-.1],[0,.27,-.13]], .05), fur, 0, 0, 0),
    curl: mesh(tail, tube([[0,0,0],[0,.22,-.12],[0,.38,-.02],[0,.32,.14]], .07), fur, 0, 0, 0),
    bushy: new THREE.Group()
  };
  tail.add(tails.bushy);
  mesh(tails.bushy, tube([[0,0,0],[0,-.05,-.3],[0,-.22,-.5]], .085), fur, 0, 0, 0);
  oval(tails.bushy, fur, 0, -.27, -.56, .13, .16, .22);
  oval(tails.bushy, belly, 0, -.36, -.64, .09, .09, .12);

  const bandana = new THREE.Group();
  body.add(bandana);
  const collar = mesh(bandana, new THREE.TorusGeometry(.205, .04, 8, 24), bandanaColor, 0, .86, .36);
  collar.rotation.x = Math.PI / 2 - .5;
  const flap = mesh(bandana, new THREE.ConeGeometry(.2, .26, 3), bandanaColor, 0, .73, .5);
  flap.rotation.x = Math.PI - .25;
  flap.scale.z = .35;

  const ruff = new THREE.Group();
  body.add(ruff);
  ruff.position.set(0, .86, .32);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 8 - .5) * Math.PI * 1.25;
    const lock = oval(ruff, ruffColor, Math.sin(angle) * .24, Math.cos(angle) * .1 - .06, Math.cos(angle) * .08, .11, .2, .12);
    lock.rotation.z = -angle * .5;
  }

  // ===== 竜のパーツ（4・5段階） =====
  const scale = material('#8e2a24');
  const hornColor = new THREE.MeshStandardMaterial({color:'#eadbbc', roughness:.55});
  const spikeColor = new THREE.MeshStandardMaterial({color:'#3b1410', roughness:.6});
  const bone = new THREE.MeshStandardMaterial({color:'#fff3dc', roughness:.4});
  const membrane = new THREE.MeshStandardMaterial({color:'#5a1813', roughness:.8, side:THREE.DoubleSide, transparent:true, opacity:.93});
  const dragonHead = new THREE.Group();
  head.add(dragonHead);
  // 角（2本ずつ、後ろへそり返る）
  const crown = new THREE.Group();
  for (const side of [-1, 1]) {
    const base = mesh(dragonHead, new THREE.ConeGeometry(.09, .5, 10), hornColor, side * .2, .3, -.12);
    base.rotation.set(-.9, 0, -side * .35);
    const tipHorn = mesh(dragonHead, new THREE.ConeGeometry(.05, .3, 8), hornColor, side * .25, .48, -.42);
    tipHorn.rotation.set(-1.5, 0, -side * .2);
    const extra = mesh(crown, new THREE.ConeGeometry(.06, .34, 8), hornColor, side * .3, .12, -.2);
    extra.rotation.set(-1.1, 0, -side * 1.0);
    const brow = oval(dragonHead, spikeColor, side * .14, .15, .27, .12, .04, .07);
    brow.rotation.z = side * .5;
  }
  dragonHead.add(crown);
  // 上あごの牙と、開く下あご
  const fangs = new THREE.Group();
  snout.add(fangs);
  // 鼻の穴と、鼻先のうろこのとげ
  for (const side of [-1, 1]) {
    oval(fangs, '#1a0a0a', side * .05, -.02, .44, .022, .016, .02);
    const ridge = mesh(fangs, new THREE.ConeGeometry(.035, .12, 6), spikeColor, side * .06, .04, .3);
    ridge.rotation.x = -.6;
  }
  for (const side of [-1, 1]) {
    for (const [x, z, h] of [[.1, .36, .16], [.12, .22, .11]]) {
      const fang = mesh(fangs, new THREE.ConeGeometry(.028, h, 8), bone, side * x, -.2, z);
      fang.rotation.x = Math.PI;
    }
  }
  const jaw = new THREE.Group();
  jaw.position.set(0, -.18, .08);
  snout.add(jaw);
  oval(jaw, scale, 0, -.03, .18, .15, .06, .2);
  oval(jaw, '#5a0f14', 0, .015, .18, .12, .03, .17);
  for (const side of [-1, 1]) {
    const lower = mesh(jaw, new THREE.ConeGeometry(.022, .1, 8), bone, side * .09, .05, .3);
    lower.rotation.x = 0;
  }
  // 背中のとげ
  const spikes = new THREE.Group();
  body.add(spikes);
  [[.42, .2], [.18, .3], [-.06, .34], [-.3, .3], [-.52, .24]].forEach(([z, h], i) => {
    const spike = mesh(spikes, new THREE.ConeGeometry(.075 + h * .12, h, 6), spikeColor, 0, .9 + (i === 0 ? .12 : 0), z);
    spike.rotation.x = -.35;
  });
  const neckSpikes = [];
  for (const z of [.12, .26]) neckSpikes.push(mesh(head, new THREE.ConeGeometry(.07, .2, 6), spikeColor, 0, .26, -.2 - z));
  // つばさ（こうもりの羽のような膜と骨）
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  [[.35, .42], [.9, .7], [1.55, .62], [1.4, .25], [1.15, .32], [1.05, .02], [.78, .16], [.62, -.12], [.38, .06], [.16, -.1], [0, 0]]
    .forEach(([x, y]) => wingShape.lineTo(x, y));
  const wingGeometry = new THREE.ShapeGeometry(wingShape);
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(side * .2, .92, .12);
    body.add(wing);
    const sheet = new THREE.Mesh(wingGeometry, membrane);
    sheet.castShadow = true;
    sheet.scale.x = side;
    wing.add(sheet);
    const arm = new THREE.CatmullRomCurve3([[0,0,0],[.35*side,.42,0],[.9*side,.7,0],[1.55*side,.62,0]].map(q => new THREE.Vector3(...q)));
    mesh(wing, new THREE.TubeGeometry(arm, 20, .035, 8, false), scale, 0, 0, 0);
    for (const [x, y] of [[1.4, .25], [1.05, .02], [.62, -.12]]) {
      const finger = new THREE.CatmullRomCurve3([new THREE.Vector3(.9 * side, .7, 0), new THREE.Vector3(x * side, y, 0)]);
      mesh(wing, new THREE.TubeGeometry(finger, 6, .018, 6, false), scale, 0, 0, 0);
    }
    const claw = mesh(wing, new THREE.ConeGeometry(.04, .14, 8), bone, .9 * side, .78, 0);
    claw.rotation.z = -side * .4;
    wing.rotation.y = -side * .5;
    wings.push(wing);
  }
  // 足のつめ
  const claws = [];
  legs.forEach(leg => {
    for (const x of [-.06, 0, .06]) {
      const claw = mesh(leg, new THREE.ConeGeometry(.024, .1, 8), bone, x, -.4, .17);
      claw.rotation.x = Math.PI / 2;
      leg.add(claw);
      claws.push(claw);
    }
  });
  // 竜のしっぽ（長く、先が矢じりのようにとがる）
  const dragonTail = new THREE.Group();
  const tailCurve = new THREE.CatmullRomCurve3([[0,0,0],[0,-.12,-.42],[.1,-.42,-.85],[.32,-.66,-1.3],[.55,-.7,-1.7]].map(q => new THREE.Vector3(...q)));
  mesh(dragonTail, new THREE.TubeGeometry(tailCurve, 40, .1, 10, false), scale, 0, 0, 0);
  [.25, .45, .65, .82].forEach(t => {
    const point = tailCurve.getPointAt(t);
    const spike = mesh(dragonTail, new THREE.ConeGeometry(.06, .18, 6), spikeColor, point.x, point.y + .1, point.z);
    spike.rotation.x = -.4;
  });
  const end = tailCurve.getPoint(1);
  const blade = mesh(dragonTail, new THREE.ConeGeometry(.17, .38, 4), spikeColor, end.x + .06, end.y, end.z - .14);
  blade.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tailCurve.getTangent(1));
  blade.scale.z = .35;
  tails.dragon = dragonTail;
  tail.add(dragonTail);
  // 炎
  // 明るい部屋でも白っぽくならないよう、ふつうの重ね方で色をこくする
  const flameMaterial = new THREE.MeshBasicMaterial({color:'#ff5a00', transparent:true, opacity:.9, depthWrite:false});
  const flameCore = new THREE.MeshBasicMaterial({color:'#ffd23a', transparent:true, opacity:.95, depthWrite:false});
  const flames = new THREE.Group();
  snout.add(flames);
  const flameBits = Array.from({length:16}, (_, i) => {
    const bit = new THREE.Mesh(sphere, i % 3 ? flameMaterial : flameCore);
    flames.add(bit);
    return bit;
  });
  flames.visible = false;
  const dragonParts = [dragonHead, fangs, jaw, spikes, ...neckSpikes, ...wings, ...claws];

  const aura = new THREE.Group();
  dog.add(aura);
  const glow = new THREE.MeshBasicMaterial({color:'#bfe9ff', transparent:true, opacity:.88, depthWrite:false});
  const haloMaterial = new THREE.MeshBasicMaterial({color:'#7fd0ff', transparent:true, opacity:.6, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending});
  const halo = new THREE.Mesh(new THREE.RingGeometry(.92, 1.04, 54), haloMaterial);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = .055;
  aura.add(halo);
  const stars = Array.from({length:14}, () => {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(.08), glow);
    aura.add(star);
    return star;
  });
  const light = new THREE.PointLight('#9fdcff', 2.6, 4, 1.4);
  light.position.set(0, .7, .3);
  aura.add(light);

  // 犬のエサ皿（青）
  const bowl = new THREE.Group();
  world.add(bowl);
  mesh(bowl, new THREE.CylinderGeometry(.32, .23, .13, 32), '#79a7d8', 0, .065, 0);
  const rim = mesh(bowl, new THREE.TorusGeometry(.295, .032, 10, 32), '#e6f1ff', 0, .143, 0);
  rim.rotation.x = Math.PI / 2;
  const foodColor = material('#a86736');
  const pellets = Array.from({length:12}, (_, index) => {
    const angle = index * 2.4;
    const radius = .035 * Math.sqrt(index) * 1.7;
    return oval(bowl, foodColor, Math.cos(angle) * radius, .16 + (index % 3) * .018, Math.sin(angle) * radius, .05, .041, .043);
  });
  bowl.visible = false;
  const mealColors = {kibble:'#b67a49', fish:'#9ab9c2', feast:'#bc8553', salmon:'#dc865c', royal:'#b75050'};

  let form = dogForms[0];
  let dragonMode = false;
  let size = form.size;
  let desiredSize = size;
  let heading = -2.2;
  let time = 0;
  let gait = 0;
  let action = 'walk';
  let actionTime = 0;
  let dodgeTime = 0;
  const target = new THREE.Vector3();
  const mealQueue = [];
  let meal;
  dog.position.set(-3.2, 0, 2.6);
  target.copy(dog.position);

  function applyForm(index, xp) {
    form = dogForms[index];
    fur.color.set(form.fur);
    belly.color.set(form.belly);
    eyeColor.color.set(form.eye);
    const dragon = !!form.dragon;
    dragonParts.forEach(part => { part.visible = dragon; });
    crown.visible = !!form.crown;
    cheeks.forEach(cheek => { cheek.visible = !dragon; });
    muzzle.material = dragon ? scale : belly;
    nose.visible = !dragon;
    eyes.forEach(eye => { eye.scale.x = dragon ? .75 : 1; });
    if (dragon) {
      fur.color.set(form.fur);
      scale.color.set(form.fur);
      membrane.color.set(form.fur).multiplyScalar(.62);
      hornColor.color.set(form.horn);
      spikeColor.color.set(form.spike);
      wings.forEach(wing => wing.scale.setScalar(form.wings));
      eyeColor.emissive.set(form.eye);
      eyeColor.emissiveIntensity = 1.6;
      flameMaterial.color.set(form.aura === 'dark' ? '#7a0fe0' : '#ff5a00');
      flameCore.color.set(form.aura === 'dark' ? '#ff2a4a' : '#ffd23a');
      glow.color.set(form.aura === 'dark' ? '#ff4a4a' : '#ffb347');
      haloMaterial.color.set(form.aura === 'dark' ? '#9a1fff' : '#ff6a1a');
      light.color.set(form.aura === 'dark' ? '#d43bff' : '#ff8a2a');
    } else {
      eyeColor.emissive.set('#000000');
      glow.color.set('#bfe9ff');
      haloMaterial.color.set('#7fd0ff');
      light.color.set('#9fdcff');
    }
    torso.scale.set(dragon ? .4 : .34, dragon ? .35 : .31, (dragon ? .72 : .62));
    legs.forEach(leg => { leg.scale.x = leg.scale.z = dragon ? 1.35 : 1; });
    floppyEars.forEach(ear => { ear.visible = form.ears === 'flop'; });
    pointyEars.forEach(ear => { ear.visible = form.ears === 'up'; });
    Object.entries(tails).forEach(([kind, part]) => { part.visible = kind === form.tail; });
    snout.scale.set(1, form.dragon ? .82 : 1, form.snout);
    head.scale.setScalar(form.head);
    masks.forEach(mask => { mask.visible = !!form.mask; });
    bandana.visible = !!form.bandana;
    if (form.bandana) bandanaColor.color.set(form.bandana);
    ruff.visible = !!form.ruff;
    ruff.scale.setScalar(.6 + .4 * (form.ruff || 0));
    ruffColor.color.set(form.ruffColor || form.fur);
    // 足の長さに合わせて体の高さを変え、足先が床につくようにする
    legs.forEach(leg => { leg.scale.y = form.legs; });
    body.userData.legLift = .46 * (form.legs - 1);
    aura.visible = !!form.aura;
    desiredSize = form.size + .25 * (xp / (xp + 25));
    dragonMode = dragon;
  }

  function chooseDestination() {
    const limit = edge - 1.5 - Math.max(0, size - 1) * .8;
    const cat = catPosition();
    for (let attempt = 0; attempt < 24; attempt++) {
      const x = (Math.random() * 2 - 1) * limit;
      const z = (Math.random() * 2 - 1) * limit;
      if (Math.hypot(x - dog.position.x, z - dog.position.z) < 1.8) continue;
      if (Math.hypot(x - cat.x, z - cat.z) < 2.2 + size) continue;
      if (!pathClear(dog.position.x, dog.position.z, x, z)) continue;
      target.set(x, 0, z);
      return;
    }
    target.copy(dog.position);
  }
  function setAction(next) {
    action = next;
    actionTime = 0;
  }
  function serveMeal() {
    const food = mealQueue.shift();
    const offsets = [0, 1, -1, 2, -2, Math.PI];
    const forward = offsets.find(offset => {
      const angle = heading + offset;
      const x = dog.position.x + Math.sin(angle) * 2.2;
      const z = dog.position.z + Math.cos(angle) * 2.2;
      return Math.abs(x) < edge - 1 && Math.abs(z) < edge - 1 && pathClear(dog.position.x, dog.position.z, x, z);
    });
    const angle = heading + (forward ?? 0);
    const distance = forward === undefined ? 0 : 1.4;
    target.set(dog.position.x + Math.sin(angle) * distance, 0, dog.position.z + Math.cos(angle) * distance);
    const reach = .78 * size + .18;
    bowl.position.set(
      THREE.MathUtils.clamp(target.x + Math.sin(angle) * reach, -edge + .4, edge - .4), 0,
      THREE.MathUtils.clamp(target.z + Math.cos(angle) * reach, -edge + .4, edge - .4));
    meal = {angle};
    foodColor.color.set(mealColors[food] || mealColors.kibble);
    pellets.forEach(pellet => { pellet.visible = true; });
    bowl.visible = true;
    setAction('walk');
  }
  function feed(food) {
    mealQueue.push(food);
    if (!meal) serveMeal();
  }
  function resetMeals() {
    mealQueue.length = 0;
    meal = undefined;
    bowl.visible = false;
    chooseDestination();
    setAction('walk');
  }

  function update(dt) {
    if (!dog.visible) return;
    time += dt;
    actionTime += dt;
    dodgeTime -= dt;
    let walking = false;
    let hop = 0;
    let sitAmount = 0;
    let headTilt = 0;
    let wag = 4;
    let amount = 0;
    let roar = 0;
    if (action === 'walk') {
      const dx = target.x - dog.position.x;
      const dz = target.z - dog.position.z;
      const distance = Math.hypot(dx, dz);
      const cat = catPosition();
      // 猫に近づきすぎたら、行き先を変える
      if (!meal && dodgeTime <= 0 && Math.hypot(cat.x - dog.position.x, cat.z - dog.position.z) < .6 + size * .8) {
        dodgeTime = 1.5;
        chooseDestination();
      }
      if (distance > .09) {
        const angle = Math.atan2(dx, dz);
        heading += Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading)) * Math.min(1, dt * 7);
        const step = Math.min(distance, dt * (dragonMode ? 1.25 : 1.6));
        dog.position.x += dx / distance * step;
        dog.position.z += dz / distance * step;
        gait += dt * (dragonMode ? 8 : 13);
        walking = true;
        hop = Math.abs(Math.sin(gait)) * (dragonMode ? .03 : .05);
        wag = 10;
      } else if (meal) {
        setAction('eat');
      } else if (actionTime > .3) {
        setAction(['sit', 'sniff', 'play'][Math.floor(Math.random() * 3)]);
      }
    }
    if (action === 'eat') {
      const duration = 3;
      amount = Math.max(0, Math.min(1, actionTime * 4, (duration - actionTime) * 4));
      heading = meal.angle;
      headTilt = (.7 + Math.sin(actionTime * 14) * .09) * amount;
      wag = 12;
      pellets.forEach((pellet, index) => { pellet.visible = index >= Math.floor(actionTime / duration * pellets.length); });
      if (actionTime >= duration) {
        meal = undefined;
        bowl.visible = false;
        if (mealQueue.length) serveMeal();
        else {
          chooseDestination();
          setAction('walk');
        }
      }
    } else if (action !== 'walk') {
      const duration = action === 'sit' ? 3.6 : action === 'sniff' ? 2.6 : 2.3;
      amount = Math.max(0, Math.min(1, actionTime * 3, (duration - actionTime) * 3));
      if (action === 'sit') {
        sitAmount = amount;
        wag = 4;
      } else if (action === 'sniff') {
        headTilt = (.55 + Math.sin(actionTime * 18) * .05) * amount;
        heading += Math.sin(actionTime * 2.5) * dt * .8;
        wag = 6;
      } else if (dragonMode) {
        // ほえて炎をはく
        roar = amount;
        headTilt = -.45 * amount;
        wag = 3;
      } else {
        hop = Math.abs(Math.sin(actionTime * 7)) * .22 * amount;
        wag = 16;
      }
      if (actionTime >= duration) {
        chooseDestination();
        setAction('walk');
      }
    }
    dog.rotation.y = heading;
    body.position.y = (body.userData.legLift || 0) + hop - sitAmount * .14;
    body.rotation.x = -sitAmount * .38 + (action === 'eat' ? .22 * amount : 0);
    head.rotation.x = headTilt + sitAmount * .3;
    head.position.y = 1.0 - (action === 'eat' ? .2 * amount : 0);
    head.rotation.z = action === 'sit' ? Math.sin(time * 1.6) * .12 * amount : 0;
    tail.rotation.y = Math.sin(time * wag) * .5;
    tongue.visible = !dragonMode && (walking || action === 'play' || action === 'sit');
    if (dragonMode) {
      jaw.rotation.x = .08 + roar * .55 + (action === 'eat' ? Math.abs(Math.sin(actionTime * 9)) * .3 : 0);
      tail.rotation.y = Math.sin(time * 1.4) * .35;
      tail.rotation.x = 0;
      wings.forEach((wing, i) => {
        const side = i ? 1 : -1;
        const flap = roar ? .55 + Math.sin(time * 9) * .35 : Math.sin(time * 1.8) * .1;
        wing.rotation.z = side * (flap - .1);
      });
      flames.visible = roar > .3;
      if (flames.visible) {
        flameBits.forEach((bit, i) => {
          const t = (i / flameBits.length + time * 2.2) % 1;
          const spread = .04 + t * .34;
          bit.position.set(Math.sin(i * 7.1 + time * 9) * spread, -.2 - t * .25 + Math.cos(i * 3.3 + time * 7) * spread * .5, .45 + t * 1.6);
          bit.scale.setScalar((.06 + t * .2) * (1 - t * .55) * roar);
        });
      }
    } else flames.visible = false;
    nose.scale.y = .05 * (action === 'sniff' ? 1 + Math.sin(actionTime * 30) * .15 : 1);
    legs.forEach((leg, index) => {
      let swing = walking ? Math.sin(gait + (index === 0 || index === 3 ? 0 : Math.PI)) * .45 : 0;
      if (index >= 2) swing += sitAmount * 1.1;
      leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, swing, Math.min(1, dt * 16));
    });
    eyes.forEach(eye => { eye.scale.y = time % 4.3 > 4.18 ? .15 : 1; });
  }

  function animate(dt, moving) {
    if (!dog.visible) return;
    size = moving ? THREE.MathUtils.lerp(size, desiredSize, Math.min(1, dt * 5)) : desiredSize;
    dog.scale.setScalar(size);
    shadow.position.set(dog.position.x, .036, dog.position.z);
    shadow.scale.set(.5 * size, .8 * size, 1);
    if (aura.visible) {
      halo.scale.setScalar(1 + Math.sin(time * 4) * .08);
      stars.forEach((star, i) => {
        const angle = i * 2.399 + time * .7;
        const rise = (i * .137 + time * .55) % 1;
        star.position.set(Math.cos(angle) * (1.05 - rise * .3), .12 + rise * 1.9, Math.sin(angle) * (1.05 - rise * .3));
        star.scale.setScalar(Math.sin(rise * Math.PI) * 1.1 + .15);
      });
    }
  }

  function setPresent(present) {
    if (dog.visible === present) return;
    dog.visible = present;
    shadow.visible = present;
    if (!present) {
      mealQueue.length = 0;
      meal = undefined;
      bowl.visible = false;
    } else chooseDestination();
  }

  return {
    group: dog,
    get present() { return dog.visible; },
    get size() { return desiredSize; },
    get label() { return (dragonMode ? dragonLabels : labels)[action]; },
    applyForm, update, animate, feed, resetMeals, setPresent
  };
}
