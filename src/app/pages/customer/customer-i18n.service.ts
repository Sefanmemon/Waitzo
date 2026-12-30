import { Injectable, signal } from '@angular/core';

export type CustomerLang = 'en' | 'hi' | 'gu';

export const CUSTOMER_LANGUAGES: { code: CustomerLang; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'gu', label: 'ગુજરાતી' },
];

type TranslationKey =
  | 'navJoin'
  | 'navServices'
  | 'navTrack'
  | 'navBook'
  | 'navCheckin'
  | 'navReschedule'
  | 'navFeedback'
  | 'signOut'
  | 'joinTitle'
  | 'joinSubtitle'
  | 'branchCodeLabel'
  | 'joinBtn'
  | 'servicesTitle'
  | 'servicesSubtitle'
  | 'detailsTitle'
  | 'detailsSubtitle'
  | 'generateToken'
  | 'tokenTitle'
  | 'tokenSubtitle'
  | 'trackTitle'
  | 'trackSubtitle'
  | 'bookTitle'
  | 'bookSubtitle'
  | 'checkinTitle'
  | 'checkinSubtitle'
  | 'rescheduleTitle'
  | 'rescheduleSubtitle'
  | 'feedbackTitle'
  | 'feedbackSubtitle';

const TRANSLATIONS: Record<CustomerLang, Record<TranslationKey, string>> = {
  en: {
    navJoin: 'QR Join',
    navServices: 'Services',
    navTrack: 'Queue status',
    navBook: 'Book slot',
    navCheckin: 'Check-in',
    navReschedule: 'Reschedule',
    navFeedback: 'Feedback',
    signOut: 'Sign out',
    joinTitle: 'Join queue via QR',
    joinSubtitle: 'Enter branch QR code or continue directly to select a service.',
    branchCodeLabel: 'Branch QR code',
    joinBtn: 'Select service',
    servicesTitle: 'Select a service',
    servicesSubtitle: 'Choose an open counter queue at Main branch.',
    detailsTitle: 'Your details',
    detailsSubtitle: 'Enter contact info to receive live turn alerts.',
    generateToken: 'Get queue token',
    tokenTitle: 'Your token is ready',
    tokenSubtitle: 'Show this token number when called to your counter.',
    trackTitle: 'Live queue status',
    trackSubtitle: 'Real-time token progress and estimated wait time.',
    bookTitle: 'Book an appointment',
    bookSubtitle: 'Reserve a time slot in advance.',
    checkinTitle: 'Appointment check-in',
    checkinSubtitle: 'Confirm arrival at Main branch.',
    rescheduleTitle: 'Reschedule appointment',
    rescheduleSubtitle: 'Pick a different date or time slot.',
    feedbackTitle: 'Share your feedback',
    feedbackSubtitle: 'Rate your visit experience at Waitzo Clinic.',
  },
  hi: {
    navJoin: 'QR जॉइन',
    navServices: 'सेवाएँ',
    navTrack: 'कतार स्थिति',
    navBook: 'बुक करें',
    navCheckin: 'चेक-इन',
    navReschedule: 'समय बदलें',
    navFeedback: 'प्रतिक्रिया',
    signOut: 'लॉग आउट',
    joinTitle: 'QR से कतार में जुड़ें',
    joinSubtitle: 'शाखा कोड दर्ज करें या सेवा चुनने के लिए आगे बढ़ें।',
    branchCodeLabel: 'शाखा QR कोड',
    joinBtn: 'सेवा चुनें',
    servicesTitle: 'सेवा चुनें',
    servicesSubtitle: 'मेन ब्रांच पर खुली कतार चुनें।',
    detailsTitle: 'आपका विवरण',
    detailsSubtitle: 'लाइव अपडेट पाने के लिए संपर्क जानकारी भरें।',
    generateToken: 'टोकन प्राप्त करें',
    tokenTitle: 'आपका टोकन तैयार है',
    tokenSubtitle: 'काउंटर पर बुलाए जाने पर यह टोकन नंबर दिखाएं।',
    trackTitle: 'लाइव कतार स्थिति',
    trackSubtitle: 'रियल-टाइम टोकन प्रगति और अनुमानित प्रतीक्षा।',
    bookTitle: 'अपॉइंटमेंट बुक करें',
    bookSubtitle: 'पहले से समय स्लॉट आरक्षित करें।',
    checkinTitle: 'अपॉइंटमेंट चेक-इन',
    checkinSubtitle: 'मेन ब्रांच पर पहुंचने की पुष्टि करें।',
    rescheduleTitle: 'अपॉइंटमेंट बदलें',
    rescheduleSubtitle: 'नया दिन या समय स्लॉट चुनें।',
    feedbackTitle: 'अपनी प्रतिक्रिया दें',
    feedbackSubtitle: 'अपनी विज़िट के अनुभव को रेट करें।',
  },
  gu: {
    navJoin: 'QR જોડાઓ',
    navServices: 'સેવાઓ',
    navTrack: 'કતાર સ્થિતિ',
    navBook: 'બુક કરો',
    navCheckin: 'ચેક-ઇન',
    navReschedule: 'સમય બદલો',
    navFeedback: 'પ્રતિસાદ',
    signOut: 'લૉગ આઉટ',
    joinTitle: 'QR દ્વારા કતારમાં જોડાઓ',
    joinSubtitle: 'શાખા કોડ દાખલ કરો અથવા સેવા પસંદ કરવા આગળ વધો.',
    branchCodeLabel: 'શાખા QR કોડ',
    joinBtn: 'સેવા પસંદ કરો',
    servicesTitle: 'સેવા પસંદ કરો',
    servicesSubtitle: 'મેઇન બ્રાન્ચ પર ખુલ્લી કતાર પસંદ કરો.',
    detailsTitle: 'તમારી વિગતો',
    detailsSubtitle: 'લાઇવ અપડેટ માટે સંપર્ક માહિતી ભરો.',
    generateToken: 'ટોકન મેળવો',
    tokenTitle: 'તમારું ટોકન તૈયાર છે',
    tokenSubtitle: 'કાઉન્ટર પર બોલાવવામાં આવે ત્યારે આ નંબર બતાવો.',
    trackTitle: 'લાઇવ કતાર સ્થિતિ',
    trackSubtitle: 'રીઅલ-ટાઇમ ટોકન પ્રગતિ અને અંદાજિત સમય.',
    bookTitle: 'એપોઇન્ટમેન્ટ બુક કરો',
    bookSubtitle: 'અગાઉથી સમય સ્લોટ અનામત કરો.',
    checkinTitle: 'એપોઇન્ટમેન્ટ ચેક-ઇન',
    checkinSubtitle: 'મેઇન બ્રાન્ચ પર આગમનની પુષ્ટિ કરો.',
    rescheduleTitle: 'એપોઇન્ટમેન્ટ બદલો',
    rescheduleSubtitle: 'નવી તારીખ અથવા સમય પસંદ કરો.',
    feedbackTitle: 'તમારો પ્રતિસાદ આપો',
    feedbackSubtitle: 'તમારી મુલાકાતના અનુભવને રેટ કરો.',
  },
};

@Injectable({
  providedIn: 'root',
})
export class CustomerI18nService {
  readonly lang = signal<CustomerLang>('en');

  setLanguage(code: CustomerLang): void {
    this.lang.set(code);
  }

  t(key: TranslationKey): string {
    return TRANSLATIONS[this.lang()][key];
  }
}
