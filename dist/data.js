/* Shared catalogue, demo data, and browser-local training journal. */
(() => {
  'use strict';

  const muscles = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
  function exercise(id, name, muscle, equipment, instructions, tip) {
    return { id, name, muscle, equipment, instructions, tip };
  }
  const exercises = [
    exercise('bench-press', 'Bench Press', 'Chest', 'Barbell',
      ['Lie on the bench with your feet planted. Grip the bar just outside shoulder width.',
       'Unrack the bar, lower it toward your chest, then press back up with control.'],
      'Use the same grip and range of motion each session for a useful comparison.'),
    exercise('incline-dumbbell-press', 'Incline Dumbbell Press', 'Chest', 'Dumbbells',
      ['Set a bench to a low incline and sit back with a dumbbell at each shoulder.',
       'Press both weights up, then lower them along the same path.'],
      'Log the weight of one dumbbell consistently.'),
    exercise('push-up', 'Push-up', 'Chest', 'Bodyweight',
      ['Place your hands just wider than your shoulders and form a straight line from head to heels.',
       'Bend your elbows to lower your chest, then push the floor away.'],
      'Use zero kg when training with body weight alone.'),
    exercise('lat-pulldown', 'Lat Pulldown', 'Back', 'Cable',
      ['Adjust the thigh pad and take an even grip on the overhead bar.',
       'Pull your elbows down until the bar approaches your upper chest. Return it slowly.'],
      'Keep the seat and bar attachment consistent when comparing sessions.'),
    exercise('seated-row', 'Seated Cable Row', 'Back', 'Cable',
      ['Sit facing the cable with feet supported and the handle in both hands.',
       'Draw the handle toward your lower ribs, then extend your arms under control.'],
      'Keep your torso steady instead of rocking between repetitions.'),
    exercise('dumbbell-row', 'One-arm Dumbbell Row', 'Back', 'Dumbbells',
      ['Support one hand on a bench and hold a dumbbell in the other hand.',
       'Pull your elbow toward your hip, lower the weight, then repeat on the other side.'],
      'Record the number of repetitions completed on each side.'),
    exercise('squat', 'Barbell Squat', 'Legs', 'Barbell',
      ['Set the bar across your upper back and step into a comfortable stance.',
       'Bend at the hips and knees to descend, then stand back up with the bar balanced over your feet.'],
      'Compare sets performed to a consistent depth.'),
    exercise('goblet-squat', 'Goblet Squat', 'Legs', 'Dumbbells',
      ['Hold one dumbbell close to your chest with both hands.',
       'Sit down between your hips, keep your feet planted and stand again.'],
      'Count one repetition when you return to standing.'),
    exercise('romanian-deadlift', 'Romanian Deadlift', 'Legs', 'Barbell',
      ['Stand with a bar in front of your thighs and a slight bend in your knees.',
       'Move your hips back while keeping the bar close. Stand tall to finish the repetition.'],
      'Use the same bar weight convention each time, including the bar itself.'),
    exercise('reverse-lunge', 'Dumbbell Reverse Lunge', 'Legs', 'Dumbbells',
      ['Stand with a dumbbell at each side. Step back with one foot.',
       'Bend both knees, then drive through your front foot to stand. Repeat on the other side.'],
      'For this library, reps for a unilateral movement are entered per side.'),
    exercise('overhead-press', 'Overhead Press', 'Shoulders', 'Barbell',
      ['Stand with the bar at shoulder height and your forearms beneath it.',
       'Press overhead, keeping your torso steady, then return to your shoulders.'],
      'Use a consistent standing position throughout your log.'),
    exercise('lateral-raise', 'Dumbbell Lateral Raise', 'Shoulders', 'Dumbbells',
      ['Stand with a dumbbell in each hand and keep a slight bend in each elbow.',
       'Raise your arms out to the sides, pause briefly, then lower with control.'],
      'A controlled lowering phase makes repetitions easier to compare.'),
    exercise('shoulder-press', 'Seated Dumbbell Press', 'Shoulders', 'Dumbbells',
      ['Sit against an upright bench with the dumbbells at shoulder level.',
       'Press upward until your arms extend comfortably, then lower to the start.'],
      'Log one dumbbell’s weight and use the same bench angle each time.'),
    exercise('dumbbell-curl', 'Dumbbell Curl', 'Arms', 'Dumbbells',
      ['Stand tall with a dumbbell in each hand and your elbows near your sides.',
       'Bend your elbows to curl the dumbbells, then lower fully under control.'],
      'Enter the weight of one dumbbell.'),
    exercise('triceps-pushdown', 'Triceps Pushdown', 'Arms', 'Cable',
      ['Stand at a high pulley with your elbows bent and close to your sides.',
       'Extend your elbows to press the handle down, then return slowly.'],
      'Use the same cable machine when possible to compare load.'),
    exercise('hammer-curl', 'Hammer Curl', 'Arms', 'Dumbbells',
      ['Start with the dumbbells at your sides and your palms facing inward.',
       'Keep that grip as you curl the weights, then lower them without swinging.'],
      'Count each completed curl on one side as a rep for that side.'),
    exercise('dead-bug', 'Dead Bug', 'Core', 'Bodyweight',
      ['Lie on your back with your arms pointed up and your knees bent.',
       'Extend one arm and the opposite leg, return, then change sides.'],
      'One controlled extension on each side counts as one paired repetition.'),
    exercise('reverse-crunch', 'Reverse Crunch', 'Core', 'Bodyweight',
      ['Lie on your back with bent knees and your arms beside you.',
       'Draw your knees toward your chest, lifting the hips slightly, then lower with control.'],
      'Count completed repetitions and enter zero kg for external weight.'),
    exercise('cable-crunch', 'Cable Crunch', 'Core', 'Cable',
      ['Kneel below a high pulley with a rope held near your shoulders.',
       'Bring your ribs toward your pelvis, pause, then return slowly.'],
      'Keep the pulley and attachment consistent between sessions.')
  ];

  const move = (exerciseId, sets, reps) => ({ exerciseId, sets, reps });
  const templates = [
    { id: 'full-body', name: 'Full Body A/B', description: 'Alternate two balanced sessions across the week. Each day combines a squat or hinge, a press, a pull and core work.',
      days: [
        { name: 'Full Body A', moves: [move('squat', 3, 8), move('bench-press', 3, 8), move('seated-row', 3, 10), move('dead-bug', 2, 10)] },
        { name: 'Full Body B', moves: [move('romanian-deadlift', 3, 8), move('overhead-press', 3, 8), move('lat-pulldown', 3, 10), move('reverse-crunch', 2, 12)] }
      ] },
    { id: 'push-pull-legs', name: 'Push / Pull / Legs', description: 'Three focused days with pressing, pulling and lower-body exercises grouped into separate sessions.',
      days: [
        { name: 'Push', moves: [move('bench-press', 3, 8), move('shoulder-press', 3, 10), move('triceps-pushdown', 3, 12)] },
        { name: 'Pull', moves: [move('lat-pulldown', 3, 10), move('seated-row', 3, 10), move('dumbbell-curl', 3, 12)] },
        { name: 'Legs', moves: [move('squat', 3, 8), move('romanian-deadlift', 3, 8), move('reverse-lunge', 2, 10)] }
      ] },
    { id: 'dumbbell-only', name: 'Dumbbell Only', description: 'Two full-body sessions built for a pair of dumbbells and a bench. Alternate them as your schedule allows.',
      days: [
        { name: 'Dumbbell A', moves: [move('goblet-squat', 3, 10), move('incline-dumbbell-press', 3, 10), move('dumbbell-row', 3, 10), move('hammer-curl', 2, 12)] },
        { name: 'Dumbbell B', moves: [move('reverse-lunge', 3, 10), move('shoulder-press', 3, 10), move('dumbbell-row', 3, 12), move('lateral-raise', 2, 12)] }
      ] }
  ];

  const storageKey = 'gym-tracer.journal.v1';
  const uid = () => globalThis.crypto?.randomUUID?.() || 'gt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  function dateKey(date) {
    const pad = n => String(n).padStart(2, '0');
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  }
  const today = () => dateKey(new Date());
  // Local noon avoids shifting a journal date in time zones with DST.
  const asDate = key => new Date(key + 'T12:00:00');
  function addDays(key, count) {
    const date = asDate(key);
    date.setDate(date.getDate() + count);
    return dateKey(date);
  }
  function weekStart(key = today()) {
    return addDays(key, -(asDate(key).getDay() + 6) % 7);
  }
  function makeDemo() {
    const monday = weekStart();
    const logs = [];
    function record(date, name, groups) {
      const sets = groups.flatMap(([exerciseId, weight, reps]) => reps.map(n => ({ exerciseId, weight, reps: n })));
      logs.push({ id: uid(), date, name, sets });
    }
    for (let week = 0; week < 7; week++) {
      const start = addDays(monday, (week - 7) * 7);
      const load = 40 + Math.floor(week / 2) * 2.5;
      record(start, 'Upper Body A', [
        ['bench-press', 50, [6 + week, 5 + week]], ['lat-pulldown', load, [10, 9]],
        ['lateral-raise', 7.5, [12, 12]]
      ]);
      record(addDays(start, 2), 'Lower Body', [
        ['squat', 50 + week * 2.5, [8, 8, 8]], ['romanian-deadlift', 45 + week * 2.5, [8, 8]],
        ['dead-bug', 0, [10, 10]]
      ]);
      // A missed third day four weeks ago breaks the earlier streak.
      if (week !== 2) {
        record(addDays(start, 4), 'Upper Body B', [
          ['bench-press', 47.5 + week * 1.25, [8, 7]], ['seated-row', load, [10, 10, 9]],
          ['dumbbell-curl', 10, [10 + week, 9 + week]]
        ]);
      }
    }
    record(monday, 'Upper Body A', [
      ['bench-press', 50, [12, 11]], ['lat-pulldown', 45, [10, 10, 9]], ['seated-row', 45, [10, 9]]
    ]);
    if (addDays(monday, 1) <= today()) {
      record(addDays(monday, 1), 'Legs & Core', [['squat', 65, [8, 8, 8]], ['reverse-crunch', 0, [12, 12]]]);
    }
    const program = JSON.parse(JSON.stringify(templates[0]));
    program.id = uid();
    return { profile: { name: 'Alex', goal: 3 }, programs: [program], logs, draft: null,
      goalHistory: [{ week: addDays(monday, -49), goal: 3 }], isDemo: true };
  }

  function readStored() {
    try {
      const item = JSON.parse(localStorage.getItem(storageKey));
      return item?.profile && Array.isArray(item.logs) && Array.isArray(item.programs) ? item : null;
    } catch {
      return null;
    }
  }

  const stored = readStored();
  const state = stored || makeDemo();
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch {
      // The current page still works in memory when browser storage is disabled.
      if (typeof window.dispatchEvent === 'function') window.dispatchEvent(new Event('gt-storage-error'));
      return false;
    }
  }
  if (!stored) save();
  const validGoal = value => Math.max(1, Math.min(7, Math.round(Number(value) || 3)));
  function goalForWeek(date) {
    const week = weekStart(date);
    const history = state.goalHistory || [];
    const applicable = history.filter(entry => entry.week <= week).sort((a, b) => b.week.localeCompare(a.week));
    return validGoal(applicable[0]?.goal ?? history[0]?.goal ?? state.profile.goal);
  }
  function setGoal(value) {
    const goal = validGoal(value);
    const week = weekStart();
    const earlier = (state.goalHistory || []).filter(entry => entry.week < week);
    if (!earlier.length && state.logs.some(log => log.date < week)) {
      const firstLog = state.logs.reduce((first, log) => log.date < first ? log.date : first, week);
      earlier.push({ week: weekStart(firstLog), goal: validGoal(state.profile.goal) });
    }
    state.goalHistory = [...earlier, { week, goal }];
    state.profile.goal = goal;
    return save();
  }

  function streak() {
    const now = today();
    const currentWeek = weekStart(now);
    const byWeek = new Map();
    for (const log of state.logs) {
      if (!log.sets?.length || log.date > now) continue;
      const week = weekStart(log.date);
      if (!byWeek.has(week)) byWeek.set(week, new Set());
      byWeek.get(week).add(log.date);
    }
    const completed = [...byWeek.keys()].filter(week => byWeek.get(week).size >= goalForWeek(week)).sort();
    let best = 0, run = 0, latest;
    for (const week of completed) {
      run = latest && addDays(latest, 7) === week ? run + 1 : 1;
      best = Math.max(run, best);
      latest = week;
    }
    const alive = latest === currentWeek || latest === addDays(currentWeek, -7);
    return { current: alive ? run : 0, best, daysThisWeek: byWeek.get(currentWeek)?.size || 0, goal: goalForWeek(now) };
  }

  function startFresh() {
    state.programs = [];
    state.logs = [];
    state.draft = null;
    state.isDemo = false;
    state.goalHistory = [{ week: weekStart(), goal: validGoal(state.profile.goal) }];
    return save();
  }

  window.GT = { muscles, exercises, templates, state, save, today, weekStart, addDays, uid, streak, setGoal, goalForWeek, startFresh };
})();
