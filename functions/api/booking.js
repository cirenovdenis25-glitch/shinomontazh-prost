export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    const name = String(data.name || '').trim().slice(0, 100);
    const phone = String(data.phone || '').trim().slice(0, 40);
    const service = String(data.service || '').trim().slice(0, 100);
    const time = String(data.time || '').trim().slice(0, 60);

    if (!name || !phone || !time) {
      return Response.json({ error: 'Заполните имя, телефон и дату/время.' }, { status: 400 });
    }
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      return Response.json({ error: 'Сервис уведомлений ещё не настроен.' }, { status: 503 });
    }

    const message = [
      '🛞 Новая запись — Шиномонтаж ПРОСТ',
      `👤 Имя: ${name}`,
      `📞 Телефон: ${phone}`,
      `🔧 Услуга: ${service || 'Не указана'}`,
      `📅 Дата и время: ${time}`
    ].join('\\n');

    const tg = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
    });
    const result = await tg.json();
    if (!tg.ok || !result.ok) {
      return Response.json({ error: 'Telegram не принял уведомление.' }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Ошибка обработки заявки.' }, { status: 400 });
  }
}
