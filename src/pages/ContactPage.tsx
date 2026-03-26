import React, { useState } from 'react'
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { CONTACT_INFO } from '../lib/constants'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { Input, Textarea } from '../components/ui/Input'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'

export function ContactPage() {
  const { t, i18n } = useTranslation()
  const { language } = useLanguage()
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = t('auth.nameRequired', 'الاسم مطلوب')
    if (!form.email.trim()) e.email = t('auth.emailRequired', 'البريد الإلكتروني مطلوب')
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t('auth.emailInvalid', 'البريد غير صحيح')
    if (!form.message.trim()) e.message = t('contact.messageRequired', 'الرسالة مطلوبة')
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const { error } = await supabase.from('contacts').insert({
      name: form.name,
      email: form.email,
      phone: form.phone || null,
      message: form.message,
      status: 'unread'
    })
    if (error) {
      toast.error(t('common.error', 'حدث خطأ، حاول مرة أخرى'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' } })
    } else {
      setSent(true)
      toast.success(t('contact.success', 'تم إرسال رسالتك بنجاح! ✅'), { style: { direction: i18n.language === 'ar' ? 'rtl' : 'ltr' }, duration: 4000 })
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 text-center animate-slide-up">
          <h1 className="text-3xl font-bold mb-2">{t('contact.title')}</h1>
          <p className="text-blue-200">{t('contact.subtitle')}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm animate-popup-sm">
              <h2 className="font-bold text-gray-800 text-lg mb-4">{t('contact.info', 'معلومات التواصل')}</h2>
              <div className="space-y-4">
                {[
                  { icon: <Phone size={20} className="text-blue-500" />, label: t('contact.phone', 'الهاتف'), val: CONTACT_INFO.phone, href: CONTACT_INFO.phoneLink },
                  { icon: <Mail size={20} className="text-blue-500" />, label: t('contact.email', 'البريد الإلكتروني'), val: CONTACT_INFO.email, href: CONTACT_INFO.emailLink },
                  { icon: <MapPin size={20} className="text-blue-500" />, label: t('contact.address', 'الموقع'), val: language === 'fr' ? CONTACT_INFO.address.fr : CONTACT_INFO.address.ar, href: null },
                  { icon: <MessageCircle size={20} className="text-green-500" />, label: t('contact.whatsapp', 'واتساب'), val: CONTACT_INFO.whatsapp, href: CONTACT_INFO.whatsappLink },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {item.icon}
                    <div>
                      <p className="text-xs text-gray-400">{item.label}</p>
                      {item.href ? (
                        <a href={item.href} className="font-medium text-gray-700 md:hover:text-blue-600 transition-colors">{item.val}</a>
                      ) : (
                        <p className="font-medium text-gray-700">{item.val}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm animate-popup-sm" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center gap-2 mb-3">
                <Clock size={20} className="text-blue-500" />
                <h3 className="font-bold text-gray-800">{t('contact.workHours', 'ساعات العمل')}</h3>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  { days: t('contact.weekdays', 'السبت - الخميس'), hours: '8:00 - 18:00', active: true },
                  { days: t('contact.friday', 'الجمعة'), hours: t('contact.closed', 'مغلق'), active: false },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <span className="text-gray-600">{item.days}</span>
                    <span className={`font-medium px-2 py-0.5 rounded-full text-xs ${item.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {item.hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl p-6 shadow-sm animate-popup-sm" style={{ animationDelay: '0.15s' }}>
            {sent ? (
              <div className="text-center py-8 animate-popup">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{t('contact.sentTitle', 'تم الإرسال!')}</h3>
                <p className="text-gray-600 mb-6">{t('contact.sentDesc', 'شكراً لتواصلك معنا، سنرد عليك في أقرب وقت ممكن.')}</p>
                <button
                  onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '' }) }}
                  className="text-blue-600 font-medium underline"
                >
                  {t('contact.sendAnother', 'إرسال رسالة أخرى')}
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-bold text-gray-800 text-lg mb-5">{t('contact.sendUsMessage', 'أرسل لنا رسالة')}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label={t('contact.name', 'الاسم الكامل')}
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    error={errors.name}
                    placeholder={t('contact.namePlaceholder', 'اسمك الكامل')}
                    required
                  />
                  <Input
                    label={t('contact.email', 'البريد الإلكتروني')}
                    type="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    error={errors.email}
                    placeholder="example@email.com"
                    required
                  />
                  <Input
                    label={t('contact.phoneOptional', 'رقم الهاتف (اختياري)')}
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="0555 00 00 00"
                    type="tel"
                  />
                  <Textarea
                    label={t('contact.message', 'رسالتك')}
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    error={errors.message}
                    rows={4}
                    placeholder={t('contact.messagePlaceholder', 'اكتب رسالتك هنا...')}
                    required
                  />
                  <Button type="submit" loading={loading} size="lg" className="w-full">
                    <Send size={18} /> {t('contact.send', 'إرسال الرسالة')}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
