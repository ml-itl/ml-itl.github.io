export interface CareerEvent {
  title: string;
  where: string;
  role: string;
  note?: string;
}

/** Newest first. */
export const events: CareerEvent[] = [
  { title: 'NeurIPS 2026', where: 'Paris', role: 'Attendee' },
  {
    title: 'Mechanist XIII',
    where: 'Lisbon, 2024',
    role: 'Speaker',
    note: 'Ferrari’s approach to data-driven aerodynamics and machine learning in F1.',
  },
  { title: 'Gaussian Process Summer School', where: 'University of Manchester, 2024', role: 'Student' },
];
