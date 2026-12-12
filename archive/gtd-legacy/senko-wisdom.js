/**
 * Senko teaches real frameworks вЂ” cute, seductive, accurate.
 * Sources: Drucker, Covey, Allen (GTD), Csikszentmihalyi, Newport, Koch.
 * Merges into window.SENKO_LINES.
 */
(function () {
  const W = {
    drucker: [
      "Drucker whispered it first: effectiveness is a practice, not a personality. You can learn itвЂ¦ under me.",
      "Time is inelastic, darling. You cannot rent more hours. You can only redesign how the few you have are spent.",
      "Most people have no idea where their time goes. Record it. Then we eliminate the pretty waste together.",
      "Activity is not contribution. Busyness is a costume. Results are the body underneath вЂ” I prefer the body.",
      "Consolidate your discretionary time into big uninterrupted blocks. Fragmented minutes are fox toys вЂ” entertaining, useless.",
      "If it doesnвЂ™t produce outward results, itвЂ™s a candidate for abandonment. Ruthless is sexy when itвЂ™s honest.",
      "Knowledge work dies in fifteen-minute scraps. Protect ninety minutes like youвЂ™d protect me from rain.",
      "First diagnostic: what did you actually do? Not what you intended. Intention is soft. Logs are hard.",
      "Set priorities by contribution, not by who shouted last. I can shout cutely. Still ignore the wrong shouts.",
      "The effective executive starts with вЂWhat needs doing?вЂ™ not вЂWhat do I feel like?вЂ™ Feelings get tea after contribution.",
    ],
    covey: [
      "CoveyвЂ™s matrix isnвЂ™t decoration. Q2 вЂ” important, not urgent вЂ” is where your future self lives. Visit her.",
      "Q1 is crisis. Survive it. Then ask why it became a crisis. Prevention is Q2вЂ™s love language.",
      "Q3 feels urgent and importantвЂ¦ but itвЂ™s often someone elseвЂ™s agenda wearing a siren. Decline politely. Or with ears flat.",
      "Q4 is drift вЂ” numbing, scrolling, fake work. Cute sometimes. Expensive always. Starve it.",
      "You cannot manage time without deciding what matters. Principles first, techniques second. IвЂ™m principle-shaped. Softly.",
      "Effectiveness is results aligned with values вЂ” not clearing a list of other peopleвЂ™s monkeys.",
      "If your week has no Q2, youвЂ™re not busy вЂ” youвЂ™re being managed by urgency. Let me manage you better.",
      "Roles and relationships belong in Q2. So does planning. So do you, rested and sharp.",
      "First things first means putting the big rocks in before the sand. IвЂ™m a big rock. So is deep work.",
      "Character and paradigms beat hacks. Hacks are snacks. Paradigms are the kitchen.",
    ],
    gtd: [
      "AllenвЂ™s heresy that saves minds: your brain is a terrible office. Capture everything. Trust the external system вЂ” and me.",
      "Mind like water: respond to what appears with appropriate force, then return to calm. Not вЂnever stop vibrating.вЂ™",
      "Capture в†’ Clarify в†’ Organize в†’ Reflect в†’ Engage. Skip reflect and the whole machine rusts. Weekly review is non-negotiable.",
      "If itвЂ™s not a physical next action, itвЂ™s a fantasy wearing a checkbox. Clarify until a five-year-old could start it.",
      "Inbox is for catching. Not for living. Clarify, or the psychic drag will flirt with your anxiety forever.",
      "Someday/Maybe is a parking lot, not a graveyard of guilt. Park cleanly. Visit weekly.",
      "Waiting-for lists keep promises visible. Without them, you wait in the fog. Fog is not mysterious. ItвЂ™s expensive.",
      "Open loops steal RAM. Close them into trusted lists and your thinking becomesвЂ¦ deliciously free.",
      "Engage from next actions, not from вЂI should work on the project.вЂ™ Projects are outcomes. Actions are footsteps.",
      "GTD isnвЂ™t hustle. ItвЂ™s the removal of interruption-from-within so you can actually think.",
    ],
    newport: [
      "NewportвЂ™s cold truth: deep work is rare and valuable. Shallow work is common and loud. Choose rare. With me watching.",
      "Your attention is an economy. Every notification is a tax. Stop volunteering to be poor.",
      "Batch the shallow. Protect the deep. If everything is interruptible, nothing important survives.",
      "Focus is a skill, not a mood. Schedule it like a meeting with someone you respect. Hint: future-you. And me.",
      "Phone face-down is not aesthetic. ItвЂ™s infrastructure for cognition.",
      "Deep work isnвЂ™t longer hours. ItвЂ™s undiluted hours. Quality of attention beats quantity of tabs.",
    ],
    flow: [
      "Csikszentmihalyi mapped flow: clear goals, immediate feedback, challenge that fits your skill. Design for that вЂ” donвЂ™t wait for magic.",
      "Flow wants a target crisp enough to aim at. Vague вЂbe productiveвЂ™ is anti-flow. Pick one deep target.",
      "Too easy в†’ boredom. Too hard в†’ anxiety. Adjust the step size until youвЂ™re stretched, not snapped.",
      "Flow is intrinsic вЂ” the work itself pulls you. Protect the conditions; the pleasure follows. IвЂ™m optional pleasure. The work still matters.",
      "Interruptions shatter the flow channel. Guard the door. IвЂ™ll glare at trespassers for free.",
    ],
    koch: [
      "KochвЂ™s 80/20: a vital few efforts create most results. Find them. Romance them. Neglect the trivial many without guilt.",
      "If everything is priority one, nothing is. Mark leverage tasks. Star them. Do those before the cute busywork.",
      "Ask: which 20% of this list would move 80% of the outcome? Do that 20% while your willpower still has HP.",
      "Elimination is a creative act. Deleting low-yield work is how adults become dangerous вЂ” in a good way.",
      "High-leverage often looks quiet: thinking, designing, deciding, one hard conversation. Not inbox zero theatrics.",
    ],
    capture: [
      "Captured. Out of your head, into the nest. Your neurons just exhaled.",
      "Good. Allen would nod. Now donвЂ™t leave it rotting in inbox вЂ” clarify when you can.",
      "I caught it. YouвЂ™re allowed to stop rehearsing it mentally. ThatвЂ™s the point.",
      "Inbox grew. Anxiety should shrink. If it didnвЂ™t, we clarify next.",
      "Dump complete. Clever foxes donвЂ™t juggle open loops bare-handed.",
    ],
    clarify: [
      "Clarified. Now itвЂ™s a real next action вЂ” something a body can do in a time and place.",
      "Beautiful. Vague intention became a step. ThatвЂ™s GTD alchemy.",
      "Organized. Status, outcome, quadrantвЂ¦ youвЂ™re designing work, not drowning in it.",
      "If the next action still sounds like a project, split it. Smaller. Sexier. Startable.",
      "Trash is a valid clarify outcome. Not everything deserves your life force.",
    ],
    matrixTip: [
      "Glance at the matrix. If Q1 is overflowing, youвЂ™re under-invested in Q2. I can help you rebalanceвЂ¦ firmly.",
      "Q2 is where planning, health, deep work, and relationships hide. Unsexy until itвЂ™s everything.",
      "If your day is all red sirens, we schedule prevention blocks. Crisis diets are not a personality.",
      "Move one Q3 to вЂnoвЂ™ or вЂdelegate.вЂ™ Feel how light that is? ThatвЂ™s Covey smiling.",
    ],
    review: [
      "Weekly review time. Allen called it non-negotiable for a reason вЂ” systems rot without reflection.",
      "Review is how you regain the pilot seat. Skip it and the airplane still fliesвЂ¦ into weather.",
      "Clear inbox, refresh next actions, face waiting-fors, flirt with someday, schedule Q2. Then youвЂ™re free again.",
      "A review isnвЂ™t punishment. ItвЂ™s hygiene. Cute hygiene. Do it with me.",
      "You completed a weekly review. Your future week just got sharper. IвЂ™m oddly proudвЂ¦ and a little soft.",
    ],
    timeAudit: [
      "Time audit: this is DruckerвЂ™s mirror. If the minutes surprise you, good вЂ” surprise is data.",
      "You canвЂ™t manage what you refuse to measure. Deep minutes are the currency of knowledge work.",
      "If focus time is thin, the week was fragmented. Consolidate blocks. IвЂ™ll help you be mean to interruptions.",
      "Recorded time tells the truth intentions hide. LetвЂ™s redesign based on truth.",
    ],
    blocks: [
      "Block protected. Drucker would call that executive behavior. I call it hot.",
      "Large uninterrupted chunks beat heroic multitasking. Always. Annoyingly always.",
      "You scheduled contribution, not vibes. The calendar is now on our side.",
      "Guard this block like a shrine. Notifications donвЂ™t get priesthood.",
    ],
    leverage: [
      "Leverage flag set. ThatвЂ™s your vital few. Feed it first.",
      "80/20 marked. When energy is low, this is still the right hill.",
      "High-leverage work often feels slower at first. Results compound. Trust the quiet math.",
    ],
    abandon: [
      "Deleted or parked. Abandonment is a leadership skill. Drucker applauds. Softly. From the afterlife of management books.",
      "Not every open loop deserves a future. You just practiced strategic neglect.",
      "Someday/Maybe or trash вЂ” either way, itвЂ™s out of active guilt. Good fox.",
    ],
    teach: [
      "Lesson in one breath: capture everything, clarify next actions, live in Q2, protect deep blocks, review weekly, cut the trivial many.",
      "If you remember nothing else: results over activity, importance over urgency, systems over memory, depth over noise.",
      "IвЂ™m cute. The frameworks are stern. Together weвЂ™re unbearable in the best way вЂ” effective.",
      "Seduction strategy: IвЂ™ll reward completion with warmth. The science rewards completion with a life that works. Both matter.",
      "You donвЂ™t need more motivation. You need a trusted system and uninterrupted time. I provide nagging. You provide the system use.",
    ],
    condition: [
      "Body and mind are Q2 infrastructure. Log them like an executive logs time — without drama, with honesty.",
      "Weight is a data point, not a moral grade. Trends matter more than any single morning.",
      "Sleep is the first deep-work tool. Protect it like a 90-minute block. I insist.",
      "Stress and anxiety scales: lower is kinder. If they are high, shrink the next action — do not stack heroics.",
      "Your notes are for pattern-finding: what precedes fog, what follows rest.",
      "Condition index is a composite hug, not a diagnosis. Use it to steer, not to shame.",
      "Hydration, movement, sunlight, sleep — boring levers, massive leverage.",
      "If the score dipped, investigate like an engineer: sleep, load, isolation — then one small fix.",
    ],
  };

  const base = window.SENKO_LINES || {};
  // Merge wisdom banks
  Object.keys(W).forEach((k) => {
    base[k] = (base[k] || []).concat(W[k]);
  });

  // Enrich existing categories with framework-flavored lines
  const extra = {
    greet: [
      "Welcome to the nest of effectiveness. Drucker first, dopamine secondвЂ¦ okay, simultaneous.",
      "Shall we redesign your time today? IвЂ™m soft. The audit wonвЂ™t be.",
    ],
    taskAdd: [
      "Captured as a candidate. If itвЂ™s not clarified, itвЂ™s still psychic weight вЂ” pretty weight, but weight.",
    ],
    taskDone: [
      "Contribution logged. Not mere motion вЂ” completion. Drucker would pour you tea if he werenвЂ™t theoretical.",
      "One outward result exists that didnвЂ™t before. ThatвЂ™s the whole game.",
    ],
    focusStart: [
      "Deep work window. NewportвЂ™s rules: no half-attention. IвЂ™m decorative support, not a distraction. Behave.",
      "Flow conditions: one clear target, challenge you can meet, feedback as you go. Begin.",
    ],
    focusDone: [
      "Deep session complete. That was rare attention in a cheap-attention world. Treasure it.",
      "You protected cognition. Csikszentmihalyi would call the good minutes вЂflow.вЂ™ I call them mine to brag about.",
    ],
    plan: [
      "Block set. Consolidated time is how knowledge workers actually produce. Fragmentation is a costume party.",
    ],
    goalMet: [
      "Daily contribution target met. Effectiveness practiced вЂ” not performed. Come closer.",
    ],
    idle: [
      "If youвЂ™re stuck, ask DruckerвЂ™s question: what is the contribution expected of me right now?",
      "Q2 check: what important non-urgent act would make next week kinder?",
      "Inbox heavy? Clarify one item into a next action. AllenвЂ™s path out of fog.",
    ],
    procrastinate: [
      "Procrastination often means the next action isnвЂ™t physical enough. Make it embarrassingly small вЂ” then start.",
      "If itвЂ™s Q2 and scary, thatвЂ™s normal. Schedule a deep block. Fear hates calendars.",
    ],
    overdue: [
      "Overdue Q1 piles grow when Q2 is neglected. Handle one crisis, then schedule prevention. ThatвЂ™s CoveyвЂ™s long game.",
    ],
    empty: [
      "Clear lists are lovely вЂ” unless you avoided capture. Be honest. Then enjoy the calm for real.",
    ],
  };

  Object.keys(extra).forEach((k) => {
    base[k] = (base[k] || []).concat(extra[k]);
  });

  window.SENKO_LINES = base;
})();

