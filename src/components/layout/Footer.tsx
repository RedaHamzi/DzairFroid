import React from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react'

export function Footer() {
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
                <div className="text-white font-bold text-lg">DzFroid</div>
                <div className="text-xs text-gray-400">متجر التبريد والتكييف</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              متجركم الأول في الجزائر لقطع غيار التبريد والتكييف وأدوات الإصلاح المنزلي.
            </p>
            <div className="flex gap-3">
                <a href="https://facebook.com" target="_blank" rel="noopener" className="w-9 h-9 bg-blue-600/20 rounded-lg flex items-center justify-center text-blue-400 md:hover:bg-blue-600 md:hover:text-white transition-all active:scale-95">
                <span className="font-bold text-sm">f</span>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener" className="w-9 h-9 bg-pink-600/20 rounded-lg flex items-center justify-center text-pink-400 md:hover:bg-pink-600 md:hover:text-white transition-all active:scale-95">
                <span className="font-bold text-sm">ig</span>
              </a>
              <a href="https://wa.me/213555000000" target="_blank" rel="noopener" className="w-9 h-9 bg-green-600/20 rounded-lg flex items-center justify-center text-green-400 md:hover:bg-green-600 md:hover:text-white transition-all active:scale-95">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold mb-4">روابط سريعة</h3>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'الرئيسية' },
                { to: '/shop', label: 'المتجر' },
                { to: '/about', label: 'من نحن' },
                { to: '/contact', label: 'اتصل بنا' },
                { to: '/orders', label: 'تتبع طلبك' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-400 md:hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-bold mb-4">أقسام المتجر</h3>
            <ul className="space-y-2">
              {[
                'Climatisation', 'Réfrigérateur', 'Machines à Laver',
                'Outillage', 'Clim Auto', 'Chauffe-bain'
              ].map(cat => (
                <li key={cat}>
                  <Link to="/shop" className="text-sm text-gray-400 md:hover:text-white transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-4">تواصل معنا</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Phone size={16} className="text-blue-400 shrink-0" />
                <span>+213 555 00 00 00</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <Mail size={16} className="text-blue-400 shrink-0" />
                <span>contact@dzfroid.com</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <MapPin size={16} className="text-blue-400 shrink-0 mt-0.5" />
                <span>الجزائر العاصمة، الجزائر</span>
              </li>
            </ul>
            <div className="mt-4 p-3 bg-green-600/20 rounded-lg">
              <p className="text-green-400 text-sm font-medium">ساعات العمل</p>
              <p className="text-gray-400 text-xs mt-1">السبت - الخميس: 8:00 - 18:00</p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-sm">© 2024 DzFroid. جميع الحقوق محفوظة.</p>
          <div className="flex gap-4 text-xs text-gray-500">
            <span className="md:hover:text-gray-300 transition-colors cursor-pointer">سياسة الخصوصية</span>
            <span className="md:hover:text-gray-300 transition-colors cursor-pointer">شروط الاستخدام</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
