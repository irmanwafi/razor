<script lang="ts">
import { onMount } from 'svelte';
import { getSurveys, createSurvey, addQuestion, addOption, deleteSurvey, deleteQuestion, deleteOption } from '$lib/api';

type Option = { id: string; text: string; weight: number };
type Question = { id: string; text: string; options: Option[] };
type Survey = { id: string; title: string; questions: Question[] };

let surveys: Survey[] = [];
let newTitle: string = '';
let newQuestion: Record<string, string> = {};
let newOption: Record<string, { text: string; weight: string }> = {};

onMount(async () => { surveys = await getSurveys(); });

async function addSurvey() {
  if (!newTitle) return;
  const s = await createSurvey(newTitle);
  surveys = [...surveys, s];
  newTitle = '';
}
async function removeSurvey(id: string) {
  await deleteSurvey(id);
  surveys = surveys.filter(s => s.id !== id);
}
async function addQ(surveyId: string) {
  if (!newQuestion[surveyId]) return;
  const q = await addQuestion(surveyId, newQuestion[surveyId]);
  const idx = surveys.findIndex(s => s.id === surveyId);
  surveys[idx].questions.push(q);
  newQuestion[surveyId] = '';
}
async function removeQ(surveyId: string, qid: string) {
  await deleteQuestion(surveyId, qid);
  const s = surveys.find(s => s.id === surveyId);
  if (s) {
    s.questions = s.questions.filter(q => q.id !== qid);
  }
}
async function addO(surveyId: string, qid: string) {
  if (!newOption[qid]?.text || !newOption[qid]?.weight) return;
  const o = await addOption(surveyId, qid, newOption[qid].text, Number(newOption[qid].weight));
  const s = surveys.find(s => s.id === surveyId);
  if (s) {
    const q = s.questions.find(q => q.id === qid);
    if (q) {
      q.options.push(o);
    }
  }
  newOption[qid] = { text: '', weight: '' };
}
async function removeO(surveyId: string, qid: string, oid: string) {
  await deleteOption(surveyId, qid, oid);
  const s = surveys.find(s => s.id === surveyId);
  if (s) {
    const q = s.questions.find(q => q.id === qid);
    if (q) {
      q.options = q.options.filter(o => o.id !== oid);
    }
  }
}
</script>
<h2>Admin Panel</h2>
<input bind:value={newTitle} placeholder="Survey title" />
<button on:click={addSurvey}>Add Survey</button>
<ul>
  {#each surveys as s}
    <li>
      <strong>{s.title}</strong>
      <button on:click={() => removeSurvey(s.id)}>Delete</button>
      <div>
  <input value={newQuestion[s.id] || ''} on:input={e => newQuestion[s.id] = (e.target as HTMLInputElement).value} placeholder="New question" />
        <button on:click={() => addQ(s.id)}>Add Question</button>
        <ul>
          {#each s.questions as q}
            <li>
              {q.text}
              <button on:click={() => removeQ(s.id, q.id)}>Delete</button>
              <div>
                <input value={newOption[q.id]?.text || ''} on:input={e => {
                  if (!newOption[q.id]) newOption[q.id] = { text: '', weight: '' };
                  newOption[q.id].text = (e.target as HTMLInputElement).value;
                }} placeholder="Option text" />
                <input value={newOption[q.id]?.weight || ''} type="number" on:input={e => {
                  if (!newOption[q.id]) newOption[q.id] = { text: '', weight: '' };
                  newOption[q.id].weight = (e.target as HTMLInputElement).value;
                }} placeholder="Weight" />
                <button on:click={() => addO(s.id, q.id)}>Add Option</button>
                <ul>
                  {#each q.options as o}
                    <li>{o.text} (weight: {o.weight}) <button on:click={() => removeO(s.id, q.id, o.id)}>Delete</button></li>
                  {/each}
                </ul>
              </div>
            </li>
          {/each}
        </ul>
      </div>
    </li>
  {/each}
</ul>
