
/*
  IMPORTANT:
  Replace this with your own email address.
  Example: myquiz@gmail.com
*/
const OWNER_EMAIL = "YOUR_EMAIL@gmail.com";

const questions = [
    {
        title: "When you enter a new place, what do you do?",
        icon: "🌍",
        options: [
            ["Explore everything around me", 0],
            ["Look for a familiar face", 1],
            ["Observe quietly first", 2],
            ["Start conversations", 3]
        ]
    },
    {
        title: "Choose your perfect weekend:",
        icon: "🌷",
        options: [
            ["An exciting adventure", 0],
            ["A cozy day at home", 1],
            ["A fun day with friends", 3],
            ["Creating something beautiful", 2]
        ]
    },
    {
        title: "When facing a challenge:",
        icon: "✨",
        options: [
            ["Find a creative solution", 2],
            ["Stay calm and think", 1],
            ["Ask someone for advice", 3],
            ["Try until I succeed", 0]
        ]
    },
    {
        title: "Choose a magical power:",
        icon: "🔮",
        options: [
            ["Teleport anywhere", 0],
            ["Read people's thoughts", 2],
            ["Travel through time", 1],
            ["Make everyone smile", 3]
        ]
    },
    {
        title: "What makes you happiest?",
        icon: "💗",
        options: [
            ["Discovering new things", 0],
            ["Peace and quiet", 1],
            ["Making people happy", 3],
            ["Expressing my creativity", 2]
        ]
    },
    {
        title: "In a group project, you prefer:",
        icon: "🌸",
        options: [
            ["Leading the team", 0],
            ["Organizing everything", 1],
            ["Sharing new ideas", 2],
            ["Supporting everyone", 3]
        ]
    },
    {
        title: "Choose a magical world:",
        icon: "🦋",
        options: [
            ["A world full of adventures", 0],
            ["A peaceful moon kingdom", 1],
            ["An artistic dreamland", 2],
            ["A world full of friendship", 3]
        ]
    }
];

const personalities = [
    {
        title: "The Explorer",
        icon: "🌍",
        description:
            "You are curious, brave and full of energy. " +
            "You love discovering new things and turning " +
            "ordinary moments into exciting adventures."
    },
    {
        title: "The Dreamer",
        icon: "🌙",
        description:
            "You have a peaceful soul and a beautiful inner world. " +
            "You appreciate little moments, deep thoughts and " +
            "the magic of simple things."
    },
    {
        title: "The Creative Soul",
        icon: "🎨",
        description:
            "Your imagination makes you special. You see beauty " +
            "where others might not notice it, and you love " +
            "expressing yourself in your own unique way."
    },
    {
        title: "The Sunshine",
        icon: "☀️",
        description:
            "You bring warmth and positive energy wherever you go. " +
            "You value connections, laughter and making " +
            "the people around you feel appreciated."
    }
];

let currentQuestion = 0;
let answers = [];
let participant = {};

const screens = document.querySelectorAll(".screen");

function showScreen(id) {
    screens.forEach(screen => screen.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

document.getElementById("startBtn").addEventListener("click", () => {
    showScreen("identity");
});

document.getElementById("identityForm").addEventListener("submit", e => {
    e.preventDefault();

    participant.name = document.getElementById("name").value.trim();
    participant.email = document.getElementById("email").value.trim();

    if (!participant.name || !participant.email) return;

    currentQuestion = 0;
    answers = [];

    showScreen("quiz");
    displayQuestion();
});

function displayQuestion() {
    const q = questions[currentQuestion];

    document.getElementById("counter").textContent =
        String(currentQuestion + 1).padStart(2, "0") +
        " / " + String(questions.length).padStart(2, "0");

    document.getElementById("progressBar").style.width =
        ((currentQuestion + 1) / questions.length * 100) + "%";

    document.querySelector(".question-icon").textContent = q.icon;
    document.getElementById("questionTitle").textContent = q.title;

    const optionsArea = document.getElementById("options");
    optionsArea.innerHTML = "";

    document.getElementById("nextBtn").disabled = true;

    q.options.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "option";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = index;
        radio.hidden = true;

        const text = document.createElement("span");
        text.textContent = option[0];

        label.appendChild(radio);
        label.appendChild(text);

        label.addEventListener("click", () => {
            document.querySelectorAll(".option").forEach(el => {
                el.classList.remove("selected");
            });

            label.classList.add("selected");
            document.getElementById("nextBtn").disabled = false;
        });

        optionsArea.appendChild(label);
    });

    document.getElementById("nextBtn").textContent =
        currentQuestion === questions.length - 1
            ? "Reveal My Personality 💗"
            : "Next Question →";
}

document.getElementById("nextBtn").addEventListener("click", () => {
    const selected = document.querySelector(
        'input[name="answer"]:checked'
    );

    if (!selected) return;

    const choiceIndex = Number(selected.value);
    const choice = questions[currentQuestion].options[choiceIndex];

    answers.push({
        question: questions[currentQuestion].title,
        answer: choice[0]
    });

    // Store the personality score for this answer.
    answers[answers.length - 1].type = choice[1];

    currentQuestion++;

    if (currentQuestion < questions.length) {
        displayQuestion();
    } else {
        finishQuiz();
    }
});

function getResult() {
    const scores = [0, 0, 0, 0];

    answers.forEach(answer => {
        scores[answer.type]++;
    });

    const maxScore = Math.max(...scores);

    // In a tie, choose the first matching personality.
    const winner = scores.indexOf(maxScore);

    return personalities[winner];
}

async function finishQuiz() {
    showScreen("loading");

    const result = getResult();

    document.getElementById("resultIcon").textContent = result.icon;
    document.getElementById("resultTitle").textContent = result.title;
    document.getElementById("resultDescription").textContent =
        result.description;

    // Show the result even if email delivery fails.
    showScreen("result");

    const status = document.getElementById("sendStatus");

    if (OWNER_EMAIL === "youssefrassaa1@gmail.com") {
        status.textContent =
            "Demo mode: add your email in script.js to activate submissions.";
        return;
    }

    status.textContent = "Sending your answers securely...";

    const payload = {
        name: participant.name,
        email: participant.email,
        answers: JSON.stringify(answers, null, 2),
        result: result.title,
        _subject: "New Personality Quiz Participant",
        _template: "table",
        _replyto: participant.email,
        _honey: ""
    };

    try {
        const response = await fetch(
            "https://formsubmit.co/ajax/" + encodeURIComponent(OWNER_EMAIL),
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );

        const data = await response.json();

        if (!response.ok || data.success === "false" || data.success === false) {
            throw new Error("Submission failed");
        }

        status.textContent =
            "Your result has been revealed and your answers were submitted! 💌";

    } catch (error) {
        status.textContent =
            "Your result is ready, but we couldn't send your answers. " +
            "Please try again later or contact the quiz owner.";
    }
}

document.getElementById("restartBtn").addEventListener("click", () => {
    participant = {};
    answers = [];
    currentQuestion = 0;

    document.getElementById("identityForm").reset();
    showScreen("welcome");
});
