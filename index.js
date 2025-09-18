require("dotenv").config()

const express = require("express")
const app = express()

//cors stuff idk
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(express.json())


//chess elo formula calculation thingy
function calculateElo(playerElo, opponentElo, score, kFactor = 32) {
  const expectedScore =
    1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));//a
  return Math.round(playerElo + kFactor * (score - expectedScore))
}



// the questions

let questions = {
  1: {
    id: 1,
    elo: 1200,
    correctAnswer: "b",
    question: "According to the passage, the primary purpose of the author's argument is to:",
    responses: {
      a: "Criticize modern educational practices",
      b: "Demonstrate the importance of critical thinking skills",
      c: "Promote traditional teaching methods",
      d: "Analyze student performance data"
    },
    passage: "In today's rapidly changing world, the ability to think critically has become more essential than ever before. Students who develop strong analytical skills are better equipped to navigate complex problems, evaluate information from multiple sources, and make informed decisions. While memorization of facts remains important, the cultivation of critical thinking should be the cornerstone of modern education."
  },
  2: {
    id: 2,
    elo: 1200,
    correctAnswer: "c",
    question: "The author's tone in the passage can best be described as:",
    responses: {
      a: "Skeptical and dismissive",
      b: "Neutral and objective",
      c: "Advocative and persuasive",
      d: "Nostalgic and reflective"
    },
    passage: "Climate change represents one of the most pressing challenges of our time, requiring immediate and sustained action from individuals, communities, and nations worldwide. The scientific consensus is clear: human activities are the primary driver of recent climate change. We must transition to renewable energy sources, implement sustainable practices, and work together to protect our planet for future generations. The time for debate has passed; the time for action is now."
  },
  3: {
    id: 3,
    elo: 1200,
    correctAnswer: "a",
    question: "Based on the passage, which of the following would the author most likely support?",
    responses: {
      a: "Increased funding for scientific research",
      b: "Reduced government regulation of industry",
      c: "Expansion of fossil fuel extraction",
      d: "Delayed implementation of environmental policies"
    },
    passage: "Scientific research has been the driving force behind countless innovations that have improved human life. From medical breakthroughs that have extended life expectancy to technological advances that have connected people across the globe, research has proven its value time and again. However, funding for scientific research has been inconsistent, often subject to political whims and economic pressures. To ensure continued progress and address the complex challenges facing humanity, we must prioritize sustained investment in scientific research and development."
  }
};


//request stuff n wtv

app.post("/answer", (req, res) => {



  const { answer, userElo, questionId } = req.body



  if (!answer || typeof userElo !== "number" || !questionId) {
    return res.status(400).json({
      error: "Please provide 'answer', numeric 'userElo', and 'questionId'",
    });
  }

  const question = questions[questionId]

  if (!question) {
    return res.status(404).json({ error: "Question not found" });
  }

  let isCorrect = answer.toLowerCase() === question.correctAnswer.toLowerCase()
  let score = isCorrect ? 1 : 0

  const newUserElo = calculateElo(userElo, question.elo, score)

  const questionScore = isCorrect ? 0 : 1
  const newQuestionElo = calculateElo(question.elo, userElo, questionScore)

  const prevQuestionElo = question.elo
  questions[questionId].elo = newQuestionElo



  res.json({
    correct: isCorrect,
    previousUserElo: userElo,
    newUserElo,
    previousQuestionElo: prevQuestionElo,
    newQuestionElo,
  });

});

app.get("/questions", (req, res) => {
  res.json(questions);

});

app.get("/questions/:id", (req, res) => {

  const questionId = req.params.id
  const question = questions[questionId];
  
  if (!question) {
    return res.status(404).json({ error: "Question not found" });
  }

  
  res.json({
    question: question.question,
    passage: question.passage,
    responses: question.responses
  });


});





const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

