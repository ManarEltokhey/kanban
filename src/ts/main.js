import { createTask, getTimeCreated } from "./card.js";
let taskForm = document.getElementById('taskForm');
let taskTitle = document.getElementById('taskTitle');
let titleError = document.getElementById("title-error");
let dateError = document.getElementById("date-error");
let charCount = document.getElementById("char-count");
let taskDate = document.getElementById('taskDate');
let taskText = document.querySelector('textarea');
let priorety = document.querySelector('select');
let cancelBtn = document.getElementById('cancelBtn');
let saveBtn = document.getElementById('saveBtn');
let todo = document.getElementById('tasks-todo');
let tasksInProgress = document.getElementById('tasks-in-progress');
let tasksCompleted = document.getElementById('tasks-completed');
let btnClose = document.getElementById('btnClose');
let taskInProgressCount = document.getElementById('taskInProgressCount');
let taskTodoCount = document.getElementById('taskTodoCount');
let taskCompleteCount = document.getElementById('taskCompleteCount');
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
const bootstrapModal = new bootstrap.Modal(document.getElementById('taskModal'));
let editIndex = null;
saveBtn.addEventListener('click', () => {
    const title = taskTitle.value.trim();
    const description = taskText.value.trim();
    const priority = priorety.value;
    const dueDate = taskDate.value;
    if (editIndex === null) {
        const newTask = Object.assign(Object.assign({ id: generateId(), title,
            priority, status: 'todo', createdAt: Date.now() }, (description && { description })), (dueDate && { dueDate }));
        console.log(newTask);
        tasks.push(newTask);
        console.log(tasks);
    }
    else {
        const task = tasks[editIndex];
        task.title = title;
        task.description = description || undefined;
        task.priority = priority;
        task.dueDate = dueDate;
    }
    saveData();
    bootstrapModal.hide();
    clearData();
    renderCard();
});
function renderCard() {
    //     let cartona=''
    //     for(let i=0;i<tasks.length;i++){
    // cartona+=createTask(tasks[i]!)
    //     }
    //     todo.innerHTML=cartona;
    const emptyState = `<div class="empty-state text-center text-slate-100 fw-semibold">
                                <i class="fa-regular fa-folder-open fs-1 mb-2 opacity-50"></i>
                                <p class="mb-0 ">No tasks yet</p>
                                <small>Click + to add one</small>
                            </div>`;
    const toDo = tasks.filter((t) => t.status === 'todo');
    const inProgress = tasks.filter((t) => t.status === 'in-progress');
    const completed = tasks.filter((t) => t.status === 'completed');
    todo.innerHTML = toDo.length ? toDo.map(createTask).join('') : emptyState;
    tasksInProgress.innerHTML = inProgress.length ? inProgress.map(createTask).join('') : emptyState;
    tasksCompleted.innerHTML = completed.length ? completed.map(createTask).join('') : emptyState;
    updateCount();
    attachEvents();
}
cancelBtn.addEventListener('click', () => {
    bootstrapModal.hide();
    clearData();
});
btnClose.addEventListener('click', () => {
    bootstrapModal.hide();
    clearData();
});
function clearData() {
    taskTitle.value = '';
    taskText.value = '';
    priorety.value = 'Low';
    taskDate.value = '';
    editIndex = null;
    titleError.classList.add("d-none");
    taskTitle.classList.remove("is-invalid");
    charCount.textContent = "0/500";
}
function generateId() {
    const userIds = tasks.map((t) => parseInt(t.id.slice(1)));
    let newId = 1;
    while (userIds.includes(newId)) {
        newId++;
    }
    // console.log(userIds);
    return `#${newId.toString().padStart(3, '0')}`;
}
//save data
function saveData() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}
function attachEvents() {
    document.querySelectorAll('.delete-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const taskId = e.currentTarget.dataset.id;
            tasks = tasks.filter((t) => t.id !== taskId);
            saveData();
            renderCard();
        });
    });
    document.querySelectorAll('.edit-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const taskId = e.currentTarget.dataset.id;
            editIndex = tasks.findIndex((t) => t.id === taskId);
            const task = tasks[editIndex];
            taskTitle.value = task.title;
            taskText.value = task.description || '';
            taskDate.value = task.dueDate || '';
            priorety.value = task.priority;
            bootstrapModal.show();
        });
    });
    document.querySelectorAll('.status-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const taskBtn = e.currentTarget;
            const task = tasks.find((t) => t.id === taskBtn.dataset.id);
            task.status = taskBtn.dataset.status;
            saveData();
            renderCard();
        });
    });
}
function updateCount() {
    const todoCount = tasks.filter((t) => t.status === "todo").length;
    const inProgressCount = tasks.filter((t) => t.status === "in-progress").length;
    const completedCount = tasks.filter((t) => t.status === "completed").length;
    taskTodoCount.textContent = `${todoCount} tasks`;
    taskCompleteCount.textContent = `${completedCount} tasks`;
    taskInProgressCount.textContent = `${inProgressCount} tasks`;
}
taskTitle.addEventListener("input", () => {
    if (taskTitle.value.trim().length >= 3) {
        titleError.classList.add("d-none");
        taskTitle.classList.remove("is-invalid");
    }
});
taskDate.addEventListener("change", () => {
    if (taskDate.value && isTodayOrFuture(taskDate.value)) {
        dateError.classList.add("d-none");
        taskDate.classList.remove("is-invalid");
    }
});
taskText.addEventListener("input", (e) => {
    charCount.textContent = `${e.currentTarget.value.length} / 500`;
});
function isTodayOrFuture(dateString) {
    const today = new Date();
    const selected = new Date(dateString);
    selected.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return selected.getTime() >= today.getTime();
}
function startTimer() {
    setInterval(() => {
        document.querySelectorAll(".time").forEach((el) => {
            const createdAt = Number(el.dataset.created);
            el.textContent = getTimeCreated(createdAt);
        });
    }, 60000);
}
renderCard();
startTimer();
