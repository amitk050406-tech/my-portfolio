const reply = (status, message) => Response.json({ message }, { status });

export default {
  async fetch(request) {
    if (request.method !== "POST") return reply(405, "Send the form using POST.");
    let d;
    try { d = await request.json(); } catch { return reply(400, "The message could not be read."); }
    const clean = (v, max) => String(v ?? "").trim().slice(0, max);
    const name = clean(d?.name, 100), email = clean(d?.email, 200), message = clean(d?.message, 3000);
    if (d?.website) return reply(200, "Message sent."); // hidden field that only bots fill in
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return reply(400, "Enter your name, a valid email and a message.");

    const { RESEND_API_KEY, CONTACT_TO } = process.env;
    if (!RESEND_API_KEY || !CONTACT_TO) return reply(500, "The form is not set up yet.");

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: CONTACT_TO,
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
    });
    if (!res.ok) { console.error(res.status, await res.text()); return reply(502, "Could not send. Please email me directly."); }
    return reply(200, "Message sent.");
  },
};
