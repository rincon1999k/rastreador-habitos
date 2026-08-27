const STORAGE_KEY = "habit-tracker-data";

const form = document.getElementById("add-form");
const input = document.getElementById("habit-input");
const list = document.getElementById("habit-list");
const emptyState = document.getElementById("empty-state");
const template = document.getElementById("habit-template");
const todayLabel = document.getElementById("today-label");

let habits = load();

todayLabel.textContent = new Date().toLocaleDateString("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayKey() {
  return dateKey(new Date());
}

function calcStreak(habit) {
  let streak = 0;
  const d = new Date();
  if (!habit.completed[dateKey(d)]) {
    d.setDate(d.getDate() - 1);
  }
  while (habit.completed[dateKey(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function lastSevenDays() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(dateKey(d));
  }
  return days;
}

function render() {
  list.innerHTML = "";
  emptyState.hidden = habits.length > 0;

  const today = todayKey();
  const week = lastSevenDays();

  for (const habit of habits) {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".habit-card");
    const checkBtn = node.querySelector(".check-btn");
    const nameEl = node.querySelector(".habit-name");
    const streakEl = node.querySelector(".habit-streak");
    const deleteBtn = node.querySelector(".delete-btn");
    const dotsEl = node.querySelector(".week-dots");

    nameEl.textContent = habit.name;

    const done = !!habit.completed[today];
    checkBtn.classList.toggle("done", done);
    checkBtn.addEventListener("click", () => toggleToday(habit.id));

    const streak = calcStreak(habit);
    streakEl.textContent = streak > 0 ? `🔥 ${streak} dia${streak > 1 ? "s seguidos" : " seguido"}` : "Comece hoje";
    streakEl.classList.toggle("active", streak > 0);

    deleteBtn.addEventListener("click", () => deleteHabit(habit.id));

    for (const day of week) {
      const dot = document.createElement("span");
      dot.className = "dot";
      if (habit.completed[day]) dot.classList.add("filled");
      if (day === today) dot.classList.add("today");
      dotsEl.appendChild(dot);
    }

    list.appendChild(node);
  }
}

function toggleToday(id) {
  const habit = habits.find((h) => h.id === id);
  if (!habit) return;
  const today = todayKey();
  if (habit.completed[today]) {
    delete habit.completed[today];
  } else {
    habit.completed[today] = true;
  }
  save();
  render();
}

function deleteHabit(id) {
  habits = habits.filter((h) => h.id !== id);
  save();
  render();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = input.value.trim();
  if (!name) return;
  habits.push({
    id: crypto.randomUUID(),
    name,
    completed: {},
  });
  input.value = "";
  save();
  render();
});

render();
