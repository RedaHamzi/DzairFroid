import React, { useState, useEffect } from 'react'
import { AlertCircle, X, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export function DatabaseSetupBanner() {
  const [show, setShow] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const check = async () => {
      const { error } = await supabase.from('categories').select('count(*)').limit(1)
      if (error && error.code === 'PGRST205') {
        setShow(true)
      }
    }
    check()
  }, [])

  if (!show || dismissed) return null

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-start gap-3">
        <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-amber-800 font-medium text-sm">
            قاعدة البيانات لم يتم إعدادها بعد
          </p>
          <p className="text-amber-700 text-xs mt-0.5">
            يجب تشغيل SQL Schema في Supabase لتفعيل التطبيق بالكامل.{' '}
            <a
              href="/setup"
              className="font-bold underline"
            >
              عرض تعليمات الإعداد
            </a>
            {' '}أو{' '}
            <a
              href="https://supabase.com/dashboard/project/qebvufgyqzdklfstzplc/sql/new"
              target="_blank"
              rel="noopener"
              className="font-bold underline inline-flex items-center gap-0.5"
            >
              فتح SQL Editor <ExternalLink size={11} />
            </a>
          </p>
        </div>
        <button onClick={() => setDismissed(true)} className="text-amber-500 shrink-0">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
