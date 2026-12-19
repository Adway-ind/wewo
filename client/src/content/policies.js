/*
 * Privacy Policy and Terms of Use text, shown at /policies/privacy and /policies/terms.
 * Written to match what this website actually does (checked 19 Dec 2026): enquiry and job forms,
 * an optional CV, browser-only location for "nearest shop", Google Analytics on public pages (lib/analytics.js), no advertising trackers,
 * and one sign-in cookie for staff only. If the website starts collecting something new, update this.
 *
 * {name}, {email}, {phone} and {address} are filled from Admin > Settings > Business.
 * Each section: { h: heading, p: [paragraphs], list: [bullet points], after: [paragraphs after the list] } (all optional but h).
 */
export const POLICY_UPDATED = '19 December 2026';

export const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    intro: 'This policy explains what information {name} ("WEWO", "we") collects through this website, why, and the choices you have. We collect as little as we can, and we never sell your information.',
    sections: [
      {
        h: 'Information you give us',
        p: ['We only receive personal information when you choose to send it to us:'],
        list: [
          'Enquiry and contact forms: your name, phone number, email, business name, town or area, and your message.',
          'Job applications: your name, phone number, the job you are applying for, your experience and, if you choose to attach one, your CV.',
          'When you call, email or WhatsApp us, we receive what you send through those services.',
        ],
      },
      {
        h: 'Information collected automatically',
        p: ['We use Google Analytics, loaded through Google Tag Manager, to understand how the public pages of this website are used. It collects:'],
        list: [
          'the pages you visit, how you reached us, and actions such as scrolling, clicking links to other websites, playing videos, downloading files, and starting or sending a form,',
          'your type of device and browser, and your approximate area, such as your town or region.',
        ],
        after: ['It does not run in the staff admin area.'],
      },
      {
        h: 'Information we do not collect',
        list: [
          'Your exact location. The "nearest shop" feature on the Where to Buy page works inside your own browser: your location is used to work out distances on your device and is never sent to us or stored by us. You can refuse or turn off location at any time and search by town instead.',
          'Payment details. This website does not take orders or payments.',
          'Advertising. We do not use advertising or social-media tracking cookies.',
          'The chat helper on this website runs in your browser and does not send your messages to us.',
        ],
      },
      {
        h: 'How we use your information',
        list: [
          'To reply to your enquiry and discuss supply, wholesale, distribution or anything else you asked about.',
          'To consider your job application and contact you about it.',
          'To see which pages are useful and improve the website.',
          'To keep the website secure, for example by limiting repeated form submissions.',
        ],
        after: ['We do not use your details for marketing messages unless you ask us to keep you updated.'],
      },
      {
        h: 'Who can see it',
        p: [
          'Only authorised WEWO staff can see enquiries and applications, through a password-protected admin area. CVs are kept in private storage and are not publicly reachable.',
          'We do not sell, rent or trade your information. We share it only when the law requires us to, or with service providers that host this website for us, who may use it only to provide that service.',
          'Information collected by Google Analytics is processed by Google, which may store it outside India.',
        ],
      },
      {
        h: 'How long we keep it',
        list: [
          'Enquiries: up to 2 years after our last conversation, so we can follow up on supply and orders.',
          'Job applications and CVs: up to 1 year, in case a suitable job opens later. Ask us and we will delete yours sooner.',
        ],
      },
      {
        h: 'Cookies and storage in your browser',
        list: [
          'Google Analytics sets cookies (their names start with "_ga") to tell visits apart. They can last up to 2 years. You can block or delete them in your browser settings, and the website will still work.',
          'A single sign-in cookie is used only when WEWO staff log in to the admin area.',
          'Your browser remembers a few small choices on your device, such as the language you picked for cooking steps and your chat helper messages for the current visit. They stay on your device and are not sent to us.',
        ],
      },
      {
        h: 'Other services on this website',
        p: ['Some features come from other companies, which have their own privacy policies:'],
        list: [
          'Google Analytics and Google Tag Manager measure how the website is used, as described above.',
          'Cooking videos are embedded from YouTube in privacy-enhanced mode. The video only loads when you press play.',
          'Maps are shown using Google Maps and OpenStreetMap.',
          'WhatsApp and phone links open those apps on your device.',
        ],
      },
      {
        h: 'How we protect it',
        p: ['The website uses secure connections (HTTPS), protected staff accounts, limits against automated attacks, and checks on uploaded files. No system is perfectly secure, but we work to keep your information safe and will act quickly if something goes wrong.'],
      },
      {
        h: 'Your rights',
        p: ['Under India\'s Digital Personal Data Protection Act, 2023, you can ask us to:'],
        list: [
          'tell you what information we hold about you,',
          'correct or update it,',
          'delete it, or withdraw consent you gave earlier,',
          'answer a complaint about how we handled it.',
        ],
      },
      {
        h: 'Children',
        p: ['This website is meant for adults and businesses. We do not knowingly collect information from children under 18. Job applicants must meet the legal minimum working age.'],
      },
      {
        h: 'Contact and grievances',
        p: [
          'For any privacy question, request or complaint, contact us at {email} or {phone}, or write to {name}, {address}. We aim to reply within 7 working days and to resolve requests within 30 days.',
          'We may update this policy when the website changes. The date at the top shows the latest version.',
        ],
      },
    ],
  },

  terms: {
    title: 'Terms of Use',
    intro: 'These terms apply to your use of this website, run by {name}, {address}. By using the website you agree to them. If you do not agree, please do not use it.',
    sections: [
      {
        h: 'What this website is for',
        p: ['This website gives information about WEWO\'s products, where to buy them, and how to contact us for retail, wholesale, distribution and job enquiries. It does not sell products online. Sending an enquiry does not create an order or a contract; any supply is agreed separately with WEWO.'],
      },
      {
        h: 'Product information',
        p: [
          'We try to keep product details, pack sizes, photos and cooking steps accurate and up to date, but they are for general guidance. Always read the pack for ingredients, allergens, storage instructions, best-before date and the latest product details. Photos are illustrative and the product may look slightly different.',
          'Cooking times can vary with your stove and pan. Take normal care when cooking with hot oil and pans.',
        ],
      },
      {
        h: 'Prices and availability',
        p: ['Any prices or availability mentioned are indicative and can change without notice. Shop listings on the Where to Buy page are provided in good faith; stock at each shop may vary, so you may want to call the shop before visiting.'],
      },
      {
        h: 'Our content and photos',
        p: [
          'All content on this website, including the WEWO name and logo, product photos, packaging designs, text and videos, belongs to WEWO or is used with permission, and is protected by copyright and trademark law.',
          'You may view it for personal use and share links to our pages. You may not copy, download, edit, or reuse our photos, logo or text, for example on other websites, marketplaces, social media pages or packaging, without our written permission. Ask us at {email} if you would like to use them.',
        ],
      },
      {
        h: 'Using the website fairly',
        p: ['Please do not:'],
        list: [
          'send false, misleading or offensive information through our forms,',
          'upload files that contain viruses or anything other than your own CV,',
          'try to access the admin area or any part of the website you are not authorised to use,',
          'overload, scrape or disrupt the website or its security.',
        ],
      },
      {
        h: 'Job applications',
        p: ['Applying through this website does not guarantee a job. WEWO never asks applicants for money or fees to get a job. If anyone asks you to pay in WEWO\'s name, do not pay, and tell us on {phone}.'],
      },
      {
        h: 'Links to other websites',
        p: ['Links to other websites and apps, such as Google Maps, YouTube and WhatsApp, are for your convenience. We are not responsible for their content or how they handle your information.'],
      },
      {
        h: 'Limits of our responsibility',
        p: ['We work to keep the website running and accurate, but we cannot promise it will always be available or error-free. To the extent the law allows, WEWO is not liable for any loss arising from use of, or inability to use, this website. Nothing in these terms limits your rights as a consumer under Indian law.'],
      },
      {
        h: 'Privacy',
        p: ['How we handle personal information is explained in our Privacy Policy.'],
      },
      {
        h: 'Law and disputes',
        p: ['These terms are governed by the laws of India. Any dispute will be handled by the courts with jurisdiction over Idukki district, Kerala.'],
      },
      {
        h: 'Changes and contact',
        p: ['We may update these terms from time to time; the date at the top shows the latest version. Questions? Contact us at {email} or {phone}.'],
      },
    ],
  },
};

export const POLICY_LINKS = [['privacy', 'Privacy Policy'], ['terms', 'Terms of Use']];
