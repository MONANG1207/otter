export type Job = {
  id: string;
  open: boolean;
  location: string;
  type: string;
  salary: string;
  experience: string;
  lastDate: string;
};

export type JobCopy = {
  title: string;
  about: string;
  doList: string[];
  needList: string[];
  goodList: string[];
};

export const JOB_COPY: Record<string, JobCopy> = {
  'field-sales-executive': {
    title: 'Field Sales Executive',
    about: 'Bring factories and workshops onto Otter and help them complete their first order.',
    doList: [
      'Visit factories in industrial areas.',
      'Explain how Otter works and help them sign up.',
      'Help with the first scrap post, photos and grade.',
      'Note common problems and share them with the team.',
    ],
    needList: [
      'Good spoken Gujarati and Hindi.',
      'Comfort with daily travel.',
      'A two-wheeler and driving licence.',
      'Basic smartphone skills.',
    ],
    goodList: ['Sales experience with factories, scrap or transport.'],
  },
  'driver-partner-coordinator': {
    title: 'Driver Partner Coordinator',
    about: 'Build a reliable group of tempo, truck and trailer drivers.',
    doList: [
      'Find and register drivers.',
      'Check licence, insurance and vehicle details.',
      'Help drivers with their first trips.',
      'Solve delays by phone.',
    ],
    needList: [
      'Good spoken Hindi and Gujarati.',
      'Clear, patient phone manner.',
      'Knowledge of local routes.',
    ],
    goodList: ['Work with a transport company or fleet.'],
  },
  'operations-executive': {
    title: 'Operations Executive',
    about: 'Keep every order moving from pickup to payment.',
    doList: [
      'Check new listings and user documents.',
      'Follow active orders.',
      'Review weight slips and photos in disputes.',
      'Make sure invoices and e-way bills are attached.',
    ],
    needList: [
      'Careful work with numbers.',
      'Basic spreadsheets.',
      'Written English and spoken Hindi.',
    ],
    goodList: ['Knowledge of steel grades, weighbridges or e-way bills.'],
  },
  'customer-support-executive': {
    title: 'Customer Support Executive',
    about: 'Help factories, recyclers and drivers when they are stuck.',
    doList: [
      'Answer calls and messages.',
      'Guide users through each step.',
      'Record problems and pass on what you cannot solve.',
      'Suggest new answers for the Help page.',
    ],
    needList: [
      'Fluent spoken Gujarati and Hindi.',
      'Patience with people new to websites.',
      'Clear notes.',
    ],
    goodList: ['Earlier phone support work.'],
  },
  'software-developer': {
    title: 'Software Developer',
    about: 'Build a website that works well on a phone, outdoors, on a weak connection.',
    doList: [
      'Build and test features in React and TypeScript.',
      'Watch real users and fix what confuses them.',
      'Help plan the server, login and payment systems.',
    ],
    needList: [
      'Good TypeScript and React.',
      'Work you can show us.',
      'Care for clear, simple screens.',
    ],
    goodList: ['Backend, payment gateway or offline web experience.'],
  },
};

export const jobs: Job[] = [
  { id: 'field-sales-executive', open: false, location: '', type: 'Full-time', salary: '', experience: '', lastDate: '' },
  { id: 'driver-partner-coordinator', open: false, location: '', type: 'Full-time', salary: '', experience: '', lastDate: '' },
  { id: 'operations-executive', open: false, location: '', type: 'Full-time', salary: '', experience: '', lastDate: '' },
  { id: 'customer-support-executive', open: false, location: '', type: 'Full-time', salary: '', experience: '', lastDate: '' },
  { id: 'software-developer', open: false, location: '', type: 'Full-time', salary: '', experience: '', lastDate: '' },
];

export function visibleJobs(list: Job[], today: string): Job[] {
  return list.filter(
    (j) => j.open && j.location.trim() !== '' && j.lastDate >= today,
  );
}

export type Application = {
  name: string;
  mobile: string;
  city: string;
  years: string;
  why: string;
};

export function applicationMail(to: string, jobTitle: string, a: Application): string {
  const subject = encodeURIComponent(`Application: ${jobTitle} - ${a.name}`);
  const bodyLines = [
    `Position: ${jobTitle}`,
    `Name: ${a.name}`,
    `Mobile: ${a.mobile}`,
    a.city ? `City: ${a.city}` : '',
    a.years ? `Experience (years): ${a.years}` : '',
    a.why ? `Why this job: ${a.why}` : '',
    '',
    '(Please attach your resume before sending.)',
  ]
    .filter(Boolean)
    .join('\n');
  const body = encodeURIComponent(bodyLines);
  return `mailto:${to}?subject=${subject}&body=${body}`;
}
