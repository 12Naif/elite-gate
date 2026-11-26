import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, Platform } from 'react-native';

// We mirror the layout ourselves (see <Row/>), so the native RTL switch stays off.
// This keeps web and native identical and allows switching language without restarting the app.
try { I18nManager.allowRTL(false); I18nManager.forceRTL(false); } catch {}

const en = {
  // auth
  welcome: 'Welcome to Elite Gate', welcomeSub: 'Sign in or create an account with your email.', password: 'Password', signIn: 'Sign in', signUp: 'Create account', haveAccount: 'Already have an account? Sign in', noAccount: 'New to Elite Gate? Create an account', checkInbox: 'Check your inbox and tap the confirmation link, then come back and sign in.', notConfirmedErr: 'Confirm your email first — check your inbox.', wrongLogin: 'Wrong email or password.', pwHint: 'At least 6 characters',
  email: 'Email', sendCode: 'Send code', code: 'Verification code', verify: 'Verify & continue',
  codeSent: 'We sent a code to', changeEmail: 'Change email', fullName: 'Your name',
  notConfigured: 'The app isn’t connected to the database yet. Add the Supabase URL and key, then reload.',
  // tabs
  home: 'Home', map: 'Map', tickets: 'Tickets', chats: 'Chats', profile: 'Profile',
  // home
  hi: 'Hi', whatThisWeekend: 'What are we doing this weekend?', all: 'All', upcoming: 'Upcoming events',
  music: 'Music', sports: 'Sports', shows: 'Shows', gaming: 'Gaming', camping: 'Camping', podcasts: 'Podcasts',
  from: 'From', newBadge: 'New', reviewsCount: 'reviews', seeAll: 'See all',
  // event
  aboutEvent: 'About this event', directions: 'Directions', ticketsFrom: 'Tickets from', getTickets: 'Get tickets',
  chooseTicket: 'Choose your ticket', left: 'left', soldOut: 'Sold out', reviews: 'Reviews', rateEvent: 'Rate this event',
  // checkout
  checkout: 'Checkout', quantity: 'Quantity', payWith: 'Pay with', payNow: 'Pay now', payLater: 'Pay later · no interest',
  wallet: 'Wallet', balance: 'Balance', applePay: 'Apple Pay', card: 'Card (mada / Visa)', tabby: 'Split in 4 with tabby', tamara: 'Split in 3 with tamara',
  subtotal: 'Subtotal', serviceFee: 'Service fee (15%)', total: 'Total', pay: 'Pay', demoPayNote: 'Demo: card, Apple Pay, tabby and tamara are simulated — no money is charged.',
  bookingConfirmed: 'Booking confirmed', viewTickets: 'View my tickets', maxPerUser: 'Max 4 tickets per person',
  // tickets
  myTickets: 'My tickets', noTickets: 'No tickets yet. Find an event on the home page.', active: 'Active', listed: 'Listed for resale', used: 'Used',
  liveCode: 'Live code · refreshes in', screenshotsWontWork: 'Screenshots won’t work at the gate', idChecked: 'Name checked at the gate',
  resell: 'Resell', sendToFriend: 'Send to a friend', cancelListing: 'Cancel listing', gate: 'Gate', type: 'Type',
  // resale
  resaleMarket: 'Resale market', resaleNote: 'Official resale only. Price capped at face value +10%. Every resold ticket gets a new QR in the buyer’s account.',
  sellTicket: 'Resell ticket', yourPrice: 'Your price (SAR)', faceValue: 'Face value', cap: 'Max allowed', listTicket: 'List ticket',
  sellerPaidNote: 'You get paid to your wallet when the buyer is scanned at the gate.', buy: 'Buy', noListings: 'No tickets listed right now.',
  verifiedSeller: 'Verified seller',
  // send
  sendTicket: 'Send ticket', friendUsername: 'Friend’s username', sendNote: 'Free and secure. Your friend gets a new QR; yours stops working. Each ticket can be sent once.',
  sent: 'Ticket sent',
  // wallet
  available: 'Available balance', topUp: 'Top up', topUpDemo: 'Add 100 SAR (demo)', activity: 'Activity', noActivity: 'No activity yet.',
  // chats
  newGroup: 'New group', groupName: 'Group name', addFriends: 'Add friends (usernames, comma separated)', linkEvent: 'Link to an event (optional)',
  create: 'Create', noChats: 'No chats yet. Create a group with your friends.', message: 'Message', send: 'Send', members: 'members',
  // profile & settings
  settings: 'Settings', language: 'Language', darkMode: 'Appearance', system: 'System', light: 'Light', dark: 'Dark',
  username: 'Username', signOut: 'Sign out', deleteAccount: 'Delete account', staffMode: 'Gate staff mode (demo)', scanner: 'Gate scanner',
  deleteWarn: 'This can’t be undone. Your account, tickets history, chats and wallet history will be deleted.',
  deleteNeedsNoTickets: 'Resell or send your active tickets first.', typeDelete: 'Type DELETE to confirm', deleteMyAccount: 'Delete my account', keep: 'Keep my account',
  save: 'Save', saved: 'Saved',
  // reviews
  howWas: 'How was', submit: 'Submit review', tellOthers: 'Tell others about it (optional)', onlyAttendees: 'Only people who attended can review.', noReviews: 'No reviews yet.',
  tag_sound: 'Sound', tag_performance: 'Performance', tag_entry: 'Fast entry', tag_org: 'Organisation', tag_venue: 'Venue', tag_parking: 'Parking',
  // scanner
  chooseGate: 'Choose your gate', pointAtQr: 'Point at the ticket QR', pasteCode: 'Or paste the code', check: 'Check',
  valid: 'Valid — let in', usedTitle: 'Don’t let in', usedSub: 'This ticket was already used', expiredTitle: 'Expired code', expiredSub: 'Probably a screenshot. Ask for the live ticket.',
  invalidTitle: 'Invalid ticket', invalidSub: 'Code not recognised or ticket was resold.', wrongGate: 'Wrong gate', goToGate: 'Send to gate', scanNext: 'Scan next', notStaff: 'Staff only',
  // errors
  sold_out: 'Sold out.', limit_reached: 'You reached the ticket limit for this event.', insufficient_balance: 'Not enough wallet balance.',
  above_cap: 'Price is above the resale cap.', not_allowed: 'Not allowed.', not_available: 'This listing is no longer available.',
  own_listing: 'That’s your own listing.', transfer_limit: 'This ticket was already sent once.', user_not_found: 'No user with that username.',
  not_attended: 'Only attendees can review.', has_active_tickets: 'Resell or send your active tickets first.', bad_amount: 'Invalid amount.',
  generic_error: 'Something went wrong. Try again.', retry: 'Try again', loading: 'Loading…', back: 'Back', done: 'Done', cancel: 'Cancel',
};
type Dict = typeof en;
const ar: Dict = {
  welcome: 'أهلًا في إيليت قيت', welcomeSub: 'سجّل دخولك أو أنشئ حساب بإيميلك.', password: 'كلمة المرور', signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب', haveAccount: 'عندك حساب؟ سجّل دخولك', noAccount: 'جديد في إيليت قيت؟ أنشئ حساب', checkInbox: 'افتح إيميلك واضغط رابط التأكيد، ثم ارجع وسجّل دخولك.', notConfirmedErr: 'أكّد إيميلك أول — شيك صندوق الوارد.', wrongLogin: 'الإيميل أو كلمة المرور غلط.', pwHint: '6 أحرف على الأقل',
  email: 'الإيميل', sendCode: 'أرسل الرمز', code: 'رمز التحقق', verify: 'تحقق وكمّل',
  codeSent: 'أرسلنا الرمز إلى', changeEmail: 'غيّر الإيميل', fullName: 'اسمك',
  notConfigured: 'التطبيق غير مربوط بقاعدة البيانات بعد. أضف رابط Supabase والمفتاح ثم أعد التحميل.',
  home: 'الرئيسية', map: 'الخريطة', tickets: 'التذاكر', chats: 'المحادثات', profile: 'حسابي',
  hi: 'هلا', whatThisWeekend: 'وش نسوي هالويكند؟', all: 'الكل', upcoming: 'الفعاليات القادمة',
  music: 'موسيقى', sports: 'رياضة', shows: 'عروض', gaming: 'ألعاب', camping: 'تخييم', podcasts: 'بودكاست',
  from: 'من', newBadge: 'جديدة', reviewsCount: 'تقييم', seeAll: 'عرض الكل',
  aboutEvent: 'عن الفعالية', directions: 'الاتجاهات', ticketsFrom: 'التذاكر من', getTickets: 'احجز تذكرتك',
  chooseTicket: 'اختر تذكرتك', left: 'متبقية', soldOut: 'نفدت', reviews: 'التقييمات', rateEvent: 'قيّم الفعالية',
  checkout: 'الدفع', quantity: 'العدد', payWith: 'الدفع عبر', payNow: 'ادفع الآن', payLater: 'ادفع لاحقًا · بدون فوائد',
  wallet: 'المحفظة', balance: 'الرصيد', applePay: 'Apple Pay', card: 'بطاقة (مدى / فيزا)', tabby: 'قسّمها على 4 مع تابي', tamara: 'قسّمها على 3 مع تمارا',
  subtotal: 'المجموع', serviceFee: 'رسوم الخدمة (15%)', total: 'الإجمالي', pay: 'ادفع', demoPayNote: 'تجريبي: البطاقة وApple Pay وتابي وتمارا محاكاة — ما فيه خصم فلوس.',
  bookingConfirmed: 'تم الحجز', viewTickets: 'عرض تذاكري', maxPerUser: 'بحد أقصى 4 تذاكر للشخص',
  myTickets: 'تذاكري', noTickets: 'ما عندك تذاكر. دوّر فعالية من الرئيسية.', active: 'فعّالة', listed: 'معروضة لإعادة البيع', used: 'مستخدمة',
  liveCode: 'كود مباشر · يتجدد بعد', screenshotsWontWork: 'لقطات الشاشة ما تنفع عند البوابة', idChecked: 'يتم التحقق من الاسم عند البوابة',
  resell: 'إعادة بيع', sendToFriend: 'أرسلها لخويك', cancelListing: 'إلغاء العرض', gate: 'البوابة', type: 'النوع',
  resaleMarket: 'سوق إعادة البيع', resaleNote: 'إعادة بيع رسمية فقط. السعر بحد أقصى +10% من الأصلي، وكل تذكرة تنتقل بـ QR جديد لحساب المشتري.',
  sellTicket: 'إعادة بيع التذكرة', yourPrice: 'سعرك (ر.س)', faceValue: 'السعر الأصلي', cap: 'الحد الأعلى', listTicket: 'اعرض التذكرة',
  sellerPaidNote: 'يوصلك المبلغ في المحفظة لما تنمسح تذكرة المشتري عند البوابة.', buy: 'اشترِ', noListings: 'ما فيه تذاكر معروضة الحين.',
  verifiedSeller: 'بائع موثّق',
  sendTicket: 'إرسال التذكرة', friendUsername: 'اسم المستخدم لخويك', sendNote: 'مجاني وآمن. خويك ياخذ QR جديد وحقك يتوقف. كل تذكرة تنرسل مرة وحدة.',
  sent: 'تم الإرسال',
  available: 'الرصيد المتاح', topUp: 'شحن', topUpDemo: 'أضف 100 ر.س (تجريبي)', activity: 'العمليات', noActivity: 'ما فيه عمليات.',
  newGroup: 'قروب جديد', groupName: 'اسم القروب', addFriends: 'أضف أخوياك (أسماء المستخدمين، بينها فاصلة)', linkEvent: 'اربطه بفعالية (اختياري)',
  create: 'إنشاء', noChats: 'ما عندك محادثات. سوّ قروب مع أخوياك.', message: 'رسالة', send: 'إرسال', members: 'أعضاء',
  settings: 'الإعدادات', language: 'اللغة', darkMode: 'المظهر', system: 'حسب الجهاز', light: 'فاتح', dark: 'ليلي',
  username: 'اسم المستخدم', signOut: 'تسجيل الخروج', deleteAccount: 'حذف الحساب', staffMode: 'وضع موظف البوابة (تجريبي)', scanner: 'ماسح البوابة',
  deleteWarn: 'ما ينفع التراجع. بينحذف حسابك وسجل تذاكرك ومحادثاتك ومحفظتك.',
  deleteNeedsNoTickets: 'أعد بيع تذاكرك الفعّالة أو أرسلها أول.', typeDelete: 'اكتب DELETE للتأكيد', deleteMyAccount: 'احذف حسابي', keep: 'خلّ حسابي',
  save: 'حفظ', saved: 'تم الحفظ',
  howWas: 'كيف كانت', submit: 'أرسل التقييم', tellOthers: 'اكتب تجربتك (اختياري)', onlyAttendees: 'التقييم فقط لمن حضر.', noReviews: 'ما فيه تقييمات.',
  tag_sound: 'الصوت', tag_performance: 'الأداء', tag_entry: 'سرعة الدخول', tag_org: 'التنظيم', tag_venue: 'المكان', tag_parking: 'المواقف',
  chooseGate: 'اختر بوابتك', pointAtQr: 'وجّه الكاميرا على QR التذكرة', pasteCode: 'أو الصق الكود', check: 'تحقق',
  valid: 'صالحة — دخّله', usedTitle: 'لا تدخّله', usedSub: 'التذكرة مستخدمة قبل', expiredTitle: 'كود منتهي', expiredSub: 'غالبًا لقطة شاشة. اطلب التذكرة المباشرة.',
  invalidTitle: 'تذكرة غير صالحة', invalidSub: 'الكود غير معروف أو التذكرة انباعت.', wrongGate: 'بوابة غلط', goToGate: 'وجّهه للبوابة', scanNext: 'التالي', notStaff: 'للموظفين فقط',
  sold_out: 'نفدت التذاكر.', limit_reached: 'وصلت الحد الأقصى من التذاكر لهذي الفعالية.', insufficient_balance: 'رصيد المحفظة ما يكفي.',
  above_cap: 'السعر أعلى من الحد المسموح.', not_allowed: 'غير مسموح.', not_available: 'العرض ما عاد متاح.',
  own_listing: 'هذا عرضك أنت.', transfer_limit: 'التذكرة انرسلت قبل.', user_not_found: 'ما فيه مستخدم بهالاسم.',
  not_attended: 'التقييم للحضور فقط.', has_active_tickets: 'أعد بيع تذاكرك الفعّالة أو أرسلها أول.', bad_amount: 'مبلغ غير صحيح.',
  generic_error: 'صار خطأ. جرّب مرة ثانية.', retry: 'جرّب مرة ثانية', loading: 'جاري التحميل…', back: 'رجوع', done: 'تم', cancel: 'إلغاء',
};
export type TKey = keyof Dict;
type Lang = 'en' | 'ar';

const Ctx = createContext<{ lang: Lang; rtl: boolean; t: (k: TKey) => string; setLang: (l: Lang) => void; L: <T>(enV: T, arV: T) => T }>({
  lang: 'en', rtl: false, t: k => en[k], setLang: () => {}, L: (a) => a,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  useEffect(() => { AsyncStorage.getItem('lang').then(v => (v === 'ar' || v === 'en') && setLangState(v)); }, []);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') { document.documentElement.lang = lang; }
  }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); AsyncStorage.setItem('lang', l); };
  const value = useMemo(() => {
    const d = lang === 'ar' ? ar : en;
    return { lang, rtl: lang === 'ar', t: (k: TKey) => d[k] ?? en[k], setLang, L: <T,>(a: T, b: T) => (lang === 'ar' ? b : a) };
  }, [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);

export function fmtDate(iso: string, lang: Lang) {
  const d = new Date(iso);
  return d.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
export function fmtTime(iso: string, lang: Lang) {
  return new Date(iso).toLocaleTimeString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { hour: 'numeric', minute: '2-digit' });
}
export function sar(n: number | string, lang: Lang) {
  const v = Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return lang === 'ar' ? `${v} ر.س` : `${v} SAR`;
}
