export type MailchimpList = { name: string; subscribed: number };

export type MailchimpSnapshot = {
  /** Correos únicos suscritos entre todas las audiencias (sin duplicados). */
  uniqueContacts: number;
  lists: MailchimpList[];
};

/** Contactos suscritos de Mailchimp, con correos únicos entre audiencias. */
export async function fetchMailchimpSnapshot(): Promise<MailchimpSnapshot> {
  const key = process.env.MAILCHIMP_API_KEY;
  if (!key) throw new Error("Falta MAILCHIMP_API_KEY.");
  const dc = key.split("-").pop();
  const base = `https://${dc}.api.mailchimp.com/3.0`;
  const headers = { authorization: "Basic " + Buffer.from(`any:${key}`).toString("base64") };

  const listsRes = await fetch(`${base}/lists?count=50&fields=lists.id,lists.name`, { headers });
  const listsJson = (await listsRes.json()) as { lists?: { id: string; name: string }[]; title?: string };
  if (!listsRes.ok || !listsJson.lists) throw new Error(`Mailchimp listas: ${listsJson.title ?? "error"}`);

  const unique = new Set<string>();
  const lists: MailchimpList[] = [];
  for (const list of listsJson.lists) {
    let offset = 0;
    let subscribed = 0;
    for (;;) {
      const r = await fetch(
        `${base}/lists/${list.id}/members?count=1000&offset=${offset}&status=subscribed&fields=members.email_address,total_items`,
        { headers },
      );
      const j = (await r.json()) as { members?: { email_address: string }[] };
      const members = j.members ?? [];
      for (const m of members) {
        subscribed++;
        unique.add(m.email_address.trim().toLowerCase());
      }
      if (members.length < 1000) break;
      offset += 1000;
    }
    lists.push({ name: list.name, subscribed });
  }

  return { uniqueContacts: unique.size, lists };
}
