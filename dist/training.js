/* Each renderer owns one page and reads the shared Gym Tracer data model. */
(() => {
  'use strict';
  const query = () => new URLSearchParams(location.search);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
  const href = (page, params = {}) => {
    const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value != null && value !== ''));
    return page + '.html' + (search.size ? '?' + search : '');
  };
  const link = (label, page, params, primary = false) => '<a class="t-btn' + (primary ? ' t-primary' : '') + '" href="' + esc(href(page,params)) + '">' + esc(label) + '</a>';
  const act = (label, action, primary = false) => '<button type="button" class="t-btn' + (primary ? ' t-primary' : '') + '" data-action="' + esc(action) + '">' + esc(label) + '</button>';
  const tag = text => '<span class="t-tag">' + esc(text) + '</span>';
  const stat = (value,label) => '<div class="t-stat"><b>' + esc(value) + '</b><span>' + esc(label) + '</span></div>';
  const options = (values,selected) => values.map(([value,label]) => '<option value="' + esc(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
  const head = (title,subtitle,actions='') => '<div class="t-head"><div><h1>' + esc(title) + '</h1><p class="t-lead">' + esc(subtitle) + '</p></div><div class="t-actions">' + actions + '</div></div>';
  const empty = (title,summary,actions='') => '<div class="t-card t-empty"><h2>' + esc(title) + '</h2><p>' + esc(summary) + '</p>' + actions + '</div>';
  const exercise = id => GT.exercises.find(item => item.id === id);
  const program = id => GT.state.programs.find(item => item.id === id) || GT.templates.find(item => item.id === id);
  const dateLabel = day => new Date(day + 'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  const clone = item => JSON.parse(JSON.stringify(item));
  const moveSets = day => day.moves.reduce((total,move) => total + Number(move.sets),0);
  const groups = day => [...new Set(day.moves.map(move => exercise(move.exerciseId)?.muscle).filter(Boolean))];
  const libraryOptions = () => GT.exercises.map(item => [item.id,item.name]);
  const icon = () => '<span class="t-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-35 16 16)"><path d="M4 13v6m4-10v14m4-11v8m8-8v8m4-11v14m4-10v6M12 16h8"/></g></svg></span>';
  function rows(moves) {
    return moves.map(move => {
      const item = exercise(move.exerciseId);
      return '<div class="t-row"><div><strong><a href="' + esc(href('exercise',{id:move.exerciseId})) + '">' + esc(item?.name || move.exerciseId) + '</a></strong><small>' + esc(item?.muscle || '') + '</small></div>' + tag(move.sets + ' × ' + move.reps + ' reps') + '</div>';
    }).join('');
  }
  /* The left half of each anatomy region is mirrored to draw a bilateral map. */
  const tissuePaths = [
    'M66 23 Q64 9 73 4 Q80 0 87 4 Q96 8 94 23 L91 33 Q86 42 80 43 Q74 42 69 34Z',
    'M71 38 L70 47 L60 53 L80 64 L100 53 L90 47 L89 38 Q80 47 71 38Z',
    'M57 203 Q53 215 54 225 L60 231 L66 223 L69 204Z',
    'M55 275 L52 295 L50 306 Q49 311 44 314 Q39 318 43 320 L59 320 Q63 319 64 316 L62 294 L65 278Z',
    'M20 164 L17 177 L17 186 Q17 190 20 188 L21 182 Q21 194 24 193 L28 178 L31 167Z'
  ];
  const anatomical = {
    front: {
      Chest:['M77 62 Q64 51 51 61 L46 74 Q49 82 59 85 L73 85 L78 79Z'],
      Shoulders:['M59 52 Q49 50 42 57 Q35 63 36 77 L43 81 Q45 69 54 63Z'],
      Arms:['M42 77 Q33 81 31 94 L29 110 L36 114 Q45 106 48 88Z','M29 112 L25 120 Q21 128 20 142 L18 164 L29 168 L36 142 L38 119 L35 116Z'],
      Core:['M77 88 L68 89 L66 98 L77 98Z','M77 101 L66 101 L65 110 L77 110Z','M77 113 L65 113 L66 123 L77 125Z','M77 128 L67 125 L69 136 L78 147Z','M62 88 L49 82 L49 99 L55 115 L55 129 L65 136 L64 119 L60 110Z'],
      Legs:['M54 132 Q45 146 47 164 L50 188 L56 210 L62 211 L61 175 L65 148Z','M66 140 Q72 146 78 151 L73 175 L69 200 L63 211 L62 179Z','M55 230 L59 227 L65 230 L65 245 L61 269 L59 290 L54 293 L53 274 L50 253Z']
    },
    back: {
      Back:['M78 53 L70 48 L56 53 L47 68 L56 74 L71 83 L78 98Z','M77 100 Q71 83 56 77 L49 73 L49 91 L55 109 L65 124 L76 116Z','M76 118 L64 124 L57 134 L67 141 L78 133Z'],
      Shoulders:['M57 52 Q43 49 37 63 L35 77 L43 81 L51 71Z'],
      Arms:['M41 78 L35 80 Q29 88 30 101 L27 112 L33 116 L40 109 L47 88Z','M28 115 L22 126 L17 163 L27 168 L34 144 L38 121 L33 117Z'],
      Legs:['M57 133 L64 136 L77 136 L78 151 Q72 163 62 163 L48 157 Q49 142 57 133Z','M48 160 L60 165 L63 177 L61 207 L55 213 L49 188Z','M63 164 L76 156 L72 180 L66 206 L62 211 L64 179Z','M55 226 Q47 237 50 253 L53 275 L55 291 L59 291 L60 267 L65 248 L66 231 L62 226Z']
    }
  };
  function anatomy(view,selected,interactive=true) {
    const mirror = path => '<path d="' + path + '"/><path transform="translate(160 0) scale(-1 1)" d="' + path + '"/>';
    const tissue = tissuePaths.map((path,index) => index < 2 ? '<path d="' + path + '"/>' : mirror(path)).join('');
    const regions = Object.entries(anatomical[view]).map(([muscle,paths]) => '<g class="t-muscle' + (muscle === selected ? ' active' : '') + '"' + (interactive ? ' data-muscle="' + muscle + '"' : '') + '><title>' + muscle + '</title>' + paths.map(mirror).join('') + '</g>').join('');
    return '<svg viewBox="10 -2 140 326" role="img" aria-label="' + esc(view + ' muscle diagram, ' + selected + ' selected') + '"><g class="t-tissue">' + tissue + '</g>' + regions + '</svg>';
  }
  function cardExercise(item) {
    return '<article class="t-card t-excard"><div class="t-art">' + icon() + '<div><span class="t-kicker">' + esc(item.muscle) + '</span><h2>' + esc(item.name) + '</h2></div></div><div class="t-tags">' + tag(item.equipment) + '</div>' + link('View exercise','exercise',{id:item.id}) + '</article>';
  }
  function mapPage(main) {
    let selected = GT.muscles.includes(query().get('muscle')) ? query().get('muscle') : 'Chest';
    let view = selected === 'Back' ? 'back' : 'front';
    const render = () => {
      const list = GT.exercises.filter(x => x.muscle === selected);
      main.innerHTML = head('Muscle map','Choose a muscle group to find exercises for your next session.',link('All exercises','exercises')) +
        '<div class="t-split"><section class="t-card"><div class="t-title"><h2>Explore the body</h2><div class="t-actions">' + ['front','back'].map(side => '<button class="t-chip" data-view="' + side + '" aria-pressed="' + (side === view) + '">' + (side === 'front' ? 'Front' : 'Back') + '</button>').join('') + '</div></div><div class="t-anatomy"><div class="t-figure">' + anatomy(view,selected) + '</div><div class="t-groups" aria-label="Muscle groups">' + GT.muscles.map(m => '<button class="t-chip" data-muscle="' + esc(m) + '" aria-pressed="' + (selected === m) + '">' + esc(m) + '</button>').join('') + '</div></div></section><section class="t-card"><div class="t-title"><h2>' + esc(selected) + ' exercises</h2>' + tag(list.length + ' movements') + '</div>' + list.map(item => '<div class="t-row"><div class="t-art">' + icon() + '<div><strong>' + esc(item.name) + '</strong><small>' + esc(item.equipment) + '</small></div></div>' + link('Explore','exercise',{id:item.id}) + '</div>').join('') + '</section></div>';
    };
    main.onclick = event => {
      const region = event.target.closest('[data-muscle]'), side = event.target.closest('[data-view]');
      if (region) {
        selected = region.dataset.muscle;
        if (!(selected in anatomical[view])) view = view === 'front' ? 'back' : 'front';
        render();
        main.querySelector('button[data-muscle="' + selected + '"]')?.focus({preventScroll:true});
      } else if (side) {
        view = side.dataset.view;
        if (!(selected in anatomical[view])) selected = view === 'front' ? 'Chest' : 'Back';
        render();
        main.querySelector('button[data-view="' + view + '"]')?.focus({preventScroll:true});
      }
    };
    render();
  }
  function libraryPage(main) {
    const currentMuscle = query().get('muscle');
    const equipment = [...new Set(GT.exercises.map(x => x.equipment))].sort();
    main.innerHTML = head('Exercise library','Find a movement by name, muscle group or available equipment.',link('Muscle map','map')) +
      '<section class="t-card t-tools"><label class="t-field">Search exercises<input type="search" id="t-search" placeholder="e.g. Bench press"></label><label class="t-field">Muscle group<select id="t-muscle">' + options([['','All muscles'],...GT.muscles.map(x => [x,x])],currentMuscle) + '</select></label><label class="t-field">Equipment<select id="t-equip">' + options([['','All equipment'],...equipment.map(x => [x,x])],'') + '</select></label></section><p id="t-count" class="t-fine" aria-live="polite"></p><div id="t-result" class="t-grid"></div>';
    const update = () => {
      const term = main.querySelector('#t-search').value.trim().toLowerCase(), muscle = main.querySelector('#t-muscle').value, equip = main.querySelector('#t-equip').value;
      const results = GT.exercises.filter(x => x.name.toLowerCase().includes(term) && (!muscle || x.muscle === muscle) && (!equip || x.equipment === equip));
      main.querySelector('#t-count').textContent = results.length + (results.length === 1 ? ' exercise' : ' exercises');
      main.querySelector('#t-result').innerHTML = results.length ? results.map(cardExercise).join('') : empty('No matching exercises','Try another search or change the filters.',act('Clear filters','clear'));
    };
    main.oninput = update;
    main.onclick = e => { if (e.target.closest('[data-action="clear"]')) {main.querySelectorAll('select,input').forEach(el => {el.value='';}); update();}};
    update();
  }
  function exercisePage(main) {
    const id = query().get('id') || GT.exercises[0]?.id, item = exercise(id);
    if (!item) {main.innerHTML = empty('Exercise unavailable','Choose a movement from the library.',link('Exercise library','exercises')); return;}
    const latest = previousSet(id);
    const side = item.muscle === 'Back' ? 'back' : 'front';
    main.innerHTML = head(item.name, item.muscle + ' · ' + item.equipment, link('Exercise library','exercises')) +
      '<div class="t-split"><section class="t-card t-stack"><div class="t-title"><h2>Movement guide</h2>' + tag(item.muscle) + '</div><div class="t-anatomy"><div class="t-figure t-compact">' + anatomy(side,item.muscle,false) + '</div><div><span class="t-kicker">Primary muscle</span><h2>' + esc(item.muscle) + '</h2><p>' + esc(item.equipment) + '</p>' + link('Related exercises','exercises',{muscle:item.muscle}) + '</div></div><ol class="t-steps">' + (item.instructions || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></section><div class="t-stack"><section class="t-card"><h2>Coaching cue</h2><p>' + esc(item.tip) + '</p></section><section class="t-card"><h2>Your last set</h2><p>' + (latest ? esc(latest.weight + ' kg × ' + latest.reps + ' reps on ' + dateLabel(latest.date)) : 'Your first recorded set will appear here.') + '</p><div class="t-actions">' + link('Log this exercise','workout',{exercise:id},true) + link('Build a program','builder',{exercise:id}) + '</div></section></div></div>';
  }
  function programCard(item,saved=false) {
    const allMoves = item.days.flatMap(day => day.moves);
    const muscleNames = [...new Set(allMoves.map(move => exercise(move.exerciseId)?.muscle).filter(Boolean))].slice(0,3);
    return '<article class="t-card t-prog"><div class="t-stripe"></div><span class="t-kicker">' + (saved ? 'Your program' : 'Workout template') + '</span><h2>' + esc(item.name) + '</h2><p>' + esc(item.description) + '</p><div class="t-tags">' + muscleNames.map(tag).join('') + '</div><div class="t-stats">' + stat(item.days.length,'Session plans') + stat(new Set(allMoves.map(m => m.exerciseId)).size,'Exercises') + '</div>' + link(saved ? 'Choose a session' : 'View program','program',{id:item.id},true) + '</article>';
  }
  function programsPage(main,saved) {
    const list = saved ? GT.state.programs : GT.templates;
    main.innerHTML = head(saved ? 'My programs' : 'Workout programs',saved ? 'Select a saved program to start a session, or design a new one.' : 'Explore ready-made routines you can start or adapt to your own training.',link(saved ? 'Browse templates' : 'My programs',saved ? 'programs' : 'my-programs') + link('Create program','builder',{},true)) + (list.length ? '<div class="t-grid">' + list.map(item => programCard(item,saved)).join('') + '</div>' : empty('Your training plans live here','Save a template or create a routine with your own exercises and targets.',link('Explore programs','programs',{},true)));
  }
  function programPage(main) {
    const item = program(query().get('id') || GT.templates[0]?.id);
    if (!item) {main.innerHTML = empty('Program unavailable','Explore the available programs.',link('Browse programs','programs')); return;}
    const owned = GT.state.programs.some(x => x.id === item.id);
    main.innerHTML = head(item.name,item.description,link(owned ? 'Edit program' : 'Customize a copy','builder',owned ? {id:item.id} : {copy:item.id}) + (owned ? '' : act('Save to my programs','save',true))) +
      '<div class="t-grid">' + item.days.map((day,index) => '<section class="t-card"><div class="t-title"><div><span class="t-kicker">Session ' + (index+1) + '</span><h2>' + esc(day.name) + '</h2></div>' + tag(moveSets(day) + ' sets') + '</div><div class="t-tags">' + groups(day).map(tag).join('') + '</div>' + rows(day.moves) + '<div class="t-actions">' + link('Start session','workout',{program:item.id,day:index},true) + '</div></section>').join('') + '</div>';
    main.onclick = e => {
      if (!e.target.closest('[data-action="save"]')) return;
      const saved = clone(item);
      saved.id = GT.uid();
      GT.state.programs.push(saved);
      GT.save();
      location.href = href('program',{id:saved.id});
    };
  }
  function builderPage(main) {
    const params = query(), editing = GT.state.programs.find(x => x.id === params.get('id'));
    const source = editing || (params.has('copy') ? program(params.get('copy')) : null);
    const defaultMove = () => ({exerciseId:GT.exercises[0].id,sets:3,reps:10});
    const defaultDay = index => ({name:'Session ' + (index+1),moves:[defaultMove()]});
    const draft = source ? clone(source) : {name:'',description:'',days:[defaultDay(0)]};
    if (!editing && source) draft.name = source.name + ' (copy)';
    if (!source && exercise(params.get('exercise'))) draft.days[0].moves[0].exerciseId = params.get('exercise');
    function moveInput(move,dayIndex,index) {
      return '<div class="t-builder-move" data-move="' + index + '"><label class="t-field">Exercise<select data-key="exerciseId">' + options(libraryOptions(),move.exerciseId) + '</select></label><label class="t-field">Sets<input type="number" min="1" max="30" step="1" required value="' + esc(move.sets) + '" data-key="sets"></label><label class="t-field">Reps<input aria-label="Target reps" required maxlength="20" value="' + esc(move.reps) + '" data-key="reps" placeholder="8–12"></label>' + (draft.days[dayIndex].moves.length > 1 ? act('Remove','remove-move') : '') + '</div>';
    }
    function render() {
      main.innerHTML = head(editing ? 'Edit program' : 'Program builder','Give each session a name and a list of exercises with set and rep targets.',link('My programs','my-programs')) +
        '<form id="t-builder" class="t-stack"><section class="t-card t-stack"><h2>Program details</h2><label class="t-field">Program name<input required maxlength="70" data-key="name" value="' + esc(draft.name) + '" placeholder="e.g. Upper & lower split"></label><label class="t-field">Description (optional)<textarea maxlength="280" data-key="description" rows="2" placeholder="What are you training for?">' + esc(draft.description) + '</textarea></label></section>' +
        draft.days.map((day,index) => '<section class="t-card t-day" data-day="' + index + '"><div class="t-title"><h2>Session ' + (index+1) + '</h2>' + (draft.days.length > 1 ? act('Remove session','remove-day') : '') + '</div><label class="t-field">Session name<input required maxlength="65" data-key="name" value="' + esc(day.name) + '"></label>' + day.moves.map((move,i) => moveInput(move,index,i)).join('') + '<div>' + act('Add exercise','add-move') + '</div></section>').join('') +
        '<div class="t-actions">' + act('Add session','add-day') + '<button class="t-btn t-primary" type="submit">Save program</button></div><p class="t-status" role="status"></p></form>';
    }
    main.oninput = e => {
      const field = e.target, key = field.dataset.key;
      if (!key) return;
      const dayIndex = field.closest('[data-day]')?.dataset.day, moveIndex = field.closest('[data-move]')?.dataset.move;
      const target = moveIndex != null ? draft.days[dayIndex].moves[moveIndex] : dayIndex != null ? draft.days[dayIndex] : draft;
      target[key] = field.value;
    };
    main.onclick = e => {
      const button = e.target.closest('[data-action]');
      if (!button) return;
      const dayIndex = Number(button.closest('[data-day]')?.dataset.day), moveIndex = Number(button.closest('[data-move]')?.dataset.move);
      switch (button.dataset.action) {
        case 'add-move': draft.days[dayIndex].moves.push(defaultMove()); break;
        case 'remove-move': draft.days[dayIndex].moves.splice(moveIndex,1); break;
        case 'add-day': draft.days.push(defaultDay(draft.days.length)); break;
        case 'remove-day': draft.days.splice(dayIndex,1); break;
        default: return;
      }
      render();
    };
    main.onsubmit = e => {
      e.preventDefault();
      const invalid = [...main.querySelectorAll('input[required]')].find(input => !input.value.trim());
      if (invalid) {
        main.querySelector('.t-status').textContent = 'Enter a value for every required field.';
        invalid.focus(); return;
      }
      draft.name = draft.name.trim();
      draft.description = draft.description.trim();
      draft.days.forEach(day => {
        day.name = day.name.trim();
        day.moves.forEach(move => {move.sets=Number(move.sets); move.reps=String(move.reps).trim();});
      });
      if (editing) Object.assign(editing,draft);
      else {draft.id = GT.uid(); GT.state.programs.push(draft);}
      GT.save();
      location.href = href('program',{id:draft.id});
    };
    render();
  }
  function previousSet(id) {
    const logs = [...GT.state.logs].reverse().sort((a,b) => b.date.localeCompare(a.date));
    for (const log of logs) {
      const set = [...log.sets].reverse().find(x => x.exerciseId === id);
      if (set) return {...set,date:log.date};
    }
    return null;
  }
  function blankBlock(move) {
    const last = previousSet(move.exerciseId);
    const reps = parseInt(move.reps,10);
    return {exerciseId:move.exerciseId,target:move.reps,sets:Array.from({length:Math.max(1,Math.min(30,Number(move.sets)||1))},() => ({weight:last?.weight ?? 0,reps:reps > 0 ? reps : last?.reps || 8,done:false}))};
  }
  function workoutPage(main) {
    const params = query(), item = program(params.get('program')), specific = exercise(params.get('exercise'));
    const day = item?.days[Number(params.get('day') || 0)];
    const requested = day ? {name:day.name, moves:day.moves} : specific ? {name:specific.name,moves:[{exerciseId:specific.id,sets:1,reps:previousSet(specific.id)?.reps || 8}]} : null;
    const source = requested ? (day ? 'day/' + item.id + '/' + (params.get('day') || 0) : 'exercise/' + specific.id) : '';
    function start(spec,key) {
      GT.state.draft = {source:key,name:spec.name,date:GT.today(),blocks:spec.moves.map(blankBlock)};
      GT.save();
    }
    if (!GT.state.draft && requested) start(requested,source);
    let pickerValue = GT.exercises[0].id;
    let message = '';
    function render() {
      const draft = GT.state.draft;
      if (!draft) {
        main.innerHTML = head('Start a workout','Choose a program, or start a free session and add exercises as you train.') + '<div class="t-grid"><section class="t-card t-stack"><h2>Free session</h2><p>Pick your first exercise and record your completed sets.</p><label class="t-field">Exercise<select id="t-picker">' + options(libraryOptions(),pickerValue) + '</select></label><div>' + act('Start free session','free',true) + '</div></section><section class="t-card t-stack"><h2>Follow a program</h2><p>Start with a saved session plan or try a workout template.</p><div class="t-actions">' + link('My programs','my-programs') + link('Browse templates','programs') + '</div></section></div>';
        return;
      }
      const done = draft.blocks.flatMap(x => x.sets).filter(x => x.done).length;
      const conflict = requested && source !== draft.source;
      main.innerHTML = head('Active workout','Record the weight and reps you performed, then check off each completed set.') +
        (conflict ? '<div class="t-notice">You have an unfinished session. Continue it below or replace it with ' + esc(requested.name) + '. ' + act('Replace session','replace') + '</div>' : '') +
        '<form id="t-workout" class="t-stack"><section class="t-card t-formgrid"><label class="t-field">Workout name<input required maxlength="80" id="t-session-name" value="' + esc(draft.name) + '"></label><label class="t-field">Session date<input type="date" id="t-session-date" required max="' + esc(GT.today()) + '" value="' + esc(draft.date) + '"></label></section>' +
        draft.blocks.map((block,bi) => {
          const info = exercise(block.exerciseId), last = previousSet(block.exerciseId);
          return '<section class="t-card t-block" data-block="' + bi + '"><div class="t-title"><div><span class="t-kicker">' + esc(info?.muscle || 'Exercise') + '</span><h2>' + esc(info?.name || block.exerciseId) + '</h2></div>' + (draft.blocks.length > 1 ? act('Remove exercise','remove-block') : '') + '</div><p>' + (last ? 'Last recorded set: <strong>' + esc(last.weight + ' kg × ' + last.reps) + '</strong> · ' + esc(dateLabel(last.date)) : 'First time logging this exercise') + ' · Target ' + esc(block.target) + ' reps</p><div>' +
            block.sets.map((set,si) => '<div class="t-log-row" data-set="' + si + '"><span class="t-setno">#' + (si+1) + '</span><label class="t-field">kg<input type="number" inputmode="decimal" min="0" max="3000" step="any" value="' + esc(set.weight) + '" data-val="weight" aria-label="Weight in kg, set ' + (si+1) + '"></label><label class="t-field">Reps<input type="number" inputmode="numeric" min="1" max="1000" step="1" value="' + esc(set.reps) + '" data-val="reps" aria-label="Reps, set ' + (si+1) + '"></label><label class="t-check" title="Completed set"><input type="checkbox" data-val="done" aria-label="Complete set ' + (si+1) + '"' + (set.done ? ' checked' : '') + '></label></div>').join('') + '</div><div class="t-actions">' + act('Add set','add-set') + (block.sets.length > 1 ? act('Remove last set','remove-set') : '') + '</div></section>';
        }).join('') + '<section class="t-card t-tools"><label class="t-field">Add another exercise<select id="t-picker">' + options(libraryOptions(),pickerValue) + '</select></label>' + act('Add exercise','add-exercise') + '</section><div class="t-well"><div class="t-title"><strong id="t-done">' + done + ' completed sets</strong><small class="t-fine">Draft saved on this device</small></div><div class="t-actions t-session-actions"><button type="submit" class="t-btn t-primary">Finish workout</button>' + act('Discard session','discard') + '</div><p id="t-message" class="t-status" role="status">' + esc(message) + '</p></div></form>';
    }
    function warn(text) {
      message=text;
      const node=main.querySelector('#t-message'); if (node) node.textContent=text;
    }
    main.oninput = e => {
      const field = e.target, draft = GT.state.draft;
      if (field.id === 't-picker') {pickerValue=field.value; return;}
      if (!draft) return;
      if (field.id === 't-session-name') draft.name=field.value;
      else if (field.id === 't-session-date') draft.date=field.value;
      else if (field.dataset.val) {
        const block = draft.blocks[Number(field.closest('[data-block]').dataset.block)];
        const set = block.sets[Number(field.closest('[data-set]').dataset.set)];
        set[field.dataset.val] = field.type === 'checkbox' ? field.checked : field.value;
        main.querySelector('#t-done').textContent=draft.blocks.flatMap(x => x.sets).filter(x => x.done).length + ' completed sets';
      }
      GT.save();
    };
    main.onclick = e => {
      const button = e.target.closest('[data-action]'); if (!button) return;
      const draft=GT.state.draft, blockIndex=Number(button.closest('[data-block]')?.dataset.block), block=draft?.blocks?.[blockIndex];
      switch (button.dataset.action) {
        case 'free': start({name:'Free workout',moves:[{exerciseId:pickerValue,sets:1,reps:8}]},'free'); break;
        case 'replace':
          if (!confirm('Replace the unfinished session and discard its sets?')) return;
          start(requested,source); break;
        case 'discard':
          if (!confirm('Discard this unfinished session?')) return;
          GT.state.draft=null; GT.save(); location.href=href('workout'); return;
        case 'add-set': {
          const prior=block.sets.at(-1); block.sets.push({...prior,done:false}); break;
        }
        case 'remove-set': block.sets.pop(); break;
        case 'remove-block': draft.blocks.splice(blockIndex,1); break;
        case 'add-exercise': draft.blocks.push(blankBlock({exerciseId:pickerValue,sets:1,reps:previousSet(pickerValue)?.reps || 8})); break;
        default:return;
      }
      message=''; GT.save(); render();
    };
    main.onsubmit = e => {
      e.preventDefault();
      const draft=GT.state.draft;
      if (!draft) return;
      if (!draft.name.trim()) {warn('Enter a workout name.');return;}
      const sets=[];
      for (const block of draft.blocks) {
        for (const set of block.sets.filter(s => s.done)) {
          const weight=Number(set.weight), reps=Number(set.reps);
          if (String(set.weight).trim()==='' || !Number.isFinite(weight) || weight<0 || weight>3000 || !Number.isInteger(reps) || reps<1 || reps>1000) {
            warn('Check the weight and reps for every completed set.');return;
          }
          sets.push({exerciseId:block.exerciseId,weight,reps});
        }
      }
      if (!sets.length) {warn('Check off at least one completed set before finishing.');return;}
      const id=GT.uid();
      GT.state.logs.push({id,date:draft.date,name:draft.name.trim(),sets});
      GT.state.draft=null;
      GT.save();
      location.href=href('history',{id});
    };
    render();
  }
  function historyPage(main) {
    const focusId=query().get('id');
    const focused=GT.state.logs.find(log => log.id === focusId);
    let sessionLinks='';
    if (focused && focused.sets.length) {
      const first=exercise(focused.sets[0].exerciseId);
      sessionLinks='<section class="t-card t-history-highlight"><div><span class="t-kicker">Selected workout</span><h2>' + esc(focused.name) + '</h2><p>' + esc(dateLabel(focused.date)) + ' · ' + focused.sets.length + ' completed sets</p></div><div class="t-actions">' +
        link('Muscle breakdown','muscles',{muscle:first?.muscle,week:GT.weekStart(focused.date)},true) + link('Exercise progress','progress',{exercise:first?.id}) + '</div></section>';
    }
    main.innerHTML = head('Workout history','Review the exercises, weights and completed sets from each session.',link('Start workout','workout',{},true)) + sessionLinks + '<label class="t-field t-card">Filter workouts<input type="search" placeholder="Search workout or exercise" id="t-log-search"></label><div id="t-history" class="t-stack" style="margin-top:1rem"></div>';
    function render() {
      const term=main.querySelector('#t-log-search').value.toLowerCase().trim();
      const logs=[...GT.state.logs].reverse().sort((a,b) => b.date.localeCompare(a.date)).filter(log => log.name.toLowerCase().includes(term) || log.sets.some(set => exercise(set.exerciseId)?.name.toLowerCase().includes(term)));
      main.querySelector('#t-history').innerHTML=logs.length ? logs.map(log => {
        const itemIds=[...new Set(log.sets.map(set => set.exerciseId))];
        return '<details class="t-card t-details"' + (log.id===focusId ? ' open' : '') + '><summary><div><strong>' + esc(log.name) + '</strong><small>' + esc(dateLabel(log.date)) + ' · ' + log.sets.length + ' sets · ' + itemIds.length + ' exercises</small></div></summary><hr class="t-line">' + itemIds.map(id => '<div class="t-row"><div><strong>' + esc(exercise(id)?.name || id) + '</strong><small>' + esc(log.sets.filter(set => set.exerciseId === id).map(set => set.weight + ' kg × ' + set.reps).join(' · ')) + '</small></div>' + link('Exercise','exercise',{id}) + '</div>').join('') + '</details>';
      }).join('') : empty('No workouts found',term ? 'Try another workout or exercise name.' : 'Finish a session to create your first entry.');
    }
    main.oninput=render; render();
  }
  window.renderTraining = function(page,main) {
    main.classList.add('gt-training');
    const renderers={map:mapPage, exercises:libraryPage, exercise:exercisePage, programs:el => programsPage(el,false), program:programPage, builder:builderPage, 'my-programs':el => programsPage(el,true), workout:workoutPage, history:historyPage};
    renderers[page](main);
  };
})();
