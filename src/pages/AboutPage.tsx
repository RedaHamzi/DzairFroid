import React from 'react'
import { Link } from 'react-router-dom'
import { Users, Award, Truck, ThumbsUp, ChevronLeft } from 'lucide-react'

export function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 to-blue-900 text-white py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center animate-slide-up">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1 text-sm mb-4">
            من نحن
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">RYLFroid</h1>
          <p className="text-xl text-blue-200 mb-4">متجركم الأول في الجزائر</p>
          <p className="text-blue-100 max-w-2xl mx-auto leading-relaxed">
            نحن متخصصون في بيع قطع غيار التبريد والتكييف وأدوات الإصلاح المنزلي في جميع أنحاء الجزائر.
            نفتخر بخدمة أكثر من 5000 مشتري سعيد مع ضمان الجودة والتوصيل السريع.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { num: '+5000', label: 'مشتري سعيد',          icon: <Users   size={24} />, color: 'text-blue-600'   },
              { num: '+500',  label: 'منتج متاح',            icon: <Award   size={24} />, color: 'text-green-600'  },
              { num: '58',    label: 'ولاية يصلها التوصيل', icon: <Truck   size={24} />, color: 'text-orange-600' },
              { num: '100%',  label: 'منتجات أصلية',         icon: <ThumbsUp size={24} />, color: 'text-purple-600' },
            ].map((stat, i) => (
              <div key={i} className="text-center p-6 rounded-2xl bg-gray-50 animate-popup-sm" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className={`mx-auto mb-3 ${stat.color} flex justify-center`}>{stat.icon}</div>
                <div className={`text-3xl font-bold ${stat.color} mb-1`}>{stat.num}</div>
                <div className="text-gray-600 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-12 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">قصتنا</h2>
          <div className="bg-white rounded-2xl p-8 shadow-sm space-y-4 text-gray-600 leading-relaxed">
            <p>
              بدأت رحلة RYLFroid من شغف حقيقي بخدمة التقنيين والمهندسين الجزائريين الذين كانوا يعانون من صعوبة إيجاد قطع الغيار الأصلية والأدوات المتخصصة.
            </p>
            <p>
              اليوم، أصبحنا المتجر المرجعي لكل من يبحث عن قطع غيار التبريد والتكييف، والثلاجات، وآلات الغسيل، وغيرها من الأجهزة المنزلية، مع ضمان الجودة والأصالة في كل منتج.
            </p>
            <p>
              نفتخر بتوصيل منتجاتنا لجميع ولايات الجزائر الـ58 مع إمكانية الدفع عند الاستلام، مما يضمن تجربة تسوق آمنة وموثوقة لجميع عملائنا.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">قيمنا</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: '🎯', title: 'الجودة أولاً',  desc: 'نضمن أن جميع منتجاتنا أصلية ومعتمدة من الشركات المصنعة المعتمدة.' },
              { icon: '🚀', title: 'خدمة سريعة',    desc: 'نوصل طلبك في أسرع وقت ممكن إلى جميع ولايات الجزائر.' },
              { icon: '💙', title: 'ثقة العملاء',   desc: 'رضا العميل هو أولويتنا، ونسعى دائماً لتقديم أفضل تجربة تسوق.' },
            ].map((val, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm text-center animate-popup-sm" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-4xl mb-4">{val.icon}</div>
                <h3 className="font-bold text-gray-800 text-lg mb-2">{val.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">ابدأ التسوق الآن</h2>
          <p className="text-gray-600 mb-6">اكتشف مئات المنتجات بأفضل الأسعار مع توصيل سريع لباب منزلك</p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-full font-bold md:hover:bg-blue-700 transition-colors active:scale-95 animate-popup"
          >
            تصفح المتجر <ChevronLeft size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
