/**
 * English copy is the source of truth for UI chrome keys. Values must stay
 * byte-identical to the text the game shipped with, so existing e2e
 * assertions keep passing when the locale is English.
 */
export const en = {
  'app.title': 'Candidate Rush — The Job-Hunt Arcade',
  'app.stageLabel': 'Candidate Rush game',
  'app.canvasLabel':
    'Candidate Rush game canvas. Use Space or Up to double jump, Down to slide, Left and Right to steer, digits 1 to 4 to answer recruitment challenges, and Escape to pause or decline a challenge.',

  // ── Title cabinet ──────────────────────────────────────────────────────
  'title.edition': 'THE JOB-HUNT ARCADE',
  'title.insertCoin': 'INSERT COIN · PRESS ENTER',
  'title.billboardLabel': 'Job advertisement',
  'title.billboardPhone': 'CALL 1-800-UNPAID',
  'title.erasLabel': 'Eras: {eras}',
  'title.switchEra': 'Switch to era {era}',
  'title.applyNow': 'APPLY NOW',
  'title.playerRecord': 'PLAYER RECORD',
  'title.howToPlay': 'HOW TO PLAY',
  'title.credit': 'UNDERSTAFFED SOFTWARE · EST. 1998',
  'title.helpTitle': 'HOW TO PLAY',
  'title.helpClose': 'CLOSE',
  'title.helpJump': 'Jump. Twice, if the market allows.',
  'title.helpSteer': 'Steer through the recruitment hazards.',
  'title.helpSlide': 'Slide under the paperwork.',
  'title.helpAnswer': 'Answer interview challenges.',
  'title.helpPause': 'Pause, or decline a challenge.',
  'title.helpNote': 'Collect hard and soft skills. The offer bar moves after you run.',
  'title.language': 'Language',

  // ── Application form ──────────────────────────────────────────────────
  'apply.back': 'TITLE',
  'apply.kicker': 'FORM CS-2026 · ONE APPLICANT',
  'apply.heading': 'APPLICATION FORM',
  'apply.market': 'MARKET',
  'apply.status': 'The final decision is still the market’s. The bar moves every run.',  'apply.submit': 'SUBMIT APPLICATION',
  'apply.file': 'APPLICANT FILE',
  'apply.runner': 'RUNNER 01',
  'apply.starterKit': 'STARTER KIT · HARD AND SOFT SKILLS',
  'apply.marketConditions': 'MARKET CONDITIONS',
  'apply.nextRank': 'Next rank: {rank}, {pct}%',
  'apply.highestRank': 'Highest rank reached',
  'apply.next': 'Next: {rank} · {pct}%',
  'apply.nothingLeft': 'Nothing left to prove. Still no offer.',
  'apply.disclaimer': 'NO BUILD CHECKS · NO GUARANTEED OFFER',

  // ── Market conditions ─────────────────────────────────────────────────
  'difficulty.casual.name': 'Casual',
  'difficulty.casual.description': 'Slower pace, more breathing room and extra power-ups.',
  'difficulty.realistic.name': 'Realistic',
  'difficulty.realistic.description': 'The current market, allegedly.',
  'difficulty.capitalism.name': 'Capitalism',
  'difficulty.capitalism.description':
    'Faster pace, tighter obstacle spacing and more absurd industry events.',
  'difficulty.ai-apocalypse.name': 'AI Apocalypse',
  'difficulty.ai-apocalypse.description':
    'More automation hazards and more irrational interview challenges.',

  // ── HUD ───────────────────────────────────────────────────────────────
  'hud.journey': 'Recruitment journey',
  'hud.stepFiled': 'CV FILED',
  'hud.stepScreening': 'SCREENING',
  'hud.stepInterviews': 'INTERVIEWS',
  'hud.stepVerdict': 'VERDICT',
  'hud.progressLabel': 'Progress through the recruitment journey',
  'hud.score': 'ARCADE SCORE',
  'hud.fragments': 'FRAGMENTS',
  'hud.pause': 'Pause game',
  'hud.level': 'LEVEL {current} / {total}',
  'hud.roleContext': 'ROLE CONTEXT · {role}',
  'hud.milestone': 'MILESTONE',

  // ── Event dialog ──────────────────────────────────────────────────────
  'dialog.continue': 'Continue',
  'dialog.penalty': '-{points} points',
  'dialog.noLoss': 'No points left to lose.',

  // ── Pause plate ───────────────────────────────────────────────────────
  'pause.stamp': 'PAUSE',
  'pause.title': 'Take a breather',
  'pause.copy': 'The job market will wait. It has nothing else to do.',
  'pause.resume': 'Resume',
  'pause.journal': 'Knowledge journal',
  'pause.controls': 'Controls',
  'pause.touchMode': 'Touch controls: {mode}',
  'pause.touchModeLabel': 'Touch controls mode',
  'pause.restart': 'Restart run',
  'pause.home': 'Home screen',
  'pause.jump': 'Jump twice',
  'pause.steer': 'Steer',
  'pause.slide': 'Slide',
  'pause.answerRecruiter': 'Answer recruiter',
  'pause.touchPad': 'On-screen pad, or change it above',
  'pause.footnote': 'The application is still open. Probably.',

  // ── Touch controls ────────────────────────────────────────────────────
  'touch.auto': 'Auto',
  'touch.on': 'On',
  'touch.off': 'Off',
  'touch.padLabel': 'On-screen game controls',
  'touch.moveLeft': 'Move left',
  'touch.moveRight': 'Move right',
  'touch.slide': 'Slide',
  'touch.jump': 'Jump',
  'touch.slideGlyph': 'SLIDE',
  'touch.jumpGlyph': 'JUMP',

  // ── Level transition ──────────────────────────────────────────────────
  'transition.scoreSoFar': 'Score so far:',
  'transition.hint': 'Press {space} or {enter} when you are ready',
  'transition.continue': 'Continue',
  'transition.survived': '{era} survived.',
  'transition.nextUp': 'Next up: {era}',

  // ── Vacancy briefing ─────────────────────────────────────────────────
  'vacancy.note': 'Same developer, same dossier. The posting changes; the market does not.',
  'vacancy.start': 'Start running',
  'vacancy.oneRequirement': 'One small requirement: “{requirement}”',

  // ── Interview challenge ──────────────────────────────────────────────
  'challenge.heading': 'A question with consequences',
  'challenge.note': 'No technically right answer. There may be consequences.',
  'challenge.decline': 'Decline to answer',
  'challenge.continue': 'Continue',
  'challenge.pointsPositive': '+{points} points',
  'challenge.pointsNegative': '{points} points',
  'challenge.pointsNone': 'No points',

  // ── Knowledge journal ────────────────────────────────────────────────
  'journal.title': 'Knowledge journal',
  'journal.subtitle': 'A slower look at what you picked up.',
  'journal.back': 'Back',
  'journal.itemCount': '{items} collected · definitions can wait until you do.',
  'journal.related': 'Related',
  'journal.readMore': 'Read more ↗',
  'journal.empty': 'No knowledge collected this run. The job market learned nothing, either.',
  'journal.noFragments': 'No fragments collected from this one. Yet.',
  'journal.collected': 'Collected',
  'journal.fragmentOnly': 'Fragment only',
  'journal.fragmentCount': '{fragments}',

  'category.language': 'Language',
  'category.framework': 'Framework',
  'category.database': 'Database',
  'category.cloud': 'Cloud',
  'category.tool': 'Tool',
  'category.concept': 'Concept',
  'category.skill': 'Soft skill',
  'category.architecture': 'Architecture',
  'category.infrastructure': 'Infrastructure',
  'category.ai': 'AI',
  'category.buzzword': 'Buzzword',

  // ── Player record ────────────────────────────────────────────────────
  'profile.title': 'Player record',
  'profile.share': 'Share dossier',
  'profile.back': 'Back',
  'profile.subtitle': '{rank} · {difficulty} · {rejections} in a row',
  'profile.statRank': 'Dossier rank',
  'profile.statTechnologies': 'Technologies',
  'profile.statFragments': 'Fragments',
  'profile.statCombinations': 'Combinations',
  'profile.statChallenges': 'Challenges',
  'profile.statAchievements': 'Achievements',
  'profile.lifetime':
    'The market never saved your score. It kept what you learned. Next title: {next}.',
  'profile.nothingLeft': 'nothing left to prove',
  'profile.achievements': 'Achievements',
  'profile.unlockedCount': '{count} unlocked',
  'profile.unlocked': 'UNLOCKED',
  'profile.locked': 'LOCKED',
  'profile.knowledgeJournal': 'Knowledge journal',
  'profile.discovered': 'Discovered across all runs',
  'profile.journalHeading': 'Journal · {technologies} · {fragments}',
  'profile.combinations': 'Combinations · {count}',
  'profile.interviews': 'Interviews · {count}',
  'profile.emptyCombinations': 'Collect related fragments to unlock combinations.',
  'profile.emptyInterviews': 'Interview conversations will be recorded here.',

  // ── Results ledger ───────────────────────────────────────────────────
  'results.provisional': 'Provisional',
  'results.subProvisional': 'The 2026 bar was drawn after you finished. 2030 has not reviewed you yet.',
  'results.subFinal': 'The bar was drawn after you finished. Nothing personal.',
  'results.howHappened': 'HOW THIS HAPPENED',
  'results.reason': 'THE REASON',
  'results.achievementUnlocked': 'Achievement unlocked: {names}',
  'results.combinationsUnlocked': 'Combinations unlocked',
  'results.technicalPoints': 'Technical points',
  'results.knowledgeCollected': 'Knowledge collected',
  'results.knowledgeSub':
    '{technologies} · {fragments}. Definitions live here, not in the running lane.',
  'results.conditions': '{career} · {difficulty} conditions',
  'results.offer': 'Offer',
  'results.rejected': 'Rejected',
  'results.stampOffer': 'OFFER',
  'results.stampRejected': 'REJECTED',
  'results.arcadeScore': 'ARCADE SCORE',
  'results.possible': '/ {max} possible',
  'results.marketVerdict': 'Market verdict',
  'results.requiredBar': 'Required bar',
  'results.marketMoved': '(market moved {variance})',
  'results.barCleared': 'Bar cleared',
  'results.absurdityIndex': 'Absurdity index',
  'results.frankenstack': 'Frankenstack',
  'results.dossier': 'Dossier',
  'results.dossierValue': '{rank} · {rejections}',
  'results.runReceipt': 'Run receipt',
  'results.scoreLedger': 'Score ledger',
  'results.nothingCollected': 'Nothing collected. Bold strategy.',
  'results.continue2030': 'Continue to 2030',
  'results.takeResult': 'Take this result',
  'results.runAgain': 'Run again',
  'results.openJournal': 'Open journal',
  'results.profileJournal': 'Profile & journal',
  'results.shareReceipt': 'Share receipt',
  'results.home': 'Home',

  // ── Score categories ────────────────────────────────────────────────
  'score.technology': 'Technologies collected',
  'score.fragment': 'Knowledge fragments',
  'score.milestone': 'Milestones reached',
  'score.specialBonus': 'Special bonuses (all fragments of a tech)',
  'score.combinationBonus': 'Knowledge combinations',
  'score.challengeBonus': 'Recruitment challenges',
  'score.penalty': 'Setbacks (layoffs, freezes, ghosting, stumbles)',

  // ── Shared receipt ──────────────────────────────────────────────────
  'receipt.kicker': 'FORWARDED BY THE JOB MARKET',
  'receipt.runYourOwn': 'Run your own',
  'receipt.copyText': 'Copy text',
  'receipt.copied': 'Copied',
  'receipt.copyFailed': 'Copy failed',
  'receipt.scoreBar': 'Score / bar',
  'receipt.marketMoved': 'Market moved',
  'receipt.absurdityIndex': 'Absurdity index',
  'receipt.dossier': 'Dossier',
  'receipt.collected': 'Collected',
  'receipt.streak': 'Streak',
  'receipt.copyScore': 'Score {score} / bar {threshold} (market moved {move}).',
  'receipt.copyCollection':
    '{technologies} · {fragments} · absurdity {absurdity}%.',
  'receipt.copyStreak': '{rejections} in a row. {verdict}',
  'receipt.copyVerdictOffer': 'They actually hired someone.',
  'receipt.copyVerdictReject': 'Still no offer. Naturally.',

  // ── Toasts ──────────────────────────────────────────────────────────
  'toast.activated': '{name} activated',
  'toast.milestone': 'Milestone: {label}',
  'toast.referralUsed': 'Referral used',
  'toast.referralText': 'A contact got you past this obstacle. Networking works, apparently.',
  'toast.unlocked': '{name} unlocked',
  'toast.specialBonus': 'Special bonus — {name} mastered',
  'toast.completeSet': 'Complete fragment set',
  'toast.seniorityHit': 'Seniority absorbed the hit',
  'toast.seniorityText': 'The collision was handled by someone more junior.',
  'toast.stumble': 'Stumble',
  'toast.stumbleText': 'You clipped an obstacle. Slowed while you recover.',
  'toast.collected': '{name} collected',

  // ── Power-ups ───────────────────────────────────────────────────────
  'powerup.coffee': 'Coffee',
  'powerup.seniority': 'Seniority',
  'powerup.referral': 'Referral',

  // ── Plurals ─────────────────────────────────────────────────────────
  // English only selects one/other; few/many exist so the UA dictionary
  // can type-check against the same key union.
  'plural.rejections.one': '{n} rejection',
  'plural.rejections.few': '{n} rejections',
  'plural.rejections.many': '{n} rejections',
  'plural.rejections.other': '{n} rejections',
  'plural.fragments.one': '{n} fragment',
  'plural.fragments.few': '{n} fragments',
  'plural.fragments.many': '{n} fragments',
  'plural.fragments.other': '{n} fragments',
  'plural.technologies.one': '{n} technology',
  'plural.technologies.few': '{n} technologies',
  'plural.technologies.many': '{n} technologies',
  'plural.technologies.other': '{n} technologies',
  'plural.items.one': '{n} item',
  'plural.items.few': '{n} items',
  'plural.items.many': '{n} items',
  'plural.items.other': '{n} items',
} as const;

export type MessageKey = keyof typeof en;
export type PluralBase =
  | 'plural.rejections'
  | 'plural.fragments'
  | 'plural.technologies'
  | 'plural.items';
