<script lang="ts">
import { onMount } from 'svelte';
import { getSurveys, submitAnswers, getSurveyRating, getOverallRating } from '$lib/api';

type Option = { id: string; text: string; weight: number };
type Question = { id: string; text: string; options: Option[] };
type Survey = { id: string; title: string; questions: Question[] };

let surveys: Survey[] = [];
let selected: Record<string, Record<string, string>> = {};
let ratings: Record<string, number | null> = {};
let overall: number | null = null;

onMount(async () => {
  surveys = await getSurveys();
  for (const s of surveys) {
    ratings[s.id] = (await getSurveyRating(s.id)).rating;
  }
  overall = (await getOverallRating()).overall;
});

async function submit(surveyId: string) {
  const survey = surveys.find(s => s.id === surveyId);
  if (!survey) return;
  const answers = survey.questions.map(q => ({ questionId: q.id, optionId: selected[surveyId]?.[q.id] })).filter(a => a.optionId);
  await submitAnswers(surveyId, answers);
  ratings[surveyId] = (await getSurveyRating(surveyId)).rating;
  overall = (await getOverallRating()).overall;
}
</script>
<h2>User Panel</h2>
{#if overall !== null}
  <div>Overall Rating: {overall}</div>
{/if}
<ul>
  {#each surveys as s}
    <li>
      <strong>{s.title}</strong>
      {#if ratings[s.id] !== null}
        <div>Survey Rating: {ratings[s.id]}</div>
      {/if}
      <form on:submit|preventDefault={() => submit(s.id)}>
        {#each s.questions as q}
          <div>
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
        <button type="submit">Submit Answers</button>
      </form>
    </li>
  {/each}
</ul>
