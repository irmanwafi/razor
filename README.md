
# Irman Wafi Assessment Coding Razor

## Project Overview
This is an in-memory Rating Service built with Express (backend) and Svelte (frontend). Admins can create surveys, add questions and options (with weights), and users can answer surveys. Ratings are calculated as the average weight of answers.

## Features
- Create, update, and delete surveys
- Add, update, and delete questions in a survey
- Add options to each question (each option has a numeric weight)
- Users answer surveys by selecting options for each question
- Survey rating = average of submitted answer weights
- Overall rating = average of all survey ratings
- All data is stored in memory (no database needed)

## How To Run Locally
1. **Start the backend**
	 - Go to the `razor/backend` folder
	 - Run:
		 ```bash
		 npm install
		 node index.js
		 ```
	 - The backend runs on `http://localhost:3001`
2. **Start the frontend**
	 - Go to the main project folder (where Svelte's `package.json` is)
	 - Run:
		 ```bash
		 pnpm install
		 pnpm dev
		 ```
	 - Open your browser to the local frontend URL (usually `http://localhost:5173`)

## Demo Walkthrough
1. Click **Add Demo Survey** at the top of the page to instantly create a sample survey with multiple questions and options.
2. In the Survey Admin section, view the demo survey and its questions/options.
3. In the Answer Survey section, select answers for each question and click **Submit Answers**.
4. See the survey rating and overall rating update in colored boxes below.
5. Try adding your own surveys, questions, and options, or delete any item to test admin features.
6. To reset everything, click **Clear All** and restart the backend server.

## Example Demo Data
- Survey: **Customer Satisfaction**
- Questions:
	- How satisfied are you? (Options: Very Satisfied (5), Satisfied (4), Neutral (3), Unsatisfied (2), Very Unsatisfied (1))
	- How likely are you to recommend us? (Options: Definitely (5), Probably (4), Not Sure (3), Probably Not (2), Never (1))
	- How was the service speed? (Options: Very Fast (5), Fast (4), Average (3), Slow (2), Very Slow (1))
	- How friendly was the staff? (Options: Extremely Friendly (5), Friendly (4), Neutral (3), Unfriendly (2), Rude (1))

## How Ratings Are Calculated
- **Survey rating:** The average of the weights of all options selected in submitted answers for that survey.
- **Overall rating:** The average of all survey ratings (ignoring surveys with no answers).

## Assessment Statement
> Design and implement an in-memory Rating Service. Using this rating service administrator should be able to create a new survey. Inside this survey, the admin should be able to add, update and delete questions. A question can have multiple options, where options have weights assigned. The average of answers’ weight is the rating of the survey, an average of all ratings is the overall survey rating.

## Simple Explanation
- Admin creates surveys and questions, adds options with weights.
- Users answer surveys by picking options.
- Survey rating = average of selected option weights.
- Overall rating = average of all survey ratings.
- Everything is stored in memory, so it's fast and simple.

## File Structure
- `razor/backend/index.js` — Express backend, all logic and endpoints
- `razor/src/routes/+page.svelte` — Svelte frontend, all UI and logic
- `razor/src/lib/api.ts` — (optional) API helper functions

---
If you have any questions or need to reset the data, just restart the backend server.
