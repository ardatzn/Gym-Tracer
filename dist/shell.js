/* Shared navigation and the overview, dashboard and profile pages. */
(() => {
  'use strict';
  const page = document.body.dataset.page;
  const main = document.querySelector('main');
  const menu = document.getElementById('menu');
  const veil = document.getElementById('veil');

  function toggleMenu(open) {
    document.body.classList.toggle('nav-open', open);
    veil.hidden = !open;
    menu.setAttribute('aria-expanded', String(open));
    if (open) document.querySelector('.brand').focus();
    else menu.focus();
  }
  menu.addEventListener('click', () => toggleMenu(true));
  veil.addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !veil.hidden) toggleMenu(false);
  });

  const dateLabel = value => new Date(value + 'T12:00:00').toLocaleDateString('en-GB', {month:'short', day:'numeric'});
  function updateIdentity() {
    const {name} = GT.state.profile;
    document.querySelector('[data-name]').textContent = name;
    document.querySelector('[data-initials]').textContent = name.trim().slice(0,1).toUpperCase();
    const length = GT.streak().current;
    document.querySelector('#week-streak').textContent = length + '-week streak';
  }
  function listLine(parent, name, subtitle, note, link) {
    const row = document.createElement('a');
    row.className = 'stat-line';
    row.href = link;
    const label = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = name;
    const small = document.createElement('small');
    small.textContent = subtitle;
    const end = document.createElement('span');
    end.textContent = note;
    label.append(strong, small);
    row.append(label, end);
    parent.append(row);
  }
  function renderRecent() {
    const parent = document.querySelector('#recent');
    const logs = [...GT.state.logs].reverse().sort((a,b) => b.date.localeCompare(a.date)).slice(0,3);
    for (const log of logs) {
      listLine(parent, log.name, dateLabel(log.date), log.sets.length + ' sets', 'history.html?id=' + encodeURIComponent(log.id));
    }
    if (!logs.length) parent.textContent = 'Your completed workouts will appear here.';
  }
  function overview() {
    const week = GT.weekStart(GT.today());
    const logs = GT.state.logs.filter(log => GT.weekStart(log.date) === week);
    const streak = GT.streak();
    const stats = {days:streak.daysThisWeek, sets:logs.reduce((sum,log) => sum + log.sets.length,0), streak:streak.current};
    for (const el of document.querySelectorAll('[data-stat]')) el.textContent = stats[el.dataset.stat];
    document.getElementById('week-range').textContent = dateLabel(week) + ' – ' + dateLabel(GT.addDays(week,6));
    const series = Array.from({length:8}, (_,i) => {
      const start = GT.addDays(week,(i-7)*7);
      const volume = GT.state.logs.filter(log => GT.weekStart(log.date) === start)
        .flatMap(log => log.sets).reduce((sum,set) => sum + set.weight*set.reps,0);
      return {start,volume};
    });
    const high = Math.max(1,...series.map(point => point.volume));
    const chart = document.createElement('div');
    chart.className = 'bar-chart';
    for (const {start,volume} of series) {
      const bar = document.createElement('div');
      bar.className = 'bar-slot';
      bar.title = 'Week of ' + dateLabel(start) + ': ' + volume.toLocaleString('en-GB') + ' kg';
      bar.setAttribute('role','img');
      bar.setAttribute('aria-label',bar.title);
      const fill = document.createElement('i');
      fill.style.height = (volume/high*100) + '%';
      bar.append(fill);
      chart.append(bar);
    }
    const range = document.createElement('div');
    range.className = 'chart-range';
    range.innerHTML = '<span>'+dateLabel(series[0].start)+'</span><span>This week</span>';
    document.getElementById('volume-chart').append(chart,range);
    renderRecent();
  }
  function dashboard() {
    document.getElementById('welcome').textContent = 'Welcome back, ' + GT.state.profile.name;
    const {daysThisWeek,goal} = GT.streak();
    document.getElementById('personal-goal').textContent = daysThisWeek + ' of ' + goal + ' training days completed this week.';
    for(let i=0;i<goal;i++){
      const segment = document.createElement('i');
      if(i<daysThisWeek) segment.className = 'on';
      document.getElementById('goal-bars').append(segment);
    }
    const list = document.getElementById('my-list');
    for (const program of GT.state.programs) {
      listLine(list,program.name,program.days.length+' training days','Open program','program.html?id='+encodeURIComponent(program.id));
    }
    if (!GT.state.programs.length) list.textContent = 'Create a program or save one from the program library.';
    renderRecent();
  }
  function profile() {
    const name = document.getElementById('name');
    const goal = document.getElementById('goal');
    const status = document.getElementById('saved');
    name.value = GT.state.profile.name;
    goal.value = GT.state.profile.goal;
    document.querySelector('#profile-form').addEventListener('submit', event => {
      event.preventDefault();
      if (!name.value.trim()) {name.setCustomValidity('Enter a display name.');name.reportValidity();return;}
      GT.state.profile.name = name.value.trim();
      status.textContent = GT.setGoal(Number(goal.value)) ? 'Saved.' : 'Browser storage is unavailable.';
      updateIdentity();
    });
    name.addEventListener('input', () => name.setCustomValidity(''));
    const confirm = document.getElementById('confirm-reset');
    const fresh = document.getElementById('fresh');
    fresh.onclick = () => {confirm.hidden = false; fresh.hidden = true;};
    document.getElementById('cancel-clear').onclick = () => {confirm.hidden = true;fresh.hidden = false;};
    document.getElementById('clear-data').onclick = () => {
      const ok = GT.startFresh();
      status.textContent = ok ? 'Training data cleared.' : 'Browser storage is unavailable.';
      confirm.hidden = true;
      fresh.hidden = false;
      updateIdentity();
    };
  }
  function render(){
    updateIdentity();
    if (page === 'index') overview();
    else if (page === 'dashboard') dashboard();
    else if (page === 'profile') profile();
    else if (window.renderTraining) window.renderTraining(page,main);
    else if (window.renderAnalytics) window.renderAnalytics(page,main);
  }
  render();
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
})();
