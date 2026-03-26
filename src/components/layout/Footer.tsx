import React from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLanguage } from '../../context/LanguageContext'

export function Footer() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">DZ</span>
              </div>
              <div>
                <div className="text-white font-bold text-lg">DzairFroid</div>
                <div className="text-xs text-gray-400">
                  {language === 'fr' ? 'Pièces Froid & Clim' : 'متجر التبريد والتكييف'}
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              {t('footer.description')}
            </p>
            <div className="flex gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-blue-600/20 rounded-lg flex items-center justify-center text-blue-400 active:scale-95 transition-all"
                aria-label="Facebook"
              >
                <span className="font-bold text-sm">f</span>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-pink-600/20 rounded-lg flex items-center justify-center text-pink-400 active:scale-95 transition-all"
                aria-label="Instagram"
              >
                <span className="font-bold text-sm">ig</span>
              </a>
              <a
                href="https://wa.me/213555000000"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-green-600/20 rounded-lg flex items-center justify-center text-green-400 active:scale-95 transition-all"
                aria-label="WhatsApp"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold mb-4">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2">
              {[
                { to: '/', labelKey: 'nav.home' },
                { to: '/shop', labelKey: 'nav.shop' },
                { to: '/about', labelKey: 'nav.about' },
                { to: '/contact', labelKey: 'nav.contact' },
                { to: '/orders', labelKey: 'nav.orders' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-400 transition-colors">
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-bold mb-4">{t('footer.categories')}</h3>
            <ul className="space-y-2">
              {[
                { label: language === 'fr' ? 'Climatisation' : 'تكييف الهواء' },
                { label: language === 'fr' ? 'Réfrigérateur' : 'الثلاجات' },
                { label: language === 'fr' ? 'Machines à Laver' : 'آلات الغسيل' },
                { label: language === 'fr' ? 'Outillage' : 'الأدوات' },
                { label: language === 'fr' ? 'Clim Auto' : 'تكييف السيارات' },
                { label: language === 'fr' ? 'Chauffe-bain' : 'سخان الماء' },
              ].map((cat, i) => (
                <li key={i}>
                  <Link to="/shop" className="text-sm text-gray-400 transition-colors">
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-4">{t('footer.contact')}</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Phone size={16} className="text-blue-400 shrink-0" />
                <span>+213 555 00 00 00</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Mail size={16} className="text-blue-400 shrink-0" />
                <span>contact@dzairfroid.com</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <MapPin size={16} className="text-blue-400 shrink-0 mt-0.5" />
                <span>{language === 'fr' ? 'Alger, Algérie' : 'الجزائر العاصمة، الجزائر'}</span>
              </li>
            </ul>
            <div className="mt-4 p-3 bg-green-600/20 rounded-lg">
              <p className="text-green-400 text-sm font-medium">{t('contact.workHours')}</p>
              <p className="text-gray-400 text-xs mt-1">
                {language === 'fr'
                  ? 'Sam - Jeu: 8h00 - 18h00'
                  : 'السبت - الخميس: 8:00 - 18:00'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-sm">© 2025 DzairFroid. {t('footer.rights')}.</p>
          <div className="flex gap-4 text-xs text-gray-500">
            <span className="cursor-pointer transition-colors">
              {language === 'fr' ? 'Politique de confidentialité' : 'سياسة الخصوصية'}
            </span>
            <span className="cursor-pointer transition-colors">
              {language === 'fr' ? "Conditions d'utilisation" : 'شروط الاستخدام'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
