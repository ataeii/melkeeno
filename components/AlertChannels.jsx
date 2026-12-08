'use client';
import { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { platformInfo, currentSubscription, enablePush, disablePush } from '@/lib/pushClient';

const btn = 'px-3 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50';
const primary = `${btn} bg-blue-600 text-white hover:bg-blue-700`;
const subtle = `${btn} bg-gray-100 text-gray-700 hover:bg-gray-200`;

// Where alerts are delivered: this device's browser notifications, and/or
// Telegram. Explains what each needs on the user's platform.
export default function AlertChannels({ onChange }) {
  const [plat, setPlat] = useState({});
  const [pushOn, setPushOn] = useState(false);
  const [tgLinked, setTgLinked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [waitingTg, setWaitingTg] = useState(false);

  const refresh = useCallback(async () => {
    const [sub, tg] = await Promise.all([
      currentSubscription().catch(() => null),
      fetch('/api/telegram/link').then((r) => r.json()).catch(() => ({})),
    ]);
    setPushOn(!!sub && typeof Notification !== 'undefined' && Notification.permission === 'granted');
    setTgLinked(!!tg.linked);
    return !!tg.linked;
  }, []);

  useEffect(() => {
    setPlat(platformInfo());
    refresh();
  }, [refresh]);

  useEffect(() => {
    onChange?.({ push: pushOn, telegram: tgLinked });
  }, [pushOn, tgLinked, onChange]);

  // After opening Telegram, poll until the bot has registered the link.
  useEffect(() => {
    if (!waitingTg) return;
    let n = 0;
    const t = setInterval(async () => {
      n++;
      if ((await refresh()) || n > 60) {
        clearInterval(t);
        setWaitingTg(false);
      }
    }, 3000);
    return () => clearInterval(t);
  }, [waitingTg, refresh]);

  const turnOnPush = async () => {
    setBusy(true);
    try {
      await enablePush();
      await refresh();
      const r = await fetch('/api/push/test', { method: 'POST' });
      if (r.ok) toast.success('اعلان فعال شد؛ یک اعلان آزمایشی فرستادیم');
    } catch (e) {
      toast.error(e.message === 'denied' ? 'اجازه‌ی اعلان داده نشد. از تنظیمات مرورگر آن را فعال کنید.' : 'فعال‌سازی اعلان ممکن نشد');
    } finally {
      setBusy(false);
    }
  };

  const turnOffPush = async () => {
    setBusy(true);
    await disablePush().catch(() => {});
    await refresh();
    setBusy(false);
  };

  const linkTelegram = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/telegram/link', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      window.open(data.url, '_blank', 'noopener');
      setWaitingTg(true);
    } catch (e) {
      toast.error(e.message || 'اتصال تلگرام ممکن نشد');
    } finally {
      setBusy(false);
    }
  };

  const unlinkTelegram = async () => {
    await fetch('/api/telegram/link', { method: 'DELETE' });
    refresh();
  };

  const { ios, android, standalone, supported } = plat;
  const iosNeedsInstall = ios && !standalone;

  return (
    <div className='space-y-4 text-sm text-gray-700' dir='rtl'>
      {/* ---- Browser / phone notification ---- */}
      <section className='rounded-xl border border-gray-200 p-4 bg-white'>
        <h3 className='font-bold mb-2'>🔔 اعلان روی گوشی / مرورگر</h3>

        {iosNeedsInstall && (
          <div className='bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3 leading-7'>
            <p className='font-semibold'>در آیفون، اعلان فقط بعد از افزودن سایت به صفحه‌ی اصلی کار می‌کند:</p>
            <ol className='list-decimal pr-5'>
              <li>این صفحه را در <b>Safari</b> باز کنید (نه داخل برنامه‌ی دیگر).</li>
              <li>دکمه‌ی <b>اشتراک‌گذاری</b> (مربع با فلش رو به بالا) را بزنید.</li>
              <li>گزینه‌ی <b>«Add to Home Screen» / «افزودن به صفحه‌ی اصلی»</b> را انتخاب کنید.</li>
              <li>از آیکن «خانه‌داده» روی صفحه‌ی اصلی سایت را باز کنید، وارد شوید و همین دکمه را بزنید.</li>
            </ol>
            <p className='text-xs text-gray-500 mt-1'>نیاز به iOS نسخه‌ی ۱۶٫۴ یا بالاتر.</p>
          </div>
        )}

        {android && (
          <div className='bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3 leading-7'>
            اعلان مرورگر در اندروید از سرویس‌های گوگل استفاده می‌کند و در ایران ممکن است دیر برسد یا اصلاً نرسد
            (مخصوصاً گوشی‌های بدون سرویس گوگل). برای اطمینان، <b>تلگرام</b> را هم وصل کنید.
          </div>
        )}

        {!iosNeedsInstall && !supported && (
          <p className='text-gray-500'>این مرورگر از اعلان پشتیبانی نمی‌کند؛ از تلگرام استفاده کنید.</p>
        )}

        {!iosNeedsInstall && supported && (
          <>
            {!android && !pushOn && <p className='mb-2 text-gray-500'>با فعال‌کردن اعلان، آگهی جدید همین‌جا روی دستگاه شما نمایش داده می‌شود.</p>}
            {pushOn ? (
              <div className='flex items-center gap-2 flex-wrap'>
                <span className='text-green-700 font-semibold'>✅ روی این دستگاه فعال است</span>
                <button className={subtle} disabled={busy} onClick={turnOffPush}>غیرفعال‌سازی</button>
              </div>
            ) : (
              <button className={primary} disabled={busy} onClick={turnOnPush}>فعال‌سازی اعلان روی این دستگاه</button>
            )}
            {android && !pushOn && <p className='text-xs text-gray-500 mt-2'>بعد از فعال‌سازی، یک اعلان آزمایشی می‌فرستیم؛ اگر نرسید از تلگرام استفاده کنید.</p>}
          </>
        )}
      </section>

      {/* ---- Telegram ---- */}
      <section className='rounded-xl border border-gray-200 p-4 bg-white'>
        <h3 className='font-bold mb-2'>✈️ تلگرام</h3>
        {tgLinked ? (
          <div className='flex items-center gap-2 flex-wrap'>
            <span className='text-green-700 font-semibold'>✅ تلگرام وصل است</span>
            <button className={subtle} onClick={unlinkTelegram}>قطع اتصال</button>
          </div>
        ) : (
          <>
            <p className='mb-2 text-gray-500'>روی همه‌ی گوشی‌ها (اندروید و آیفون) کار می‌کند. دکمه را بزنید، در تلگرام روی «Start» بزنید و برگردید.</p>
            <button className={primary} disabled={busy || waitingTg} onClick={linkTelegram}>
              {waitingTg ? 'منتظر اتصال در تلگرام…' : 'اتصال تلگرام'}
            </button>
          </>
        )}
      </section>
    </div>
  );
}
