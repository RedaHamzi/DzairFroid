export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  address: string | null
  wilaya: string | null
  role: 'admin' | 'customer'
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  name_ar: string | null
  name_fr: string | null
  slug: string
  description: string | null
  description_fr: string | null
  image_url: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  name_fr: string | null
  description: string | null
  description_fr: string | null
  price: number
  original_price: number | null
  category_id: string | null
  images: string[]
  stock: number
  featured: boolean
  is_new: boolean
  is_on_sale: boolean
  sku: string | null
  brand: string | null
  tags: string[]
  created_at: string
  updated_at: string
  category?: Category
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Order {
  id: string
  user_id: string | null
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  total: number
  customer_name: string
  customer_phone: string
  customer_address: string
  customer_wilaya: string
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price: number
  product_name: string
  product_image: string | null
  product?: Product
}

export interface Contact {
  id: string
  name: string
  email: string
  phone: string | null
  message: string
  status: 'unread' | 'read' | 'replied'
  created_at: string
}

/**
 * All 58 Algerian wilayas.
 * `value` is the string stored in the DB (Arabic name — matches the old array).
 * `ar`    is the Arabic display label.
 * `fr`    is the French display label.
 * `code`  is the official wilaya number (1–58).
 *
 * Adrar is code 1 as per the official Algerian administrative division.
 */
export interface WilayaOption {
  value: string   // stored in DB
  ar: string
  fr: string
  code: number
}

export const ALGERIA_WILAYAS_DATA: WilayaOption[] = [
  { code:  1, value: 'أدرار',            ar: 'أدرار',            fr: 'Adrar' },
  { code:  2, value: 'الشلف',            ar: 'الشلف',            fr: 'Chlef' },
  { code:  3, value: 'الأغواط',          ar: 'الأغواط',          fr: 'Laghouat' },
  { code:  4, value: 'أم البواقي',       ar: 'أم البواقي',       fr: 'Oum El Bouaghi' },
  { code:  5, value: 'باتنة',            ar: 'باتنة',            fr: 'Batna' },
  { code:  6, value: 'بجاية',            ar: 'بجاية',            fr: 'Béjaïa' },
  { code:  7, value: 'بسكرة',            ar: 'بسكرة',            fr: 'Biskra' },
  { code:  8, value: 'بشار',             ar: 'بشار',             fr: 'Béchar' },
  { code:  9, value: 'البليدة',          ar: 'البليدة',          fr: 'Blida' },
  { code: 10, value: 'البويرة',          ar: 'البويرة',          fr: 'Bouira' },
  { code: 11, value: 'تمنراست',          ar: 'تمنراست',          fr: 'Tamanrasset' },
  { code: 12, value: 'تبسة',             ar: 'تبسة',             fr: 'Tébessa' },
  { code: 13, value: 'تلمسان',           ar: 'تلمسان',           fr: 'Tlemcen' },
  { code: 14, value: 'تيارت',            ar: 'تيارت',            fr: 'Tiaret' },
  { code: 15, value: 'تيزي وزو',         ar: 'تيزي وزو',         fr: 'Tizi Ouzou' },
  { code: 16, value: 'الجزائر',          ar: 'الجزائر',          fr: 'Alger' },
  { code: 17, value: 'الجلفة',           ar: 'الجلفة',           fr: 'Djelfa' },
  { code: 18, value: 'جيجل',             ar: 'جيجل',             fr: 'Jijel' },
  { code: 19, value: 'سطيف',             ar: 'سطيف',             fr: 'Sétif' },
  { code: 20, value: 'سعيدة',            ar: 'سعيدة',            fr: 'Saïda' },
  { code: 21, value: 'سكيكدة',           ar: 'سكيكدة',           fr: 'Skikda' },
  { code: 22, value: 'سيدي بلعباس',      ar: 'سيدي بلعباس',      fr: 'Sidi Bel Abbès' },
  { code: 23, value: 'عنابة',            ar: 'عنابة',            fr: 'Annaba' },
  { code: 24, value: 'قالمة',            ar: 'قالمة',            fr: 'Guelma' },
  { code: 25, value: 'قسنطينة',          ar: 'قسنطينة',          fr: 'Constantine' },
  { code: 26, value: 'المدية',           ar: 'المدية',           fr: 'Médéa' },
  { code: 27, value: 'مستغانم',          ar: 'مستغانم',          fr: 'Mostaganem' },
  { code: 28, value: 'المسيلة',          ar: 'المسيلة',          fr: "M'Sila" },
  { code: 29, value: 'معسكر',            ar: 'معسكر',            fr: 'Mascara' },
  { code: 30, value: 'ورقلة',            ar: 'ورقلة',            fr: 'Ouargla' },
  { code: 31, value: 'وهران',            ar: 'وهران',            fr: 'Oran' },
  { code: 32, value: 'البيض',            ar: 'البيض',            fr: 'El Bayadh' },
  { code: 33, value: 'إليزي',            ar: 'إليزي',            fr: 'Illizi' },
  { code: 34, value: 'برج بوعريريج',     ar: 'برج بوعريريج',     fr: 'Bordj Bou Arréridj' },
  { code: 35, value: 'بومرداس',          ar: 'بومرداس',          fr: 'Boumerdès' },
  { code: 36, value: 'الطارف',           ar: 'الطارف',           fr: 'El Tarf' },
  { code: 37, value: 'تندوف',            ar: 'تندوف',            fr: 'Tindouf' },
  { code: 38, value: 'تيسمسيلت',         ar: 'تيسمسيلت',         fr: 'Tissemsilt' },
  { code: 39, value: 'الوادي',           ar: 'الوادي',           fr: 'El Oued' },
  { code: 40, value: 'خنشلة',            ar: 'خنشلة',            fr: 'Khenchela' },
  { code: 41, value: 'سوق أهراس',        ar: 'سوق أهراس',        fr: 'Souk Ahras' },
  { code: 42, value: 'تيبازة',           ar: 'تيبازة',           fr: 'Tipaza' },
  { code: 43, value: 'ميلة',             ar: 'ميلة',             fr: 'Mila' },
  { code: 44, value: 'عين الدفلى',       ar: 'عين الدفلى',       fr: 'Aïn Defla' },
  { code: 45, value: 'النعامة',          ar: 'النعامة',          fr: 'Naâma' },
  { code: 46, value: 'عين تيموشنت',      ar: 'عين تيموشنت',      fr: 'Aïn Témouchent' },
  { code: 47, value: 'غرداية',           ar: 'غرداية',           fr: 'Ghardaïa' },
  { code: 48, value: 'غليزان',           ar: 'غليزان',           fr: 'Relizane' },
  { code: 49, value: 'تيميمون',          ar: 'تيميمون',          fr: 'Timimoun' },
  { code: 50, value: 'برج باجي مختار',   ar: 'برج باجي مختار',   fr: 'Bordj Badji Mokhtar' },
  { code: 51, value: 'أولاد جلال',       ar: 'أولاد جلال',       fr: 'Ouled Djellal' },
  { code: 52, value: 'بني عباس',         ar: 'بني عباس',         fr: 'Béni Abbès' },
  { code: 53, value: 'عين صالح',         ar: 'عين صالح',         fr: 'In Salah' },
  { code: 54, value: 'عين قزام',         ar: 'عين قزام',         fr: 'In Guezzam' },
  { code: 55, value: 'تقرت',             ar: 'تقرت',             fr: 'Touggourt' },
  { code: 56, value: 'جانت',             ar: 'جانت',             fr: 'Djanet' },
  { code: 57, value: 'المغير',           ar: 'المغير',           fr: 'El Mghair' },
  { code: 58, value: 'المنيعة',          ar: 'المنيعة',          fr: 'El Meniaa' },
]

/**
 * Flat array of Arabic wilaya names (kept for backward-compat with code
 * that previously consumed ALGERIA_WILAYAS directly, e.g. CartPage).
 * New code should prefer ALGERIA_WILAYAS_DATA.
 */
export const ALGERIA_WILAYAS: string[] = ALGERIA_WILAYAS_DATA.map(w => w.value)

export const ORDER_STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'في الانتظار',
  confirmed: 'مؤكد',
  processing: 'قيد المعالجة',
  shipped: 'تم الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي'
}

export const ORDER_STATUS_COLORS: Record<Order['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
}
