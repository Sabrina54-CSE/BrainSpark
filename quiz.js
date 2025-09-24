function renderMath() {
  if (window.MathJax) {
    MathJax.typesetPromise();
  }
}
let questions=[];
let currentIndex=0;
let answers={};
let username="";
async function loadQuestions() {
  try {
    const res=await fetch("questions.json");
    return await res.json();
  } catch (e) {
    console.error("❌ Could not load questions.json", e);
    return [];
  }
}
async function startQuiz() {
  username=document.getElementById("username").value.trim();
  if (!username) {
    alert("Please enter your name first!");
    return;
  }
  questions=await loadQuestions();
  document.getElementById("username-box").classList.add("hidden");
  document.getElementById("quiz-box").classList.remove("hidden");
  document.getElementById("nav-btns").classList.remove("hidden");
  showQuestion();
}
function showQuestion() {
  const container = document.getElementById("quiz-box");
  const q = questions[currentIndex];
  container.innerHTML = `
    <div class="question">
      <p class="mb-3 font-semibold"><b>Q${currentIndex+1}(${q.category}):</b> ${q.q}</p>
      ${q.opts
        .map(
          (opt) => `
        <label class="block">
          <input type="radio" name="q${currentIndex}" value="${opt}" class="mr-2"
          ${answers[currentIndex] === opt ? "checked" : ""}> ${opt}
        </label>
      `
        )
        .join("")}
    </div>
  `;
  renderMath();
  document.getElementById("prev-btn").disabled = currentIndex === 0;
  document.getElementById("next-btn").textContent =
    currentIndex === questions.length - 1 ? "Finish" : "Next";
  document.querySelectorAll(`input[name="q${currentIndex}"]`).forEach((el) =>
    el.addEventListener("change", (e) => {
      answers[currentIndex] = e.target.value;
    })
  );
}
document.getElementById("prev-btn").addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex--;
    showQuestion();
  }
});
document.getElementById("next-btn").addEventListener("click", () => {
  if (currentIndex < questions.length - 1) {
    currentIndex++;
    showQuestion();
  } else {
    finishQuiz();
  }
});
function finishQuiz() {
  let score = 0;
  questions.forEach((q, i) => {
    if (answers[i] === q.a) score++;
  });
  localStorage.setItem(
    "current_score",
    JSON.stringify({ username, score })
  );
  let leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");
  leaderboard.push({ name: username, score });
  localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
  window.location.href = "result.html";
}
