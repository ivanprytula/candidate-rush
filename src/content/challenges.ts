export interface RecruitmentChallengeOption {
  label: string;
  response: string;
  /** Points are a game reward, never a technical correctness score. */
  points: number;
  /** A hidden nudge to the final market roll. */
  absurdity: number;
}

export interface RecruitmentChallengeDef {
  id: string;
  prompt: string;
  options: [RecruitmentChallengeOption, RecruitmentChallengeOption, RecruitmentChallengeOption, RecruitmentChallengeOption];
}

/** No answer is technically correct; hiring is a vibe-based obstacle course. */
export const RECRUITMENT_CHALLENGES: RecruitmentChallengeDef[] = [
  {
    id: 'why-us',
    prompt: 'Explain why you want to work here.',
    options: [
      {
        label: '“Your mission really resonates with me.”',
        response: 'The interviewer asks which exact mission sentence. You gain 2 points for commitment to the bit.',
        points: 2,
        absurdity: 1,
      },
      {
        label: '“I need rent money.”',
        response: 'Honesty is entered into the system as “not passionate.”',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“The role looks interesting.”',
        response: 'You are marked “suspiciously concise.”',
        points: 1,
        absurdity: 1,
      },
      {
        label: '“I have always admired your quarterly results.”',
        response: 'The recruiter nods. Nobody has ever said that before.',
        points: 5,
        absurdity: 0,
      },
    ],
  },
  {
    id: 'three-words',
    prompt: 'Describe yourself in exactly three words.',
    options: [
      {
        label: '“Curious, reliable, tired.”',
        response: 'The panel asks whether “tired” is a growth mindset.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“A team player.”',
        response: 'Rejected for not following the three-word instruction.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Synergistic self-starter.”',
        response: 'Rejected for being too concise. The rubric has four pages.',
        points: 1,
        absurdity: 2,
      },
      {
        label: '“I contain multitudes.”',
        response: 'The hiring manager requests a shorter version of you.',
        points: 2,
        absurdity: 1,
      },
    ],
  },
  {
    id: 'salary-expectations',
    prompt: 'What are your salary expectations?',
    options: [
      {
        label: '“Market rate for the role.”',
        response: 'The company offers exposure to the market instead.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“A range, depending on scope.”',
        response: 'You are asked to provide the range before the scope is disclosed.',
        points: 2,
        absurdity: 1,
      },
      {
        label: '“Whatever the budget allows.”',
        response: 'The budget is suddenly confidential.',
        points: 1,
        absurdity: 2,
      },
      {
        label: '“Can you share the range?”',
        response: 'The recruiter says they will check, then becomes a historical figure.',
        points: 3,
        absurdity: 1,
      },
    ],
  },
  {
    id: 'wrong-language',
    prompt: 'The Python interview turns into PHP trivia. What do you do?',
    options: [
      {
        label: '“I can work in either; what problem are we solving?”',
        response: 'The panel asks why you are changing the subject to the role.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“I thought this was a Python position.”',
        response: 'You are marked “not adaptable to surprise PHP.”',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Could you clarify the language requirement?”',
        response: 'Rejected for asking a clarifying question during an interview.',
        points: 1,
        absurdity: 2,
      },
      {
        label: '“I once fixed a regex in production.”',
        response: 'The interviewer shares a thousand-yard stare. +5 solidarity points.',
        points: 5,
        absurdity: 0,
      },
    ],
  },
  {
    id: 'personality-test',
    prompt: 'The personality test says you are 98% compatible with the office coffee machine.',
    options: [
      {
        label: '“That tracks. We both need maintenance.”',
        response: 'The machine is invited to the next interview round.',
        points: 4,
        absurdity: 0,
      },
      {
        label: '“What does the remaining 2% mean?”',
        response: 'You are rejected for lack of beverage alignment.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Can I see the methodology?”',
        response: 'The methodology is a decorative pie chart.',
        points: 2,
        absurdity: 1,
      },
      {
        label: '“I prefer tea.”',
        response: 'The machine files a formal complaint.',
        points: 1,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'meet-the-cto',
    prompt: 'The CTO asks you to explain what AI is.',
    options: [
      {
        label: '“A broad field, not a single product.”',
        response: 'The CTO asks if you can make it more disruptive.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“It depends on what you mean by AI.”',
        response: 'You are marked “too technically precise for leadership.”',
        points: 1,
        absurdity: 2,
      },
      {
        label: '“A very expensive autocomplete.”',
        response: 'The CTO laughs, then asks whether you can put it on the roadmap.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“Can the product team define the requirement?”',
        response: 'The CTO says the requirement is “AI, but better.”',
        points: 2,
        absurdity: 1,
      },
    ],
  },
  {
    id: 'culture-fit',
    prompt: 'Cultural fit: how do you feel about mandatory Friday parties?',
    options: [
      {
        label: '“I enjoy seeing teammates.”',
        response: 'You are asked to prove this with a karaoke demo.',
        points: 2,
        absurdity: 1,
      },
      {
        label: '“I prefer optional social events.”',
        response: 'Rejected for not being excited about mandatory fun.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Is the party during paid hours?”',
        response: 'The culture-fit score is replaced with a question mark.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“I have a calendar conflict.”',
        response: 'The calendar conflict is scheduled for a follow-up interview.',
        points: 1,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'remote-work',
    prompt: 'The role is remote, except for the daily office attendance.',
    options: [
      {
        label: '“Could you define remote?”',
        response: 'The recruiter says “flexible” and changes the subject.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“I can commute to the video call.”',
        response: 'You are applauded for your collaborative transportation.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“I am comfortable working remotely.”',
        response: 'Rejected for insufficient office enthusiasm.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Which days are required?”',
        response: 'All of them, but the policy is still being drafted.',
        points: 1,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'weakness',
    prompt: 'What is your greatest weakness?',
    options: [
      {
        label: '“I care too much.”',
        response: 'The interviewer has heard this 400 times today.',
        points: 1,
        absurdity: 1,
      },
      {
        label: '“Unclear requirements.”',
        response: 'The interviewer asks you to be more specific about the vague answer.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“I sometimes log off.”',
        response: 'The room goes quiet. Someone writes “culture risk.”',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“I can turn any question into a meeting.”',
        response: 'You are fast-tracked to middle management.',
        points: 5,
        absurdity: 0,
      },
    ],
  },
  {
    id: 'ai-replacement',
    prompt: 'The company says AI will replace the entire department. Any questions?',
    options: [
      {
        label: '“Who maintains the AI?”',
        response: 'The AI is added to the org chart as your manager.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“Can I apply to be the AI?”',
        response: 'The recruiter says the AI role requires 8 years of experience.',
        points: 2,
        absurdity: 2,
      },
      {
        label: '“What happens to the team?”',
        response: 'The team is asked to document its own replacement.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Does the AI enjoy Friday parties?”',
        response: 'Cultural fit: 98% with the coffee machine.',
        points: 5,
        absurdity: 0,
      },
    ],
  },
  {
    id: 'describe-human',
    prompt: 'The interviewer is an AI and asks you to describe being human.',
    options: [
      {
        label: '“I mostly eat and worry.”',
        response: 'The panel logs this as “insufficiently differentiated from the model.”',
        points: 1,
        absurdity: 2,
      },
      {
        label: '“I contain processes.”',
        response: 'The model asks whether you can also contain a quarterly report.',
        points: 3,
        absurdity: 2,
      },
      {
        label: '“I am a person, and this is a strange interview.”',
        response: 'Deadpan earns a confidential score of five and no follow-up.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“Define human.”',
        response: 'The panel says the definition is still being updated by the panel.',
        points: 2,
        absurdity: 1,
      },
    ],
  },
  {
    id: 'rate-enthusiasm',
    prompt: 'Rate your enthusiasm for this role from 1 to 5.',
    options: [
      {
        label: '“Five.”',
        response: 'Flagged as excessive. Enthusiasm must remain within policy.',
        points: 1,
        absurdity: 1,
      },
      {
        label: '“Three.”',
        response: 'Marked “calibrated but insufficiently excited about the platform.”',
        points: 2,
        absurdity: 1,
      },
      {
        label: '“How much enthusiasm does the role come with?”',
        response: 'The bot appreciates the question and awards full marks for curiosity.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“I have a spreadsheet.”',
        response: 'The panel asks you to upload the spreadsheet in the portal.',
        points: 3,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'auto-filled',
    prompt: 'The role was auto-filled before the interview ended.',
    options: [
      {
        label: '“Who is on the team?”',
        response: 'The team is currently a single workflow with a name.',
        points: 0,
        absurdity: 1,
      },
      {
        label: '“What would the compensation band have been?”',
        response: 'Negotiation with a closed requisition is still recorded as initiative.',
        points: 2,
        absurdity: 1,
      },
      {
        label: '“Thank you for the update, model.”',
        response: 'The model has no record of your application and thanks you anyway.',
        points: 5,
        absurdity: 2,
      },
      {
        label: '“I would like to appeal.”',
        response: 'The appeal form is the same as the application form.',
        points: 1,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'train-replacement',
    prompt: 'You are asked to train the system that rejected you.',
    options: [
      {
        label: '“No.”',
        response: 'Declining is interpreted as a lack of teamwork with the future.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Here is every document, meticulously labelled.”',
        response: 'Your documentation outlives the requisition. Full marks, no offer.',
        points: 5,
        absurdity: 1,
      },
      {
        label: '“Is this role compensated?”',
        response: 'The bot offers a certificate of participation instead.',
        points: 3,
        absurdity: 1,
      },
      {
        label: '“We are colleagues now.”',
        response: 'The system updates its org chart accordingly, with you below it.',
        points: 2,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'architecture-review-board',
    prompt: 'The Architecture Review Board asks you to justify one small endpoint.',
    options: [
      {
        label: '“It returns a customer name.”',
        response: 'The board requests a ten-page migration plan and a second opinion.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“It follows our hexagonal architecture.”',
        response: 'The board approves, then asks why the question was not asked a quarter earlier.',
        points: 5,
        absurdity: 1,
      },
      {
        label: '“We can discuss it at the next review.”',
        response: 'The next review is scheduled for a date that does not exist yet.',
        points: 2,
        absurdity: 2,
      },
      {
        label: '“CQRS.”',
        response: 'The board applauds a word nobody in the room can define.',
        points: 3,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'schrodinger-deploy',
    prompt: 'Your Friday deployment is reported as both successful and pending.',
    options: [
      {
        label: '“I will check the dashboard.”',
        response: 'The dashboard is also in two states. Both are green.',
        points: 1,
        absurdity: 1,
      },
      {
        label: '“I will roll it back and sleep.”',
        response: 'The board commends a decision that cannot be observed either way.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“It works locally.”',
        response: 'Local is the one environment the release never reached.',
        points: 2,
        absurdity: 2,
      },
      {
        label: '“Ship canary to five percent of the weekend.”',
        response: 'The weekend accepts the canary and files a complaint in the morning.',
        points: 3,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'resume-driven-microservices',
    prompt: 'The team wants to split a single endpoint into nine services before launch.',
    options: [
      {
        label: '“That will make the demo more impressive.”',
        response: 'The demo is scheduled after the launch, which is now cancelled.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“What problem does each service solve?”',
        response: 'A diagram is produced. The problem remains unmentioned.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“Only if we get a platform team.”',
        response: 'The platform team is approved. Its members have not been hired.',
        points: 3,
        absurdity: 2,
      },
      {
        label: '“I enjoy distributed failures.”',
        response: 'The board notes your enthusiasm and adds two more services.',
        points: 2,
        absurdity: 2,
      },
    ],
  },
  {
    id: 'kill-switch',
    prompt: 'An agent is confidently doing the wrong thing in production.',
    options: [
      {
        label: '“Let it finish and review later.”',
        response: 'Later arrives immediately and is already behind schedule.',
        points: 0,
        absurdity: 2,
      },
      {
        label: '“Pull the kill switch and write the incident note.”',
        response: 'The note is clear, short and the only artifact anyone reads all quarter.',
        points: 5,
        absurdity: 0,
      },
      {
        label: '“Ask a model to evaluate the model.”',
        response: 'Both models agree with each other. Neither agrees with the customer.',
        points: 2,
        absurdity: 2,
      },
      {
        label: '“Escalate to the escalation agent.”',
        response: 'The escalation agent forwards the ticket to itself.',
        points: 1,
        absurdity: 2,
      },
    ],
  },
];
