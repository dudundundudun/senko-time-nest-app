# -*- coding: utf-8 -*-
"""Inject data-i18n attributes into TimeNest panels by section markers."""
from pathlib import Path

p = Path(__file__).resolve().parents[1] / "index.html"
t = p.read_text(encoding="utf-8")

# Replace DO through LIFE AREAS panels with i18n-ready markup
start = t.find("<!-- DO -->")
end = t.find("</main>")
if start < 0 or end < 0:
    raise SystemExit(f"markers {start} {end}")
# include newline before DO so we replace from DO comment
start = t.rfind("\n", 0, start) + 1

panels = r'''        <!-- DO -->
        <section class="panel" id="panel-today" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="do.intro"></p>
          <div class="split">
            <div class="card">
              <div class="card-head">
                <h2 data-i18n="do.ready">Ready to do</h2>
                <button class="btn ghost" id="jumpToCapture" data-i18n="do.addThought">+ Add thought</button>
              </div>
              <p class="muted tiny" data-i18n="do.readyHelp">Small next steps.</p>
              <ul class="task-list" id="todayTasks"></ul>
              <p class="empty muted" id="todayEmpty" data-i18n="do.empty">Nothing ready yet.</p>
            </div>
            <div class="card">
              <div class="card-head">
                <h2 data-i18n="do.important">Important (not rushed)</h2>
                <span class="muted tiny" data-i18n="do.importantTag">best kind of work</span>
              </div>
              <p class="muted tiny" data-i18n="do.importantHelp">Big life stuff that is not on fire.</p>
              <ul class="task-list" id="q2Tasks"></ul>
              <p class="empty muted" id="q2Empty" data-i18n="do.q2Empty">Mark Important not Urgent.</p>
              <div class="card-head" style="margin-top:1rem">
                <h2 data-i18n="do.schedule">Today schedule</h2>
                <button class="btn ghost" id="jumpToPlan" data-i18n="do.edit">Edit</button>
              </div>
              <ul class="block-list" id="todayBlocks"></ul>
              <p class="empty muted" id="todayBlocksEmpty" data-i18n="do.blocksEmpty">No blocks yet.</p>
            </div>
          </div>
        </section>

        <!-- INBOX -->
        <section class="panel active" id="panel-capture" role="tabpanel">
          <p class="help-box panel-intro" data-i18n-html="inbox.intro"></p>
          <div class="card">
            <div class="card-head">
              <h2 data-i18n="inbox.dump">Brain dump</h2>
              <span class="muted tiny" data-i18n="inbox.step1">step 1</span>
            </div>
            <p class="muted" data-i18n="inbox.dumpHelp">What is stuck in your head?</p>
            <form class="compose" id="captureForm">
              <input type="text" id="captureTitle" data-i18n-placeholder="inbox.placeholder" placeholder="Type one thing" required maxlength="200" autocomplete="off" autofocus />
              <div class="compose-row capture-row">
                <button type="submit" class="btn primary" data-i18n="inbox.save">Save to inbox</button>
                <button type="button" class="btn ghost" id="captureTipsBtn" data-i18n="inbox.tips">More tips</button>
              </div>
            </form>
            <p class="muted tiny" id="captureHint" data-i18n="inbox.hint">Tip: one thought per line.</p>
          </div>
          <div class="card" style="margin-top:0.85rem">
            <div class="card-head">
              <h2 data-i18n="inbox.needs">Needs clarifying</h2>
              <span class="badge" id="inboxCount">0</span>
            </div>
            <p class="muted tiny" data-i18n-html="inbox.needsHelp"></p>
            <ul class="task-list" id="inboxList"></ul>
            <p class="empty muted" id="inboxEmpty" data-i18n="inbox.empty">Inbox empty.</p>
          </div>
          <div class="card" style="margin-top:0.85rem">
            <div class="card-head">
              <h2 data-i18n="inbox.sorted">Already sorted</h2>
              <div class="filters">
                <select id="taskFilter" aria-label="Filter">
                  <option value="next" data-i18n="filter.next">Ready to do</option>
                  <option value="waiting" data-i18n="filter.waiting">Waiting</option>
                  <option value="someday" data-i18n="filter.someday">Someday</option>
                  <option value="open" data-i18n="filter.open">All open</option>
                  <option value="leverage" data-i18n="filter.leverage">High-impact</option>
                  <option value="done" data-i18n="filter.done">Done</option>
                </select>
                <select id="taskProjectFilter" aria-label="Area">
                  <option value="" data-i18n="filter.allAreas">All life areas</option>
                </select>
              </div>
            </div>
            <p class="muted tiny" data-i18n="inbox.filterHelp">Filter if long.</p>
            <ul class="task-list" id="allTasks"></ul>
            <p class="empty muted" id="tasksEmpty" data-i18n="inbox.sortedEmpty">Nothing here yet.</p>
          </div>
        </section>

        <!-- SORT -->
        <section class="panel" id="panel-matrix" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="sort.intro"></p>
          <div class="card">
            <div class="card-head">
              <h2 data-i18n="sort.title">Four boxes</h2>
              <span class="muted tiny" data-i18n="sort.tag">simple priority map</span>
            </div>
            <div class="matrix-grid" id="matrixGrid"></div>
          </div>
        </section>

        <!-- FOCUS -->
        <section class="panel" id="panel-focus" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="focus.intro"></p>
          <div class="card focus-card">
            <h2 data-i18n="focus.title">Focus timer</h2>
            <p class="muted" id="focusModeLabel">Work session</p>
            <p class="muted tiny" data-i18n="focus.tip">Tip: 25 or 50 min.</p>
            <div class="timer-ring" id="timerRing">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle class="ring-bg" cx="60" cy="60" r="52" />
                <circle class="ring-fg" id="ringFg" cx="60" cy="60" r="52" />
              </svg>
              <div class="timer-readout"><span id="timerDisplay">50:00</span></div>
            </div>
            <div class="focus-task">
              <label for="focusTask" data-i18n="focus.what">What are you working on?</label>
              <select id="focusTask"><option value="" data-i18n="focus.free">— free —</option></select>
            </div>
            <div class="timer-controls">
              <button class="btn primary" id="timerStart" data-i18n="focus.start">Start</button>
              <button class="btn" id="timerPause" disabled data-i18n="focus.pause">Pause</button>
              <button class="btn ghost" id="timerReset" data-i18n="focus.reset">Reset</button>
            </div>
            <div class="timer-presets">
              <button class="chip" data-mode="work" data-min="25" data-i18n="focus.min25">25 min</button>
              <button class="chip active" data-mode="work" data-min="50" data-i18n="focus.min50">50 min</button>
              <button class="chip" data-mode="work" data-min="90" data-i18n="focus.min90">90 min</button>
              <button class="chip" data-mode="short" data-min="10" data-i18n="focus.break10">Break 10</button>
            </div>
            <div class="stats-row">
              <div class="stat"><span class="stat-val" id="statSessions">0</span><span class="stat-label" data-i18n="focus.sessions">sessions today</span></div>
              <div class="stat"><span class="stat-val" id="statMinutes">0</span><span class="stat-label" data-i18n="focus.minutes">focus min today</span></div>
            </div>
          </div>
        </section>

        <!-- SCHEDULE -->
        <section class="panel" id="panel-plan" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="plan.intro"></p>
          <div class="card">
            <div class="card-head">
              <h2 data-i18n="plan.title">Protect time</h2>
              <span class="muted" id="planDateLabel"></span>
            </div>
            <form class="compose" id="blockForm">
              <input type="text" id="blockTitle" data-i18n-placeholder="plan.placeholder" placeholder="What will you do?" required maxlength="120" />
              <div class="compose-row">
                <input type="time" id="blockStart" required aria-label="Start" />
                <input type="time" id="blockEnd" required aria-label="End" />
                <select id="blockProject" aria-label="Area"></select>
                <button type="submit" class="btn primary" data-i18n="plan.save">Save block</button>
              </div>
            </form>
            <ul class="block-list detailed" id="planBlocks"></ul>
            <p class="empty muted" id="planEmpty" data-i18n="plan.empty">No blocks yet.</p>
          </div>
        </section>

        <!-- WEEKLY -->
        <section class="panel" id="panel-review" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="review.intro"></p>
          <div class="card">
            <div class="card-head">
              <h2 data-i18n="review.title">Weekly cleanup</h2>
              <span class="muted tiny" data-i18n="review.tag">about once a week</span>
            </div>
            <p class="muted" id="reviewStatus">Last cleanup: never</p>
            <ul class="review-checklist" id="reviewChecklist">
              <li><label><input type="checkbox" data-review="inbox" /> <span data-i18n="review.c1">Empty inbox</span></label></li>
              <li><label><input type="checkbox" data-review="next" /> <span data-i18n="review.c2">Ready list still true?</span></label></li>
              <li><label><input type="checkbox" data-review="waiting" /> <span data-i18n="review.c3">Waiting on people?</span></label></li>
              <li><label><input type="checkbox" data-review="someday" /> <span data-i18n="review.c4">Someday list</span></label></li>
              <li><label><input type="checkbox" data-review="q2" /> <span data-i18n="review.c5">Important blocks next week</span></label></li>
              <li><label><input type="checkbox" data-review="leverage" /> <span data-i18n="review.c6">High-impact tasks</span></label></li>
              <li><label><input type="checkbox" data-review="kill" /> <span data-i18n="review.c7">Drop busywork</span></label></li>
            </ul>
            <button type="button" class="btn primary" id="completeReview" data-i18n="review.complete">Mark weekly done</button>
          </div>
          <div class="card" style="margin-top:0.85rem">
            <div class="card-head">
              <h2 data-i18n="review.auditTitle">Focus time this week</h2>
              <span class="muted tiny" data-i18n="review.auditTag">last 7 days</span>
            </div>
            <p class="muted" id="auditSummary">Focus minutes: 0</p>
            <ul class="audit-list" id="auditList"></ul>
          </div>
        </section>

        <!-- HEALTH -->
        <section class="panel" id="panel-condition" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="health.intro"></p>
          <div class="cond-hero card">
            <div class="card-head">
              <h2 data-i18n="health.scoreTitle">How am I doing?</h2>
              <span class="muted tiny" id="condScoreDate">today</span>
            </div>
            <div class="cond-score-row">
              <div class="cond-score" id="condScore">—</div>
              <div class="cond-score-meta">
                <p class="muted tiny" id="condScoreBlurb"></p>
                <p class="cond-delta" id="condTrendDelta"></p>
              </div>
            </div>
            <div class="cond-spark-grid" id="condSparkGrid"></div>
          </div>
          <div class="split" style="margin-top:0.85rem">
            <div class="card">
              <div class="card-head">
                <h2 data-i18n="health.profile">About you</h2>
                <span class="muted tiny" data-i18n="health.profileTag">set once</span>
              </div>
              <form id="profileForm" class="compose condition-form">
                <label class="field"><span data-i18n="health.name">Name</span>
                  <input type="text" id="profName" maxlength="40" data-i18n-placeholder="health.namePh" /></label>
                <div class="compose-row cond-row-2">
                  <label class="field"><span data-i18n="health.units">Units</span>
                    <select id="profUnits">
                      <option value="metric" data-i18n="health.metric">Metric</option>
                      <option value="imperial" data-i18n="health.imperial">Imperial</option>
                    </select></label>
                  <label class="field"><span data-i18n="health.sex">Sex</span>
                    <select id="profSex">
                      <option value="" data-i18n="health.sexNone">Prefer not</option>
                      <option value="female" data-i18n="health.sexF">Female</option>
                      <option value="male" data-i18n="health.sexM">Male</option>
                      <option value="other" data-i18n="health.sexO">Other</option>
                    </select></label>
                </div>
                <div class="compose-row cond-row-2" id="heightMetricWrap">
                  <label class="field"><span data-i18n="health.heightCm">Height cm</span>
                    <input type="number" id="profHeightCm" min="80" max="250" step="0.1" /></label>
                  <label class="field"><span data-i18n="health.weightGoalKg">Weight goal kg</span>
                    <input type="number" id="profWeightGoalKg" min="30" max="300" step="0.1" /></label>
                </div>
                <div class="compose-row cond-row-3" id="heightImperialWrap" hidden>
                  <label class="field"><span data-i18n="health.heightFt">ft</span>
                    <input type="number" id="profHeightFt" min="3" max="8" step="1" /></label>
                  <label class="field"><span data-i18n="health.heightIn">in</span>
                    <input type="number" id="profHeightIn" min="0" max="11" step="1" /></label>
                  <label class="field"><span data-i18n="health.weightGoalLb">goal lb</span>
                    <input type="number" id="profWeightGoalLb" min="60" max="660" step="0.1" /></label>
                </div>
                <label class="field"><span data-i18n="health.sleepGoal">Sleep goal</span>
                  <input type="number" id="profSleepGoal" min="4" max="12" step="0.25" value="7.5" /></label>
                <label class="field"><span data-i18n="health.baseline">Notes</span>
                  <textarea id="profBaseline" rows="3" maxlength="2000" data-i18n-placeholder="health.baselinePh"></textarea></label>
                <button type="submit" class="btn primary" data-i18n="health.saveProfile">Save</button>
                <p class="muted tiny" id="profileBmiLine">BMI: —</p>
              </form>
            </div>
            <div class="card">
              <div class="card-head">
                <h2 data-i18n="health.checkin">Daily check-in</h2>
                <input type="date" id="condLogDate" aria-label="date" />
              </div>
              <p class="muted tiny" data-i18n="health.checkinHelp">Be honest with sliders.</p>
              <form id="conditionForm" class="compose condition-form">
                <div class="compose-row cond-row-2">
                  <label class="field"><span id="condWeightLabel" data-i18n="health.weightKg">Weight</span>
                    <input type="number" id="condWeight" min="30" max="400" step="0.1" /></label>
                  <label class="field"><span data-i18n="health.sleepH">Sleep hours</span>
                    <input type="number" id="condSleep" min="0" max="16" step="0.25" /></label>
                </div>
                <div class="scale-grid">
                  <label class="field scale-field"><span data-i18n="health.sleepQ">Sleep quality</span> <em id="vSleepQ">—</em>
                    <input type="range" id="condSleepQ" min="1" max="5" step="1" value="3" /></label>
                  <label class="field scale-field"><span data-i18n="health.energy">Energy</span> <em id="vEnergy">—</em>
                    <input type="range" id="condEnergy" min="1" max="5" step="1" value="3" /></label>
                  <label class="field scale-field"><span data-i18n="health.mood">Mood</span> <em id="vMood">—</em>
                    <input type="range" id="condMood" min="1" max="5" step="1" value="3" /></label>
                  <label class="field scale-field"><span data-i18n="health.stress">Stress</span> <em id="vStress">—</em>
                    <input type="range" id="condStress" min="1" max="5" step="1" value="3" /></label>
                  <label class="field scale-field"><span data-i18n="health.focus">Focus</span> <em id="vFocus">—</em>
                    <input type="range" id="condFocus" min="1" max="5" step="1" value="3" /></label>
                  <label class="field scale-field"><span data-i18n="health.anxiety">Anxiety</span> <em id="vAnxiety">—</em>
                    <input type="range" id="condAnxiety" min="1" max="5" step="1" value="3" /></label>
                  <label class="field scale-field"><span data-i18n="health.body">Body feel</span> <em id="vBody">—</em>
                    <input type="range" id="condBody" min="1" max="5" step="1" value="3" /></label>
                </div>
                <div class="compose-row cond-row-3">
                  <label class="field"><span data-i18n="health.steps">Steps</span>
                    <input type="number" id="condSteps" min="0" max="100000" step="1" /></label>
                  <label class="field"><span data-i18n="health.exercise">Exercise min</span>
                    <input type="number" id="condExercise" min="0" max="600" step="5" /></label>
                  <label class="field"><span data-i18n="health.water">Water</span>
                    <input type="number" id="condWater" min="0" max="30" step="1" /></label>
                </div>
                <div class="compose-row cond-row-2">
                  <label class="field"><span data-i18n="health.caffeine">Caffeine</span>
                    <input type="number" id="condCaffeine" min="0" max="20" step="1" /></label>
                  <label class="field"><span data-i18n="health.alcohol">Alcohol</span>
                    <input type="number" id="condAlcohol" min="0" max="20" step="1" /></label>
                </div>
                <label class="field"><span data-i18n="health.thoughts">Head notes</span>
                  <textarea id="condThoughts" rows="2" maxlength="1500" data-i18n-placeholder="health.thoughtsPh"></textarea></label>
                <label class="field"><span data-i18n="health.bodyNotes">Body notes</span>
                  <textarea id="condNotes" rows="2" maxlength="1500" data-i18n-placeholder="health.bodyNotesPh"></textarea></label>
                <button type="submit" class="btn primary" data-i18n="health.saveCheckin">Save check-in</button>
              </form>
            </div>
          </div>
          <div class="card" style="margin-top:0.85rem">
            <div class="card-head">
              <h2 data-i18n="health.history">Past days</h2>
              <span class="muted tiny" data-i18n="health.historyTag">last 28</span>
            </div>
            <div class="cond-history-wrap">
              <table class="cond-table" id="condHistoryTable">
                <thead><tr>
                  <th>Date</th><th>Score</th><th>Wt</th><th>Sleep</th><th>E</th><th>M</th><th>S</th><th>F</th><th>Notes</th>
                </tr></thead>
                <tbody id="condHistoryBody"></tbody>
              </table>
            </div>
            <p class="empty muted" id="condHistoryEmpty" data-i18n="health.historyEmpty">No check-ins yet.</p>
          </div>
        </section>

        <!-- AREAS -->
        <section class="panel" id="panel-projects" role="tabpanel" hidden>
          <p class="help-box panel-intro" data-i18n-html="areas.intro"></p>
          <div class="card">
            <div class="card-head">
              <h2 data-i18n="areas.title">Life areas</h2>
              <span class="muted tiny" data-i18n="areas.tag">labels</span>
            </div>
            <form class="compose" id="projectForm">
              <div class="compose-row">
                <input type="text" id="projectName" data-i18n-placeholder="areas.ph" placeholder="Area" required maxlength="40" />
                <input type="color" id="projectColor" value="#e8a87c" aria-label="Color" />
                <button type="submit" class="btn primary" data-i18n="areas.add">Add</button>
              </div>
            </form>
            <ul class="project-list" id="projectList"></ul>
          </div>
        </section>

'''

t2 = t[:start] + panels + t[end:]
# footer
t2 = t2.replace(
    "Stays on this device · Open Help anytime · Senko is watching (kindly)",
    '<span data-i18n="footer">Stays on this device · Open Help anytime · Senko is watching (kindly)</span>',
)
# scripts
old_scripts = """  <script src="js/theme.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/condition.js"></script>
  <script src="js/frameworks.js"></script>
  <script src="js/senko-gallery.js"></script>
  <script src="js/senko-speech.js"></script>
  <script src="js/senko-wisdom.js"></script>
  <script src="js/companion.js"></script>
  <script src="js/app.js"></script>"""
new_scripts = """  <script src="js/theme.js"></script>
  <script src="js/i18n.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/condition.js"></script>
  <script src="js/frameworks.js"></script>
  <script src="js/senko-gallery.js"></script>
  <script src="js/senko-speech.js"></script>
  <script src="js/senko-wisdom.js"></script>
  <script src="js/senko-speech-ru.js"></script>
  <script src="js/companion.js"></script>
  <script src="js/app.js"></script>"""
if old_scripts not in t2:
    raise SystemExit("scripts block not found")
t2 = t2.replace(old_scripts, new_scripts)

# clarify dialog labels - light touch via ids already exist
p.write_text(t2, encoding="utf-8")
print("panels + scripts patched")
