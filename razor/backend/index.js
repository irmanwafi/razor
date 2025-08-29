const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let surveys = [];
let answers = {}; // { surveyId: [ { questionId, optionId } ] }


function calcSurveyRating(surveyId) {
  // Each survey's rating is the average of all submitted answers' weights for that survey
  const surveyAnswers = answers[surveyId] || [];
  const survey = surveys.find(s => s.id === surveyId);
  if (!survey || surveyAnswers.length === 0) return null;
  let total = 0, count = 0;
  surveyAnswers.forEach(ans => {
    const q = survey.questions.find(q => q.id === ans.questionId);
    const opt = q?.options.find(o => o.id === ans.optionId);
    if (opt) { total += Number(opt.weight); count++; }
  });
  return count ? total / count : null;
}

function calcOverallRating() {
  // Overall rating is the average of all survey ratings (ignore surveys with no answers)
  const ratings = surveys
    .map(s => calcSurveyRating(s.id))
    .filter(r => r !== null);
  if (!ratings.length) return null;
  return ratings.reduce((a, b) => a + b, 0) / ratings.length;
}

// Survey CRUD
app.get('/surveys', (req, res) => res.json(surveys));
app.post('/surveys', (req, res) => {
  const survey = { id: Date.now().toString(), title: req.body.title, questions: [] };
  surveys.push(survey);
  res.json(survey);
});
app.put('/surveys/:id', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.id);
  if (survey) { survey.title = req.body.title; res.json(survey); }
  else res.status(404).end();
});
app.delete('/surveys/:id', (req, res) => {
  surveys = surveys.filter(s => s.id !== req.params.id);
  delete answers[req.params.id];
  res.status(204).end();
});

// Question CRUD
app.post('/surveys/:id/questions', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.id);
  if (!survey) return res.status(404).end();
  const question = { id: Date.now().toString(), text: req.body.text, options: [] };
  survey.questions.push(question);
  res.json(question);
});
app.put('/surveys/:sid/questions/:qid', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.sid);
  const question = survey?.questions.find(q => q.id === req.params.qid);
  if (question) { question.text = req.body.text; res.json(question); }
  else res.status(404).end();
});
app.delete('/surveys/:sid/questions/:qid', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.sid);
  if (!survey) return res.status(404).end();
  survey.questions = survey.questions.filter(q => q.id !== req.params.qid);
  res.status(204).end();
});

// Option CRUD
app.post('/surveys/:sid/questions/:qid/options', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.sid);
  const question = survey?.questions.find(q => q.id === req.params.qid);
  if (!question) return res.status(404).end();
  const option = { id: Date.now().toString(), text: req.body.text, weight: req.body.weight };
  question.options.push(option);
  res.json(option);
});
app.put('/surveys/:sid/questions/:qid/options/:oid', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.sid);
  const question = survey?.questions.find(q => q.id === req.params.qid);
  const option = question?.options.find(o => o.id === req.params.oid);
  if (option) {
    option.text = req.body.text;
    option.weight = req.body.weight;
    res.json(option);
  } else res.status(404).end();
});
app.delete('/surveys/:sid/questions/:qid/options/:oid', (req, res) => {
  const survey = surveys.find(s => s.id === req.params.sid);
  const question = survey?.questions.find(q => q.id === req.params.qid);
  if (!question) return res.status(404).end();
  question.options = question.options.filter(o => o.id !== req.params.oid);
  res.status(204).end();
});

// Submit answers
app.post('/surveys/:id/answers', (req, res) => {
  // req.body: [{ questionId, optionId }]
  if (!answers[req.params.id]) answers[req.params.id] = [];
  answers[req.params.id].push(...req.body);
  res.json({ success: true });
});

// Ratings
app.get('/surveys/:id/rating', (req, res) => res.json({ rating: calcSurveyRating(req.params.id) }));
app.get('/rating', (req, res) => res.json({ overall: calcOverallRating() }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log('Backend running on port', PORT));
