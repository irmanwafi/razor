const BASE = 'http://localhost:3001';

export async function getSurveys() {
  return fetch(`${BASE}/surveys`).then(r => r.json());
}
export async function createSurvey(title: string) {
  return fetch(`${BASE}/surveys`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  }).then(r => r.json());
}
export async function updateSurvey(id: string, title: string) {
  return fetch(`${BASE}/surveys/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  }).then(r => r.json());
}
export async function deleteSurvey(id: string) {
  return fetch(`${BASE}/surveys/${id}`, { method: 'DELETE' });
}
export async function addQuestion(surveyId: string, text: string) {
  return fetch(`${BASE}/surveys/${surveyId}/questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  }).then(r => r.json());
}
export async function updateQuestion(surveyId: string, questionId: string, text: string) {
  return fetch(`${BASE}/surveys/${surveyId}/questions/${questionId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  }).then(r => r.json());
}
export async function deleteQuestion(surveyId: string, questionId: string) {
  return fetch(`${BASE}/surveys/${surveyId}/questions/${questionId}`, { method: 'DELETE' });
}
export async function addOption(surveyId: string, questionId: string, text: string, weight: number) {
  return fetch(`${BASE}/surveys/${surveyId}/questions/${questionId}/options`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, weight })
  }).then(r => r.json());
}
export async function updateOption(surveyId: string, questionId: string, optionId: string, text: string, weight: number) {
  return fetch(`${BASE}/surveys/${surveyId}/questions/${questionId}/options/${optionId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, weight })
  }).then(r => r.json());
}
export async function deleteOption(surveyId: string, questionId: string, optionId: string) {
  return fetch(`${BASE}/surveys/${surveyId}/questions/${questionId}/options/${optionId}`, { method: 'DELETE' });
}
export async function submitAnswers(surveyId: string, answers: Array<{ questionId: string, optionId: string }>) {
  return fetch(`${BASE}/surveys/${surveyId}/answers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answers)
  }).then(r => r.json());
}
export async function getSurveyRating(surveyId: string) {
  return fetch(`${BASE}/surveys/${surveyId}/rating`).then(r => r.json());
}
export async function getOverallRating() {
  return fetch(`${BASE}/rating`).then(r => r.json());
}
