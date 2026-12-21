import type { AttractAd, LevelConfig } from '../levels/Level';
import type { RecruitmentChallengeDef } from '../content/challenges';
import { getLocale, t, type MessageKey } from './index';

/**
 * Ukrainian copy for content that stays canonical English in `src/content`.
 * Tables are keyed by the ids the content already has, so mechanics, saves and
 * existing English tests never see a translation object. Missing entries fall
 * back to the English source string.
 */

export interface LevelCopy {
  title: string;
  eraLabel: string;
  attractAd: AttractAd;
}

export const UK_LEVELS: Record<string, LevelCopy> = {
  '1998': {
    title: 'Простіші часи',
    eraLabel: '1998 — простіші часи',
    attractAd: {
      kicker: 'ШУКАЄМО',
      line: 'ВЕБМАЙСТЕР',
      fine: 'HTML 4.0, Perl і офісний принтер.',
    },
  },
  '2010': {
    title: 'Цифровий рекрутинг',
    eraLabel: '2010 — цифровий рекрутинг',
    attractAd: {
      kicker: 'СИНЕРГІЯ',
      line: 'СОЦІАЛЬНО-МОБІЛЬНА ХМАРА',
      fine: 'Використовуй парадигми. Тенісний стіл включено.',
    },
  },
  '2026': {
    title: 'Безкінечні співбесіди',
    eraLabel: '2026 — безкінечні співбесіди',
    attractAd: {
      kicker: 'ШУКАЄМО',
      line: 'ПОЧАТКІВЕЦЬ · 10 РОКІВ ДОСВІДУ',
      fine: 'Конкурентна зарплата. Конкуренція не включена.',
    },
  },
  '2030': {
    title: 'Лише верифіковані люди',
    eraLabel: '2030 — лише верифіковані люди',
    attractAd: {
      kicker: 'ШУКАЄМО',
      line: 'ТРЕНЕР AI · ЛЮДСЬКИЙ БЕКАП',
      fine: 'Мусиш скласти тест, який проводить посада, яку ти замінюєш.',
    },
  },
};

/** Company names stay as Latin brand marks. */
export const UK_SENIORITY: Record<string, string> = {
  'Mid-level': 'Мідл',
  Senior: 'Сеньйор',
};

export const UK_VACANCY_REQUIREMENTS: Record<string, string> = {
  'ai-product': 'П’ять років досвіду з інструментом, що вийшов торік.',
  platform: 'Маєш самотужки й без дискомфорту володіти всією інфраструктурою.',
  fullstack: 'Самостійний самозапускач, який процвітає в надзвичайно згуртованій команді з однієї людини.',
  backend: 'Маєш випустити продакшн-софт ще до першого стажування.',
};

export const UK_ACHIEVEMENTS: Record<string, { name: string; description: string }> = {
  overqualified: {
    name: 'Надкваліфікований',
    description: 'Відкрий 30 технологій за всі забіги. Рекрутер усе ще не переконаний.',
  },
  'ai-survivor': {
    name: 'Той, хто вижив після AI',
    description: 'Дійди до фінального вердикту забігу з неушкодженим статусом людини.',
  },
  'verified-human': {
    name: 'Верифікована людина',
    description: 'Обери необов’язковий етап 2030 і витримай верифікаційні кабінки.',
  },
  'professional-collector': {
    name: 'Професійний колекціонер',
    description: 'Відкрий 100 фрагментів знань. Тепер можна закрити 87 відкритих вкладок.',
  },
  unicorn: {
    name: 'Єдиноріг',
    description: 'Збери предмети з восьми різних категорій за один забіг.',
  },
  'rejected-again': {
    name: 'Знову відмова',
    description: 'Отримай п’ять відмов поспіль. Принаймні процес послідовний.',
  },
  'perfect-candidate': {
    name: 'Ідеальний кандидат',
    description: 'Набери 100 технічних очок і все одно отримай відмову.',
  },
};

export interface ChallengeCopy {
  prompt: string;
  options: { label: string; response: string }[];
}

export const UK_CHALLENGES: Record<string, ChallengeCopy> = {
  'why-us': {
    prompt: 'Поясни, чому ти хочеш працювати саме тут.',
    options: [
      {
        label: '“Ваша місія справді відгукується мені.”',
        response: 'Інтерв’юер питає, яке саме речення місії. Отримуєш 2 очки за відданість жарту.',
      },
      {
        label: '“Мені потрібні гроші на оренду.”',
        response: 'Чесність вносять у систему як “без пристрасті”.',
      },
      {
        label: '“Посада виглядає цікаво.”',
        response: 'Тебе позначають як “підозріло лаконічного”.',
      },
      {
        label: '“Я завжди захоплювався вашими квартальними результатами.”',
        response: 'Рекрутер киває. Ніхто раніше такого не казав.',
      },
    ],
  },
  'three-words': {
    prompt: 'Опиши себе рівно трьома словами.',
    options: [
      {
        label: '“Цікавий, надійний, втомлений.”',
        response: 'Комісія питає, чи “втомлений” — це настанова на зростання.',
      },
      {
        label: '“Командний гравець.”',
        response: 'Відмова за недотримання інструкції про три слова.',
      },
      {
        label: '“Синергійний самозапускач.”',
        response: 'Відмова за надмірну лаконічність. Рубрика має чотири сторінки.',
      },
      {
        label: '“Я вміщаю безліч.”',
        response: 'Найманий менеджер просить коротшу версію тебе.',
      },
    ],
  },
  'salary-expectations': {
    prompt: 'Які твої очікування щодо зарплати?',
    options: [
      {
        label: '“Ринкова ставка для цієї посади.”',
        response: 'Компанія натомість пропонує досвід взаємодії з ринком.',
      },
      {
        label: '“Діапазон, залежно від обсягу.”',
        response: 'Тебе просять назвати діапазон до того, як розкриють обсяг.',
      },
      {
        label: '“Скільки дозволить бюджет.”',
        response: 'Бюджет раптом стає конфіденційним.',
      },
      {
        label: '“Можете назвати діапазон?”',
        response: 'Рекрутер каже, що перевірить, і стає історичною постаттю.',
      },
    ],
  },
  'wrong-language': {
    prompt: 'Співбесіда з Python перетворюється на вікторину з PHP. Що робиш?',
    options: [
      {
        label: '“Можу працювати з обома; яку проблему вирішуємо?”',
        response: 'Комісія питає, чому ти змінюєш тему на користь посади.',
      },
      {
        label: '“Я думав, це посада з Python.”',
        response: 'Тебе позначають як “не адаптується до раптового PHP”.',
      },
      {
        label: '“Можете уточнити вимогу щодо мови?”',
        response: 'Відмова за уточнювальне запитання під час співбесіди.',
      },
      {
        label: '“Я колись полагодив регулярку в продакшені.”',
        response: 'Інтерв’юер дивиться в далечінь. +5 очок солідарності.',
      },
    ],
  },
  'personality-test': {
    prompt: 'Тест особистості каже, що ти на 98% сумісний з офісною кавомашиною.',
    options: [
      {
        label: '“Логічно. Нам обом потрібне обслуговування.”',
        response: 'Машину запрошують на наступний тур співбесіди.',
      },
      {
        label: '“Що означають решта 2%?”',
        response: 'Відмова за брак узгодженості з напоями.',
      },
      {
        label: '“Можна побачити методологію?”',
        response: 'Методологія — це декоративна кругова діаграма.',
      },
      {
        label: '“Я віддаю перевагу чаю.”',
        response: 'Машина подає офіційну скаргу.',
      },
    ],
  },
  'meet-the-cto': {
    prompt: 'CTO просить тебе пояснити, що таке AI.',
    options: [
      {
        label: '“Широка галузь, а не один продукт.”',
        response: 'CTO питає, чи можна зробити це більш проривним.',
      },
      {
        label: '“Залежить від того, що ви маєте на увазі під AI.”',
        response: 'Тебе позначають як “занадто технічно точного для керівництва”.',
      },
      {
        label: '“Дуже дорогий автодоповнювач.”',
        response: 'CTO сміється, а потім питає, чи можна додати це в роадмап.',
      },
      {
        label: '“Продуктова команда може визначити вимогу?”',
        response: 'CTO каже, що вимога така: “AI, але краще”.',
      },
    ],
  },
  'culture-fit': {
    prompt: 'Культурна відповідність: як ти ставишся до обов’язкових п’ятничних вечірок?',
    options: [
      {
        label: '“Мені подобається бачити колег.”',
        response: 'Тебе просять довести це демо-виступом караоке.',
      },
      {
        label: '“Я віддаю перевагу необов’язковим заходам.”',
        response: 'Відмова за брак ентузіазму щодо обов’язкових розваг.',
      },
      {
        label: '“Вечірка в оплачуваний час?”',
        response: 'Оцінку культурної відповідності замінюють знаком питання.',
      },
      {
        label: '“У мене конфлікт у календарі.”',
        response: 'Конфлікт у календарі призначають на додаткову співбесіду.',
      },
    ],
  },
  'remote-work': {
    prompt: 'Посада віддалена, крім щоденної присутності в офісі.',
    options: [
      {
        label: '“Можете визначити «віддалено»?”',
        response: 'Рекрутер каже “гнучко” і змінює тему.',
      },
      {
        label: '“Я можу доїхати до відеодзвінка.”',
        response: 'Тобі аплодують за колаборативне переміщення.',
      },
      {
        label: '“Мені комфортно працювати віддалено.”',
        response: 'Відмова за недостатній офісний ентузіазм.',
      },
      {
        label: '“Які дні обов’язкові?”',
        response: 'Усі, але політику ще пишуть.',
      },
    ],
  },
  weakness: {
    prompt: 'Яка твоя найбільша слабкість?',
    options: [
      {
        label: '“Я занадто переймаюся.”',
        response: 'Інтерв’юер чув це 400 разів за сьогодні.',
      },
      {
        label: '“Нечіткі вимоги.”',
        response: 'Інтерв’юер просить конкретизувати неконкретну відповідь.',
      },
      {
        label: '“Іноді я виходжу з системи.”',
        response: 'У кімнаті тихо. Хтось пише “культурний ризик”.',
      },
      {
        label: '“Я можу перетворити будь-яке питання на мітинг.”',
        response: 'Тебе швидко просувають у середній менеджмент.',
      },
    ],
  },
  'ai-replacement': {
    prompt: 'Компанія каже, що AI замінить увесь відділ. Якісь питання?',
    options: [
      {
        label: '“Хто обслуговує AI?”',
        response: 'AI додають в оргструктуру як твого менеджера.',
      },
      {
        label: '“Можна податися на посаду AI?”',
        response: 'Рекрутер каже, що для посади AI потрібно 8 років досвіду.',
      },
      {
        label: '“Що буде з командою?”',
        response: 'Команду просять задокументувати власну заміну.',
      },
      {
        label: '“AI любить п’ятничні вечірки?”',
        response: 'Культурна відповідність: 98% з кавомашиною.',
      },
    ],
  },
  'describe-human': {
    prompt: 'Інтерв’юер — це AI, і він просить описати, що означає бути людиною.',
    options: [
      {
        label: '“Здебільшого я їм і хвилююся.”',
        response: 'Комісія записує: “недостатньо відрізняється від моделі”.',
      },
      {
        label: '“Я вміщаю процеси.”',
        response: 'Модель питає, чи вміщаєш ти ще й квартальний звіт.',
      },
      {
        label: '“Я людина, і це дивна співбесіда.”',
        response: 'Беземоційність приносить конфіденційні п’ять очок і жодного зворотного зв’язку.',
      },
      {
        label: '“Визнач людину.”',
        response: 'Комісія каже, що визначення досі оновлює комісія.',
      },
    ],
  },
  'rate-enthusiasm': {
    prompt: 'Оціни свій ентузіазм щодо посади від 1 до 5.',
    options: [
      {
        label: '“П’ять.”',
        response: 'Позначено як надмірне. Ентузіазм має лишатися в межах політики.',
      },
      {
        label: '“Три.”',
        response: 'Позначено: “відкалібровано, але недостатньо в захваті від платформи”.',
      },
      {
        label: '“Скільки ентузіазму додається до посади?”',
        response: 'Бот цінує запитання й ставить максимум за цікавість.',
      },
      {
        label: '“У мене є таблиця.”',
        response: 'Комісія просить завантажити таблицю в портал.',
      },
    ],
  },
  'auto-filled': {
    prompt: 'Посаду закрили автоматично ще до кінця співбесіди.',
    options: [
      {
        label: '“Хто в команді?”',
        response: 'Зараз команда — це один робочий процес з іменем.',
      },
      {
        label: '“Який був би діапазон оплати?”',
        response: 'Переговори із закритою вакансією все одно записують як ініціативу.',
      },
      {
        label: '“Дякую за оновлення, моделю.”',
        response: 'Модель не має запису про твою заявку, але все одно дякує.',
      },
      {
        label: '“Я хотів би оскаржити.”',
        response: 'Форма оскарження та сама, що й форма заявки.',
      },
    ],
  },
  'train-replacement': {
    prompt: 'Тебе просять навчити систему, яка тебе відхилила.',
    options: [
      {
        label: '“Ні.”',
        response: 'Відмову трактують як брак командної роботи з майбутнім.',
      },
      {
        label: '“Ось усі документи, ретельно підписані.”',
        response: 'Твоя документація переживе вакансію. Максимум очок, оферу немає.',
      },
      {
        label: '“Ця роль оплачується?”',
        response: 'Бот натомість пропонує сертифікат участі.',
      },
      {
        label: '“Тепер ми колеги.”',
        response: 'Система оновлює оргструктуру: ти під нею.',
      },
    ],
  },
  'architecture-review-board': {
    prompt: 'Архітектурна рада просить обґрунтувати один маленький ендпоінт.',
    options: [
      {
        label: '“Він повертає ім’я клієнта.”',
        response: 'Рада вимагає десятисторінковий план міграції й другу думку.',
      },
      {
        label: '“Він відповідає нашій гексагональній архітектурі.”',
        response: 'Рада схвалює, а потім питає, чому це не спитали кварталом раніше.',
      },
      {
        label: '“Обговоримо на наступному ревʼю.”',
        response: 'Наступне ревʼю призначено на дату, якої ще не існує.',
      },
      {
        label: '“CQRS.”',
        response: 'Рада аплодує слову, яке ніхто в кімнаті не може визначити.',
      },
    ],
  },
  'schrodinger-deploy': {
    prompt: 'Твій п’ятничний деплой позначено і успішним, і очікуваним.',
    options: [
      {
        label: '“Перевірю дашборд.”',
        response: 'Дашборд теж у двох станах. Обидва зелені.',
      },
      {
        label: '“Відкачу і піду спати.”',
        response: 'Рада хвалить рішення, яке однаково неможливо спостерігати.',
      },
      {
        label: '“Локально працює.”',
        response: 'Локально — це єдине середовище, куди реліз так і не дістався.',
      },
      {
        label: '“Викотимо канарейку на п’ять відсотків вихідних.”',
        response: 'Вихідні приймають канарейку й подають скаргу зранку.',
      },
    ],
  },
  'resume-driven-microservices': {
    prompt: 'Команда хоче розбити один ендпоінт на дев’ять сервісів до запуску.',
    options: [
      {
        label: '“Так демо буде вражаючішим.”',
        response: 'Демо призначено після запуску, який тепер скасовано.',
      },
      {
        label: '“Яку проблему вирішує кожен сервіс?”',
        response: 'Створюють діаграму. Проблему так і не згадують.',
      },
      {
        label: '“Лише якщо буде платформна команда.”',
        response: 'Платформну команду схвалено. Її членів ще не найняли.',
      },
      {
        label: '“Мені подобаються розподілені збої.”',
        response: 'Рада відзначає ентузіазм і додає ще два сервіси.',
      },
    ],
  },
  'kill-switch': {
    prompt: 'Агент упевнено робить щось не те в продакшені.',
    options: [
      {
        label: '“Хай завершить, а потім переглянемо.”',
        response: '“Потім” настає одразу й уже відстає від графіка.',
      },
      {
        label: '“Смикнути рубильник і написати інцидент-нотатку.”',
        response: 'Нотатка чітка, коротка й єдина, яку хтось читає за весь квартал.',
      },
      {
        label: '“Попросити модель оцінити модель.”',
        response: 'Обидві моделі згодні між собою. Жодна не згодна з клієнтом.',
      },
      {
        label: '“Ескалювати до агента з ескалації.”',
        response: 'Агент з ескалації пересилає тікет собі.',
      },
    ],
  },
};

export const UK_ENDINGS: Record<string, { label: string; reasons: string[] }> = {
  'job-offer': {
    label: 'ОФЕР',
    reasons: ['Офер зробили, не глянувши в таблицю штатного розпису.'],
  },
  'human-hired': {
    label: 'ЛЮДИНУ ВЗЯЛИ (ТИМЧАСОВО)',
    reasons: ['Система класифікувала тебе як перспективний крайовий випадок і схвалила пробний квартал.'],
  },
  rejected: {
    label: 'ВІДМОВА',
    reasons: [
      'Найманий менеджер відчув загрозу від твого знання PostgreSQL.',
      'Команда хотіла когось із більшою “енергією стартапу”.',
      'Твоя відповідь була правильною, але не тією, що мали на думці.',
    ],
  },
  'position-cancelled': {
    label: 'ПОСАДУ СКАСОВАНО',
    reasons: ['Посаду скасували після фінальної співбесіди. Співбесіди залишилися.'],
  },
  'hiring-freeze': {
    label: 'ЗАМОРОЗКА НАЙМУ',
    reasons: ['Заморозка найму почалася за час, потрібний на призначення дебрифу.'],
  },
  'internal-candidate': {
    label: 'ОБРАНО ВНУТРІШНЬОГО КАНДИДАТА',
    reasons: ['Обрали внутрішнього кандидата, який подався вже після чернетки оферу.'],
  },
  'ai-replacement': {
    label: 'ВІДДІЛ ЗАМІНИЛИ НА AI',
    reasons: ['Компанія замінила відділ на AI, а потім відкрила посаду для його обслуговування.'],
  },
  overqualified: {
    label: 'НАДКВАЛІФІКОВАНО',
    reasons: ['Через твоє знання PostgreSQL найманий менеджер почувся побаченим.'],
  },
  underqualified: {
    label: 'НЕДОКВАЛІФІКОВАНО',
    reasons: ['Тобі бракувало семи років досвіду з фреймворком, що вийшов минулого вівторка.'],
  },
  'recruiter-disappeared': {
    label: 'РЕКРУТЕР ЗНИК',
    reasons: ['Рекрутер переглянув твоє повідомлення. Тепер це історичний документ.'],
  },
  'unpaid-internship': {
    label: 'ПРОПОЗИЦІЯ НЕОПЛАЧУВАНОГО СТАЖУВАННЯ',
    reasons: ['Пропонують неоплачуване стажування з “необмеженими можливостями зростання”.'],
  },
  'model-you-trained': {
    label: 'ВІДМОВА ВІД МОДЕЛІ, ЯКУ ТИ НАВЧАВ',
    reasons: ['Комісія переглянула твоє CV, подякувала за внесок і відмовила.'],
  },
  'position-agent': {
    label: 'ПОСАДУ ПЕРЕКЛАСИФІКОВАНО НА АГЕНТА',
    reasons: ['Посаду перекласифікували на агентський робочий процес після фінальної співбесіди.'],
  },
  'verified-human': {
    label: 'ВЕРИФІКОВАНА ЛЮДИНА · АЛЕ НЕ НАЙНЯТА',
    reasons: ['Твою людяність підтвердили за секунду. Шортліст не оновили.'],
  },
  'agentic-edge-case': {
    label: 'НАЙНЯТО АГЕНТСЬКИЙ КРАЙОВИЙ ВИПАДОК',
    reasons: ['Система не змогла тебе класифікувати, тому назвала перспективним пілотом.'],
  },
  'kill-switched': {
    label: 'АВАРІЙНО ВИМКНЕНО',
    reasons: ['Людина-рев’юер зупинила процес на п’ятисекундну перевірку. Він досі триває.'],
  },
};

/** Rank ids are assigned in `src/content/ranks.ts`; order matters. */
export const UK_RANKS: Record<string, string> = {
  applicant: 'Здобувач',
  'paper-candidate': 'Кандидат на папері',
  shortlisted: 'У шортлісті (нібито)',
  'unreasonably-qualified': 'Непомірно кваліфікований',
  'verified-human': 'Верифікована людина (тимчасово)',
};

export const UK_CAREERS: Record<string, { name: string; tagline: string; marketRead: string }> = {
  'software-developer': {
    name: 'Розробник програмного забезпечення',
    tagline: 'Один бігун, усі стеки й таблиця, яка не погоджується.',
    marketRead: 'Попит: залежить кого питати. Винні: завжди є.',
  },
};

// ── Helpers ─────────────────────────────────────────────────────────────

function isUk(): boolean {
  return getLocale() === 'uk';
}

export function levelTitle(level: Pick<LevelConfig, 'id' | 'title'>): string {
  return isUk() ? UK_LEVELS[level.id]?.title ?? level.title : level.title;
}

export function eraLabel(level: Pick<LevelConfig, 'id' | 'eraLabel'>): string {
  return isUk() ? UK_LEVELS[level.id]?.eraLabel ?? level.eraLabel : level.eraLabel;
}

export function attractAd(level: Pick<LevelConfig, 'id' | 'attractAd'>): AttractAd {
  return isUk() ? UK_LEVELS[level.id]?.attractAd ?? level.attractAd : level.attractAd;
}

export function vacancySeniority(seniority: string): string {
  return isUk() ? UK_SENIORITY[seniority] ?? seniority : seniority;
}

export function vacancyRequirement(templateId: string | undefined, fallback: string): string {
  return isUk() && templateId
    ? UK_VACANCY_REQUIREMENTS[templateId] ?? fallback
    : fallback;
}

export function vacancyTitle(vacancy: {
  title: string;
  seniority: string;
  careerId?: string;
}): string {
  if (!isUk() || !vacancy.careerId) return vacancy.title;
  const career = UK_CAREERS[vacancy.careerId]?.name;
  return career ? `${career} — ${vacancySeniority(vacancy.seniority)}` : vacancy.title;
}

export function achievementName(id: string, fallback: string): string {
  return isUk() ? UK_ACHIEVEMENTS[id]?.name ?? fallback : fallback;
}

export function achievementDescription(id: string, fallback: string): string {
  return isUk() ? UK_ACHIEVEMENTS[id]?.description ?? fallback : fallback;
}

/** Returns the challenge with UA prompt/labels/responses, or the original. */
export function localizedChallenge(challenge: RecruitmentChallengeDef): RecruitmentChallengeDef {
  if (!isUk()) return challenge;
  const copy = UK_CHALLENGES[challenge.id];
  if (!copy) return challenge;
  return {
    ...challenge,
    prompt: copy.prompt,
    options: challenge.options.map((option, index) => ({
      ...option,
      label: copy.options[index]?.label ?? option.label,
      response: copy.options[index]?.response ?? option.response,
    })) as RecruitmentChallengeDef['options'],
  };
}

export function challengeOptionResponse(
  challengeId: string,
  index: number,
  fallback: string,
): string {
  return isUk() ? UK_CHALLENGES[challengeId]?.options[index]?.response ?? fallback : fallback;
}

export function challengePrompt(challengeId: string, fallback: string): string {
  return isUk() ? UK_CHALLENGES[challengeId]?.prompt ?? fallback : fallback;
}

export function endingLabel(id: string, fallback: string): string {
  return isUk() ? UK_ENDINGS[id]?.label ?? fallback : fallback;
}

export function endingReason(id: string, index: number, fallback: string): string {
  return isUk() ? UK_ENDINGS[id]?.reasons[index] ?? fallback : fallback;
}

export function rankTitle(id: string | undefined, fallback: string): string {
  return isUk() && id ? UK_RANKS[id] ?? fallback : fallback;
}

export function careerName(id: string, fallback: string): string {
  return isUk() ? UK_CAREERS[id]?.name ?? fallback : fallback;
}

export function careerTagline(id: string, fallback: string): string {
  return isUk() ? UK_CAREERS[id]?.tagline ?? fallback : fallback;
}

export function careerMarketRead(id: string, fallback: string): string {
  return isUk() ? UK_CAREERS[id]?.marketRead ?? fallback : fallback;
}

// Vocabulary that lives in the chrome dictionary, keyed by content ids.
const DIFFICULTY_KEYS: Record<string, { name: MessageKey; description: MessageKey }> = {
  casual: { name: 'difficulty.casual.name', description: 'difficulty.casual.description' },
  realistic: { name: 'difficulty.realistic.name', description: 'difficulty.realistic.description' },
  capitalism: { name: 'difficulty.capitalism.name', description: 'difficulty.capitalism.description' },
  'ai-apocalypse': {
    name: 'difficulty.ai-apocalypse.name',
    description: 'difficulty.ai-apocalypse.description',
  },
};

export function difficultyName(id: string, fallback: string): string {
  const key = DIFFICULTY_KEYS[id]?.name;
  return isUk() && key ? t(key) : fallback;
}

export function difficultyDescription(id: string, fallback: string): string {
  const key = DIFFICULTY_KEYS[id]?.description;
  return isUk() && key ? t(key) : fallback;
}

const POWER_UP_KEYS: Record<string, MessageKey> = {
  coffee: 'powerup.coffee',
  seniority: 'powerup.seniority',
  referral: 'powerup.referral',
};

export function powerUpName(type: string, fallback: string): string {
  const key = POWER_UP_KEYS[type];
  return isUk() && key ? t(key) : fallback;
}

const CATEGORY_KEYS: Record<string, MessageKey> = {
  language: 'category.language',
  framework: 'category.framework',
  database: 'category.database',
  cloud: 'category.cloud',
  tool: 'category.tool',
  concept: 'category.concept',
  skill: 'category.skill',
  architecture: 'category.architecture',
  infrastructure: 'category.infrastructure',
  ai: 'category.ai',
  buzzword: 'category.buzzword',
};

export function categoryLabel(category: string, fallback: string): string {
  const key = CATEGORY_KEYS[category];
  return isUk() && key ? t(key) : fallback;
}

const SCORE_KEYS: Record<string, MessageKey> = {
  technology: 'score.technology',
  fragment: 'score.fragment',
  milestone: 'score.milestone',
  specialBonus: 'score.specialBonus',
  combinationBonus: 'score.combinationBonus',
  challengeBonus: 'score.challengeBonus',
  penalty: 'score.penalty',
};

export function scoreLabel(category: string, fallback: string): string {
  const key = SCORE_KEYS[category];
  return isUk() && key ? t(key) : fallback;
}

const TOUCH_KEYS: Record<string, MessageKey> = {
  auto: 'touch.auto',
  on: 'touch.on',
  off: 'touch.off',
};

export function touchModeLabel(mode: string, fallback: string): string {
  const key = TOUCH_KEYS[mode];
  return isUk() && key ? t(key) : fallback;
}
