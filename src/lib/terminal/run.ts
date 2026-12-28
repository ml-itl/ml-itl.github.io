/** The site's command line, as a pure function: text in, text and an optional action out. */

export type Action =
  | { type: 'goto'; section: string }
  | { type: 'open'; url: string }
  | { type: 'resample' }
  | { type: 'observe'; x: number; y: number }
  | { type: 'close' };

export interface Reply {
  lines: string[];
  action?: Action;
}

export interface Context {
  handle: string;
  meaning: string;
  name: string;
  role: string;
  sections: readonly { id: string; label: string }[];
  links: Readonly<Record<string, string>>;
  /** Where a visitor may add data: x starts today. */
  range: { x: readonly [number, number]; y: readonly [number, number] };
}

const HELP = [
  'whoami               who is this',
  'ls                   list the sections',
  'cd <section>         go there',
  'resample             draw new functions from the prior',
  'observe <year> <y>   add a data point, in the future only',
  'open <link>          github or linkedin',
  'exit                 close the terminal',
];

function goTo(command: string, target: string, { sections }: Context): Reply {
  const wanted = target.replace(/^[#/]+|\/+$/g, '');
  const section = sections.find(({ id, label }) => wanted === id || wanted === label.toLowerCase());
  return section
    ? { lines: [`→ ${section.label}`], action: { type: 'goto', section: section.id } }
    : { lines: [`${command}: no such section: ${wanted || '(empty)'}. Try ls.`] };
}

function observe(args: string[], { range }: Context): Reply {
  const [x, y] = [Number(args[0]), Number(args[1])];
  const [x0, x1] = range.x;
  const [y0, y1] = range.y;
  if (args.length >= 2 && x <= x0) return { lines: ['The past is already observed. Try a later year.'] };
  if (args.length < 2 || !(x > x0 && x <= x1 && y >= y0 && y <= y1))
    return { lines: [`usage: observe <year ${x0.toFixed(1)} to ${x1}> <y ${y0} to ${y1}>`] };
  return { lines: [`conditioned on y(${x}) = ${y}`], action: { type: 'observe', x, y } };
}

function openLink(name: string | undefined, { links }: Context): Reply {
  const url = Object.entries(links).find(([key]) => key.toLowerCase() === name)?.[1];
  return url ? { lines: [`→ ${url}`], action: { type: 'open', url } } : { lines: ['open: try github or linkedin'] };
}

export function run(input: string, context: Context): Reply {
  const [command = '', ...args] = input.trim().toLowerCase().split(/\s+/);
  switch (command) {
    case '':
      return { lines: [] };
    case 'help':
      return { lines: HELP };
    case 'whoami':
      return {
        lines: [
          `${context.name}. ${context.role}.`,
          `${context.handle}: ${context.meaning}. One ML is the model. The other one signs it off.`,
        ],
      };
    case 'ls':
      return { lines: [context.sections.map(({ label }) => label).join('  ')] };
    case 'cd':
    case 'goto':
    case 'cat':
      return goTo(command, args[0] ?? '', context);
    case 'resample':
      return { lines: ['f ~ GP(m, k)'], action: { type: 'resample' } };
    case 'observe':
      return observe(args, context);
    case 'open':
      return openLink(args[0], context);
    case 'sudo':
      return { lines: ['Permission denied. The prior is not yours to change.'] };
    case 'exit':
    case 'quit':
      return { lines: [], action: { type: 'close' } };
    default:
      return { lines: [`${command}: command not found. Try help.`] };
  }
}
