const container = document.querySelector('.container');
const heading = document.querySelector('#mainHeading');
const subHeading = document.querySelector('#subHeading'); 
const categorySelection = document.querySelector('.category-selection');
const quizContent = document.querySelector('#quizContent');
const questionBox = document.querySelector('.question');
const choicesBox = document.querySelector('.choices');
const nextBtn = document.querySelector('.nextBtn');
const scoreCard = document.querySelector('.scoreCard');
const alertBox = document.querySelector('.alert');
const timer = document.querySelector('.timer');
const backBtn = document.querySelector('.backBtn');
const categoryButtons = document.querySelectorAll('.category-btn');

let currentQuestionIndex = 0;
let score = 0;
let quizOver = false;
let timeLeft = 5;
let timerID = null;
let currentQuizData = [];

const displayAlert = (msg, type = 'info') => {
    alertBox.style.display = "block";
    alertBox.textContent = msg;
    alertBox.classList.remove('alert-success', 'alert-error', 'alert-info');
    alertBox.classList.add(`alert-${type}`);
    
    alertBox.style.animation = 'slide-down 2s ease-in-out forwards'; 

    setTimeout(()=>{
        alertBox.style.display = "none";
        alertBox.classList.remove(`alert-${type}`); 
        alertBox.style.animation = 'none';
    }, 2000);
}

const stopTimer = () =>{
    clearInterval(timerID);
}

const showHomePage = () => {
    stopTimer();

    heading.textContent = "READY FOR A";
    heading.classList.remove('quiz-title');
    heading.style.display = "block";
    subHeading.textContent = "QUIZ?";
    subHeading.style.display = "block";

    categorySelection.style.display = "grid"; 
    quizContent.style.display = "none";
    timer.style.display = "none";
    backBtn.style.display = "none";
e
    currentQuizData = [];
    currentQuestionIndex = 0;
    score = 0;
    quizOver = false;
    nextBtn.textContent = "Next";
    scoreCard.textContent = "";
}

const loadQuizData = async (category) => {
    try {
        const response = await fetch(`./data/${category}.json`);
        if (!response.ok) {
            throw new Error(`Could not load data for category: ${category}`);
        }
        currentQuizData = await response.json();
        startQuiz(); 
    } catch (error) {
        console.error("Error loading quiz data:", error);
        displayAlert("Failed to load quiz. Check the console for details.", 'error');
        showHomePage();
    }
}

categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        const category = button.dataset.category;
        heading.classList.add('quiz-title'); 
        heading.style.display = "block";
        heading.textContent = `${category.toUpperCase()} QUIZ`;
        subHeading.style.display = "none"; 
        categorySelection.style.display = "none";
        quizContent.style.display = "block";
        backBtn.style.display = "block"; 
        loadQuizData(category);
    });
});

const shuffleQuestions = () =>{
    for(let i=currentQuizData.length-1; i>0; i--){
        const j = Math.floor(Math.random() * (i+1));
        [currentQuizData[i], currentQuizData[j]] = [currentQuizData[j], currentQuizData[i]];
    }
    currentQuestionIndex = 0;
    showQuestions();
}
const showQuestions = () => {
    const questionDetails = currentQuizData[currentQuestionIndex];
    questionBox.textContent = `Q. ${questionDetails.question}`;
    choicesBox.textContent = "";
    for (let i = 0; i < questionDetails.choices.length; i++) {
        const currentChoice = questionDetails.choices[i];
        const choiceDiv = document.createElement('div');
        choiceDiv.textContent = currentChoice;
        choiceDiv.classList.add('choice');
        choicesBox.appendChild(choiceDiv);
        choiceDiv.addEventListener('click', () => {
            const allChoices = choicesBox.querySelectorAll('.choice');
            allChoices.forEach(choice => {
                choice.classList.remove('selected');
            });
            choiceDiv.classList.add('selected');
        });
    }
    heading.style.display = "block"; 
}

const startTimer = () => {
    clearInterval(timerID); 
    timer.style.display = "flex";
    timer.textContent = timeLeft;

    const countDown = ()=>{
        timeLeft--;
        timer.textContent = timeLeft;
        if(timeLeft === 0){
            clearInterval(timerID); 
            checkAnswer(); 
        }
    }
    timerID = setInterval(countDown, 1000);
}

const checkAnswer = () => {
    stopTimer(); 

    const selectedChoice = document.querySelector('.choice.selected');
    const questionDetails = currentQuizData[currentQuestionIndex];
    const choices = choicesBox.querySelectorAll('.choice');
    
    choices.forEach(choice => choice.style.pointerEvents = 'none');
    nextBtn.style.pointerEvents = 'none'; 
    
    if (selectedChoice) {
        if (selectedChoice.textContent === questionDetails.answer) {
            displayAlert("Correct Answer! 🎉", 'success'); 
            score++;
            selectedChoice.classList.add('correct'); 
        } else {
            displayAlert(`Wrong! Correct Answer: ${questionDetails.answer} ❌`, 'error'); 
            selectedChoice.classList.add('incorrect'); 
            choices.forEach(choice => {
                if (choice.textContent === questionDetails.answer) {
                    choice.classList.add('correct');
                }
            });
        }
    } else {
         displayAlert(`Time's Up! Correct Answer: ${questionDetails.answer}`, 'error'); 
         choices.forEach(choice => {
             if (choice.textContent === questionDetails.answer) {
                 choice.classList.add('correct');
             }
         });
    }

    setTimeout(() => {
        currentQuestionIndex++;
        nextBtn.style.pointerEvents = 'auto'; 
        timeLeft = 5;

        if (currentQuestionIndex < currentQuizData.length) {
            showQuestions();
            startTimer(); 
        } else {
            showScore();
        }
    }, 1500); 
}

const showScore = () => {
    const percentage = Math.round((score / currentQuizData.length) * 100);
    let message = `You Scored ${score} out of ${currentQuizData.length}! (${percentage}%)`;
    let encouragement = ""; 
    if (percentage === 100) {
        encouragement = "🎉 Perfect Score!";
    } else if (percentage >= 70) {
        encouragement = "👍 Great Job!";
    } else {
        encouragement = "🧠 Keep Learning!";
    }
    
    choicesBox.textContent = "";
    scoreCard.textContent = "";
    questionBox.innerHTML = `${message} <br> <span style="font-size: 0.7em;">${encouragement}</span>`;

    const questionBoxStyle = document.querySelector('.question-box-style');
    questionBoxStyle.classList.add('final-score');
    if (percentage >= 50) {
         questionBoxStyle.style.borderColor = '#10b981';
         questionBoxStyle.style.boxShadow = '0 0 10px #10b981, 0 0 20px rgba(16, 185, 129, 0.4)';
    } else {
         questionBoxStyle.style.borderColor = '#ef4444';
         questionBoxStyle.style.boxShadow = '0 0 10px #ef4444, 0 0 20px rgba(239, 68, 68, 0.4)';
    }

    displayAlert("Quiz Complete! Check your score. 🏆", 'success');
    nextBtn.textContent = "Play Again";
    quizOver = true;
    timer.style.display = "none";
    heading.style.display = "block"; 
    subHeading.style.display = "none";
}

const startQuiz = () =>{
    const questionBoxStyle = document.querySelector('.question-box-style');
    questionBoxStyle.style.borderColor = 'var(--neon-blue)'; 
    questionBoxStyle.style.boxShadow = 'var(--neon-shadow)';
    questionBoxStyle.classList.remove('final-score');
    heading.style.display = "block"; 
    subHeading.style.display = "none"; 
    quizOver = false;
    score = 0;
    currentQuestionIndex = 0;
    timeLeft = 5;
    nextBtn.textContent = "Next";
    scoreCard.textContent = "";
    shuffleQuestions();
    startTimer(); 
}

nextBtn.addEventListener('click', () => {
    if (quizOver) {
        showHomePage(); 
        return;
    }
    
    const selectedChoice = document.querySelector('.choice.selected');
    if (!selectedChoice) {
        displayAlert("Select your answer before proceeding! 👆", 'error');
        return;
    }
    
    checkAnswer();
});

backBtn.addEventListener('click', () => {
    showHomePage();
});

document.addEventListener('DOMContentLoaded', () => {
    container.style.display = 'flex'; 
    showHomePage();
});