// Cloudflare Pages Function : POST /api/demande
// Variables à définir dans Cloudflare Pages > Settings > Variables and Secrets :
//   RESEND_API_KEY (secret), MAIL_TO (destinataire), MAIL_FROM (expéditeur vérifié, facultatif)
// Sans configuration complète, la fonction répond 503 : le site n'affiche alors JAMAIS de faux succès.

const MOTIFS = { vendre: 'Vendre des meubles', estimer: 'Faire estimer des objets', debarras: 'Débarras de maison', succession: 'Succession', acheter: 'Acheter un objet ancien', autre: 'Autre demande' };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const telOk = (v) => /^(?:\+33|0033|0)[1-9]\d{8}$/.test(String(v).replace(/[\s.\-]/g, ''));

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin) {
    try { if (new URL(origin).host !== new URL(request.url).host) return json(403, { ok: false, error: 'origin' }); } catch (e) { return json(403, { ok: false, error: 'origin' }); }
  }
  let b;
  try { b = await request.json(); } catch (e) { return json(400, { ok: false, error: 'bad_request' }); }
  if (!b || typeof b !== 'object') return json(400, { ok: false, error: 'bad_request' });

  // anti-spam : champ piège rempli ou envoi trop rapide => on ignore sans transmettre
  if (b.site_web || (typeof b.elapsed === 'number' && b.elapsed < 2500)) return json(200, { ok: true });

  const type = b.type === 'rappel' ? 'rappel' : 'demande';
  const nom = clean(b.nom, 80), tel = clean(b.tel, 20), cp = clean(b.cp, 5), ville = clean(b.ville, 60);
  const email = clean(b.email, 120), message = clean(b.message, 1500);
  if (nom.length < 2 || !telOk(tel) || !/^\d{5}$/.test(cp) || b.consent !== true) return json(422, { ok: false, error: 'invalid' });
  if (type === 'demande' && (!MOTIFS[b.motif] || !Array.isArray(b.nature) || !b.nature.length)) return json(422, { ok: false, error: 'invalid' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(422, { ok: false, error: 'invalid' });

  const photos = Array.isArray(b.photos) ? b.photos.slice(0, 6) : [];
  let total = 0;
  const attachments = [];
  for (const p of photos) {
    if (!p || typeof p.data !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(p.data)) return json(422, { ok: false, error: 'photo' });
    total += p.data.length;
    attachments.push({ filename: clean(p.name, 60).replace(/[^\w.\-]+/g, '_') || 'photo.jpg', content: p.data });
  }
  if (total > 12 * 1024 * 1024) return json(413, { ok: false, error: 'too_large' });

  if (!env.RESEND_API_KEY || !env.MAIL_TO) return json(503, { ok: false, error: 'not_configured' });

  const rows = type === 'rappel'
    ? [['Type', 'Demande de rappel'], ['Nom', nom], ['Téléphone', tel], ['Code postal', cp]]
    : [['Type', 'Demande d’estimation'], ['Motif', MOTIFS[b.motif]], ['Biens', (b.nature || []).map((x) => clean(x, 80)).join(', ')], ['Quantité', clean(b.volume, 80)],
       ['Lieu', cp + ' ' + ville], ['Nom', nom], ['Téléphone', tel], ['Email', email || 'Non renseigné'], ['Message', message || 'Aucun'], ['Photos jointes', String(attachments.length)], ['Page', clean(b.page, 120)]];
  const html = '<h2 style="font-family:Georgia,serif">Nouvelle demande depuis antiquaire-normandie.fr</h2><table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px">' +
    rows.map((r) => '<tr><td style="border:1px solid #ddd;background:#f7f4ee"><b>' + esc(r[0]) + '</b></td><td style="border:1px solid #ddd">' + esc(r[1]) + '</td></tr>').join('') + '</table>';
  const payload = {
    from: env.MAIL_FROM || 'Antiquaire Normandie <onboarding@resend.dev>',
    to: String(env.MAIL_TO).split(',').map((s) => s.trim()).filter(Boolean),
    subject: (type === 'rappel' ? 'Rappel demandé : ' : 'Demande d’estimation : ') + nom + ' (' + cp + ')',
    html,
    attachments,
  };
  if (email) payload.reply_to = email;

  let r;
  try {
    r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  } catch (e) { return json(502, { ok: false, error: 'send_failed' }); }
  if (!r.ok) return json(502, { ok: false, error: 'send_failed' });
  return json(200, { ok: true });
}

export async function onRequest() { return json(405, { ok: false, error: 'method' }); }
