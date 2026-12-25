// Three tools for an agent. Each one is a sentence, its input and a function.
//
//   npx @labs_kai/solos --tools examples/tools.mjs
//   claude mcp add --transport http solos http://127.0.0.1:2211/mcp
//
// Then ask: "Where does herton.work point?"  "Who do I write to about it?"  "When does the sun set in Rio?"
import { resolve4 } from 'node:dns/promises';

// Node already knows how to do this. It only needed a sentence.
export const dns_check = {
  description: 'Where a domain points.',
  input: { domain: 'like example.com' },
  run: ({ domain }) => resolve4(domain),
};

// The registry's record of a domain (RDAP, today's whois) and the email addresses in it. Most owners are private, so
// what you get is usually the registrar's address, the one for reporting a problem.
const EMAIL = /[\w.+-]+@[\w.-]+\.\w+/g;
export const whois = {
  description: 'Who to email about a domain.',
  input: { domain: 'like example.com' },
  run: async ({ domain }) => {
    const at = 'https://rdap.org/domain/';
    const record = await get(at + domain);
    return record.match(EMAIL) ?? 'no email';
  },
};

// A web address that has never heard of MCP. Now an agent can ask it.
export const sunset = {
  description: 'When the sun sets in a city.',
  input: { city: 'like Rio de Janeiro' },
  run: ({ city }) =>
    get(`https://wttr.in/${city}?format=%s`),
};

async function get(url) {
  // rdap.org turns away Node's own name, so give another
  const answer = await fetch(url, { headers: { 'user-agent': 'solos tools' } });
  if (!answer.ok) throw new Error(`${new URL(url).host} answered ${answer.status}`);
  return answer.text();
}
