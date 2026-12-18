import cats from './sculpt.mjs';

// Capture rest transforms once. Scrubbing, replay and the turntable share a model.
export function catRig(id, camera) {
  const model = cats.create(id);
  const [elev, yaw, width, shift, height] = cats.framing(id);
  const focus = height / Math.cos(elev);
  camera.position.set(shift, focus + 9 * Math.sin(elev), 9 * Math.cos(elev));
  camera.lookAt(shift, focus, 0);
  const find = (name) => model.getObjectByName(name);
  const body = find('Feline'), head = find('Head');
  const paws = body.children.filter((o) => o.name === 'Paw');
  const eyes = head.children.filter((o) => o.name === 'Eye');
  const ears = head.children.filter((o) => o.name === 'Ear');
  const rest = [];
  model.traverse((o) => {
    if (o.isGroup) rest.push([o, o.position.clone(), o.rotation.clone(), o.scale.clone()]);
  });
  const sin = Math.sin;
  function pose(t, view) {
    for (const [o,p,r,s] of rest) {
      o.position.copy(p);
      o.rotation.copy(r);
      o.scale.copy(s);
    }
    const u = Math.min(1, Math.max(0, (t - .22) / 3.46));
    const lift = sin(Math.PI * u) ** 2;
    const beat = sin(u * Math.PI * 4) * lift;
    const jump = Math.max(0, 1 - ((u - .51) / .22) ** 2);
    const blink = Math.max(...[.67, 2.81].map((at) => Math.exp(-(((t - at) * 19) ** 2))));
    model.rotation.y = view - .49 * Math.max(0, 1 - t / .68) ** 2;
    camera.zoom = 4.82 / width;
    camera.updateProjectionMatrix();
    head.rotation.z += .067 * beat;
    head.position.y += .052 * beat;
    ears.forEach((ear, j) => ear.rotation.z += sin(18*t + j) * .118 * lift);
    if (![6, 9, 15].includes(id)) eyes.forEach((eye) => eye.scale.y = 1 - .87 * blink);
    switch (id) {
      case 1:
        head.rotation.y += .32 * beat;
        body.position.x += .19 * jump;
        body.position.y += .29 * jump;
        find('Clock').rotation.z += .16 * lift * sin(35*t);
        break;
      case 2:
        head.rotation.x += .2 * lift;
        paws.at(-1).position.x += .145 * beat;
        find('Pencil').position.x += .145 * beat;
        break;
      case 3:
        head.rotation.y -= .44 * lift;
        head.rotation.x += .24 * lift;
        head.position.x -= .16 * lift;
        break;
      case 4:
        find('Globe').rotation.y += 2 * Math.PI * u*u*(3-2*u);
        head.rotation.y += .24 * beat;
        break;
      case 5:
        find('Mouse').position.x += .37 * beat;
        head.rotation.y += .34 * beat - .33 * lift;
        head.position.y -= .135 * lift;
        break;
      case 6:
      case 12:
      case 16: {
        const token = find(({6:'Coin',12:'Gem',16:'Star'})[id]);
        const hug = id === 6 ? lift : id === 12 ? jump : Math.abs(beat);
        token.position.y += .149 * hug;
        token.rotation.z += .22 * beat;
        if (id === 12) token.rotation.y += .66 * beat;
        for(const paw of [paws[1],paws[3]]) {
          paw.position.x *= 1 - .17 * hug;
          paw.position.y += .1 * hug;
        }
        head.rotation.x += .17 * hug;
        head.rotation.z += (id === 16 ? .24 : .1) * beat;
        break;
      }
      case 7:
        find('Leaves').scale.setScalar(1 + .35 * lift);
        head.rotation.z += .23 * lift;
        head.rotation.x += .15 * lift;
        break;
      case 8:
        paws.at(-1).position.z += .18 * lift;
        find('Report').position.z += .18 * lift;
        head.rotation.z -= .31 * lift;
        head.rotation.x += .11 * beat;
        break;
      case 9:
        model.rotation.z += .176 * beat;
        model.position.y += .22 * Math.abs(beat);
        head.rotation.z -= .22 * beat;
        break;
      case 10:
        paws.at(-1).position.y += .14 * Math.abs(beat);
        head.rotation.x += .3 * lift;
        head.position.z += .18 * lift;
        find('Sprout').rotation.z += .31 * lift * sin(14*t);
        break;
      case 11:
        find('Flag').rotation.z += .14 * beat;
        head.rotation.x -= .18 * lift;
        body.scale.y += .055 * lift;
        break;
      case 13:
        find('Fish').rotation.z += .34 * sin(16*t)*lift;
        head.position.x -= .25 * jump;
        paws[0].position.x -= .21 * jump;
        break;
      case 14:
        find('Phone').position.x += .055 * sin(49*t)*lift;
        body.position.y += .38 * jump;
        head.rotation.z += .24 * jump;
        ears.forEach((o,j)=>o.rotation.z += (j ? -.44 : .44) * jump);
        break;
      case 15:
        head.position.y -= .12 * lift;
        head.rotation.x += .104 * lift;
        body.scale.y += .05 * beat;
        break;
    }
  }
  return { model, pose, yaw };
}
