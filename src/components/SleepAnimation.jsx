// Head resting on his shoulder; `doze` goes 0 → 1 as they fall asleep.
export function restingPose(t, girl, boy, doze = 0) {
  const swing = Math.sin(t * (0.9 - doze * 0.3)) * (0.09 - doze * 0.04);
  Object.assign(girl, { x: -0.19, y: 0, z: swing, ry: 0, walk: 0, sit: 1, lean: -0.17, bow: -0.04 });
  Object.assign(boy, { x: 0.19, y: 0, z: swing, ry: 0, walk: 0, sit: 1, lean: 0.04, bow: -0.04 });
  girl.headZ = -0.34; girl.headX = doze * 0.14; girl.headY = 0;
  boy.headZ = 0.08 + doze * 0.24; boy.headX = doze * 0.14; boy.headY = 0;
  girl.armP = [-0.55, -0.05, 0.7]; girl.armN = [-0.5, -0.02, 0.8];
  boy.armN = [0.35, 1.25, 0.5];
  boy.armP = [-0.5, -0.05, 0.8];
  girl.eyes = boy.eyes = 1 - doze;
  return swing;
}
