// Single source of truth for what a report may contain. The server rejects anything not listed here.
// "guideline" = the closest named pattern in India's CCPA Guidelines for Prevention and Regulation of
// Dark Patterns, 2023. Mappings are approximate and informational — NOT legal advice.
const DOM_PATTERNS = {
  urgency:            { label: 'Pressure / urgency message', guideline: 'False Urgency', sdg: [12, 16], text: 'Wording that rushes you ("hurry", "ends soon") so you act before thinking or comparing.' },
  scarcity:           { label: 'Scarcity claim', guideline: 'False Urgency', sdg: [12], text: '"Only 2 left" messages. Sometimes true, often a fixed message shown to everyone.' },
  social_pressure:    { label: 'Social-pressure claim', guideline: 'False Urgency', sdg: [12], text: '"27 people are viewing this" — numbers that are frequently auto-generated.' },
  countdown:          { label: 'Countdown timer', guideline: 'False Urgency', sdg: [12], text: 'A ticking clock that adds pressure. Reload the page: if it resets, it is fake.' },
  fake_timer:         { label: 'Fake timer', guideline: 'False Urgency', sdg: [12, 16], text: 'A timer that resets on reload or never moves — a deadline that does not exist.' },
  prechecked:         { label: 'Pre-ticked box', guideline: 'Basket Sneaking', sdg: [12, 16], text: 'Insurance, donations, subscriptions or consent already ticked for you.' },
  bundled_consent:    { label: 'Bundled consent', guideline: 'Forced Action (closest)', sdg: [16], text: 'One tick agrees to terms AND marketing/data sharing. Consent should be separate and specific.' },
  confirmshaming:     { label: 'Guilt-trip wording', guideline: 'Confirm Shaming', sdg: [12, 10], text: '"No thanks, I hate saving money" — the decline option insults you.' },
  hidden_optout:      { label: 'Hidden opt-out', guideline: 'Interface Interference', sdg: [12, 10], text: 'The "no" option is tiny, faint or faded so you miss it.' },
  lopsided_choice:    { label: 'Lopsided choice', guideline: 'Interface Interference', sdg: [12], text: 'A giant "Yes" button next to a small plain "no" link.' },
  cookie_no_reject:   { label: 'Cookie banner without Reject', guideline: 'Interface Interference', sdg: [16], text: 'Accepting takes one click; refusing is not offered up-front.' },
  fine_print:         { label: 'Costs in tiny print', guideline: 'Interface Interference / Drip Pricing (closest)', sdg: [12, 10], text: 'Fees, renewal or cancellation terms shown in text too small or faint to notice.' },
  auto_debit:         { label: 'Auto-debit / recurring charge', guideline: 'Subscription Trap (closest)', sdg: [1, 8], text: 'Repeated or automatic charges. Check the amount, frequency and how to stop it.' },
  trial_trap:         { label: 'Free trial that turns paid', guideline: 'Subscription Trap', sdg: [12, 8], text: 'A "free" trial that silently becomes a paid plan.' },
  permission_request: { label: 'Asks for contacts / SMS / device access', guideline: 'Not a CCPA pattern — see RBI digital-lending guidelines & DPDP Act 2023', sdg: [16, 1, 10], text: 'Contact lists, SMS and call logs are not needed for most services; loan apps have abused them to harass borrowers.' },
};

const POLICY_CATEGORIES = {
  contact_access: 'Reads your contacts, SMS or files',
  harassment_recovery: 'Debt recovery through your contacts',
  data_sale: 'Sells your personal data',
  auto_debit: 'Auto-debit / recurring charges',
  high_cost: 'Very high interest or fees',
  non_refundable: 'Non-refundable / no-refund terms',
  data_sharing: 'Shares your data with third parties',
  sensitive_data: 'Sensitive data handling',
  perpetual_license: 'Takes a permanent licence to your content',
  unilateral_changes: 'Can change terms without telling you',
  cancellation_obstruction: 'Hard to cancel or leave',
  arbitration_waiver: 'Gives up your right to sue / class action',
  tracking_retention: 'Tracking and long data retention',
  liability_waiver: 'Company disclaims liability',
  consent_override: '"Using this = you agree"',
};

module.exports = { DOM_PATTERNS, POLICY_CATEGORIES };
