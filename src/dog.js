import * as THREE from 'three';

// 犬の5段階の見た目（コードで組み立てる3Dモデル）
export const dogForms = [
  // 子いぬ: 大きい頭、たれ耳、短い足
  {size:.72, fur:'#ecc792', belly:'#fff5e4', ears:'flop', snout:.68, tail:'puppy', legs:.82, head:1.2, eye:'#2b211d'},
  // わんぱくいぬ: 赤いバンダナ、くるんとしっぽ
  {size:.86, fur:'#dc9b57', belly:'#fff1dc', ears:'flop', snout:.85, tail:'curl', legs:.92, head:1.08, bandana:'#e0475b', eye:'#2b211d'},
  // かけっこいぬ: 立ち耳の柴犬ふう、青いバンダナ
  {size:.98, fur:'#d9783a', belly:'#fff3e0', ears:'up', snout:1, tail:'curl', legs:1.04, head:1, bandana:'#3f7fd6', eye:'#2b211d'},
  // ゆうしゃいぬ: ハスキーふうの顔もよう、金のバンダナ、首まわりの毛
  {size:1.1, fur:'#7d8696', belly:'#f4f6fb', ears:'up', snout:1.12, tail:'curl', legs:1.1, head:1, bandana:'#e2b23c', mask:true, ruff:.65, ruffColor:'#a5aebd', eye:'#3c79c9'},
  // 伝説の銀オオカミ: 長い鼻先、ふさふさのしっぽ、光るオーラ
  {size:1.25, fur:'#a9b8d6', belly:'#eef3ff', ears:'up', snout:1.32, tail:'bushy', legs:1.16, head:.95, mask:true, ruff:1, ruffColor:'#dbe5f8', aura:true, eye:'#47c6ff'}
];

const labels = {
  walk:'おさんぽ中', sit:'おすわり中', sniff:'くんくん探検中',
  play:'しっぽをふってごきげん', eat:'エサを食べています'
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
  const eyeColor = material('#2b211d');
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
  oval(snout, belly, 0, -.1, .26, .17, .14, .2);
  const nose = oval(snout, dark, 0, -.05, .45, .065, .05, .045);
  oval(snout, dark, 0, -.17, .4, .05, .012, .02);
  const tongue = oval(snout, '#ef8a9b', 0, -.21, .38, .06, .025, .07);
  const masks = [];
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
    oval(head, '#f2a3b0', side * .21, -.1, .25, .05, .03, .02); // ほっぺ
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

  const aura = new THREE.Group();
  dog.add(aura);
  const glow = new THREE.MeshBasicMaterial({color:'#bfe9ff', transparent:true, opacity:.88, depthWrite:false});
  const halo = new THREE.Mesh(new THREE.RingGeometry(.92, 1.04, 54),
    new THREE.MeshBasicMaterial({color:'#7fd0ff', transparent:true, opacity:.6, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending}));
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
    floppyEars.forEach(ear => { ear.visible = form.ears === 'flop'; });
    pointyEars.forEach(ear => { ear.visible = form.ears === 'up'; });
    Object.entries(tails).forEach(([kind, part]) => { part.visible = kind === form.tail; });
    snout.scale.set(1, 1, form.snout);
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
    torso.scale.set(.34, .31, .62 + (form.snout - 1) * .1);
    aura.visible = !!form.aura;
    desiredSize = form.size + .25 * (xp / (xp + 25));
  }

  function chooseDestination() {
    const limit = edge - 1.5;
    const cat = catPosition();
    for (let attempt = 0; attempt < 24; attempt++) {
      const x = (Math.random() * 2 - 1) * limit;
      const z = (Math.random() * 2 - 1) * limit;
      if (Math.hypot(x - dog.position.x, z - dog.position.z) < 1.8) continue;
      if (Math.hypot(x - cat.x, z - cat.z) < 2.2) continue;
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
    if (action === 'walk') {
      const dx = target.x - dog.position.x;
      const dz = target.z - dog.position.z;
      const distance = Math.hypot(dx, dz);
      const cat = catPosition();
      // 猫に近づきすぎたら、行き先を変える
      if (!meal && dodgeTime <= 0 && Math.hypot(cat.x - dog.position.x, cat.z - dog.position.z) < 1.3) {
        dodgeTime = 1.5;
        chooseDestination();
      }
      if (distance > .09) {
        const angle = Math.atan2(dx, dz);
        heading += Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading)) * Math.min(1, dt * 7);
        const step = Math.min(distance, dt * 1.6);
        dog.position.x += dx / distance * step;
        dog.position.z += dz / distance * step;
        gait += dt * 13;
        walking = true;
        hop = Math.abs(Math.sin(gait)) * .05;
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
    tongue.visible = walking || action === 'play' || action === 'sit';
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
    get label() { return labels[action]; },
    applyForm, update, animate, feed, resetMeals, setPresent
  };
}
