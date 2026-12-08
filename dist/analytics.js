/* Analytics views read completed sets. Workout targets never contribute to totals. */
(() => {
  const GT = () => window.GT;
  const titles = {muscles: 'Muscle analysis', progress: 'Exercise progress', streak: 'Training streak'};
  const subtitles = {
    muscles: 'See where your training volume goes, one completed set at a time.',
    progress: 'Compare your best performances across training days.',
    streak: 'Track your training days and the weeks you met your goal.'
  };
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
  const dateObj = iso => new Date(iso + 'T12:00:00');
  const shortDate = iso => dateObj(iso).toLocaleDateString('en-GB', {month:'short', day:'numeric'});
  const longDate = iso => dateObj(iso).toLocaleDateString('en-GB', {weekday:'short', month:'short', day:'numeric', year:'numeric'});
  const add = (iso, n) => GT().addDays(iso, n);
  const week = iso => GT().weekStart(iso);
  const weekLabel = iso => shortDate(iso) + ' – ' + shortDate(add(iso, 6));
  const quantity = (n, label) => n + ' ' + label + (n === 1 ? '' : 's');
  const num = n => Number(n).toLocaleString('en-GB', {maximumFractionDigits:2});
  const empty = message => '<p class="an-empty">' + safe(message) + '</p>';
  const option = (value, label, selected) => '<option value="' + safe(value) + '"' + (selected ? ' selected' : '') + '>' + safe(label) + '</option>';
  const stats = items => '<div class="an-stats">' + items.map(([name,value]) =>
    '<div class="an-stat"><span>' + safe(name) + '</span><strong>' + safe(value) + '</strong></div>').join('') + '</div>';
  function shell(page, html) {
    const links = Object.entries(titles).map(([key,title]) => '<a href="' + key + '.html"' +
      (page === key ? ' aria-current="page"' : '') + '>' + title + '</a>').join('');
    return '<div class="gt-analytics"><header><h1 class="an-heading">' + titles[page] + '</h1><p class="an-subtitle">' +
      subtitles[page] + '</p></header><nav class="an-tabs" aria-label="Analytics views">' + links + '</nav>' + html + '</div>';
  }

  // Join the log to exercise metadata once, then use the same rows for counts and detail lists.
  function completedSets() {
    const exercises = new Map(GT().exercises.map(entry => [entry.id, entry]));
    return GT().state.logs.flatMap(session => session.sets.map(set => {
      const exercise = exercises.get(set.exerciseId);
      return {exerciseId:set.exerciseId, name:exercise?.name || 'Archived exercise', muscle:exercise?.muscle,
        weight:Number(set.weight), reps:Number(set.reps), date:session.date, session:session.name};
    })).sort((a,b) => b.date.localeCompare(a.date));
  }
  function listSets(sets, showExercise) {
    if (!sets.length) return empty('No completed sets for this selection.');
    return '<ul class="an-loglist">' + sets.map(row =>
      '<li><span><b>' + safe(showExercise ? row.name : row.session) + '</b><small>' + safe(longDate(row.date)) +
      '</small></span><span>' + num(row.weight) + ' kg × ' + num(row.reps) + '</span></li>').join('') + '</ul>';
  }
  const heatClass = count => 'an-level-' + (count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4);

  function musclePage(main) {
    const now = week(GT().today());
    const rows = completedSets();
    const groups = GT().muscles;
    const weekRows = new Map();
    for (const row of rows) {
      const key = week(row.date) + '|' + row.muscle;
      if (!weekRows.has(key)) weekRows.set(key, []);
      weekRows.get(key).push(row);
    }
    const forGroup = (start, group) => weekRows.get(start + '|' + group) || [];
    const query = new URLSearchParams(location.search);
    let selectedWeek = now;
    let selectedGroup = groups.includes(query.get('muscle')) ? query.get('muscle') : groups[0];
    let lastWeek = now;
    function draw(focus) {
      const starts = Array.from({length:8}, (_,i) => add(lastWeek,(i-7)*7));
      const total = groups.reduce((sum,g) => sum + forGroup(selectedWeek,g).length,0);
      const grid = groups.map(group => '<tr><th scope="row">' + safe(group) + '</th>' + starts.map(start => {
        const count = forGroup(start,group).length;
        return '<td><button class="' + heatClass(count) + '" data-week="' + start + '" data-group="' + safe(group) +
          '" aria-label="' + safe(group + ', ' + weekLabel(start) + ', ' + quantity(count,'set')) +
          '" aria-pressed="' + (selectedWeek === start && selectedGroup === group) + '" data-selected="' + (selectedWeek === start && selectedGroup === group) + '">' + count + '</button></td>';
      }).join('') + '</tr>').join('');
      const setRows = groups.map(group => {
        const count = forGroup(selectedWeek,group).length;
        // Each tile represents one logged set; long weeks wrap onto a second line.
        return '<button class="an-setrow" data-group="' + safe(group) + '" aria-pressed="' + (group === selectedGroup) +
          '"><span>' + safe(group) + '</span><span class="an-squares" aria-hidden="true">' +
          (count ? '<i></i>'.repeat(count) : '<small>—</small>') + '</span><b>' + quantity(count, 'set') + '</b></button>';
      }).join('');
      const selection = forGroup(selectedWeek,selectedGroup);
      main.innerHTML = shell('muscles',
        '<section class="an-panel"><div class="an-panel-head"><div><h2>Eight-week heatmap</h2><p class="an-note">Select a cell to inspect the sets for that muscle and week.</p></div>' +
        '<div class="an-pager"><button class="an-control" id="earlier-weeks">Earlier weeks</button><button class="an-control" id="later-weeks"' +
        (lastWeek === now ? ' disabled' : '') + '>Later weeks</button></div></div><div class="an-heatwrap"><table class="an-heat" aria-label="Completed sets by muscle and week">' +
        '<thead><tr><th scope="col">Week of</th>' + starts.map(d => '<th scope="col">' + shortDate(d) + '</th>').join('') + '</tr></thead><tbody>' +
        grid + '</tbody></table></div><div class="an-scale" aria-label="Color intensity increases with the number of sets"><span>Fewer sets</span>' +
        [0,1,2,3,4].map(n => '<i aria-hidden="true" class="an-level-' + n + '"></i>').join('') + '<span>More sets</span></div></section>' +
        '<div class="an-grid"><section class="an-panel"><div class="an-panel-head"><div><h2>Sets by muscle</h2><p class="an-note">' +
        weekLabel(selectedWeek) + ' · ' + quantity(total,'set') + ' · One tile per completed set</p></div></div><div class="an-setrows">' + setRows +
        '</div></section><section class="an-panel"><div class="an-panel-head"><div><h2>' + safe(selectedGroup) + ' set log</h2><p class="an-note">' +
        weekLabel(selectedWeek) + ' · ' + quantity(selection.length,'set') + '</p></div></div>' + listSets(selection,true) + '</section></div>');
      main.querySelectorAll('[data-group]').forEach(button => button.onclick = () => {
        selectedGroup = button.dataset.group;
        if (button.dataset.week) selectedWeek = button.dataset.week;
        draw(button.dataset.week ? '.an-heat [data-selected=true]' : '.an-setrow[aria-pressed=true]');
      });
      const move = direction => {
        lastWeek = add(lastWeek, direction*56);
        selectedWeek = lastWeek;
        draw(direction > 0 && lastWeek < now ? '#later-weeks' : '#earlier-weeks');
      };
      main.querySelector('#earlier-weeks').onclick = () => move(-1);
      main.querySelector('#later-weeks').onclick = () => move(1);
      if (focus) main.querySelector(focus)?.focus({preventScroll:true});
    }
    draw();
  }

  // Choose a readable grid interval for both fractional weights and whole reps.
  function chartScale(max, integer) {
    const rough = Math.max(max / 4, integer ? 1 : .25);
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const step = ([1,2,2.5,5,10].find(n => n*magnitude >= rough && (!integer || Number.isInteger(n*magnitude))) || 10) * magnitude;
    const top = Math.max(step, Math.ceil(max/step)*step);
    return {top, ticks:Array.from({length:Math.round(top/step)+1}, (_,i) => i*step)};
  }
  function chart(points, unit, selected) {
    const width = 720, height = 265, left = 60, right = 42, bottom = 40, top = 23;
    const scale = chartScale(Math.max(...points.map(p => p.value)), unit === 'reps');
    const t0 = Date.parse(points[0].date), t1 = Date.parse(points[points.length-1].date);
    const x = p => t1 === t0 ? (width+left-right)/2 : left + (Date.parse(p.date)-t0)/(t1-t0)*(width-left-right);
    const y = val => height-bottom - (height-bottom-top)*val/scale.top;
    const coords = points.map(p => x(p).toFixed(2) + ',' + y(p.value).toFixed(2));
    const lines = scale.ticks.map(val => '<line class="gridline" x1="' + left + '" x2="' + (width-right) + '" y1="' + y(val) +
      '" y2="' + y(val) + '"/><text x="' + (left-9) + '" y="' + (y(val)+4) + '" text-anchor="end">' + num(val) + '</text>').join('');
    const fills = points.length > 1 ? '<polygon fill="url(#an-fill)" points="' + x(points[0]) + ',' + (height-bottom) + ' ' + coords.join(' ') +
      ' ' + x(points[points.length-1]) + ',' + (height-bottom) + '"/><polyline class="series" points="' + coords.join(' ') + '"/>' : '';
    const labels = (points.length === 1 ? [points[0]] : [points[0],points[points.length-1]]).map(p =>
      '<text x="' + x(p) + '" y="' + (height-10) + '" text-anchor="middle">' + shortDate(p.date) + '</text>').join('');
    const markers = points.map((p,i) => '<g data-index="' + i + '" tabindex="0" role="button" aria-pressed="' + (selected === i) +
      '" aria-label="' + longDate(p.date) + ', ' + num(p.value) + ' ' + unit + '"><circle cx="' + x(p) + '" cy="' + y(p.value) +
      '" r="13" fill="transparent"/><circle class="marker" cx="' + x(p) + '" cy="' + y(p.value) + '" r="5"/></g>').join('');
    return '<div class="an-chartwrap"><svg class="an-chart" viewBox="0 0 ' + width + ' ' + height + '" role="group" aria-label="Interactive trend chart in ' +
      unit + '"><defs><linearGradient id="an-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f78a42" stop-opacity=".24"/>' +
      '<stop offset="1" stop-color="#f78a42" stop-opacity="0"/></linearGradient></defs>' + lines + fills + labels + markers + '</svg></div>';
  }
  function progressPage(main) {
    const rows = completedSets(), catalog = GT().exercises;
    const qs = new URLSearchParams(location.search);
    let exercise = qs.get('exercise') || qs.get('id');
    if (!catalog.some(e => e.id === exercise)) exercise = rows[0]?.exerciseId || catalog[0]?.id;
    let mode = 'weight', fixed = null, selectedDate = '';
    function draw(focus) {
      const exerciseSets = rows.filter(r => r.exerciseId === exercise);
      const loads = [...new Set(exerciseSets.map(r => r.weight))].sort((a,b) => a-b);
      if (!loads.includes(fixed)) fixed = exerciseSets[0]?.weight ?? null;
      const matching = mode === 'weight' ? exerciseSets : exerciseSets.filter(r => r.weight === fixed);
      const daily = new Map();
      for (const row of matching) {
        const value = mode === 'weight' ? row.weight : row.reps;
        daily.set(row.date, Math.max(daily.get(row.date) ?? 0,value));
      }
      const points = [...daily].sort(([a],[b]) => a.localeCompare(b)).map(([date,value]) => ({date,value}));
      let selected = points.findIndex(p => p.date === selectedDate);
      if (selected < 0) selected = points.length-1;
      const point = points[selected], unit = mode === 'weight' ? 'kg' : 'reps';
      const chartTitle = mode === 'weight' ? 'Heaviest set by day' : 'Best reps at ' + (fixed === null ? 'selected load' : num(fixed) + ' kg');
      main.innerHTML = shell('progress',
        '<section class="an-panel"><div class="an-panel-head"><div><h2>Performance trend</h2><p class="an-note">Select a point to see the sets behind it.</p></div></div>' +
        '<div class="an-filters"><label class="an-label">Exercise<select id="an-exercise">' + catalog.map(e => option(e.id,e.name,e.id === exercise)).join('') +
        '</select></label><div class="an-mode" role="group" aria-label="Chart metric"><button data-mode="weight" aria-pressed="' + (mode === 'weight') +
        '">Max weight</button><button data-mode="reps" aria-pressed="' + (mode === 'reps') + '">Reps at a weight</button></div>' +
        (mode === 'reps' && loads.length ? '<label class="an-label">Load<select id="an-load">' + loads.map(w => option(w,num(w)+' kg',fixed === w)).join('') + '</select></label>' : '') +
        '</div><div class="an-panel-head"><h2>' + safe(chartTitle) + '</h2></div>' + (point ?
          chart(points,unit,selected) + '<p class="an-selected-point" aria-live="polite">' + longDate(point.date) + ' · <strong>' + num(point.value) + ' ' + unit + '</strong></p>' :
          empty('Log a set for this exercise to start its performance chart.')) + '</section>' +
        (point ? '<section class="an-panel"><div class="an-panel-head"><div><h2>Sets on ' + shortDate(point.date) + '</h2><p class="an-note">' +
        safe(catalog.find(e => e.id === exercise)?.name) + '</p></div></div>' + listSets(matching.filter(r => r.date === point.date),false) + '</section>' : ''));
      main.querySelector('#an-exercise').onchange = e => { exercise = e.target.value; fixed = null; selectedDate = ''; draw('#an-exercise'); };
      main.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {mode=b.dataset.mode;selectedDate='';draw('[data-mode="'+mode+'"]');});
      const weightSelect = main.querySelector('#an-load');
      if (weightSelect) weightSelect.onchange = e => { fixed=Number(e.target.value);selectedDate='';draw('#an-load'); };
      main.querySelectorAll('[data-index]').forEach(marker => {
        const choosePoint = () => { selectedDate=points[Number(marker.dataset.index)].date; draw('[data-index="'+marker.dataset.index+'"]'); };
        marker.onclick = choosePoint;
        marker.onkeydown = e => {if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();choosePoint();}};
      });
      if (focus) main.querySelector(focus)?.focus({preventScroll:true});
    }
    draw();
  }

  function monthStart(iso, offset = 0) {
    const d = dateObj(iso);
    d.setDate(1);
    d.setMonth(d.getMonth() + offset);
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-01';
  }
  function streakPage(main) {
    const api = GT(), today = api.today(), streak = api.streak();
    const sessions = new Map();
    for (const log of api.state.logs) {
      if (!sessions.has(log.date)) sessions.set(log.date, []);
      sessions.get(log.date).push(log);
    }
    const dates = [...sessions.keys()];
    let month = monthStart(today), chosen = today;
    function draw(focus) {
      const firstDay = (dateObj(month).getDay()+6)%7;
      const next = monthStart(month,1);
      const monthName = dateObj(month).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
      const monthCount = dates.filter(d => d >= month && d < next).length;
      const calendar = [];
      for (let i=0; i<firstDay; i++) calendar.push('<span></span>');
      for (let day=month; day<next; day=add(day,1)) {
        const count = sessions.get(day)?.length || 0;
        calendar.push('<button data-day="' + day + '" class="an-day' + (count ? ' logged' : '') + '" aria-pressed="' +
          (chosen === day) + '"' + (day === today ? ' aria-current="date"' : '') + ' aria-label="' + longDate(day) + ', ' +
          quantity(count,'workout') + '"><span class="an-day-num">' + Number(day.slice(-2)) + '</span>' +
          (count ? '<i class="an-day-dot" aria-hidden="true"></i>' : '') + '</button>');
      }
      const sessionCards = (sessions.get(chosen) || []).map(s => {
        const names = new Map(api.exercises.map(e => [e.id,e.name]));
        const exercises = [...new Set(s.sets.map(set => names.get(set.exerciseId) || 'Archived exercise'))];
        return '<li><span><b>' + safe(s.name) + '</b><small>' + safe(exercises.join(', ')) + '</small></span><span>' +
          quantity(s.sets.length,'set') + '</span></li>';
      }).join('');
      const selectedWeek = week(chosen), selectedGoal = api.goalForWeek(selectedWeek);
      const weekCount = dates.filter(d => week(d) === selectedWeek).length;
      const past = selectedWeek < week(today);
      const status = weekCount >= selectedGoal ? 'Goal met' : (past ? 'Below goal' : selectedWeek > week(today) ? 'Upcoming' : 'In progress');
      main.innerHTML = shell('streak',stats([
        ['Current streak', quantity(streak.current,'week')], ['Best streak', quantity(streak.best,'week')], ['This week',streak.daysThisWeek + ' / ' + streak.goal + ' days']
      ]) + '<div class="an-grid"><section class="an-panel"><div class="an-panel-head"><div><h2>' + monthName + '</h2><p class="an-note">' +
        quantity(monthCount,'training day') + ' logged this month</p></div><div class="an-pager"><button class="an-control" id="an-prev">Previous</button>' +
        '<button class="an-control" id="an-next">Next</button><button class="an-control" id="an-today">Today</button></div></div>' +
        '<div class="an-weekdays" aria-hidden="true">' + ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => '<span>'+d+'</span>').join('') +
        '</div><div class="an-calendar" role="group" aria-label="Workout calendar for ' + monthName + '">' + calendar.join('') +
        '</div></section><section class="an-panel"><div class="an-panel-head"><div><h2>' + longDate(chosen) + '</h2><p class="an-note">' +
        weekLabel(selectedWeek) + ' · ' + weekCount + '/' + selectedGoal + ' training days · ' + status + '</p></div></div>' +
        (sessionCards ? '<ul class="an-loglist">' + sessionCards + '</ul>' : empty('No workouts logged on this day.')) +
        '<p class="an-note">A week starts on Monday. Multiple workouts on one day count as one training day toward your goal.</p></section></div>');
      main.querySelectorAll('[data-day]').forEach(button => button.onclick = () => { chosen=button.dataset.day;draw('[data-day="'+chosen+'"]'); });
      main.querySelector('#an-prev').onclick = () => {month=monthStart(month,-1);chosen=month;draw('#an-prev');};
      main.querySelector('#an-next').onclick = () => {month=next;chosen=month;draw('#an-next');};
      main.querySelector('#an-today').onclick = () => {month=monthStart(today);chosen=today;draw('#an-today');};
      if (focus) main.querySelector(focus)?.focus({preventScroll:true});
    }
    draw();
  }

  window.renderAnalytics = (page, main) => {
    const views = {muscles:musclePage, progress:progressPage, streak:streakPage};
    views[page]?.(main);
  };
})();
