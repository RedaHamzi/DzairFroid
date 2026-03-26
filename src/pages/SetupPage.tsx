import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { CheckCircle, XCircle, AlertCircle, Database } from 'lucide-react'

export function SetupPage() {
  const [status, setStatus] = useState<{[key: string]: boolean | null}>({
    categories: null,
    products: null,
    orders: null,
    contacts: null,
    profiles: null
  })
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkTables()
  }, [])

  const checkTables = async () => {
    setChecking(true)
    const tables = ['categories', 'products', 'orders', 'contacts', 'profiles']
    const results: {[key: string]: boolean} = {}

    for (const table of tables) {
      try {
        const { error } = await supabase.from(table).select('count(*)').limit(1)
        results[table] = !error
      } catch {
        results[table] = false
      }
    }

    setStatus(results)
    setChecking(false)
  }

  const allGood = Object.values(status).every(v => v === true)

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full animate-popup">
        <div className="flex items-center gap-3 mb-6">
          <Database size={32} className="text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">إعداد قاعدة البيانات</h1>
            <p className="text-gray-500 text-sm">DzFroid - Database Setup</p>
          </div>
        </div>

        {checking ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-500">جاري الفحص...</p>
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-6">
              {Object.entries(status).map(([table, ok]) => (
                <div key={table} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">{table}</span>
                  {ok === true ? (
                    <span className="flex items-center gap-2 text-green-600 text-sm"><CheckCircle size={18} /> موجود ✓</span>
                  ) : ok === false ? (
                    <span className="flex items-center gap-2 text-red-500 text-sm"><XCircle size={18} /> غير موجود</span>
                  ) : (
                    <span className="text-gray-400 text-sm">جاري الفحص...</span>
                  )}
                </div>
              ))}
            </div>

            {!allGood && (
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <div className="flex gap-2 mb-3">
                  <AlertCircle size={20} className="text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-blue-800 mb-1">يجب إنشاء الجداول في Supabase</p>
                    <p className="text-blue-700 text-sm">اتبع الخطوات التالية لإعداد قاعدة البيانات:</p>
                  </div>
                </div>
                <ol className="space-y-2 text-sm text-blue-700 mr-6">
                  <li>1. افتح <a href="https://supabase.com/dashboard/project/qebvufgyqzdklfstzplc/sql/new" target="_blank" rel="noopener" className="underline font-medium">Supabase SQL Editor</a></li>
                  <li>2. انسخ المحتوى الكامل من ملف <code className="bg-blue-100 px-1 rounded">supabase_schema.sql</code></li>
                  <li>3. الصق في المحرر واضغط <strong>Run</strong></li>
                  <li>4. عد هنا وأعد فحص الحالة</li>
                </ol>
              </div>
            )}

            {allGood && (
              <div className="bg-green-50 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle size={20} />
                  <p className="font-bold">جميع الجداول موجودة! التطبيق جاهز للاستخدام ✅</p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={checkTables}
                className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-xl font-medium active:scale-95 transition-all"
              >
                إعادة الفحص
              </button>
              <a
                href="/"
                className="flex-1 border border-gray-200 text-gray-700 px-4 py-3 rounded-xl font-medium text-center active:scale-95 transition-all"
              >
                الرئيسية
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
