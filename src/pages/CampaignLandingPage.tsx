import React, { useState, useMemo, useRef } from 'react';
import defaultConfig from '../config/campaigns/fpt-danang.json';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export type CampaignConfig = typeof defaultConfig;

interface CampaignLandingPageProps {
  config?: CampaignConfig;
}

function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function CampaignLandingPage({ config = defaultConfig }: CampaignLandingPageProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    role: config.form.roles[0],
    bottleneck: config.form.bottlenecks[0],
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const leadTrackedRef = useRef(false);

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

  const trackZaloClick = () => {
    const eventId = createEventId();
    window.fbq?.('track', 'Contact', { content_name: config.campaignId }, { eventID: eventId });
    window.gtag?.('event', 'contact_zalo', {
      event_category: 'engagement',
      event_label: config.campaignId,
      event_id: eventId,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = formData.phone.replace(/\D/g, '');
    const fullName = formData.fullName.trim();

    if (fullName.length < 2 || !/^0\d{8,10}$/.test(cleanedPhone)) {
      setErrorMsg('Vui lòng nhập họ tên và số điện thoại Zalo hợp lệ.');
      return;
    }

    setErrorMsg('');
    setStatus('submitting');

    const eventId = createEventId();

    try {
      const payload = {
        action: 'SUBMIT_LEAD',
        slug: config.slug,
        fullName,
        phone: cleanedPhone,
        role: formData.role,
        bottleneck: formData.bottleneck,
        event_id: eventId,
        ...trackingParams,
        submittedAt: new Date().toISOString(),
      };

      const res = await fetch(config.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Request failed');
      }

      // Đảm bảo chỉ bắn sự kiện Lead / generate_lead duy nhất 1 lần cho mỗi lần gửi thành công
      if (!leadTrackedRef.current) {
        leadTrackedRef.current = true;
        window.fbq?.(
          'track',
          'Lead',
          {
            content_name: config.campaignId,
            content_category: formData.role,
          },
          { eventID: eventId }
        );
        window.gtag?.('event', 'generate_lead', {
          event_category: 'ads_landing',
          event_label: `${config.campaignId}_${trackingParams.utm_source}`,
          transaction_id: eventId,
        });
      }

      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg('Kết nối tạm gián đoạn. Bạn có thể bấm gửi lại hoặc nhắn trực tiếp Zalo bên dưới.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 md:pb-10">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <span className="font-bold text-lg text-blue-700 tracking-tight">
            {config.brandName}
          </span>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="hidden sm:inline-block text-sm font-medium text-slate-600 hover:text-blue-700"
            >
              Trang học viên
            </a>
            <a
              href="#lead-form"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              Test 1-1 miễn phí
            </a>
          </div>
        </div>
      </header>

      {/* Hero + Form */}
      <section className="bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900 text-white py-12 md:py-16 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-8 md:gap-10 items-start">
          <div className="md:col-span-7 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
              {config.hero.badge}
            </span>

            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
              {config.hero.headline}
            </h1>

            <p className="text-slate-300 text-base leading-relaxed">
              {config.hero.subheadline}
            </p>

            <ul className="space-y-2.5 pt-1">
              {config.hero.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm md:text-base text-slate-100">
                  <span className="text-emerald-400 font-bold shrink-0">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <a
                href="#lead-form"
                className="px-6 py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-center text-sm md:text-base transition"
              >
                {config.hero.primaryCta}
              </a>
              <a
                href={config.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackZaloClick}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-center text-sm md:text-base transition"
              >
                {config.hero.secondaryCta}
              </a>
            </div>
          </div>

          {/* Form Card */}
          <div id="lead-form" className="md:col-span-5 bg-white text-slate-900 rounded-2xl p-6 shadow-xl">
            {status === 'success' ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-bold">
                  ✓
                </div>
                <h2 className="text-xl font-bold text-slate-900">Đã ghi nhận đăng ký</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Team sẽ gửi lịch Test 1-1 và hướng dẫn kích hoạt Web App song ngữ Trang Thi qua Zalo. Bạn có thể bấm mở Zalo ngay nếu muốn chốt giờ sớm.
                </p>
                <a
                  href={config.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={trackZaloClick}
                  className="block w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition"
                >
                  Mở Zalo trao đổi lịch Test
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{config.form.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">{config.form.subtitle}</p>
                </div>

                <div>
                  <label htmlFor="lead-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Họ tên
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="VD: Trần Minh Khoa"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="lead-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                    Số điện thoại / Zalo
                  </label>
                  <input
                    id="lead-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="VD: 0905123456"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="lead-role" className="block text-xs font-semibold text-slate-700 mb-1">
                    Vai trò hiện tại
                  </label>
                  <select
                    id="lead-role"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                  >
                    {config.form.roles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="lead-bottleneck" className="block text-xs font-semibold text-slate-700 mb-1">
                    Điểm cần cải thiện ưu tiên
                  </label>
                  <select
                    id="lead-bottleneck"
                    value={formData.bottleneck}
                    onChange={(e) => setFormData({ ...formData, bottleneck: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                  >
                    {config.form.bottlenecks.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm transition"
                >
                  {status === 'submitting' ? 'Đang gửi...' : config.form.submitText}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Pain Points */}
      <section className="max-w-5xl mx-auto px-4 py-14">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
          Tình huống quen thuộc khi làm dự án có yếu tố tiếng Anh
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {config.painPoints.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200">
              <h3 className="font-bold text-base text-slate-900 mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solution & Flow */}
      <section className="bg-white border-y border-slate-200 py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold">{config.solution.title}</h2>
            <p className="text-sm md:text-base text-slate-600 mt-2">{config.solution.subtitle}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {config.solution.steps.map((s) => (
              <div key={s.step} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="inline-block text-xl font-black text-blue-600 mb-2">{s.step}</span>
                <h3 className="font-bold text-base mb-2">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold text-center mb-8">Câu hỏi thường gặp</h2>
        <div className="space-y-3">
          {config.faqs.map((faq, idx) => (
            <details
              key={idx}
              className="group bg-white rounded-xl border border-slate-200 p-4 md:p-5"
            >
              <summary className="font-semibold text-sm md:text-base text-slate-900 cursor-pointer list-none flex justify-between items-center gap-4">
                <span>{faq.q}</span>
                <span className="text-blue-600 font-bold shrink-0 group-open:rotate-45 transition">+</span>
              </summary>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t border-slate-200 p-3 flex gap-2">
        <a
          href={config.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={trackZaloClick}
          className="flex-1 py-3 rounded-xl border border-blue-600 text-blue-600 font-bold text-sm text-center"
        >
          Zalo tư vấn
        </a>
        <a
          href="#lead-form"
          className="flex-[1.5] py-3 rounded-xl bg-blue-600 text-white font-bold text-sm text-center"
        >
          Đăng ký Test 1-1
        </a>
      </div>
    </div>
  );
}