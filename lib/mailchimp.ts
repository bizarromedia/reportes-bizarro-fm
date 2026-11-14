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

export type MailchimpWeekCampaigns = {
  sent: number;
  /** Aperturas únicas. */
  opens: number;
  /** Clics únicos de suscriptores. */
  clicks: number;
  campaigns: number;
};

/** Totales de campañas enviadas en el rango (YYYY-MM-DD, ambos incluidos). */
export async function fetchMailchimpCampaigns(startDate: string, endDate: string): Promise<MailchimpWeekCampaigns> {
  const key = process.env.MAILCHIMP_API_KEY;
  if (!key) throw new Error("Falta MAILCHIMP_API_KEY.");
  const dc = key.split("-").pop();
  const headers = { authorization: "Basic " + Buffer.from(`any:${key}`).toString("base64") };

  const q = new URLSearchParams({
    since_send_time: `${startDate}T00:00:00+00:00`,
    before_send_time: `${endDate}T23:59:59+00:00`,
    count: "100",
    fields: "reports.emails_sent,reports.opens.unique_opens,reports.clicks.unique_subscriber_clicks,total_items",
  });
  const res = await fetch(`https://${dc}.api.mailchimp.com/3.0/reports?${q}`, { headers });
  const data = (await res.json()) as {
    reports?: { emails_sent?: number; opens?: { unique_opens?: number }; clicks?: { unique_subscriber_clicks?: number } }[];
    total_items?: number;
    title?: string;
  };
  if (!res.ok || !data.reports) throw new Error(`Mailchimp reportes: ${data.title ?? "error"}`);

  return data.reports.reduce(
    (acc, r) => ({
      sent: acc.sent + (r.emails_sent ?? 0),
      opens: acc.opens + (r.opens?.unique_opens ?? 0),
      clicks: acc.clicks + (r.clicks?.unique_subscriber_clicks ?? 0),
      campaigns: acc.campaigns + 1,
    }),
    { sent: 0, opens: 0, clicks: 0, campaigns: 0 },
  );
}
