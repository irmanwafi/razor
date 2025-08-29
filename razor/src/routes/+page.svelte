<script lang="ts">
// Irman Wafi Assessment Coding Razor
// This Svelte page is the main interface for the in-memory Rating Service.
// It connects to the Express backend at http://localhost:3001
// All data is stored in memory on the backend. Restarting the backend will reset all surveys, questions, options, and answers.

import { onMount } from 'svelte';
// Demo: Add sample survey, question, and options
async function addDemo() {
		// Add survey
		const surveyRes = await fetch(`${BASE}/surveys`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ title: 'Customer Satisfaction' })
		});
		const survey = await surveyRes.json();

		// Add multiple questions and options
		const demoQuestions = [
			{
				text: 'How satisfied are you?',
				options: [
					{ text: 'Very Satisfied', weight: 5 },
					{ text: 'Satisfied', weight: 4 },
					{ text: 'Neutral', weight: 3 },
					{ text: 'Unsatisfied', weight: 2 },
					{ text: 'Very Unsatisfied', weight: 1 }
				]
			},
			{
				text: 'How likely are you to recommend us?',
				options: [
					{ text: 'Definitely', weight: 5 },
					{ text: 'Probably', weight: 4 },
					{ text: 'Not Sure', weight: 3 },
					{ text: 'Probably Not', weight: 2 },
					{ text: 'Never', weight: 1 }
				]
			},
			{
				text: 'How was the service speed?',
				options: [
					{ text: 'Very Fast', weight: 5 },
					{ text: 'Fast', weight: 4 },
					{ text: 'Average', weight: 3 },
					{ text: 'Slow', weight: 2 },
					{ text: 'Very Slow', weight: 1 }
				]
			},
			{
				text: 'How friendly was the staff?',
				options: [
					{ text: 'Extremely Friendly', weight: 5 },
					{ text: 'Friendly', weight: 4 },
					{ text: 'Neutral', weight: 3 },
					{ text: 'Unfriendly', weight: 2 },
					{ text: 'Rude', weight: 1 }
				]
			}
		];

		for (const q of demoQuestions) {
			const qRes = await fetch(`${BASE}/surveys/${survey.id}/questions`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ text: q.text })
			});
			const question = await qRes.json();
			for (const opt of q.options) {
				await fetch(`${BASE}/surveys/${survey.id}/questions/${question.id}/options`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(opt)
				});
			}
		}
		await fetchSurveys();
}
const BASE = 'http://localhost:3001';

// Data types for surveys, questions, and options
type Option = { id: string; text: string; weight: number };
type Question = { id: string; text: string; options: Option[] };
type Survey = { id: string; title: string; questions: Question[] };

// Main state variables
let surveys: Survey[] = []; // All surveys
let loading = false; // Loading state for survey creation
let errorMsg = ''; // Error message for survey creation
let newSurvey: string = ''; // New survey title input
let newQuestion: Record<string, string> = {}; // New question text for each survey
let newOption: Record<string, { text: string; weight: string }> = {}; // New option for each question
let selected: Record<string, Record<string, string>> = {}; // User answers for each survey/question
let ratings: Record<string, number | null> = {}; // Ratings for each survey
let overall: number | null = null; // Overall rating
let submitted: Record<string, boolean> = {}; // Track if survey has been submitted

// Fetch all surveys and ratings from backend
async function fetchSurveys() {
	// Get all surveys
	surveys = await fetch(`${BASE}/surveys`).then(r => r.json());
	// For each survey, get its rating
	for (const s of surveys) {
		ratings[s.id] = (await fetch(`${BASE}/surveys/${s.id}/rating`).then(r => r.json())).rating;
	}
	// Get overall rating
	overall = (await fetch(`${BASE}/rating`).then(r => r.json())).overall;
}

// Run fetchSurveys when the page loads
onMount(fetchSurveys);

// Add a new survey (admin)
async function addSurvey() {
	errorMsg = '';
	if (!newSurvey) {
		errorMsg = 'Please enter a survey title.';
		return;
	}
	await fetch(`${BASE}/surveys`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ title: newSurvey })
	});
	newSurvey = '';
	await fetchSurveys();
}

// Remove a survey
async function removeSurvey(id: string) {
	await fetch(`${BASE}/surveys/${id}`, { method: 'DELETE' });
	await fetchSurveys();
}

// Add a question to a survey
async function addQ(surveyId: string) {
	if (!newQuestion[surveyId]) return;
	await fetch(`${BASE}/surveys/${surveyId}/questions`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ text: newQuestion[surveyId] })
	});
	newQuestion[surveyId] = '';
	await fetchSurveys();
}

// Remove a question from a survey
async function removeQ(surveyId: string, qid: string) {
	await fetch(`${BASE}/surveys/${surveyId}/questions/${qid}`, { method: 'DELETE' });
	await fetchSurveys();
}

// Add an option to a question
async function addO(surveyId: string, qid: string) {
	if (!newOption[qid]?.text || !newOption[qid]?.weight) return;
	await fetch(`${BASE}/surveys/${surveyId}/questions/${qid}/options`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ text: newOption[qid].text, weight: Number(newOption[qid].weight) })
	});
	newOption[qid] = { text: '', weight: '' };
	await fetchSurveys();
}

// Delete an option from a question (admin)
async function removeO(surveyId: string, qid: string, oid: string) {
	await fetch(`${BASE}/surveys/${surveyId}/questions/${qid}/options/${oid}`, { method: 'DELETE' });
	await fetchSurveys();
}

// Submit answers for a survey (user)
async function submit(surveyId: string) {
	if (submitted[surveyId]) return;
	const survey = surveys.find(s => s.id === surveyId);
	if (!survey) return;
	// Build answers array: [{ questionId, optionId }]
	const answers = survey.questions.map(q => ({ questionId: q.id, optionId: selected[surveyId]?.[q.id] })).filter(a => a.optionId);
	if (answers.length === 0) return;
	await fetch(`${BASE}/surveys/${surveyId}/answers`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(answers)
	});
	submitted[surveyId] = true;
	await fetchSurveys();
}


</script>


<main class="container">
		<div style="background:#e0e7ff; border-radius:8px; padding:1em 1.5em; margin-bottom:2em;">
			<h2 style="margin-top:0;">Example Here</h2>
			<ol style="color:#444; font-size:0.98em;">
				<li>
					<b>Step 1:</b> Click <button style="background:#2563eb; font-size:0.95em;" on:click={addDemo}>Add Demo Survey</button> to auto-create a sample survey.
				</li>
				<li>
					<b>Step 2:</b> See the new survey "Customer Satisfaction" appear below in the Survey Admin section.
					<br><span style="color:#555;">(Screenshot: <i>Customer Satisfaction</i> survey card with question and options)</span>
				</li>
				<li>
					<b>Step 3:</b> In the "Answer Survey" section, select an option for "How satisfied are you?" and click <b>Submit Answers</b>.
					<br><span style="color:#555;">(Screenshot: Dropdown with options, Submit button)</span>
				</li>
				<li>
					<b>Step 4:</b> The survey rating and overall rating will update and display in colored boxes below.
					<br><span style="color:#555;">(Screenshot: Survey Rating and Overall Rating boxes)</span>
				</li>
				<li>
					<b>Step 5:</b> Try adding your own surveys, questions, and options using the Survey Admin section.
				</li>
				<li>
					<b>Step 6:</b> To reset everything, click <b>Clear All</b> and restart the backend server.
				</li>
			</ol>
			<div style="margin-top:1em; color:#444; font-size:0.98em;">
				<b>Demo Data:</b>
				<ul>
					<li>Survey: <b>Customer Satisfaction</b></li>
					<li>Question: <b>How satisfied are you?</b></li>
					<li>Options: <b>Very Satisfied (5)</b>, <b>Satisfied (4)</b>, <b>Neutral (3)</b>, <b>Unsatisfied (2)</b>, <b>Very Unsatisfied (1)</b></li>
				</ul>
			</div>
		</div>
	<h1 style="text-align:center;margin-bottom:1em;">Irman Wafi Assessment Coding Razor</h1>
	<div style="text-align:center; margin-bottom:2em;">
		<button style="background:#ef4444;" on:click={() => alert('To clear all surveys, questions, options, and answers, please restart the backend server (stop and start node index.js). This will reset all data.')}>Clear All</button>
		<div style="color:#888; font-size:0.95em; margin-top:0.5em;">If you want to reset everything, click "Clear All" and follow the instructions.</div>
	</div>
	<h2>Survey Admin</h2>
	<div style="margin-bottom:1em;">
		<input placeholder="New survey title" value={newSurvey} on:input={e => newSurvey = (e.target as HTMLInputElement).value} />
		<button on:click={addSurvey} disabled={loading}>Add Survey</button>
		{#if loading}<span style="margin-left:1em;">Adding...</span>{/if}
		{#if errorMsg}<div style="color:#ef4444; margin-top:0.5em;">{errorMsg}</div>{/if}
	</div>
		{#each surveys as s}
			<div class="survey">
				<div style="display:flex;align-items:center;justify-content:space-between;">
					<span style="font-size:1.2em;font-weight:500;">{s.title}</span>
					<button on:click={() => removeSurvey(s.id)} style="background:#ef4444;">Delete</button>
				</div>
				<div style="margin-top:0.5em;">
					<input placeholder="New question" value={newQuestion[s.id] || ''} on:input={e => newQuestion[s.id] = (e.target as HTMLInputElement).value} />
					<button on:click={() => addQ(s.id)}>Add Question</button>
				</div>
				{#each s.questions as q}
					<div class="question">
						<span>{q.text}</span>
						<button on:click={() => removeQ(s.id, q.id)} style="background:#ef4444;">Delete</button>
						<div>
							<input placeholder="Option text" value={newOption[q.id]?.text || ''} on:input={e => {
								if (!newOption[q.id]) newOption[q.id] = { text: '', weight: '' };
								newOption[q.id].text = (e.target as HTMLInputElement).value;
							}} />
							<input placeholder="Weight" type="number" value={newOption[q.id]?.weight || ''} on:input={e => {
								if (!newOption[q.id]) newOption[q.id] = { text: '', weight: '' };
								newOption[q.id].weight = (e.target as HTMLInputElement).value;
							}} />
							<button on:click={() => addO(s.id, q.id)}>Add Option</button>
						</div>
						<ul>
							{#each q.options as o}
								<li class="option">{o.text} <span style="color:#888">({o.weight})</span> <button on:click={() => removeO(s.id, q.id, o.id)} style="background:#ef4444;">Delete</button></li>
							{/each}
						</ul>
					</div>
				{/each}
				<h3 style="margin-top:1em;">Answer Survey</h3>
				{#if ratings[s.id] !== null}
					<div class="rating-box">
						<span class="rating-label">Survey Rating (average of answers):</span>
						<span class="rating-value">{ratings[s.id]}</span>
					</div>
				{/if}
				<form on:submit|preventDefault={() => submit(s.id)}>
					{#each s.questions as q}
						<div class="question">
							<span>{q.text}</span>
							<select value={selected[s.id]?.[q.id] || ''} on:change={e => {
								if (!selected[s.id]) selected[s.id] = {};
								selected[s.id][q.id] = (e.target as HTMLSelectElement).value;
							}}>
								<option value="">Select...</option>
								{#each q.options as o}
									<option value={o.id}>{o.text} ({o.weight})</option>
								{/each}
							</select>
						</div>
					{/each}
					<button type="submit" disabled={submitted[s.id]}>Submit Answers</button>
					{#if submitted[s.id]}
						<span style="color:#22c55e; margin-left:1em;">Submitted!</span>
					{/if}
				</form>
			</div>
		{/each}
		{#if overall !== null}
			<div class="rating-box">
				<span class="rating-label">Overall Survey Rating (average of all surveys):</span>
				<span class="rating-value">{overall}</span>
			</div>
		{/if}
</main>
