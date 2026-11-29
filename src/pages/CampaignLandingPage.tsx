import React, { useState, useMemo, useRef, useEffect } from 'react';
import defaultConfig from '../config/campaigns/fpt-danang.json';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export type CampaignConfig = typeof defaultConfig;
type LangKey = 'vi' | 'zh';

interface CampaignLandingPageProps {
  config?: CampaignConfig;
}

function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function getInitialLang(): LangKey {
  const params = new URLSearchParams(window.location.search);
  const langParam = (params.get('lang') || '').toLowerCase();
  return langParam === 'zh' ? 'zh' : 'vi';
}

export default function CampaignLandingPage({ config = defaultConfig }: CampaignLandingPageProps) {
  const [lang, setLang] = useState<LangKey>(getInitialLang);
  const t = config.locales[lang];

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    role: t.form.roles[0],
    bottleneck: t.form.bottlenecks[0],
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const leadTrackedRef = useRef(false);

  // Khi chuyển ngôn ngữ, đồng bộ lại giá trị mặc định của 2 dropdown
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      role: config.locales[lang].form.roles[0],
      bottleneck: config.locales[lang].form.bottlenecks[0],
    }));
    setErrorMsg('');
  }, [lang, config.locales]);

  const trackingParams = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source') || 'direct',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || config.campaignId,
      utm_term: params.get('utm_term') || '',
      utm_content: params.get('utm_content') || '',
      gclid: params.get('gclid') || '',
      gbraid: params.get('gbraid') || '',
      wbraid: params.get('wbraid') || '',
      fbclid: params.get('fbclid') || '',
      page_url: window.location.href,
    };
  }, [config.campaignId]);

  const handleSelectTrackAndScroll = (trackTitle: string) => {
    setFormData((prev) => ({ ...prev, bottleneck: trackTitle }));
    const el = document.getElementById('lead-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const trackZaloClick = () => {
    const eventId = createEventId();
    window.fbq?.('track', 'Contact', { content_name: `${config.campaignId}_${lang}` }, { eventID: eventId });
    window.gtag?.('event', 'contact_zalo', {
      event_category: 'engagement',
      event_label: `${config.campaignId}_${lang}`,
      event_id: eventId,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = formData.phone.replace(/\D/g, '');
    const fullName = formData.fullName.trim();

    if (fullName.length < 2 || !/^\d{9,11}$/.test(cleanedPhone)) {
      setErrorMsg(t.form.errorInvalid);
      return;
    }

    setErrorMsg('');
    setStatus('submitting');

    const eventId = createEventId();

    try {
      const payload = {
        action: 'SUBMIT_LEAD',
        slug: `${config.slug}_${lang}`,
        fullName,
        phone: cleanedPhone,
        role: formData.role,
        bottleneck: formData.bottleneck,
        event_id: eventId,
        ...trackingParams,
        submittedAt: new Date().toISOString(),
      };

      // const res = await fetch(config.appsScriptUrl, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      //   body: JSON.stringify(payload),
      // });

      const endpointUrl =
        (import.meta.env.VITE_SHEET_API_URL as string | undefined)?.trim() ||
        config.appsScriptUrl;

      const res = await fetch(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      // if (!res.ok) throw new Error('Request failed');

      if (!res.ok) throw new Error('Request failed');

      const result = await res.json();
      if (!result?.ok || (result.status !== 'ok' && result.status !== 'duplicate_skipped')) {
        throw new Error(result?.error || 'Request did not hit SUBMIT_LEAD');
      }

      if (!leadTrackedRef.current) {
        leadTrackedRef.current = true;
        window.fbq?.(
          'track',
          'Lead',
          {
            content_name: `${config.campaignId}_${lang}`,
            content_category: formData.bottleneck,
          },
          { eventID: eventId }
        );
        window.gtag?.('event', 'generate_lead', {
          event_category: 'ads_landing',
          event_label: `${config.campaignId}_${lang}_${trackingParams.utm_source}`,
          transaction_id: eventId,
        });
      }

      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg(t.form.errorNetwork);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-slate-900 pb-24 md:pb-0">
      {/* 1. HEADER + CHUYỂN ĐỔI 2 LUỒNG VIỆT / TRUNG */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-700 text-white font-black text-sm flex items-center justify-center">
              TT
            </div>
            <span className="font-extrabold text-base md:text-lg text-slate-900 tracking-tight">
              {config.brandName}
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'vi' ? 'zh' : 'vi'))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs md:text-sm font-semibold text-slate-700 transition"
            >
              {t.switchLabel}
            </button>
            <a
              href="/"
              className="hidden sm:inline-block text-sm font-medium text-slate-600 hover:text-red-700"
            >
              {t.loginLinkText}
            </a>
            <a
              href="#lead-form"
              className="hidden md:inline-block px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-sm font-bold transition"
            >
              {t.headerCta}
            </a>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION + FORM ĐĂNG KÝ */}
      <section className="bg-gradient-to-br from-slate-950 via-[#2A0E12] to-slate-900 text-white py-12 md:py-18 px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              {t.hero.badge}
            </span>

            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight">
              {t.hero.headline}
            </h1>

            <p className="text-slate-200 text-base md:text-lg leading-relaxed">
              {t.hero.subheadline}
            </p>

            <ul className="space-y-3 pt-1">
              {t.hero.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm md:text-base text-slate-100">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="#lead-form"
                className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-center text-sm md:text-base shadow-lg transition"
              >
                {t.hero.primaryCta}
              </a>
              <a
                href={config.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackZaloClick}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold text-center text-sm md:text-base transition"
              >
                {t.hero.secondaryCta}
              </a>
            </div>
          </div>

          {/* FORM CARD */}
          <div id="lead-form" className="lg:col-span-5 bg-white text-slate-900 rounded-2xl p-6 md:p-7 shadow-2xl border border-slate-200">
            {status === 'success' ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-bold">
                  ✓
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">{t.form.successTitle}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{t.form.successDesc}</p>
                <a
                  href={config.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackZaloClick}
                  className="block w-full py-3.5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-sm transition"
                >
                  {t.form.successZaloCta}
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{t.form.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">{t.form.subtitle}</p>
                </div>

                <div>
                  <label htmlFor="lead-name" className="block text-xs font-bold text-slate-700 mb-1">
                    {t.form.nameLabel}
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder={t.form.namePlaceholder}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-none text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="lead-phone" className="block text-xs font-bold text-slate-700 mb-1">
                    {t.form.phoneLabel}
                  </label>
                  <input
                    id="lead-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder={t.form.phonePlaceholder}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 outline-none text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="lead-role" className="block text-xs font-bold text-slate-700 mb-1">
                    {t.form.roleLabel}
                  </label>
                  <select
                    id="lead-role"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-600 outline-none text-sm bg-white"
                  >
                    {t.form.roles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="lead-course" className="block text-xs font-bold text-slate-700 mb-1">
                    {t.form.bottleneckLabel}
                  </label>
                  <select
                    id="lead-course"
                    value={formData.bottleneck}
                    onChange={(e) => setFormData({ ...formData, bottleneck: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-600 outline-none text-sm bg-white"
                  >
                    {t.form.bottlenecks.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                    {!t.form.bottlenecks.includes(formData.bottleneck) && (
                      <option value={formData.bottleneck}>{formData.bottleneck}</option>
                    )}
                  </select>
                </div>

                {errorMsg && <p className="text-xs text-red-600 font-semibold">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full py-3.5 rounded-xl bg-red-700 hover:bg-red-800 disabled:bg-red-400 text-white font-extrabold text-sm shadow-md transition"
                >
                  {status === 'submitting' ? t.form.submittingText : t.form.submitText}
                </button>

                <p className="text-[11px] text-center text-slate-400">{t.form.privacyNote}</p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 3. TRUST STATS STRIP */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {t.stats.map((st, idx) => (
            <div key={idx}>
              <div className="text-2xl md:text-3xl font-black text-red-700">{st.value}</div>
              <div className="text-xs md:text-sm text-slate-600 mt-1">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PAIN POINTS */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-red-700">
            {t.painPointsSection.eyebrow}
          </p>
          <h2 className="text-2xl md:text-3xl font-extrabold mt-2">{t.painPointsSection.title}</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.painPointsSection.items.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-red-700 font-black text-sm flex items-center justify-center mb-3">
                0{idx + 1}
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CHƯƠNG TRÌNH & CÁC KHÓA HỌC */}
      <section className="bg-white border-y border-slate-200 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-red-700">
              {t.coursesSection.eyebrow}
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-2">{t.coursesSection.title}</h2>
            <p className="text-sm md:text-base text-slate-600 mt-2">{t.coursesSection.subtitle}</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {t.coursesSection.tracks.map((track) => (
              <div
                key={track.code}
                className="flex flex-col justify-between bg-[#FAFAF8] rounded-2xl border border-slate-200 p-6 hover:border-red-300 hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold">
                      {track.tag}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{track.duration}</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">{track.title}</h3>
                  <p className="text-xs md:text-sm text-slate-600 mt-2 pb-4 border-b border-slate-200">
                    {track.audience}
                  </p>
                  <ul className="space-y-2.5 mt-4">
                    {track.outcomes.map((out, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="text-emerald-600 font-bold shrink-0">✓</span>
                        <span>{out}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectTrackAndScroll(track.title)}
                  className="mt-6 w-full py-3 rounded-xl border border-red-700 text-red-700 hover:bg-red-700 hover:text-white font-bold text-sm transition"
                >
                  {t.headerCta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WEB APP SONG NGỮ SHOWCASE (MÔ PHỎNG UI NHẸ, KHÔNG ẢNH NẶNG) */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-wider text-red-700">
              {t.appShowcase.eyebrow}
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold leading-tight">
              {t.appShowcase.title}
            </h2>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed">
              {t.appShowcase.desc}
            </p>
            <div className="space-y-4 pt-2">
              {t.appShowcase.features.map((feat, idx) => (
                <div key={idx} className="flex gap-3.5">
                  <div className="w-7 h-7 rounded-lg bg-red-700 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm md:text-base text-slate-900">{feat.title}</h3>
                    <p className="text-sm text-slate-600 mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-slate-900 text-white p-5 md:p-6 shadow-xl border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {t.appShowcase.demoCard.header}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-white/10 text-amber-300 text-xs font-semibold">
                    {t.appShowcase.demoCard.courseTag}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                    {t.appShowcase.demoCard.scoreBadge}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <p className="text-lg md:text-xl font-bold text-white leading-snug">
                    {t.appShowcase.demoCard.zhText}
                  </p>
                  <p className="text-xs md:text-sm text-amber-200 font-medium">
                    {t.appShowcase.demoCard.pinyin}
                  </p>
                  <p className="text-sm text-slate-300 pt-1 border-t border-white/10">
                    {t.appShowcase.demoCard.viText}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 bg-amber-400/10 border border-amber-400/25 rounded-xl px-4 py-3 text-xs text-amber-200">
                  <span>{t.appShowcase.demoCard.note}</span>
                  <span className="font-bold shrink-0">▶ Audio</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BẢNG SO SÁNH */}
      <section className="bg-white border-y border-slate-200 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-8">
            {t.comparison.title}
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-900 text-white">
                  {t.comparison.headers.map((h, i) => (
                    <th
                      key={i}
                      className={`p-4 font-bold ${i === 1 ? 'bg-red-700' : ''}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {t.comparison.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="bg-white">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`p-4 ${
                          cIdx === 0
                            ? 'font-bold text-slate-900'
                            : cIdx === 1
                            ? 'bg-red-50/70 font-semibold text-red-900'
                            : 'text-slate-600'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 8. LỘ TRÌNH 4 BƯỚC */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-10">{t.journey.title}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.journey.steps.map((s) => (
            <div key={s.step} className="bg-white p-6 rounded-2xl border border-slate-200">
              <span className="inline-block text-2xl font-black text-red-700 mb-2">{s.step}</span>
              <h3 className="font-bold text-base text-slate-900 mb-2">{s.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 9. CẢM NHẬN HỌC VIÊN + GÓI HỌC */}
      <section className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto space-y-16">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-10">
              {t.testimonials.title}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {t.testimonials.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <p className="text-sm text-slate-200 leading-relaxed">“{item.quote}”</p>
                  <div className="mt-5 pt-4 border-t border-white/10">
                    <div className="font-bold text-sm text-amber-300">{item.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{item.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl md:text-3xl font-extrabold">{t.pricing.title}</h2>
              <p className="text-sm text-slate-300 mt-2">{t.pricing.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {t.pricing.plans.map((plan, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl p-7 flex flex-col justify-between ${
                    plan.highlight
                      ? 'bg-white text-slate-900 ring-2 ring-amber-400 shadow-2xl'
                      : 'bg-white/5 border border-white/15 text-white'
                  }`}
                >
                  <div>
                    <h3 className="text-lg font-extrabold">{plan.name}</h3>
                    <div className="text-2xl md:text-3xl font-black mt-2 text-red-700">
                      <span className={plan.highlight ? 'text-red-700' : 'text-amber-300'}>
                        {plan.price}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-1 ${
                        plan.highlight ? 'text-slate-500' : 'text-slate-300'
                      }`}
                    >
                      {plan.unit}
                    </p>
                    <ul className="space-y-2.5 mt-5">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm">
                          <span className="text-emerald-500 font-bold shrink-0">✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href="#lead-form"
                    className={`mt-6 block w-full py-3.5 rounded-xl font-bold text-sm text-center transition ${
                      plan.highlight
                        ? 'bg-red-700 hover:bg-red-800 text-white'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    {plan.cta}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. FAQ + FINAL CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-8">
          {lang === 'vi' ? 'Câu hỏi thường gặp' : '常见问题解答'}
        </h2>
        <div className="space-y-3">
          {t.faqs.map((faq, idx) => (
            <details
              key={idx}
              className="group bg-white rounded-xl border border-slate-200 p-4 md:p-5"
            >
              <summary className="font-bold text-sm md:text-base text-slate-900 cursor-pointer list-none flex justify-between items-center gap-4">
                <span>{faq.q}</span>
                <span className="text-red-700 font-bold shrink-0 group-open:rotate-45 transition">
                  +
                </span>
              </summary>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-gradient-to-r from-red-700 to-red-900 text-white p-8 text-center space-y-4 shadow-lg">
          <h3 className="text-xl md:text-2xl font-extrabold">{t.finalCta.title}</h3>
          <p className="text-sm text-red-100 max-w-xl mx-auto">{t.finalCta.desc}</p>
          <a
            href="#lead-form"
            className="inline-block px-7 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition"
          >
            {t.finalCta.button}
          </a>
        </div>
      </section>

      {/* STICKY MOBILE CTA */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t border-slate-200 p-3 flex gap-2 shadow-lg">
        <a
          href={config.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={trackZaloClick}
          className="flex-1 py-3 rounded-xl border border-red-700 text-red-700 font-bold text-sm text-center"
        >
          {t.mobileSticky.zalo}
        </a>
        <a
          href="#lead-form"
          className="flex-[1.5] py-3 rounded-xl bg-red-700 text-white font-bold text-sm text-center"
        >
          {t.mobileSticky.register}
        </a>
      </div>
    </div>
  );
}