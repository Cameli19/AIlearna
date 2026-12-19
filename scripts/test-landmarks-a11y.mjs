import fs from 'fs';
import path from 'path';

const pagePath = path.join(process.cwd(), 'src/app/page.tsx');
const content = fs.readFileSync(pagePath, 'utf8');

console.log('Testing WCAG 2.1 Landmark Requirements (rule: region)...');

const errors = [];

// 1. Check for <header>
if (!content.includes('<header') || !content.includes('</header>')) {
  errors.push('Missing <header> landmark element');
} else {
  console.log('✔ <header> landmark present');
}

// 2. Check for <nav aria-label="Main Navigation">
if (!content.includes('<nav') || !content.includes('aria-label="Main Navigation"')) {
  errors.push('Missing <nav aria-label="Main Navigation"> landmark for tab navigation ribbon');
} else {
  console.log('✔ <nav aria-label="Main Navigation"> landmark present for tab navigation');
}

// 3. Check for <main> wrapping core views
if (!content.includes('<main className="flex-1 overflow-hidden">') || !content.includes('<main className="flex-1 p-4 overflow-hidden">')) {
  errors.push('Main content areas must be wrapped in <main> landmark tags');
} else {
  console.log('✔ <main> landmark present for both focus page and dashboard views');
}

// 4. Check for <aside> for notification banner and side view panels
if (!content.includes('<aside') || !content.includes('aria-label="Study Session Notification"')) {
  errors.push('Notification banner should be wrapped in <aside> landmark element');
} else {
  console.log('✔ <aside aria-label="Study Session Notification"> landmark present');
}

// 5. Check for modal accessibility roles
if (!content.includes('role="dialog"') || !content.includes('aria-modal="true"')) {
  errors.push('Modal dialogs should include role="dialog" and aria-modal="true"');
} else {
  console.log('✔ Modal dialogs properly designated with role="dialog"');
}

if (errors.length > 0) {
  console.error('\n❌ Landmark accessibility tests failed:');
  errors.forEach(err => console.error(`  - ${err}`));
  process.exit(1);
} else {
  console.log('\n🎉 All WCAG region/landmark tests passed successfully!');
  process.exit(0);
}
