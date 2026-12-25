export interface BilingualText {
  bn: string;
  en: string;
}

export interface SiteContentData {
  branding: {
    name: BilingualText;
    logoUrl: string;
    address: BilingualText;
    shortLocation: BilingualText;
    hotline: string;
    intlPhone: string;
    email: string;
    website: string;
    hours: BilingualText;
    googleMapsUrl: string;
    plusCode: string;
    navEmergencyLabel: BilingualText;
    navAppointmentLabel: BilingualText;
    footerDescription: BilingualText;
    footerBadge: BilingualText;
    footerDepartments: BilingualText[];
    developerName: string;
    developerUrl: string;
  };
  home: {
    quickHighlights: Array<{
      icon: string;
      title: BilingualText;
      desc: BilingualText;
    }>;
    about: {
      eyebrow: BilingualText;
      headingLine1: BilingualText;
      headingLine2: BilingualText;
      quote: BilingualText;
      description: BilingualText;
      imageUrl: string;
      ratingScore: BilingualText;
      ratingLabel: BilingualText;
      ctaLabel: BilingualText;
      trustLabel: BilingualText;
      stat1Value: BilingualText;
      stat1Label: BilingualText;
      stat2Label: BilingualText;
    };
    counters: Array<{
      icon: string;
      value: BilingualText;
      label: BilingualText;
      sub: BilingualText;
    }>;
    doctorsSection: {
      eyebrow: BilingualText;
      title: BilingualText;
      subtitle: BilingualText;
      ctaLabel: BilingualText;
    };
    processSection: {
      eyebrow: BilingualText;
      title: BilingualText;
      steps: Array<{
        stepBn: string;
        stepEn: string;
        icon: string;
        title: BilingualText;
        desc: BilingualText;
      }>;
    };
    servicesSection: {
      eyebrow: BilingualText;
      title: BilingualText;
      ctaLabel: BilingualText;
    };
    whyChooseUs: {
      eyebrow: BilingualText;
      title: BilingualText;
      description: BilingualText;
      cards: Array<{
        icon: string;
        title: BilingualText;
        desc: BilingualText;
      }>;
    };
    testimonialsSection: {
      eyebrow: BilingualText;
      title: BilingualText;
      items: Array<{
        name: BilingualText;
        role: BilingualText;
        quote: BilingualText;
        rating: number;
      }>;
    };
    faqSection: {
      eyebrow: BilingualText;
      title: BilingualText;
      description: BilingualText;
      callEyebrow: BilingualText;
      callBtnLabel: BilingualText;
      items: Array<{
        q: BilingualText;
        a: BilingualText;
      }>;
    };
    blogSection: {
      eyebrow: BilingualText;
      title: BilingualText;
      ctaLabel: BilingualText;
    };
    ctaBanner: {
      eyebrow: BilingualText;
      title: BilingualText;
      subtitle: BilingualText;
      primaryBtn: BilingualText;
      secondaryBtn: BilingualText;
    };
  };
  doctorsPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
  };
  servicesPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
    bookCta: BilingualText;
  };
  appointmentPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
    emergencyTitle: BilingualText;
    emergencyDesc: BilingualText;
    emergencyLabel: BilingualText;
    clinicHoursTitle: BilingualText;
    clinicHoursRows: Array<{
      day: BilingualText;
      time: BilingualText;
      highlight?: boolean;
    }>;
    privacyTitle: BilingualText;
    privacyDesc: BilingualText;
  };
  blogPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
  };
  contactPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
    hotlineTitle: BilingualText;
    hotlineSub: BilingualText;
    campusTitle: BilingualText;
    mapCta: BilingualText;
    emailTitle: BilingualText;
    hoursTitle: BilingualText;
    emergencyHoursNote: BilingualText;
  };
  rulesPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
    rules: Array<{
      icon: string;
      title: BilingualText;
      pointsBn: string[];
      pointsEn: string[];
    }>;
    bottomNoticeTitle: BilingualText;
    bottomNoticeDesc: BilingualText;
    bottomCta: BilingualText;
  };
  termsPage: {
    eyebrow: BilingualText;
    title: BilingualText;
    subtitle: BilingualText;
    lastUpdated: BilingualText;
    sections: Array<{
      icon: string;
      title: BilingualText;
      body: BilingualText;
    }>;
    contactTitle: BilingualText;
    contactDesc: BilingualText;
    rulesCta: BilingualText;
    contactCta: BilingualText;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  branding: {
    name: {
      bn: 'ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)',
      en: 'Trust One Hospital (Pvt.)',
    },
    logoUrl: '/logo.png',
    address: {
      bn: 'হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।',
      en: 'Hospital Road (Opposite Old Passport Office), Maizdee, Noakhali.',
    },
    shortLocation: {
      bn: 'মাইজদী, নোয়াখালী',
      en: 'Maizdee, Noakhali',
    },
    hotline: '01895-613801',
    intlPhone: '+880 1895 613 801',
    email: 'trustonehospitalpvt@gmail.com',
    website: 'trustonehospitalpvt.com',
    hours: {
      bn: 'সকাল ৯:০০ – রাত ৯:০০',
      en: '9:00 AM – 9:00 PM',
    },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Trust+One+Hospital+Hospital+Road+Maijdee+Noakhali',
    plusCode: 'V3CR+WGQ, Noakhali',
    navEmergencyLabel: {
      bn: 'জরুরি সেবা',
      en: 'Emergency',
    },
    navAppointmentLabel: {
      bn: 'অ্যাপয়েন্টমেন্ট',
      en: 'Appointment',
    },
    footerDescription: {
      bn: 'মাইজদী, নোয়াখালীর নির্ভরযোগ্য আধুনিক স্বাস্থ্যসেবা কেন্দ্র। অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক, আধুনিক ডায়াগনস্টিক ও তাৎক্ষণিক SMS অ্যাপয়েন্টমেন্ট সুবিধা।',
      en: 'A trusted modern healthcare center in Maizdee, Noakhali — featuring 18+ specialist doctors, modern diagnostics, and instant SMS appointment confirmation.',
    },
    footerBadge: {
      bn: '২৪/৭ জরুরি সেবা ও অনলাইন বুকিং',
      en: '24/7 Emergency Care & Online Booking',
    },
    footerDepartments: [
      { bn: 'মেডিসিন ও হৃদরোগ বিভাগ', en: 'Medicine & Cardiology' },
      { bn: 'নিউরো-মেডিসিন ও সার্জারি', en: 'Neuro-Medicine & Surgery' },
      { bn: 'নবজাতক, শিশু ও শিশু সার্জারি', en: 'Pediatrics, Neonatology & Surgery' },
      { bn: 'গাইনী, বন্ধ্যাত্ব ও স্ত্রীরোগ', en: 'Gynecology & Obstetrics' },
      { bn: 'অর্থোপেডিক্স, ইউরোলজি ও ইএনটি', en: 'Orthopedics, Urology & ENT' },
      { bn: 'বার্ন, প্লাস্টিক ও চর্মরোগ বিভাগ', en: 'Burn, Plastic Surgery & Dermatology' },
    ],
    developerName: 'Omar Faruk',
    developerUrl: 'https://omar.alposoftbd.com',
  },
  home: {
    quickHighlights: [
      {
        icon: 'Ambulance',
        title: { bn: '২৪/৭ জরুরি বিভাগ', en: '24/7 Emergency Unit' },
        desc: {
          bn: 'যেকোনো জরুরি পরিস্থিতিতে সার্বক্ষণিক চিকিৎসক ও অ্যাম্বুলেন্স সেবা।',
          en: 'Round-the-clock doctors and ambulance support for any emergency.',
        },
      },
      {
        icon: 'Stethoscope',
        title: { bn: '১৮+ বিশেষজ্ঞ চিকিৎসক', en: '18+ Specialist Doctors' },
        desc: {
          bn: 'মেডিসিন, হৃদরোগ, নিউরো, শিশু, গাইনী ও সার্জারির শীর্ষ চিকিৎসকবৃন্দ।',
          en: 'Leading specialists in Medicine, Cardiology, Neuro, Pediatrics, Gynecology & Surgery.',
        },
      },
      {
        icon: 'MessageSquareText',
        title: { bn: 'তাৎক্ষণিক SMS বুকিং', en: 'Instant SMS Booking' },
        desc: {
          bn: 'অনলাইনে বুক করলেই ডাক্তারের নাম, তারিখ ও সময়সহ সরাসরি SMS।',
          en: 'Book online and receive an instant SMS with doctor, date, and time.',
        },
      },
      {
        icon: 'Microscope',
        title: { bn: 'আধুনিক ডায়াগনস্টিক', en: 'Modern Diagnostics' },
        desc: {
          bn: 'নির্ভুল প্যাথলজি, আল্ট্রাসনোগ্রাফি ও আধুনিক পরীক্ষা-নিরীক্ষার সুবিধা।',
          en: 'Accurate pathology, ultrasonography, and modern laboratory testing.',
        },
      },
    ],
    about: {
      eyebrow: { bn: '// আমাদের সম্পর্কে', en: '// ABOUT US' },
      headingLine1: {
        bn: 'যেখানে আন্তরিকতার সাথে',
        en: 'Where Compassion Meets',
      },
      headingLine2: {
        bn: 'মিলিত হয় আধুনিক চিকিৎসা',
        en: 'Modern Healthcare',
      },
      quote: {
        bn: '“ট্রাস্ট ওয়ান শুধু একটি হাসপাতাল নয় — এটি সুস্থতার একটি বিশ্বস্ত ঠিকানা।”',
        en: '“Trust One is not just a hospital — it is a trusted destination for healing.”',
      },
      description: {
        bn: 'আধুনিক চিকিৎসা প্রযুক্তি ও মানবিক সেবার সমন্বয়ে মাইজদী, নোয়াখালীতে প্রতিষ্ঠিত ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)। আমাদের অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক, আধুনিক ডায়াগনস্টিক সুবিধা এবং রোগী-বান্ধব পরিবেশ আমাদেরকে নোয়াখালীর অন্যতম বিশ্বস্ত স্বাস্থ্যসেবা কেন্দ্রে পরিণত করেছে। আমরা স্বচ্ছ, সাশ্রয়ী এবং মানসম্মত চিকিৎসায় বিশ্বাসী।',
        en: 'Established in Maizdee, Noakhali, Trust One Hospital (Pvt.) combines modern medical technology with compassionate care. Our experienced specialists, modern diagnostic facilities, and patient-friendly environment make us one of the most trusted healthcare centers in Noakhali.',
      },
      imageUrl:
        'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=85',
      ratingScore: { bn: '৪.৯/৫', en: '4.9/5' },
      ratingLabel: {
        bn: 'রোগীদের মতামতের ভিত্তিতে ৫,০০০+ রিভিউ।',
        en: 'Based on 5,000+ verified patient reviews.',
      },
      ctaLabel: {
        bn: 'আমাদের সম্পর্কে আরও জানুন',
        en: 'Learn More About Us',
      },
      trustLabel: {
        bn: '১০,০০০+ রোগীর আস্থা',
        en: 'Trusted by 10,000+ patients',
      },
      stat1Value: { bn: '৯৮%', en: '98%' },
      stat1Label: { bn: 'রোগীর সন্তুষ্টি', en: 'Patient Satisfaction' },
      stat2Label: { bn: 'বিশেষজ্ঞ চিকিৎসক', en: 'Specialist Doctors' },
    },
    counters: [
      {
        icon: 'Stethoscope',
        value: { bn: '', en: '' }, // blank = auto doctor count
        label: { bn: 'বিশেষজ্ঞ চিকিৎসক', en: 'Specialist Doctors' },
        sub: {
          bn: 'অভিজ্ঞ ও নিবন্ধিত ডাক্তার',
          en: 'Experienced & registered doctors',
        },
      },
      {
        icon: 'HeartPulse',
        value: { bn: '', en: '' }, // blank = auto department count
        label: { bn: 'চিকিৎসা বিভাগ', en: 'Medical Departments' },
        sub: { bn: 'মাল্টি-স্পেশালিটি সেবা', en: 'Multi-specialty care' },
      },
      {
        icon: 'Users',
        value: { bn: '৪৫,০০০+', en: '45,000+' },
        label: { bn: 'সন্তুষ্ট রোগী', en: 'Satisfied Patients' },
        sub: {
          bn: 'নোয়াখালী ও আশেপাশে আস্থা',
          en: 'Trusted across Noakhali',
        },
      },
      {
        icon: 'MessageSquareText',
        value: { bn: 'সরাসরি', en: 'Instant' },
        label: { bn: 'SMS কনফার্মেশন', en: 'SMS Confirmation' },
        sub: {
          bn: 'ডাক্তার, তারিখ ও সময়সহ',
          en: 'With doctor, date & time',
        },
      },
    ],
    doctorsSection: {
      eyebrow: { bn: '// বিশেষজ্ঞ চিকিৎসকবৃন্দ', en: '// OUR SPECIALISTS' },
      title: {
        bn: 'আমাদের অভিজ্ঞ ডাক্তারদের তালিকা',
        en: 'Meet Our Experienced Doctors',
      },
      subtitle: {
        bn: 'যেকোনো চিকিৎসকের বিস্তারিত বাটনে ক্লিক করে তাঁর সম্পূর্ণ যোগ্যতা ও চেম্বারের সময় দেখুন এবং সরাসরি অ্যাপয়েন্টমেন্ট বুক করুন।',
        en: 'Click Details on any doctor to view full qualifications and chamber timings, or book an appointment directly.',
      },
      ctaLabel: { bn: 'সকল ডাক্তার দেখুন', en: 'View All Doctors' },
    },
    processSection: {
      eyebrow: { bn: '// সহজ ৩টি ধাপ', en: '// 3 SIMPLE STEPS' },
      title: {
        bn: 'কীভাবে সহজে অ্যাপয়েন্টমেন্ট বুক করবেন',
        en: 'How to Book an Appointment Easily',
      },
      steps: [
        {
          stepBn: '০১',
          stepEn: '01',
          icon: 'Stethoscope',
          title: { bn: 'বিশেষজ্ঞ চিকিৎসক নির্বাচন', en: 'Choose a Specialist' },
          desc: {
            bn: 'বিভাগ অনুযায়ী ১৮+ বিশেষজ্ঞ চিকিৎসকের যোগ্যতা, অভিজ্ঞতা ও চেম্বারের সময়সূচী দেখে আপনার পছন্দের ডাক্তার বেছে নিন।',
            en: 'Browse 18+ specialists by department, review qualifications and chamber timings, and select your preferred doctor.',
          },
        },
        {
          stepBn: '০২',
          stepEn: '02',
          icon: 'CalendarCheck',
          title: { bn: 'অনলাইনে সহজ বুকিং', en: 'Easy Online Booking' },
          desc: {
            bn: 'রোগীর নাম, মোবাইল নম্বর, পছন্দসই তারিখ ও সময় দিয়ে মাত্র ৩০ সেকেন্ডে অ্যাপয়েন্টমেন্ট কনফার্ম করুন।',
            en: 'Enter patient name, mobile number, preferred date and time slot to confirm your appointment in 30 seconds.',
          },
        },
        {
          stepBn: '০৩',
          stepEn: '03',
          icon: 'MessageSquareText',
          title: { bn: 'সরাসরি SMS কনফার্মেশন', en: 'Instant SMS Confirmation' },
          desc: {
            bn: 'বুকিং সম্পন্ন হলেই আপনার মোবাইলে ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোডসহ তাৎক্ষণিক SMS চলে যাবে।',
            en: 'Receive an immediate SMS with the doctor’s name, appointment date, time slot, and serial code on your phone.',
          },
        },
      ],
    },
    servicesSection: {
      eyebrow: { bn: '// আমাদের সেবাসমূহ', en: '// OUR SERVICES' },
      title: {
        bn: 'বিশেষায়িত চিকিৎসা ও ডায়াগনস্টিক সেবা',
        en: 'Specialized Medical & Diagnostic Services',
      },
      ctaLabel: { bn: 'সকল সেবা দেখুন', en: 'View All Services' },
    },
    whyChooseUs: {
      eyebrow: {
        bn: '// কেন ট্রাস্ট ওয়ান হাসপাতাল',
        en: '// WHY TRUST ONE HOSPITAL',
      },
      title: {
        bn: 'অনলাইন অ্যাপয়েন্টমেন্ট বুক করলেই সাথে সাথে SMS কনফার্মেশন',
        en: 'Instant SMS Confirmation with Every Online Booking',
      },
      description: {
        bn: 'রোগী ও পরিবারের সুবিধার্থে আমাদের ডিজিটাল অ্যাপয়েন্টমেন্ট সিস্টেম সরাসরি ডাটাবেজ ও BulkSMSBD-এর সাথে যুক্ত। বুকিং সম্পন্ন হলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোড SMS আকারে আপনার মোবাইলে চলে যাবে।',
        en: 'For the convenience of patients and families, our digital booking system connects directly to our database and BulkSMSBD. Once confirmed, the doctor’s name, date, time, and serial code are sent straight to your phone.',
      },
      cards: [
        {
          icon: 'MessageSquareText',
          title: { bn: 'তাৎক্ষণিক SMS নোটিফিকেশন', en: 'Instant SMS Alerts' },
          desc: {
            bn: 'ডাক্তারের নাম, তারিখ, সময় ও বুকিং কোড সরাসরি আপনার মোবাইলে।',
            en: 'Doctor’s name, date, time, and booking code sent directly to your phone.',
          },
        },
        {
          icon: 'Award',
          title: { bn: '১৮+ শীর্ষ বিশেষজ্ঞ', en: '18+ Top Specialists' },
          desc: {
            bn: 'ঢাকা, চট্টগ্রাম ও নোয়াখালী মেডিকেল কলেজের অভিজ্ঞ চিকিৎসকবৃন্দ।',
            en: 'Experienced doctors from Dhaka, Chattogram & Noakhali medical colleges.',
          },
        },
        {
          icon: 'Clock',
          title: { bn: 'সুনির্দিষ্ট চেম্বার সময়', en: 'Clear Chamber Hours' },
          desc: {
            bn: 'প্রতিটি ডাক্তারের নির্ধারিত দিন ও সময় দেখে সহজেই সিরিয়াল দিন।',
            en: 'View each doctor’s scheduled days and hours before booking your serial.',
          },
        },
        {
          icon: 'ShieldCheck',
          title: { bn: 'মানসম্মত ও নিরাপদ সেবা', en: 'Quality & Safe Care' },
          desc: {
            bn: 'আধুনিক যন্ত্রপাতি, পরিচ্ছন্ন পরিবেশ ও আন্তরিক রোগী সেবা।',
            en: 'Modern equipment, hygienic environment, and compassionate patient care.',
          },
        },
      ],
    },
    testimonialsSection: {
      eyebrow: { bn: '// রোগীদের মতামত', en: '// PATIENT TESTIMONIALS' },
      title: { bn: 'রোগীদের আস্থা ও ভালোবাসা', en: 'Trusted by Our Patients' },
      items: [
        {
          name: { bn: 'নাজমুল হাসান', en: 'Nazmul Hasan' },
          role: {
            bn: 'কার্ডিওলজি রোগী · মাইজদী',
            en: 'Cardiology Patient · Maizdee',
          },
          quote: {
            bn: 'অনলাইনে সিরিয়াল দেওয়ার সাথে সাথে মোবাইলে ডাক্তারের নাম ও সময়সহ কনফার্মেশন SMS পেয়েছি। কোনো ঝামেলা ছাড়াই নির্ধারিত সময়ে ডাক্তার দেখাতে পেরেছি।',
            en: 'Right after booking online, I received an SMS with the doctor’s name and time. I consulted on time without any hassle.',
          },
          rating: 5,
        },
        {
          name: { bn: 'সালমা আক্তার', en: 'Salma Akter' },
          role: {
            bn: 'গাইনী ও প্রসূতি বিভাগ · নোয়াখালী',
            en: 'Gynecology & Obstetrics · Noakhali',
          },
          quote: {
            bn: 'ট্রাস্ট ওয়ান হাসপাতালের পরিবেশ খুবই পরিচ্ছন্ন এবং চিকিৎসক ও নার্সদের ব্যবহার অত্যন্ত আন্তরিক। সময়মতো রিপোর্ট ও সঠিক চিকিৎসা পেয়েছি।',
            en: 'The environment at Trust One Hospital is very clean and the doctors and nurses are genuinely caring. Reports and treatment were timely.',
          },
          rating: 5,
        },
        {
          name: { bn: 'কামরুল ইসলাম', en: 'Kamrul Islam' },
          role: {
            bn: 'শিশুরোগ অভিভাবক · বেগমগঞ্জ',
            en: 'Pediatric Guardian · Begumganj',
          },
          quote: {
            bn: 'বাচ্চার চিকিৎসার জন্য শিশু বিশেষজ্ঞের ডিটেইলস ও চেম্বার টাইম ওয়েবসাইটেই দেখে সরাসরি বুক করেছি। নোয়াখালীতে এমন আধুনিক সেবা সত্যিই প্রশংসনীয়।',
            en: 'I checked the pediatrician’s profile and chamber schedule right on the website and booked directly. Such modern service in Noakhali is truly commendable.',
          },
          rating: 5,
        },
      ],
    },
    faqSection: {
      eyebrow: { bn: '// সাধারণ জিজ্ঞাসা', en: '// FREQUENTLY ASKED' },
      title: {
        bn: 'অ্যাপয়েন্টমেন্ট ও সেবা সংক্রান্ত প্রশ্নোত্তর',
        en: 'Questions About Appointments & Services',
      },
      description: {
        bn: 'অ্যাপয়েন্টমেন্ট বুকিং, SMS কনফার্মেশন, চেম্বারের সময়সূচী বা জরুরি যোগাযোগ সম্পর্কে সাধারণ প্রশ্নগুলোর উত্তর এখানে দেওয়া হলো।',
        en: 'Find answers to common questions about online booking, SMS confirmations, chamber timings, and emergency care.',
      },
      callEyebrow: { bn: 'সরাসরি কথা বলুন', en: 'SPEAK WITH US DIRECTLY' },
      callBtnLabel: { bn: 'কল করুন', en: 'Call' },
      items: [
        {
          q: {
            bn: 'অনলাইনে অ্যাপয়েন্টমেন্ট বুক করলে কি সাথে সাথে SMS পাবো?',
            en: 'Will I receive an instant SMS after booking an online appointment?',
          },
          a: {
            bn: 'হ্যাঁ! অ্যাপয়েন্টমেন্ট কনফার্ম করার সাথে সাথে আপনার দেওয়া মোবাইল নম্বরে BulkSMSBD-এর মাধ্যমে অটোমেটিক কনফার্মেশন SMS চলে যাবে—যেখানে ডাক্তারের নাম, তারিখ, সময়, বুকিং কোড এবং হটলাইন নম্বর উল্লেখ থাকবে।',
            en: 'Yes! As soon as you confirm your booking, an automatic confirmation SMS is sent to your mobile number via BulkSMSBD with the doctor’s name, date, time, booking code, and hotline number.',
          },
        },
        {
          q: {
            bn: 'ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ) কোথায় অবস্থিত?',
            en: 'Where is Trust One Hospital (Pvt.) located?',
          },
          a: {
            bn: 'আমাদের ঠিকানা: হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।',
            en: 'Our address is Hospital Road (Opposite the Old Passport Office), Maizdee, Noakhali.',
          },
        },
        {
          q: {
            bn: 'ফোনে সিরিয়াল বা অ্যাপয়েন্টমেন্ট নেওয়ার নম্বর কোনটি?',
            en: 'What is the phone number for appointments and serials?',
          },
          a: {
            bn: 'সকল বিশেষজ্ঞ চিকিৎসকের অ্যাপয়েন্টমেন্ট ও তথ্যের জন্য কল করুন 01895-613801। এছাড়া চর্ম ও যৌনরোগ বিশেষজ্ঞ ডাঃ মোঃ ওয়ালী উদ্দিন মাসুদের জন্য আলাদা সিরিয়াল নম্বর 01770-033500।',
            en: 'Call 01895-613801 for appointments and information for all specialist doctors. For Dermatology specialist Dr. Md. Wali Uddin Masud, the dedicated serial number is 01770-033500.',
          },
        },
        {
          q: {
            bn: 'ডাক্তারদের চেম্বারের সময়সূচী কীভাবে দেখবো?',
            en: 'How can I check doctors’ chamber schedules?',
          },
          a: {
            bn: "যেকোনো চিকিৎসকের কার্ডের 'বিস্তারিত' বাটনে ক্লিক করলে তাঁর পূর্ণাঙ্গ শিক্ষাগত যোগ্যতা, অভিজ্ঞতা, চেম্বারের দিন-সময় এবং সরাসরি বুকিং ফর্ম দেখতে পারবেন।",
            en: "Click the 'Details' button on any doctor’s card to view their full qualifications, experience, chamber days and hours, and direct booking form.",
          },
        },
        {
          q: {
            bn: 'শুক্রবার কি চেম্বার ও জরুরি বিভাগ খোলা থাকে?',
            en: 'Are chambers and the emergency department open on Fridays?',
          },
          a: {
            bn: 'আমাদের ইমার্জেন্সি ও জরুরি সেবা ২৪ ঘণ্টা খোলা থাকে। কিছু বিশেষজ্ঞ চিকিৎসক শুক্রবার ব্যতীত প্রতিদিন বসেন; নির্দিষ্ট চিকিৎসকের শুক্রবারের সময়সূচী নিশ্চিত হতে 01895-613801 নম্বরে যোগাযোগ করুন।',
            en: 'Our Emergency department is open 24/7. Some specialists see patients daily except Friday; please call 01895-613801 to confirm a specific doctor’s Friday schedule.',
          },
        },
      ],
    },
    blogSection: {
      eyebrow: { bn: '// স্বাস্থ্য পরামর্শ', en: '// HEALTH ARTICLES' },
      title: {
        bn: 'সাম্প্রতিক স্বাস্থ্য নিবন্ধসমূহ',
        en: 'Latest Health Articles',
      },
      ctaLabel: { bn: 'সকল নিবন্ধ পড়ুন', en: 'Read All Articles' },
    },
    ctaBanner: {
      eyebrow: {
        bn: 'আজই চিকিৎসা পরামর্শ প্রয়োজন?',
        en: 'Need Medical Consultation Today?',
      },
      title: {
        bn: 'আজই আপনার পছন্দের বিশেষজ্ঞ চিকিৎসকের অ্যাপয়েন্টমেন্ট বুক করুন',
        en: 'Book an Appointment with Your Preferred Specialist Today',
      },
      subtitle: {
        bn: 'অনলাইনে বুক করলেই সাথে সাথে SMS কনফার্মেশন পাবেন।',
        en: 'Book online and get instant SMS confirmation right away.',
      },
      primaryBtn: { bn: 'অ্যাপয়েন্টমেন্ট নিন', en: 'Book Appointment' },
      secondaryBtn: { bn: 'জরুরি কল করুন', en: 'Call Emergency' },
    },
  },
  doctorsPage: {
    eyebrow: {
      bn: 'ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ) · মাইজদী, নোয়াখালী',
      en: 'Trust One Hospital (Pvt.) · Maizdee, Noakhali',
    },
    title: {
      bn: 'বিশেষজ্ঞ চিকিৎসকদের তালিকা',
      en: 'Specialist Doctors Directory',
    },
    subtitle: {
      bn: 'আমাদের অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকদের বিস্তারিত তথ্য, শিক্ষাগত যোগ্যতা ও চেম্বারের সময়সূচী দেখুন এবং সরাসরি অনলাইনে অ্যাপয়েন্টমেন্ট বুক করুন।',
      en: 'Explore full profiles, qualifications, and chamber schedules of our experienced specialists and book your appointment online.',
    },
  },
  servicesPage: {
    eyebrow: { bn: 'আধুনিক চিকিৎসা সেবা', en: 'Clinical Excellence' },
    title: {
      bn: 'চিকিৎসা বিভাগ ও সেবাসমূহ',
      en: 'Medical Departments & Services',
    },
    subtitle: {
      bn: 'ট্রাস্ট ওয়ান হাসপাতালের বিশেষায়িত চিকিৎসা বিভাগ, আধুনিক ডায়াগনস্টিক প্রযুক্তি ও মানসম্মত সেবাসমূহ সম্পর্কে বিস্তারিত জানুন।',
      en: 'Explore our specialized departments powered by advanced clinical technology and compassionate care at Trust One Hospital.',
    },
    bookCta: { bn: 'এই বিভাগে বুক করুন', en: 'Book Department Visit' },
  },
  appointmentPage: {
    eyebrow: {
      bn: 'অনলাইন অ্যাপয়েন্টমেন্ট · ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)',
      en: 'Online Appointment · Trust One Hospital (Pvt.)',
    },
    title: { bn: 'অ্যাপয়েন্টমেন্ট বুক করুন', en: 'Book an Appointment' },
    subtitle: {
      bn: 'মাত্র ১ মিনিটে আপনার পছন্দের বিশেষজ্ঞ চিকিৎসকের সিরিয়াল দিন। বুকিং করলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোডসহ SMS চলে যাবে।',
      en: 'Schedule your consultation with a specialist in under a minute. Get an instant SMS with doctor’s name, date, time, and serial code.',
    },
    emergencyTitle: {
      bn: 'জরুরি সহায়তা প্রয়োজন?',
      en: 'Need Immediate Assistance?',
    },
    emergencyDesc: {
      bn: 'জরুরি চিকিৎসা, বুকে ব্যথা বা শিশুদের তাৎক্ষণিক সেবার জন্য আমাদের ২৪/৭ হটলাইনে কল করুন অথবা সরাসরি জরুরি বিভাগে আসুন।',
      en: 'For emergency trauma, chest pain, or acute pediatric care, call our 24/7 dispatch line or visit the Emergency Wing directly.',
    },
    emergencyLabel: {
      bn: '২৪/৭ জরুরি হটলাইন',
      en: '24/7 Emergency Hotline',
    },
    clinicHoursTitle: { bn: 'হাসপাতালের সময়সূচী', en: 'Clinic Hours' },
    clinicHoursRows: [
      {
        day: { bn: 'শনি – বৃহস্পতিবার', en: 'Saturday – Thursday' },
        time: { bn: 'সকাল ০৮:০০ – রাত ১০:০০', en: '8:00 AM – 10:00 PM' },
      },
      {
        day: { bn: 'শুক্রবার ওপিডি', en: 'Friday OPD' },
        time: { bn: 'সকাল ০৯:০০ – বিকাল ০৫:০০', en: '9:00 AM – 5:00 PM' },
      },
      {
        day: { bn: 'জরুরি বিভাগ ও আইসিইউ', en: 'Emergency & ICU' },
        time: { bn: '২৪ ঘণ্টা খোলা', en: 'Open 24 Hours' },
        highlight: true,
      },
    ],
    privacyTitle: {
      bn: 'গোপনীয়তা ও নিরাপত্তা',
      en: 'Privacy & Clinical Security',
    },
    privacyDesc: {
      bn: 'আপনার যোগাযোগের তথ্য এবং অ্যাপয়েন্টমেন্টের বিবরণ শুধুমাত্র রোগী সেবার সমন্বয়ের জন্য নিরাপদে সংরক্ষণ করা হয়।',
      en: 'Your contact information and appointment preferences are stored securely strictly for patient coordination at Trust One Hospital.',
    },
  },
  blogPage: {
    eyebrow: { bn: 'রোগী সচেতনতা', en: 'Patient Education' },
    title: {
      bn: 'স্বাস্থ্য ব্লগ ও চিকিৎসা সংবাদ',
      en: 'Health Blog & Medical News',
    },
    subtitle: {
      bn: 'ট্রাস্ট ওয়ান হাসপাতালের বিশেষজ্ঞ চিকিৎসকদের লেখা প্রমাণভিত্তিক স্বাস্থ্য পরামর্শ ও প্রতিরোধমূলক নির্দেশিকা।',
      en: 'Evidence-based wellness guides, diagnostic explainers, and preventive care articles authored by Trust One Hospital specialists.',
    },
  },
  contactPage: {
    eyebrow: { bn: 'যোগাযোগ করুন', en: 'Get in Touch' },
    title: {
      bn: 'ট্রাস্ট ওয়ান হাসপাতালে যোগাযোগ',
      en: 'Contact Trust One Hospital (Pvt.)',
    },
    subtitle: {
      bn: 'ল্যাব রিপোর্ট, অ্যাপয়েন্টমেন্ট, ভর্তি বা যেকোনো চিকিৎসা সেবা সম্পর্কে জানতে যেকোনো সময় আমাদের সাথে যোগাযোগ করুন।',
      en: 'Questions about lab reports, appointments, admissions, or specialist chambers? Reach out anytime.',
    },
    hotlineTitle: {
      bn: '২৪/৭ জরুরি ও হেল্পলাইন',
      en: '24/7 Emergency & Helpline',
    },
    hotlineSub: {
      bn: 'অ্যাম্বুলেন্স ও জরুরি সেবা ২৪ ঘণ্টা চালু',
      en: 'Ambulance & Trauma Dispatch Available 24 Hours',
    },
    campusTitle: { bn: 'হাসপাতালের ঠিকানা', en: 'Hospital Campus' },
    mapCta: { bn: 'Google Maps-এ দেখুন', en: 'Open in Google Maps' },
    emailTitle: { bn: 'ইমেইল ঠিকানা', en: 'Patient Relations Email' },
    hoursTitle: { bn: 'রোগী দেখার সময়', en: 'Visiting Hours' },
    emergencyHoursNote: {
      bn: 'জরুরি বিভাগ ও আইসিইউ: ২৪ ঘণ্টা খোলা',
      en: 'Emergency & ICU: Open 24/7',
    },
  },
  rulesPage: {
    eyebrow: {
      bn: 'রোগী ও দর্শনার্থী নির্দেশিকা',
      en: 'Patient & Visitor Guidelines',
    },
    title: { bn: 'নিয়মাবলী ও বিধিমালা', en: 'Rules & Regulations' },
    subtitle: {
      bn: 'নিরাপদ, পরিচ্ছন্ন এবং সুশৃঙ্খল চিকিৎসাসেবা নিশ্চিত করতে সকল রোগী ও স্বজনদের নিচের নিয়মাবলী অনুসরণের অনুরোধ করা হচ্ছে।',
      en: 'To ensure safe, hygienic, and well-organized care, all patients and visitors are requested to follow these rules.',
    },
    rules: [
      {
        icon: 'Clock',
        title: {
          bn: '১. ওপিডি সময়সূচী ও সিরিয়াল শৃঙ্খলা',
          en: '1. OPD Hours & Serial Discipline',
        },
        pointsBn: [
          'নির্ধারিত চেম্বার সময়ের কমপক্ষে ১৫ মিনিট পূর্বে হাসপাতালে উপস্থিত থাকার অনুরোধ করা হচ্ছে।',
          'অনলাইন বুকিংয়ের SMS কোডটি রিসেপশনে প্রদর্শন করুন।',
          'যথাযথ সিরিয়াল অনুযায়ী রোগী দেখা হয়; তবে মুমূর্ষু বা জরুরি রোগীকে অগ্রাধিকার দেওয়া হবে।',
        ],
        pointsEn: [
          'Please arrive at least 15 minutes before your scheduled chamber time.',
          'Present your online booking SMS code at the reception desk.',
          'Consultations follow serial order, except for critical emergency patients who receive priority.',
        ],
      },
      {
        icon: 'Users',
        title: {
          bn: '২. রোগী ও স্বজনদের আচরণবিধি',
          en: '2. Patient & Attendant Conduct',
        },
        pointsBn: [
          'চিকিৎসক, নার্স, ল্যাব টেকনোলজিস্ট ও সকল স্টাফের সাথে শালীন ও সম্মানজনক আচরণ বজায় রাখুন।',
          'চিকিৎসকের চেম্বারে বা ওয়ার্ডে অপ্রয়োজনীয় ভিড় এড়িয়ে চলুন (প্রতি রোগীর সাথে সর্বোচ্চ ১–২ জন স্বজন)।',
          'হাসপাতাল চত্বরে উচ্চস্বরে কথা বলা বা বিশৃঙ্খলা সৃষ্টি করা সম্পূর্ণ নিষিদ্ধ।',
        ],
        pointsEn: [
          'Maintain respectful behavior toward doctors, nurses, lab technicians, and all hospital staff.',
          'Avoid overcrowding inside chambers or wards (maximum 1–2 attendants per patient).',
          'Loud conversations or disruptive behavior inside hospital premises are strictly prohibited.',
        ],
      },
      {
        icon: 'Ambulance',
        title: {
          bn: '৩. জরুরি বিভাগ (২৪/৭) সংক্রান্ত নিয়ম',
          en: '3. Emergency Department (24/7) Rules',
        },
        pointsBn: [
          'দুর্ঘটনা, বুকে ব্যথা, শ্বাসকষ্ট বা অজ্ঞান হওয়ার মতো জরুরি ক্ষেত্রে সরাসরি জরুরি বিভাগে আসুন।',
          'জরুরি চিকিৎসার ক্ষেত্রে অনলাইন সিরিয়ালের প্রয়োজন নেই।',
          'অ্যাম্বুলেন্স ও তাৎক্ষণিক সহায়তার জন্য 01895-613801 নম্বরে কল করুন।',
        ],
        pointsEn: [
          'For trauma, severe chest pain, breathing distress, or unconsciousness, proceed directly to Emergency.',
          'Online booking is not required for emergency care.',
          'Call 01895-613801 immediately for ambulance dispatch or urgent assistance.',
        ],
      },
      {
        icon: 'Sparkles',
        title: {
          bn: '৪. পরিচ্ছন্নতা ও ধূমপানমুক্ত ক্যাম্পাস',
          en: '4. Hygiene & Smoke-Free Campus',
        },
        pointsBn: [
          'ট্রাস্ট ওয়ান হাসপাতাল সম্পূর্ণ ধূমপান, তামাক ও মাদকমুক্ত এলাকা।',
          'ময়লা-আবর্জনা নির্ধারিত ডাস্টবিনে ফেলুন এবং হাসপাতালের পরিচ্ছন্নতা বজায় রাখুন।',
          'সংক্রমণ প্রতিরোধে ওয়ার্ড ও আইসিইউ এলাকায় প্রবেশের আগে হাত স্যানিটাইজ করুন।',
        ],
        pointsEn: [
          'Trust One Hospital is strictly a smoke-free, tobacco-free, and drug-free campus.',
          'Dispose of waste only in designated bins to help maintain a hygienic environment.',
          'Sanitize hands before entering patient wards, neonatal areas, or diagnostic units.',
        ],
      },
      {
        icon: 'CameraOff',
        title: {
          bn: '৫. মোবাইল ফোন, ছবি তোলা ও গোপনীয়তা',
          en: '5. Mobile Phones, Photography & Privacy',
        },
        pointsBn: [
          'হাসপাতাল চত্বরে মোবাইল ফোন সাইলেন্ট মোডে রাখুন।',
          'অন্য রোগী, চিকিৎসক বা হাসপাতালের অভ্যন্তরের ছবি/ভিডিও অনুমতি ছাড়া ধারণ করা নিষিদ্ধ।',
          'রোগীর চিকিৎসা সংক্রান্ত গোপনীয় তথ্য সর্বদা সুরক্ষিত রাখা হয়।',
        ],
        pointsEn: [
          'Keep mobile phones on silent mode inside hospital corridors and chambers.',
          'Photography or video recording of other patients, doctors, or staff without permission is prohibited.',
          'Patient medical records and privacy are strictly protected.',
        ],
      },
      {
        icon: 'FileCheck2',
        title: {
          bn: '৬. ডায়াগনস্টিক ও ল্যাব রিপোর্ট নীতি',
          en: '6. Diagnostic & Lab Report Guidelines',
        },
        pointsBn: [
          'পরীক্ষার রশিদ দেখিয়ে নির্ধারিত সময় অনুযায়ী রিপোর্ট সংগ্রহ করুন।',
          'রক্ত বা অন্যান্য নমুনা দেওয়ার আগে চিকিৎসক বা ল্যাব কর্মীর নির্দেশনা (যেমন খালি পেট) অনুসরণ করুন।',
          'রিপোর্ট হারিয়ে গেলে রিসেপশনে মূল রশিদ বা মোবাইল নম্বর দিয়ে পুনঃপ্রিন্টের জন্য যোগাযোগ করুন।',
        ],
        pointsEn: [
          'Present the payment receipt to collect diagnostic reports at the scheduled time.',
          'Follow fasting or preparation instructions advised by your doctor or lab technician before sample collection.',
          'If a report is misplaced, contact reception with your receipt or registered mobile number for a duplicate copy.',
        ],
      },
      {
        icon: 'ClipboardCheck',
        title: {
          bn: '৭. ভর্তি, ছুটি ও বিলিং নির্দেশিকা',
          en: '7. Admission, Discharge & Billing',
        },
        pointsBn: [
          'ভর্তি ও ছুটির সময় রিসেপশন থেকে সকল প্রয়োজনীয় কাগজপত্র ও বিল যাচাই করে নিন।',
          'রোগীর পূর্বের প্রেসক্রিপশন, পরীক্ষার রিপোর্ট ও ওষুধের তালিকা সাথে রাখুন।',
          'অন্য কোনো বহিরাগত দালাল বা অননুমোদিত ব্যক্তির সাথে আর্থিক লেনদেন করবেন না।',
        ],
        pointsEn: [
          'Verify all medical documents and official receipts at reception during admission and discharge.',
          'Always bring previous prescriptions, lab reports, and current medication lists.',
          'Do not engage in financial transactions with unauthorized middlemen; pay only at the official hospital counter.',
        ],
      },
      {
        icon: 'Ban',
        title: {
          bn: '৮. নিরাপত্তা ও ব্যক্তিগত মালামাল',
          en: '8. Safety & Personal Belongings',
        },
        pointsBn: [
          'অতিরিক্ত নগদ টাকা, স্বর্ণালঙ্কার বা মূল্যবান সামগ্রী নিজ দায়িত্বে সংরক্ষণ করুন।',
          'হাসপাতাল চত্বরে যেকোনো সন্দেহজনক ব্যক্তি বা ঘটনা দেখলে তাৎক্ষণিকভাবে সিকিউরিটি বা রিসেপশনে জানান।',
          'নিয়ম ভঙ্গের ক্ষেত্রে কর্তৃপক্ষ প্রয়োজনীয় ব্যবস্থা গ্রহণ করার অধিকার সংরক্ষণ করে।',
        ],
        pointsEn: [
          'Please safeguard cash, jewelry, and personal valuables at your own responsibility.',
          'Report any suspicious activity immediately to hospital security or reception.',
          'Management reserves the right to take appropriate action in case of policy violations.',
        ],
      },
    ],
    bottomNoticeTitle: {
      bn: 'যেকোনো সহায়তা বা অভিযোগের জন্য',
      en: 'For Assistance or Feedback',
    },
    bottomNoticeDesc: {
      bn: 'যেকোনো তথ্য বা অভিযোগ সরাসরি রিসেপশনে অথবা 01895-613801 নম্বরে জানান।',
      en: 'Please report any concern or inquiry directly to reception or call 01895-613801.',
    },
    bottomCta: { bn: 'শর্তাবলী দেখুন', en: 'View Terms & Conditions' },
  },
  termsPage: {
    eyebrow: { bn: 'আইনি ও সেবা নীতিমালা', en: 'Legal & Service Policy' },
    title: {
      bn: 'শর্তাবলী (Terms & Conditions)',
      en: 'Terms & Conditions',
    },
    subtitle: {
      bn: 'ওয়েবসাইট, অনলাইন অ্যাপয়েন্টমেন্ট, SMS কনফার্মেশন এবং AI চ্যাট সেবা ব্যবহারের শর্তাবলী ও গোপনীয়তা নীতি।',
      en: 'Terms, conditions, and data privacy guidelines governing the use of our website, online booking, SMS notifications, and AI chat support.',
    },
    lastUpdated: {
      bn: 'সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬',
      en: 'Last updated: December 2026',
    },
    sections: [
      {
        icon: 'FileText',
        title: {
          bn: '১. শর্তাবলীর গ্রহণযোগ্যতা',
          en: '1. Acceptance of Terms',
        },
        body: {
          bn: 'ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)-এর ওয়েবসাইট, অনলাইন অ্যাপয়েন্টমেন্ট সিস্টেম, AI চ্যাটবট, Facebook Messenger ও WhatsApp সেবা ব্যবহারের মাধ্যমে আপনি এই শর্তাবলী মেনে চলতে সম্মত হচ্ছেন। কর্তৃপক্ষ প্রয়োজন অনুযায়ী যেকোনো সময় এই শর্তাবলী হালনাগাদ করার অধিকার সংরক্ষণ করে।',
          en: 'By accessing or using the Trust One Hospital (Pvt.) website, online appointment system, AI chatbot, Facebook Messenger, or WhatsApp support, you agree to comply with these Terms & Conditions. The hospital reserves the right to update these terms as needed.',
        },
      },
      {
        icon: 'CalendarCheck',
        title: {
          bn: '২. অনলাইন অ্যাপয়েন্টমেন্ট ও সিরিয়াল নীতি',
          en: '2. Online Appointment & Serial Policy',
        },
        body: {
          bn: 'অনলাইনে সিরিয়াল দেওয়ার সময় রোগীর সঠিক নাম, বয়স ও সচল মোবাইল নম্বর প্রদান করা বাধ্যতামূলক। বুকিং সম্পন্ন হলে আপনার প্রদত্ত নম্বরে SMS কনফার্মেশন পাঠানো হবে। ভুল তথ্য বা অকার্যকর মোবাইল নম্বরের কারণে সিরিয়াল বাতিল হতে পারে।',
          en: 'Patients must provide an accurate full name, age, and active mobile number when booking online. A confirmation SMS is sent upon successful booking. Incomplete or inaccurate information may result in cancellation of the serial.',
        },
      },
      {
        icon: 'Clock',
        title: {
          bn: '৩. চেম্বারের সময়সূচী ও পরিবর্তন',
          en: '3. Chamber Schedule & Changes',
        },
        body: {
          bn: 'বিশেষজ্ঞ চিকিৎসকদের চেম্বারের দিন ও সময় জরুরি অপারেশন, রাউন্ড বা ব্যক্তিগত কারণে যেকোনো সময় পরিবর্তিত বা স্থগিত হতে পারে। চেম্বারে আসার পূর্বে দৈনিক তালিকা দেখে অথবা 01895-613801 নম্বরে কল করে উপস্থিতি নিশ্চিত করার অনুরোধ করা হচ্ছে।',
          en: 'Specialist doctors’ chamber timings may occasionally change due to emergency surgeries, hospital rounds, or unforeseen circumstances. Patients are advised to check the daily schedule or call 01895-613801 before arriving.',
        },
      },
      {
        icon: 'CreditCard',
        title: {
          bn: '৪. পরামর্শ ফি, বিল ও রিফান্ড নীতি',
          en: '4. Consultation Fees, Billing & Refunds',
        },
        body: {
          bn: 'ডাক্তারের পরামর্শ ফি ও ডায়াগনস্টিক পরীক্ষার চার্জ হাসপাতালের নির্ধারিত তালিকা অনুযায়ী প্রযোজ্য। কোনো অনিবার্য কারণে চিকিৎসক উপস্থিত না থাকলে রোগী চাইলে পরবর্তী তারিখে সিরিয়াল স্থানান্তর করতে পারবেন অথবা হাসপাতাল রিসেপশন থেকে প্রযোজ্য নীতি অনুযায়ী সমন্বয় করা হবে।',
          en: 'Consultation fees and diagnostic charges follow the hospital’s official rate schedule. If a doctor is unavailable due to an emergency, patients may reschedule their visit to another available date or request coordination at the reception desk.',
        },
      },
      {
        icon: 'Bot',
        title: {
          bn: '৫. AI সহায়তা ও চিকিৎসা সংক্রান্ত সতর্কতা',
          en: '5. AI Assistant & Medical Disclaimer',
        },
        body: {
          bn: 'আমাদের ওয়েবসাইট, Messenger ও WhatsApp-এ ব্যবহৃত AI সহায়তাকারী শুধুমাত্র তথ্য প্রদান ও সিরিয়াল বুকিংয়ে সাহায্য করার জন্য। এটি কোনো নিবন্ধিত চিকিৎসকের বিকল্প নয় এবং কোনো রোগ নির্ণয় বা ওষুধের ডোজ নির্ধারণ করে না। জরুরি অবস্থায় অবিলম্বে হাসপাতালের জরুরি বিভাগে যোগাযোগ করুন।',
          en: 'The AI assistant available on our website, Messenger, and WhatsApp is strictly for general information and appointment assistance. It does not replace a licensed physician and cannot diagnose conditions or prescribe medications. In any emergency, seek immediate emergency care.',
        },
      },
      {
        icon: 'ShieldCheck',
        title: {
          bn: '৬. গোপনীয়তা ও ব্যক্তিগত তথ্যের সুরক্ষা',
          en: '6. Privacy & Personal Data Protection',
        },
        body: {
          bn: 'অ্যাপয়েন্টমেন্ট ও চ্যাট সেবার জন্য সংগৃহীত আপনার নাম, বয়স, মোবাইল নম্বর, ইমেইল ও মেসেজ শুধুমাত্র রোগী সেবা সমন্বয়, SMS কনফার্মেশন এবং আপনার প্রশ্নের উত্তর দেওয়ার কাজে ব্যবহৃত হয়। আমরা কোনো তৃতীয় পক্ষের কাছে আপনার ব্যক্তিগত তথ্য বিক্রি বা অবৈধভাবে শেয়ার করি না।',
          en: 'Your name, age, mobile number, email, and chat messages collected during booking or support are used strictly for patient coordination, SMS confirmations, and responding to your inquiries. We never sell or unlawfully share your personal data with third parties.',
        },
      },
      {
        icon: 'Scale',
        title: {
          bn: '৭. মেধাস্বত্ব ও ওয়েবসাইট ব্যবহারের বিধি',
          en: '7. Intellectual Property & Acceptable Use',
        },
        body: {
          bn: 'এই ওয়েবসাইটের লোগো, ডিজাইন, ডাক্তারদের তালিকা, নিবন্ধ ও সব কনটেন্ট ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)-এর সম্পত্তি। অনুমতি ছাড়া বাণিজ্যিক উদ্দেশ্যে কোনো কনটেন্ট কপি বা পুনঃব্যবহার করা নিষিদ্ধ। ওয়েবসাইটে কোনো ধরনের ক্ষতিকর কার্যক্রম বা ভুয়া বুকিং করা আইনত দণ্ডনীয়।',
          en: 'All logos, designs, doctor profiles, articles, and media on this website belong to Trust One Hospital (Pvt.). Unauthorized copying or commercial reuse is prohibited. Misuse of the booking system or submitting fake appointments is strictly forbidden.',
        },
      },
    ],
    contactTitle: {
      bn: 'যোগাযোগ ও তথ্য সংক্রান্ত প্রশ্ন',
      en: 'Contact & Data Inquiries',
    },
    contactDesc: {
      bn: 'এই শর্তাবলী বা আপনার ব্যক্তিগত তথ্য মুছে ফেলা/সংশোধন সংক্রান্ত যেকোনো অনুরোধের জন্য আমাদের সাথে যোগাযোগ করুন:',
      en: 'For questions regarding these terms or requests to update/delete your personal data, please contact us:',
    },
    rulesCta: {
      bn: 'হাসপাতালের নিয়মাবলী পড়ুন',
      en: 'Read Rules & Regulations',
    },
    contactCta: { bn: 'যোগাযোগ পেজ', en: 'Contact Page' },
  },
};

export function deepMergeContent<T extends Record<string, unknown>>(
  base: T,
  override?: Record<string, unknown> | null
): T {
  if (!override || typeof override !== 'object') return structuredClone(base);
  const result: Record<string, unknown> = structuredClone(base);
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val === undefined) continue;
    const baseVal = result[key];
    if (
      val !== null &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      baseVal !== null &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMergeContent(
        baseVal as Record<string, unknown>,
        val as Record<string, unknown>
      );
    } else {
      result[key] = val;
    }
  }
  return result as T;
}
