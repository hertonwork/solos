// Three tools for an agent. Each one is a sentence, its input and a function.
//
//   npx @labs_kai/solos --tools examples/tools.mjs
//   claude mcp add --transport http solos http://127.0.0.1:2211/mcp
//
// Then ask: "Where does herton.work point?"  "Who do I write to about herton.work?"  "When does the sun set in Rio?"
import { resolve4, resolveMx } from 'node:dns/promises';

const get = async (url) => {
  const answer = await fetch(url, { headers: { 'user-agent': 'solos tools' } });   // rdap.org turns away Node's own name
  if (!answer.ok) throw new Error(`${new URL(url).host} answered ${answer.status}`);
  return answer;
};

// 1. Node already knows how to do this. It only needed a name.
export const dns_check = {
  description: 'Where a domain points: the addresses of its website and the servers that take its mail.',
  input: { domain: 'A domain, like example.com' },
  run: async ({ domain }) => ({
    website: await resolve4(domain).catch(() => []),
    mail: (await resolveMx(domain).catch(() => [])).map((server) => server.exchange),
  }),
};

// 2. Whois as it works today: RDAP, the same registry data as JSON. Most owners are private, so the address you get is
//    usually the registrar's, for reporting a problem.
export const whois = {
  description: 'Who a domain is registered with, since when, and the email address to write to about it.',
  input: { domain: 'A domain, like example.com' },
  run: async ({ domain }) => {
    const registry = await (await get(`https://rdap.org/domain/${encodeURIComponent(domain)}`)).json();
    const link = registry.links?.find((l) => l.rel === 'related' && l.href.includes('/domain/'));   // the registrar knows more
    const registrar = link ? await get(link.href).then((r) => r.json()).catch(() => ({})) : {};

    const people = (list = []) => list.flatMap((e) => [e, ...people(e.entities)]);   // contacts can hold contacts
    const card = (e, field) => e?.vcardArray?.[1]?.find(([name]) => name === field)?.[3];
    const all = [...people(registrar.entities), ...people(registry.entities)];
    const date = (action) => registry.events?.find((e) => e.eventAction === action)?.eventDate.slice(0, 10);
    return {
      domain,
      registrar: card(all.find((e) => e.roles?.includes('registrar')), 'fn'),
      registered: date('registration'),
      expires: date('expiration'),
      write_to: Object.fromEntries(all.filter((e) => card(e, 'email')?.includes('@')).map((e) => [e.roles.join(', '), card(e, 'email')])),
    };
  },
};

// 3. A web address that has never heard of MCP. Now an agent can ask it.
export const sunset = {
  description: 'What time the sun sets today in a city, on that city\'s clock.',
  input: { city: 'A city, like Rio de Janeiro' },
  run: async ({ city }) => (await get(`https://wttr.in/${encodeURIComponent(city)}?format=%s`)).text(),
};
