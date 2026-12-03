/**
 * Terms of Use and Privacy Policy, adapted from aksaspace.com/terms and /privacy (Aksa.md).
 * Only what applies to this web rebuild is kept: photo check-ins, goals, streaks, feed,
 * likes, comments, follows, DMs and notifications, stored in our own PostgreSQL.
 * Native-only parts (AI, Health, Screen Time, location, contacts, calendar, purchases,
 * Firebase, push, analytics) were left out. Update them here when those features ship.
 *
 * Body items: a string is a paragraph, a string[] is a bullet list.
 */
export type LegalBlock = string | string[];
export type LegalSection = { title: string; body: LegalBlock[] };
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };
export type LegalKey = 'terms' | 'privacy';

const CONTACT_EMAIL = 'privacy@aksaspace.com';
const ADDRESS = 'Jl. Prof. Soedarto No. 12, RT 001/RW 001, Tembalang, Semarang, Central Java, Indonesia.';

export const legal: Record<LegalKey, LegalDoc> = {
  terms: {
    title: 'Terms of Use',
    updated: 'December 3, 2026',
    intro:
      'These Terms explain the rules for using Aksa on the web. Please also read our Privacy Policy, which explains how personal information is processed.',
    sections: [
      {
        title: '1. About Aksa',
        body: [
          'Aksa helps you turn Goals into daily Actions, prove them with a photo, build Streaks, and keep each other going with friends. Features vary by version and availability. A feature description is not a promise that every feature is available to every user.',
        ],
      },
      {
        title: '2. Eligibility and agreement',
        body: [
          "By using Aksa, you agree to these Terms. You must be at least 13 years old, or older if the law where you live requires it. If you are under 18, you must have your parent's or legal guardian's consent to use Aksa.",
          "Do not misstate your age or use someone else's identity. If you do not agree to these Terms, do not use the service.",
        ],
      },
      {
        title: '3. Your account',
        body: [
          'Provide accurate information and keep your account secure. Do not share your password. Tell us if you suspect unauthorized access. You are responsible for activity you authorize through your account, subject to applicable law.',
          'Do not impersonate another person, sell an account, or use an account to evade a safety restriction. Demo accounts are shared sample accounts: do not post personal information on them.',
        ],
      },
      {
        title: '4. Your content and proof',
        body: [
          "You keep the rights you own in the content you submit, including photos, posts, comments and messages. You must have the rights and permissions needed to share it, including permission for other people's personal information or images where required.",
          'You grant Aksa a non-exclusive, worldwide, royalty-free license to host, store, process, reproduce, transmit and display your content only as needed to operate the service, protect users and meet legal obligations. The license ends when you delete the content or your account, except for copies other people already shared and copies we must keep by law.',
          'This license does not transfer ownership of your content to Aksa. Posts and check-in photos are visible to other Aksa users, so check what you share before posting.',
        ],
      },
      {
        title: '5. Community rules',
        body: [
          'Do not use Aksa to:',
          [
            "Break the law or violate another person's rights.",
            'Harass, bully, threaten, exploit, or promote violence or hatred.',
            'Post sexual content, graphic violence, or other content that is unsafe for a general audience.',
            'Create or distribute child sexual abuse material or otherwise endanger children.',
            "Submit false proof, reuse someone else's photo, use edited or AI-generated media to fake proof, or manipulate Streaks.",
            'Use bots, scripts, or purchased activity to mislead people.',
            'Send spam, scams, malware, or deceptive payment requests.',
            'Share private information without a lawful basis or required permission.',
            'Access accounts, data, or systems without authorization, evade security controls, or disrupt the service.',
            'Infringe copyright, trademarks, or other intellectual property rights.',
          ],
          'Take care when doing an Action in the real world. Do not put yourself or anyone else at risk to complete an Action or take a photo.',
        ],
      },
      {
        title: '6. Messages',
        body: [
          'Messages are delivered to the participants of the conversation. Recipients may save, copy or screenshot content. Deleting an account cannot remove copies someone has already saved outside Aksa. Do not use Aksa as the only channel for an emergency.',
        ],
      },
      {
        title: '7. Safety and moderation',
        body: [
          'We may review content, remove content, limit features, or suspend or close accounts to address violations of these Terms, fraud, security risks, legal obligations, or harm to others.',
          `To report a problem or ask us to review a moderation decision, email ${CONTACT_EMAIL} with your username, the content or decision, and why you think it is wrong. Do not send passwords.`,
        ],
      },
      {
        title: '8. Copyright',
        body: [
          'To report an alleged infringement, send the content link, a description of the protected work, your contact details, and information showing your ownership or authority to act. We may remove infringing content or restrict repeat offenders.',
        ],
      },
      {
        title: "9. Aksa's intellectual property",
        body: [
          "Aksa's software, brand, design and other materials belong to Aksa or its licensors. You may use the service as intended under these Terms. This does not give you ownership of Aksa's software or permission to use its brand in a misleading way.",
        ],
      },
      {
        title: '10. Changes and ending use',
        body: [
          'You can stop using Aksa at any time and ask us to delete your account. We may change, limit, or discontinue features, or restrict access for the reasons described in these Terms.',
          'When we make material changes to these Terms, we will update the "Last updated" date and give notice in the app.',
        ],
      },
      {
        title: '11. Availability and responsibility',
        body: [
          'The service may be interrupted or contain errors. We do not promise that it will always be available, error-free, or completely secure. You remain responsible for your choices, the content you share, and the safety of your Actions.',
          'To the extent permitted by law, Aksa is not responsible for indirect or consequential losses that could not reasonably be foreseen. This does not exclude liability that cannot lawfully be excluded.',
        ],
      },
      {
        title: '12. Applicable law',
        body: [
          'These Terms are governed by Indonesian law, subject to mandatory protections that apply where you live. Contact us first if you have a concern so we can try to address it.',
        ],
      },
      {
        title: '13. Contact',
        body: [`Aksa, ${ADDRESS}`, `For support, safety reports, copyright reports or questions about these Terms, email ${CONTACT_EMAIL}.`],
      },
    ],
  },

  privacy: {
    title: 'Privacy Policy',
    updated: 'December 3, 2026',
    intro: 'This policy explains how personal information is used when you use Aksa on the web. Read it alongside our Terms of Use.',
    sections: [
      {
        title: 'In short',
        body: [
          [
            'We collect what you give us: your profile, goals, check-in photos, posts, comments and messages.',
            'Posts and check-in photos are visible to other Aksa users.',
            'We never sell your personal information and we do not show ads.',
            'There are no analytics or advertising trackers on this site.',
            `You can ask for a copy of your data or for your account to be deleted at ${CONTACT_EMAIL}.`,
          ],
        ],
      },
      {
        title: '1. Information you provide',
        body: [
          [
            'Account and profile: name, username, email, password (stored only as a hash), profile photo and bio.',
            'Goals and check-ins: the goal title, description and look, and the photo and caption you submit for each day.',
            'Posts, comments, likes and the people you follow.',
            'Direct messages you send.',
            'Support requests and reports you send us.',
          ],
          "Only share another person's information when you have the right or permission to do so.",
        ],
      },
      {
        title: '2. Information created when you use Aksa',
        body: [
          [
            'A session cookie (aksa_session) that keeps you signed in for up to 30 days. It is required for the site to work.',
            'Your theme and language choice, saved in your browser (local storage). They never leave your device.',
            'Notifications about likes, comments, follows and messages, and when you last read a conversation.',
            'Standard server logs (such as IP address and request time) used to keep the service running and secure.',
          ],
        ],
      },
      {
        title: '3. Camera and photos',
        body: [
          'When you check in, your browser asks you to pick or take a photo. Only the photo you choose is uploaded. Aksa does not access your camera or photo library in the background.',
        ],
      },
      {
        title: '4. How information is used',
        body: [
          [
            'Creating and securing accounts.',
            'Saving goals, counting Streaks and showing your progress.',
            'Showing your posts to other users in the feed and on your profile.',
            'Delivering messages and notifications.',
            'Handling support requests, reports, abuse and security incidents.',
            'Meeting legal obligations.',
          ],
          'We do not sell your personal information or share it for advertising.',
        ],
      },
      {
        title: '5. Content visibility',
        body: [
          [
            'Your profile, posts, check-in photos, comments and Streaks can be seen by other signed-in Aksa users.',
            'Uploaded photo files can be opened by anyone who has their link.',
            'Direct messages are visible only to the people in the conversation.',
          ],
          'Recipients can save or screenshot content. A deletion cannot remove copies already held outside Aksa.',
        ],
      },
      {
        title: '6. Where data is stored',
        body: [
          'Aksa stores your data in its own PostgreSQL database and file storage on servers we operate. We do not share it with third-party service providers except where the law requires it.',
        ],
      },
      {
        title: '7. Keeping and deleting information',
        body: [
          'We keep information while your account is active and while it is needed to provide the service, address safety concerns or meet a legal obligation.',
          `To delete your account, email ${CONTACT_EMAIL} from the address registered to your account with the subject "Delete my account" and your username. We will never ask for your password. Deletion removes your profile, goals, posts, comments, likes, follows, notifications and messages. Copies in backups are removed as those backups expire.`,
        ],
      },
      {
        title: '8. Your choices and rights',
        body: [
          'Depending on where you live (for example under Indonesia’s Personal Data Protection Law or the GDPR), you may have the right to access, correct, delete or get a copy of your information, to withdraw consent, and to complain to a data protection authority.',
          `You can edit your name, bio and photo in Settings. For anything else, email ${CONTACT_EMAIL}. We may need to verify that the request concerns your account.`,
        ],
      },
      {
        title: '9. Children',
        body: [
          "You must be at least 13 years old to use Aksa. Users under 18 need a parent's or legal guardian's consent. If we learn that a child under 13 has an account, we will delete it.",
        ],
      },
      {
        title: '10. Security',
        body: [
          'We use measures such as encrypted connections, hashed passwords, httpOnly session cookies and server-side checks, but no service is completely secure. Keep your password private and tell us if you suspect unauthorized access.',
        ],
      },
      {
        title: '11. Changes to this policy',
        body: [
          'We will update this policy when Aksa changes how it uses information, and change the "Last updated" date above. For important changes, we will give notice in the app.',
        ],
      },
      {
        title: '12. Contact',
        body: [`Aksa, ${ADDRESS}`, `For privacy questions, requests or concerns, email ${CONTACT_EMAIL}.`],
      },
    ],
  },
};
