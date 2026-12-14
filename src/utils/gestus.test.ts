import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuizReward, generateQuizQuestions } from '../data/lessons';
import {
  detectWaveMotion,
  evaluateGesture,
  type HandLandmark,
  type WristSample,
} from '../data/gestures';
import {
  completeNodeSession,
  createInitialProgress,
  getActiveNodeId,
  isNodeCompleted,
  isNodeUnlocked,
  sanitizeStoredProgress,
} from './progressLogic';

/** Helper untuk membangun 21 landmark tangan sintetis guna menguji aturan gestur */
function makeHandPose(config: {
  thumbOpen?: boolean;
  indexUp?: boolean;
  middleUp?: boolean;
  ringUp?: boolean;
  pinkyUp?: boolean;
  curvedC?: boolean;
}): HandLandmark[] {
  const pts: HandLandmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  // Wrist at bottom center
  pts[0] = { x: 0.5, y: 0.85 };
  // MCPs
  pts[5] = { x: 0.42, y: 0.62 };
  pts[9] = { x: 0.5, y: 0.6 };
  pts[13] = { x: 0.58, y: 0.62 };
  pts[17] = { x: 0.65, y: 0.66 };

  if (config.curvedC) {
    // Bentuk Huruf C: jari melengkung berkelompok ke kanan-atas, jempol melengkung ke kanan-bawah
    pts[1] = { x: 0.44, y: 0.78 };
    pts[2] = { x: 0.39, y: 0.72 };
    pts[3] = { x: 0.43, y: 0.67 };
    pts[4] = { x: 0.52, y: 0.65 }; // thumb tip

    pts[6] = { x: 0.45, y: 0.48 };
    pts[7] = { x: 0.53, y: 0.44 };
    pts[8] = { x: 0.59, y: 0.48 }; // index tip (jarak sedang dari thumb tip)

    pts[10] = { x: 0.49, y: 0.47 };
    pts[11] = { x: 0.56, y: 0.44 };
    pts[12] = { x: 0.61, y: 0.49 }; // middle tip

    pts[14] = { x: 0.54, y: 0.5 };
    pts[15] = { x: 0.59, y: 0.48 };
    pts[16] = { x: 0.63, y: 0.52 };

    pts[18] = { x: 0.6, y: 0.55 };
    pts[19] = { x: 0.63, y: 0.54 };
    pts[20] = { x: 0.65, y: 0.57 };
    return pts;
  }

  // Thumb
  pts[1] = { x: 0.42, y: 0.78 };
  pts[2] = { x: 0.36, y: 0.72 };
  if (config.thumbOpen) {
    pts[3] = { x: 0.29, y: 0.65 };
    pts[4] = { x: 0.22, y: 0.58 };
  } else {
    pts[3] = { x: 0.43, y: 0.67 };
    pts[4] = { x: 0.48, y: 0.64 };
  }

  const setFinger = (mcpIdx: number, up: boolean) => {
    const mcp = pts[mcpIdx];
    if (up) {
      pts[mcpIdx + 1] = { x: mcp.x, y: mcp.y - 0.14 };
      pts[mcpIdx + 2] = { x: mcp.x, y: mcp.y - 0.24 };
      pts[mcpIdx + 3] = { x: mcp.x, y: mcp.y - 0.34 };
    } else {
      pts[mcpIdx + 1] = { x: mcp.x, y: mcp.y - 0.05 };
      pts[mcpIdx + 2] = { x: mcp.x, y: mcp.y + 0.02 };
      pts[mcpIdx + 3] = { x: mcp.x, y: mcp.y + 0.06 };
    }
  };

  setFinger(5, Boolean(config.indexUp));
  setFinger(9, Boolean(config.middleUp));
  setFinger(13, Boolean(config.ringUp));
  setFinger(17, Boolean(config.pinkyUp));

  return pts;
}

test('initial progress starts fresh for new users', () => {
  const init = createInitialProgress();
  assert.equal(init.xp, 0);
  assert.equal(init.streak, 0);
  assert.equal(isNodeCompleted(init, 'sapaan'), false);
  assert.equal(getActiveNodeId(init), 'sapaan');
  assert.equal(isNodeUnlocked(init, 'sapaan'), true);
  assert.equal(isNodeUnlocked(init, 'abjad-ae'), false);
});

test('completing a session awards XP, increments streak once per day, and unlocks next locked node', () => {
  const init = createInitialProgress();
  const res1 = completeNodeSession(init, 'sapaan', 70, '2026-12-11');
  assert.equal(res1.nextProgress.xp, 70);
  assert.equal(res1.nextProgress.streak, 1);
  assert.equal(res1.streakIncreased, true);
  assert.equal(isNodeCompleted(res1.nextProgress, 'sapaan'), true);
  assert.equal(res1.newlyUnlockedNodeId, 'abjad-ae');

  // Completing Abjad A–E on the same day should unlock Praktik AI without double-incrementing streak
  const res2 = completeNodeSession(res1.nextProgress, 'abjad-ae', 70, '2026-12-11');
  assert.equal(res2.nextProgress.xp, 140);
  assert.equal(res2.nextProgress.streak, 1);
  assert.equal(res2.streakIncreased, false);
  assert.equal(res2.newlyUnlockedNodeId, 'praktik-ai');
  assert.equal(isNodeUnlocked(res2.nextProgress, 'praktik-ai'), true);
});

test('sanitizeStoredProgress falls back safely on corrupt input', () => {
  const safe = sanitizeStoredProgress({ xp: -50, streak: 'broken', completedNodes: [123, 'sapaan'] });
  assert.equal(safe.xp, 0);
  assert.equal(safe.streak, 0);
  assert.deepEqual(safe.completedNodes, ['sapaan']);
});

test('generateQuizQuestions produces 5 questions with 3 unique options containing the correct answer', () => {
  const questions = generateQuizQuestions('sapaan', 5, 42);
  assert.equal(questions.length, 5);
  for (const q of questions) {
    assert.equal(q.options.length, 3);
    assert.equal(new Set(q.options).size, 3);
    assert.ok(q.options.includes(q.correctLabel));
  }
});

test('calculateQuizReward applies +10 XP per correct and +20 XP perfect bonus', () => {
  const perfect = calculateQuizReward(5, 5);
  assert.equal(perfect.baseXp, 50);
  assert.equal(perfect.perfectBonusXp, 20);
  assert.equal(perfect.totalXp, 70);
  assert.equal(perfect.isPerfect, true);

  const partial = calculateQuizReward(3, 5);
  assert.equal(partial.baseXp, 30);
  assert.equal(partial.perfectBonusXp, 0);
  assert.equal(partial.totalXp, 30);
  assert.equal(partial.isPerfect, false);
});

test('evaluateGesture accurately classifies Huruf C, Angka 1, Angka 2, Angka 5, and Halo wave', () => {
  const poseC = makeHandPose({ curvedC: true });
  assert.equal(evaluateGesture('huruf-c', poseC).matched, true);

  const pose1 = makeHandPose({ indexUp: true });
  assert.equal(evaluateGesture('angka-1', pose1).matched, true);
  assert.equal(evaluateGesture('angka-2', pose1).matched, false);

  const pose2 = makeHandPose({ indexUp: true, middleUp: true });
  assert.equal(evaluateGesture('angka-2', pose2).matched, true);
  assert.equal(evaluateGesture('angka-1', pose2).matched, false);

  const pose5 = makeHandPose({
    thumbOpen: true,
    indexUp: true,
    middleUp: true,
    ringUp: true,
    pinkyUp: true,
  });
  assert.equal(evaluateGesture('angka-5', pose5).matched, true);

  // Halo requires 5 open fingers + horizontal wave >= 2 reversals in 1.5s
  const staticSamples: WristSample[] = [
    { x: 0.5, t: 1000 },
    { x: 0.51, t: 1200 },
    { x: 0.5, t: 1400 },
    { x: 0.51, t: 1600 },
    { x: 0.5, t: 1800 },
  ];
  assert.equal(detectWaveMotion(staticSamples, 1900), false);
  assert.equal(evaluateGesture('halo', pose5, staticSamples, 1900).matched, false);

  const waveSamples: WristSample[] = [
    { x: 0.5, t: 1000 },
    { x: 0.42, t: 1200 },
    { x: 0.52, t: 1450 },
    { x: 0.43, t: 1700 },
    { x: 0.53, t: 1950 },
  ];
  assert.equal(detectWaveMotion(waveSamples, 2000), true);
  assert.equal(evaluateGesture('halo', pose5, waveSamples, 2000).matched, true);

  // Per-finger evaluation returns specific Indonesian hints when a finger mismatches
  const wrongAngka2 = evaluateGesture('angka-2', pose1);
  assert.equal(wrongAngka2.fingerMatch.index, true);
  assert.equal(wrongAngka2.fingerMatch.middle, false);
  assert.match(wrongAngka2.feedback, /tengah/i);
});

test('BISINDO and SIBI keep node progress separate while sharing XP and streak', async () => {
  const { switchSignSystem, sanitizeNickname } = await import('./progressLogic');
  const start = createInitialProgress('bisindo');
  const afterBisindo = completeNodeSession(start, 'sapaan', 70, '2026-12-11').nextProgress;
  assert.equal(isNodeCompleted(afterBisindo, 'sapaan'), true);

  const inSibi = switchSignSystem(afterBisindo, 'sibi');
  assert.equal(inSibi.system, 'sibi');
  assert.equal(inSibi.xp, 70); // shared XP
  assert.equal(inSibi.streak, 1); // shared streak
  assert.equal(isNodeCompleted(inSibi, 'sapaan'), false); // separate SIBI node progress

  const backToBisindo = switchSignSystem(inSibi, 'bisindo');
  assert.equal(isNodeCompleted(backToBisindo, 'sapaan'), true);

  assert.equal(sanitizeNickname('  NamaPanggilanSuperPanjangBanget123  ').length, 24);
});

test('cameraPermission classifies distinct browser error names cleanly', async () => {
  const { classifyCameraError } = await import('./cameraPermission');
  const denied = classifyCameraError({ name: 'NotAllowedError' });
  const missing = classifyCameraError({ name: 'NotFoundError' });
  const busy = classifyCameraError({ name: 'NotReadableError' });
  const sec = classifyCameraError({ name: 'SecurityError' });

  assert.equal(denied.code, 'NotAllowedError');
  assert.equal(missing.code, 'NotFoundError');
  assert.equal(busy.code, 'NotReadableError');
  assert.equal(sec.code, 'SecurityError');
  assert.notEqual(denied.message, missing.message);
  assert.notEqual(busy.message, sec.message);
});

test('getComparePairs includes BISINDO vs SIBI pairs and missing-side coming soon items', async () => {
  const { getComparePairs } = await import('../data/lessons');
  const pairs = getComparePairs();
  assert.ok(pairs.length >= 6);
  assert.ok(pairs.some((p) => p.bisindo && p.sibi));
  assert.ok(pairs.some((p) => p.bisindo && !p.sibi));
});

test('handTracking registry swaps custom adapters and resolves both landmark and custom evaluations', async () => {
  const {
    createHandTracker,
    registerCustomHandTracker,
    resetHandTrackerToDefault,
    resolveFrameEvaluation,
  } = await import('../handTracking/registry');

  assert.equal(createHandTracker().id, 'mediapipe-default');

  registerCustomHandTracker(() => ({
    id: 'my-custom-tracker',
    label: 'Custom Hand Tracker',
    start: async () => {},
    stop: () => {},
  }));
  assert.equal(createHandTracker().id, 'my-custom-tracker');

  resetHandTrackerToDefault();
  assert.equal(createHandTracker().id, 'mediapipe-default');

  // Landmark-only frame uses Gestus built-in evaluator + computes mirrored focus
  const pose1 = makeHandPose({ indexUp: true });
  const landmarkRes = resolveFrameEvaluation(
    { hands: [pose1], timestampMs: 1000 },
    'angka-1',
    [],
    'bisindo'
  );
  assert.equal(landmarkRes.evaluation?.matched, true);
  assert.ok(landmarkRes.handFocus && landmarkRes.handFocus.x >= 0 && landmarkRes.handFocus.x <= 1);

  // Custom classifier evaluation passes straight through without requiring 21 landmarks
  const customRes = resolveFrameEvaluation(
    {
      hands: [],
      handFocus: { x: 0.4, y: 0.6 },
      evaluation: {
        matched: true,
        feedback: 'Model kustom cocok!',
        fingerMatch: { thumb: true, index: true, middle: true, ring: true, pinky: true },
      },
      timestampMs: 1200,
    },
    'huruf-c',
    [],
    'sibi'
  );
  assert.equal(customRes.evaluation?.matched, true);
  assert.equal(customRes.evaluation?.feedback, 'Model kustom cocok!');
  assert.deepEqual(customRes.handFocus, { x: 0.4, y: 0.6 });
});

test('Units 1 through 5 are configured cleanly for BISINDO and SIBI and unlock sequentially across unit boundaries', async () => {
  const { getLearningUnits, getLearningNodes } = await import('../data/lessons');

  for (const sys of ['bisindo', 'sibi'] as const) {
    const units = getLearningUnits(sys);
    assert.equal(units.length, 5);
    assert.deepEqual(
      units.map((u) => u.number),
      [1, 2, 3, 4, 5]
    );
    const flatNodes = getLearningNodes(sys);
    assert.equal(flatNodes.length, 30);
    assert.equal(new Set(flatNodes.map((n) => n.id)).size, 30);
  }

  // Completing the final node of Unit 1 (keluarga) should unlock Unit 2's first node (u2-pelajaran-1)
  let state = createInitialProgress('bisindo');
  for (const nodeId of ['sapaan', 'abjad-ae', 'praktik-ai', 'perkenalan', 'angka-1-10', 'keluarga']) {
    const res = completeNodeSession(state, nodeId, 50, '2026-12-11');
    state = res.nextProgress;
  }
  assert.equal(isNodeUnlocked(state, 'u2-pelajaran-1'), true);
  assert.equal(getActiveNodeId(state), 'u2-pelajaran-1');
});

test('resetLearningProgressKeepProfile resets XP, streak, and nodes while keeping saved username intact', async () => {
  const { resetLearningProgressKeepProfile, sanitizeNickname } = await import('./progressLogic');
  const progressed = {
    ...completeNodeSession(createInitialProgress('sibi'), 'sapaan', 70, '2026-12-11').nextProgress,
    nickname: sanitizeNickname('  Nadia  '),
    onboardingComplete: true,
    cameraGranted: true,
    reducedMotion: true,
  };

  const reset = resetLearningProgressKeepProfile(progressed);
  assert.equal(reset.nickname, 'Nadia');
  assert.equal(reset.system, 'sibi');
  assert.equal(reset.onboardingComplete, true);
  assert.equal(reset.cameraGranted, true);
  assert.equal(reset.reducedMotion, true);
  assert.equal(reset.xp, 0);
  assert.equal(reset.streak, 0);
  assert.equal(reset.lastSessionDate, null);
  assert.equal(isNodeCompleted(reset, 'sapaan'), false);
  assert.equal(isNodeUnlocked(reset, 'sapaan'), true);
});

test('computeCenteredNodeScrollTop keeps active node label above floating nav on 640px and tall viewports', async () => {
  const { computeCenteredNodeScrollTop } = await import('./scrollCenter');

  // Compact 640px screen: <main> height ~540px, bottomClearance ~100px (nav + margin), topClearance 16px
  const compactInitial = computeCenteredNodeScrollTop({
    nodeTop: 340,
    nodeHeight: 240,
    containerHeight: 540,
    topClearance: 16,
    bottomClearance: 100,
    maxScrollTop: 4000,
    currentScrollTop: 0,
    mode: 'initial',
  });
  assert.notEqual(compactInitial, null);
  const visibleNodeTop = 340 - (compactInitial as number);
  const visibleNodeBottom = visibleNodeTop + 240;
  assert.ok(visibleNodeTop >= 16, `node top ${visibleNodeTop} should clear top banner`);
  assert.ok(visibleNodeBottom <= 440, `node bottom ${visibleNodeBottom} should clear bottom nav`);

  // Tall 844px screen: <main> height ~744px, safeBottom 644 -> active node 340..580 already fits cleanly
  const tallInitial = computeCenteredNodeScrollTop({
    nodeTop: 340,
    nodeHeight: 240,
    containerHeight: 744,
    topClearance: 16,
    bottomClearance: 100,
    maxScrollTop: 4000,
    currentScrollTop: 0,
    mode: 'initial',
  });
  assert.equal(tallInitial, null);

  // Manual recenter via "Lanjutkan" from scrolled-down position always centers inside safe band
  const recenterTarget = computeCenteredNodeScrollTop({
    nodeTop: 340,
    nodeHeight: 240,
    containerHeight: 744,
    topClearance: 16,
    bottomClearance: 100,
    maxScrollTop: 4000,
    currentScrollTop: 1800,
    mode: 'center',
  });
  assert.notEqual(recenterTarget, null);
  const recenteredTop = 340 - (recenterTarget as number);
  const recenteredBottom = recenteredTop + 240;
  assert.ok(recenteredTop >= 16);
  assert.ok(recenteredBottom <= 644);
});

test('skipping username sets default nickname Teman which sanitizes cleanly', async () => {
  const { sanitizeNickname } = await import('./progressLogic');
  assert.equal(sanitizeNickname('Teman'), 'Teman');
});



