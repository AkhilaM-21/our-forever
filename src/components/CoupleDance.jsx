import { DANCE_BPM } from '../config.js';

const TAU = Math.PI * 2;

// 48-beat loop: face, hold hands, sway, turn, come close, slow dance, embrace.
export function danceChoreography(t, girl, boy) {
  const beat = (t * DANCE_BPM) / 60;
  const b = beat % 48;
  const sway = Math.sin((beat * Math.PI) / 4);
  const close = b >= 24 && b < 48;
  const gap = b < 8 ? 0.42 : close ? (b >= 40 ? 0.17 : 0.21) : 0.36;
  const drift = b >= 8 ? sway * 0.22 : 0;
  // While slow dancing the pair gently circles; it returns to the start by the end of the loop.
  const circle = b >= 28 && b < 44 ? ((b - 28) / 16) * TAU : 0;
  const cx = Math.cos(circle), cz = Math.sin(circle);

  Object.assign(girl, { x: drift - gap * cx, z: gap * cz, ry: Math.PI / 2 + circle, lean: sway * 0.04 });
  Object.assign(boy, { x: drift + gap * cx, z: -gap * cz, ry: -Math.PI / 2 + circle, lean: sway * 0.04 });
  girl.walk = boy.walk = b >= 8 ? 0.14 : 0;
  girl.headX = -0.12; boy.headX = 0.16;
  girl.headZ = boy.headZ = 0;
  girl.eyes = boy.eyes = 1;

  if (b < 8) {
    girl.armP = [0, 0.08, 0]; girl.armN = [0, 0.08, 0];
    boy.armP = b > 4 ? [-0.9, 0.1, 0.6] : [0, 0.08, 0]; boy.armN = [0, 0.08, 0];
  } else if (b < 16) {
    girl.armP = [-0.95, 0.05, 0.7]; boy.armN = [-0.95, 0.05, 0.7];
    girl.armN = [-0.9, 0.05, 0.6]; boy.armP = [-0.9, 0.05, 0.6];
  } else if (b < 24) {
    // The turn: his arm rises, she goes once around beneath it.
    const turn = Math.min(1, Math.max(0, (b - 17) / 6));
    girl.ry += turn * TAU;
    girl.armP = [-2.7, 0.1, 0.25]; girl.armN = [0, 0.4, 0];
    boy.armN = [-2.3, 0.1, 0.4]; boy.armP = [0, 0.15, 0];
  } else if (b < 40) {
    girl.armP = [-1.5, 0.15, 0.9]; girl.armN = [-1.2, 0.2, 0.8];
    boy.armP = [-0.9, -0.05, 0.9]; boy.armN = [-1.1, 0.1, 0.8];
    girl.headZ = 0.12; boy.headZ = -0.08;
  } else {
    girl.armP = [-1.2, -0.1, 0.9]; girl.armN = [-1.2, -0.1, 0.9];
    boy.armP = [-1.25, -0.15, 0.9]; boy.armN = [-1.25, -0.15, 0.9];
    girl.headZ = 0.28; boy.headX = 0.3;
    girl.eyes = boy.eyes = 0;
  }
  // Keep her turn from unwinding when the loop restarts.
  if (b >= 23) girl.ry += TAU;
}
